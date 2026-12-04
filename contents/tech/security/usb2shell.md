---
title: "usb2shell(CVE-2026-98232) 리눅스 USB 취약점"
description: "악성 USB 장치로 리눅스 커널에서 root 명령을 실행하는 usb2shell(CVE-2026-98232)의 원인인 scsi_cdl_enable() 길이 검증 누락, 영향 버전, 패치와 점검·완화 방법을 정리한다."
date: "2026-12-01"
tags: ["security", "linux", "linux-kernel", "usb", "vulnerability", "cve-2026-98232"]
author_type: "admin"
---

> **확인 기준** 2026-12-02 · **작성 방식** 공개 자료를 읽고 AI로 초안 작성, 직접 실행하지 않음, 사실 확인과 최종 판단은 운영자

## 개요

usb2shell은 2026년 11월 30일 이탈리아 보안 기업 Drivesec의 연구원(Z3r0n37, Alberto247)이 공개한 리눅스 커널 취약점 CVE-2026-98232의 이름이다. 악성 USB 장치를 포트에 꽂으면 커널이 장치가 고른 명령을 root 권한으로 실행하게 만들 수 있다. 공격자는 로그인할 필요도, 누군가 디스크를 마운트하거나 무언가를 클릭하게 만들 필요도 없다. USB 포트에 잠깐 물리적으로 접근할 수만 있으면 된다.

이름은 올해 이어진 "2shell"·"4shell" 계열 취약점(PHP2Shell, Java4Shell, wp2shell, KindaRails2Shell)에서 따왔다. 이들이 조작한 요청을 원격으로 보내는 버그라면, usb2shell은 조작한 USB 장치를 꽂는 물리적 버전이다. 연구진은 낯선 사람이 USB 포트에 손댈 수 있는 리눅스 기기로 차량 인포테인먼트·텔레매틱스 장치, 전기차 충전기, POS 단말, 키오스크, 기내 엔터테인먼트, 산업용 HMI, 스마트홈 허브를 예로 든다.

취약한 코드는 SCSI 코어의 `scsi_cdl_enable()` 함수에 있는 스택 버퍼 경계 밖 접근(stack out-of-bounds)이다. 이 함수는 새로 연결된 USB 저장장치를 커널이 자동으로 스캔하는 과정에서 호출된다. 그림 1처럼 장치 연결부터 취약 함수까지의 모든 단계를 커널이 자동으로 수행하고, 사용자 공간이 디스크를 인식하기 전에 끝난다.

![악성 USB 장치에서 usb-storage·uas 드라이버와 SCSI 자동 스캔을 거쳐 길이 검증이 빠진 scsi_cdl_enable()에 이르는 도달 경로 흐름도](./assets/usb2shell-overview.svg)
*그림 1. USB 연결부터 취약 함수까지의 도달 경로*

이 글은 공개 페이지, 업스트림 수정 커밋, CVE 레코드를 바탕으로 취약점이 어디서 어떻게 생기는지, 패치가 무엇을 바꿨는지, 어떤 시스템이 영향을 받고 어떻게 점검·완화하는지 설명한다. 공격 체인의 구체적인 구현은 공개되지 않았고 이 글에서도 다루지 않는다.

```link
url: https://usb2shell.com/
```

## USB 저장장치를 꽂으면 커널이 하는 일

USB 메모리나 외장 디스크를 연결하면 USB 코어가 장치의 인터페이스를 보고 저장장치 드라이버를 붙인다. 리눅스에는 두 가지가 있다. 오래된 Bulk-Only 전송 방식을 쓰는 `usb-storage`와, 더 새로운 UAS(USB Attached SCSI) 방식을 쓰는 `uas`다. 둘 다 USB 위에서 SCSI 명령을 주고받는 통로이고, 드라이버가 붙으면 커널의 SCSI 계층이 이 장치를 SCSI 디스크로 보고 스캔을 시작한다.

스캔은 장치에 여러 SCSI 명령을 보내 정보를 묻는 과정이다. INQUIRY로 제조사·제품 정보와 지원하는 SCSI 표준 버전을 묻고, 그 결과로 이 장치가 SATA 디스크를 SCSI로 번역해 보여 주는 ATA 장치인지도 판단한다. 리눅스 6.5부터는 여기에 CDL(Command Duration Limits) 확인이 추가됐다. CDL은 읽기·쓰기 명령마다 처리 시간 한도를 지정하는 디스크 기능이다. `scsi_cdl_check()`는 장치가 SPC-5 이상을 지원한다고 답하면 REPORT SUPPORTED OPERATION CODES 명령으로 CDL 지원 여부를 묻고, 지원한다는 답을 받으면 `scsi_cdl_enable()`을 불러 장치의 CDL 설정을 커널의 설정 값과 맞춘다.

ATA 장치의 CDL 설정은 모드 페이지(mode page)라는 설정 블록 안에 있다. 그래서 `scsi_cdl_enable()`은 세 단계로 동작한다.

1. MODE SENSE 명령으로 장치의 ATA 기능 제어 모드 페이지를 64바이트 스택 버퍼로 읽는다.
2. 페이지 안의 CDL 비트를 원하는 값으로 바꾼다.
3. MODE SELECT 명령으로 바꾼 페이지를 장치에 다시 쓴다.

이 흐름에서 중요한 점은 스캔 단계의 모든 판단이 장치의 대답에 달려 있다는 것이다. 자신이 ATA 장치인지, 어떤 표준을 지원하는지, CDL을 지원하는지, MODE SENSE 응답이 몇 바이트인지를 모두 장치가 알려 준다. 정상 디스크라면 사실을 말하겠지만, 공격용 USB 장치는 원하는 대로 대답할 수 있다. 커널 입장에서 장치의 응답은 네트워크 패킷과 마찬가지로 신뢰할 수 없는 입력이다.

## 취약점의 원인: 검증되지 않은 길이 필드

MODE SENSE 응답은 헤더, 블록 디스크립터, 모드 페이지 순으로 이어진다. 헤더에는 응답 전체 길이와 블록 디스크립터 길이가 들어 있고, 커널은 이 두 값으로 버퍼 안에서 모드 페이지가 시작하는 위치와 MODE SELECT로 돌려보낼 길이를 계산한다. 수정 전 코드는 다음과 같았다(`drivers/scsi/scsi.c`).

```c
/* buf는 64바이트 스택 배열이다.
 * MODE SENSE로 buf를 채우고, 헤더 필드를 data에 파싱한 뒤: */

len = min_t(size_t, sizeof(buf),
            data.length - data.header_length -
            data.block_descriptor_length);   /* 감싸지면 64가 된다 */
buf_data = buf + data.header_length +
        data.block_descriptor_length;         /* buf 밖을 가리킬 수 있다 */
```

`data.length`(전체 길이)와 `data.block_descriptor_length`(블록 디스크립터 길이)는 장치가 보낸 헤더에서 그대로 읽은 값이고, `data.header_length`는 명령 형식에 따라 정해진 헤더 크기다. 코드는 이 값들이 서로 맞는지, 64바이트 버퍼 안에 들어가는지 확인하지 않는다. 그 결과 두 가지 문제가 생긴다.

- **길이 계산의 감싸기(wrap-around)**: 장치가 전체 길이를 헤더와 블록 디스크립터 길이의 합보다 작게 보고하면 뺄셈 결과가 음수가 되어야 하지만, 부호 없는 정수 연산이라 아주 큰 값으로 감싸진다. `min_t()`가 이를 버퍼 크기로 자르므로 `len`은 64가 된다.
- **포인터의 버퍼 이탈**: `buf_data`는 길이 검증과 별개로 "버퍼 시작 + 헤더 길이 + 블록 디스크립터 길이"로 계산된다. 블록 디스크립터 길이가 크면 `buf_data`는 `buf`의 끝을 넘어 스택의 다른 영역을 가리킨다.

그림 2는 정상 응답과 길이가 조작된 응답에서 `buf_data`와 `len`이 가리키는 범위를 비교한다.

![64바이트 스택 버퍼 buf를 두 줄로 비교한 도식. 위쪽 정상 응답에서는 헤더, 블록 디스크립터, ATA 기능 페이지가 모두 buf 안에 있고 buf_data가 ATA 기능 페이지 시작을 가리킨다. 아래쪽 조작된 응답에서는 장치가 보고한 블록 디스크립터 길이가 buf 끝을 넘어가서 buf_data가 버퍼 밖 스택 영역을 가리키고, 그 위치부터 64바이트 창이 MODE SELECT로 장치에 전송된다. 하단에는 길이 감싸기, 포인터 이탈, buf_data[4] 하위 2비트 쓰기, 스택 내용 노출의 네 단계가 번호로 정리되어 있다](./assets/usb2shell-buffer.svg)
*그림 2. 정상 응답과 길이가 조작된 응답에서 buf_data와 len의 범위*

자동 스캔 중에는 커널의 CDL 설정 값이 꺼져 있으므로 `scsi_cdl_enable()`은 "CDL 끄기" 경로로 들어간다. 이 경로는 `buf_data[4]`의 하위 2비트를 확인하고, 0이 아니면 그 2비트를 지운 뒤 MODE SELECT를 보낸다. `buf_data`가 버퍼 밖을 가리키는 상태에서 이 두 동작은 각각 다음 결과를 낳는다.

| 동작 | 버퍼 밖에서 일어나는 일 | 성격 |
| --- | --- | --- |
| `buf_data[4]`의 하위 2비트 삭제 | 장치가 고른 위치의 스택 1바이트가 바뀐다 | 쓰기 |
| `scsi_mode_select()`로 `len`바이트 전송 | `buf_data`부터 최대 64바이트의 스택 내용이 MODE SELECT 데이터에 담겨 장치로 나간다 | 정보 노출 |

정보 노출에서 MODE SELECT 데이터를 받는 쪽은 공격용 장치 자신이다. 장치는 조작한 응답을 보내는 입력 쪽이면서, 커널이 실수로 내보낸 스택 내용을 받는 출력 쪽이기도 하다. 이 모든 일은 커널이 장치를 디스크로 등록하기 전, 자동 스캔 단계에서 일어난다.

## 공개된 공격 체인

Drivesec 연구진은 usb2shell 취약점이 주는 두 가지 능력(스택 읽기, 스택 1바이트의 비트 쓰기)을 묶어 root 권한 명령 실행까지 이어지는 공격 체인을 만들었다고 밝혔다. 공개 페이지에 적힌 내용은 다음과 같다.

- **환경**: USB 분석·에뮬레이션 장비인 Cynthion을 공격 장치로 쓰고, 기본 설정의 Debian 커널 `6.12.22+bpo-amd64`가 돌아가는 PC의 실제 USB 포트에 꽂았다. KASLR(커널 주소 무작위화)은 켜져 있었다.
- **흐름**: 스택 노출로 커널 주소를 알아내 KASLR을 무력화하고, 가짜 커널 구조체를 만들어 1바이트 비트 쓰기를 원하는 위치에 쓰는 능력으로 넓힌다. 장치를 뽑는 순간 커널이 장치가 넣어 둔 명령을 root 권한으로 실행한다.
- **안정성**: 확률적으로 성공하지만 실패해도 커널이 죽지 않아 다시 시도할 수 있다. 공개된 시연 영상에서는 두 번 빗나간 뒤 세 번째 시도에서 `whoami`와 `uname`이 root 권한으로 실행된다.

수정 커밋 메시지에는 이와 별도로, 리눅스 7.3-rc1 기준 QEMU와 Raw Gadget(사용자 공간에서 USB 장치를 흉내 내는 커널 인터페이스)을 쓴 검증 환경에서 KASLR과 NX가 켜진 상태로 자동 장치 열거 중에 root 소유 파일을 만드는 데 성공했다는 기록이 있다. 체인의 구체적인 구현과 코드는 공개되지 않았다.

안드로이드에서는 영향이 정보 노출로 제한된다. 연구진에 따르면 6.6 이후 커널을 쓰는 안드로이드도 취약 코드를 갖고 있어 장치가 스택 내용을 받아 갈 수 있다. 다만 확인한 빌드(Android GKI, 삼성 Galaxy A16 출시 커널)는 컴파일러가 넣은 경계 검사가 쓰기를 버퍼 안으로 막아, 쓰기를 이용한 권한 상승까지는 이어지지 않았다.

## 패치: 길이를 먼저 검증한다

수정은 업스트림 커밋 `3d676e458fe0`("scsi: core: Validate MODE SENSE lengths in scsi_cdl_enable()")로 들어갔다. Drivesec의 Alberto Carboneri와 Pimen Flavian Dei가 작성했고, Damien Le Moal의 리뷰를 거쳐 SCSI 메인테이너 Martin K. Petersen이 반영했다. 바뀐 부분은 다음과 같다.

```diff
-		len = min_t(size_t, sizeof(buf),
-			    data.length - data.header_length -
-			    data.block_descriptor_length);
-		buf_data = buf + data.header_length +
-			data.block_descriptor_length;
+		avail = min_t(size_t, data.length, sizeof(buf));
+		if (data.header_length > avail)
+			return -EINVAL;
+
+		offset = data.header_length;
+		avail -= data.header_length;
+
+		if (data.block_descriptor_length > avail)
+			return -EINVAL;
+
+		offset += data.block_descriptor_length;
+		avail -= data.block_descriptor_length;
+
+		if (avail < 5)
+			return -EINVAL;
+
+		buf_data = buf + offset;
+		len = avail;
```

수정된 코드는 길이를 계산하는 방식 자체를 바꾼다.

1. 먼저 "쓸 수 있는 바이트 수" `avail`을 장치가 보고한 전체 길이와 버퍼 크기(64) 중 작은 값으로 정한다. 이후 모든 계산은 버퍼 크기를 넘을 수 없다.
2. 헤더 길이가 `avail`보다 크면 거부하고, 아니면 헤더만큼 `avail`을 줄이고 `offset`을 늘린다.
3. 블록 디스크립터 길이도 같은 방식으로 검사한 뒤 소비한다.
4. 남은 길이가 5바이트보다 짧으면 거부한다. CDL 비트가 있는 `buf_data[4]`에 접근하려면 최소 5바이트가 필요하기 때문이다.
5. 검사를 모두 통과한 뒤에야 `buf_data`와 `len`을 정한다.

뺄셈은 항상 "빼는 값이 남은 값보다 크지 않다"는 검사 뒤에만 일어나므로 감싸기가 생기지 않는다. 포인터 `buf_data`도 검증된 `offset`으로만 계산하므로 버퍼 밖으로 나갈 수 없다. 길이가 맞지 않는 응답은 버퍼를 건드리기 전에 `-EINVAL`로 끝난다.

커밋은 `Fixes:` 태그로 CDL 활성화·비활성화 기능을 넣은 커밋 `1b22cfb14142`를 가리키고, `Cc: stable` 태그로 안정 브랜치에도 백포트됐다. 커밋 메시지에는 이 버그를 linux-scsi 메일링 리스트에 먼저 보고한 주체로 Sashiko AI Review가 `Reported-by`에 올라 있고, Drivesec이 같은 버그를 독립적으로 찾았다고 적혀 있다.

```link
url: https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/commit/?id=3d676e458fe0c566f5a62753dc696b6a862fc412
```

## 영향 범위

usb2shell에는 다음 세 조건을 모두 만족하는 시스템이 노출된다.

1. 수정이 들어가지 않은 리눅스 6.5 이상 커널을 쓴다.
2. USB 대용량 저장장치 지원(`usb-storage` 또는 `uas`)이 커널에 내장되어 있거나 자동으로 로드된다.
3. 누군가 USB 포트에 장치를 꽂을 수 있다.

사용자 조작이나 마운트는 필요 없다. 버그는 자동 장치 스캔 중에 발생한다. 데스크톱·서버 배포판은 대부분 `usb-storage`와 `uas`를 모듈로 제공하고 장치가 연결되면 자동으로 로드하므로, 2번 조건은 기본 설정에서 대개 성립한다.

수정이 처음 들어간 버전은 다음과 같다. CVE 레코드의 영향 버전 정보와도 일치한다.

| 안정 브랜치 | 수정이 처음 들어간 릴리스 |
| --- | --- |
| 6.6.y | 6.6.158 |
| 6.12.y | 6.12.112 |
| 6.18.y | 6.18.54 |
| 7.2.y | 7.2.8 |
| 메인라인 | 7.3 |

배포판과 기기 제조사는 버전 번호를 바꾸지 않고 수정만 백포트하는 경우가 많다. 그래서 `uname -r`의 버전만으로 판단할 수 없고, 제조사의 보안 공지나 커널 소스에 수정 커밋이 들어 있는지를 함께 확인해야 한다. 반대로 위 표에 없는 6.5 이후 브랜치(예: 6.7~6.11)에는 업스트림 수정 릴리스가 없으므로, 그 위에서 만든 제조사 커널은 제조사가 따로 백포트했는지 확인해야 한다.

```link
url: https://www.cve.org/CVERecord?id=CVE-2026-98232
```

## 점검 방법

Drivesec 연구진은 usb2shell에 취약한 커널 버전인지 확인하는 셸 스크립트를 공개했다. 내려받은 스크립트는 바로 실행하지 말고 먼저 내용을 읽어 보라고 안내한다.

```bash
curl -fsSLO https://usb2shell.com/tools/usb2shell-check.sh
less usb2shell-check.sh
sh usb2shell-check.sh
```

스크립트는 72줄의 POSIX 셸로, 다음 순서로 판단한다.

1. 현재 커널 버전(`uname -r`)을 읽는다. Debian 커널이면 `uname -v`에 적힌 실제 업스트림 버전을 우선 쓴다. 인자로 버전 문자열을 주면 그 버전을 검사한다.
2. 6.5 미만이면 "not affected", 7.3 이상(rc 제외)이면 "fixed"를 출력한다.
3. 6.6·6.12·6.18·7.2 브랜치는 위 표의 수정 릴리스와 패치 번호를 비교한다.
4. 수정되지 않은 버전이면 `/sys/module/usb_storage`, `/sys/module/uas`와 `/lib/modules/<버전>` 아래의 모듈 파일을 보고 USB 대용량 저장장치 드라이버가 있는지 알려 준다.
5. `/sys/bus/usb/devices/usb*/authorized_default` 값을 읽어 USB 장치 인증 설정도 함께 보여 준다.

종료 코드는 0(영향 없음 또는 수정됨), 1(취약), 2(판단 불가)다. 스크립트는 버전 번호만 비교하므로 "vulnerable, unless your vendor backported the fix"라는 결과가 나오면 제조사가 수정을 백포트했는지 따로 확인해야 한다. 커널 소스 트리를 직접 관리한다면 수정 커밋의 제목으로 찾아볼 수 있다.

```bash
git log --oneline --grep='Validate MODE SENSE lengths in scsi_cdl_enable'
```

## 완화 방법

근본적인 해결은 수정된 커널로 업데이트하거나, 제조사 커널이라면 업스트림 커밋 `3d676e458fe0`을 백포트하는 것이다. 바로 업데이트할 수 없다면 공격 장치가 취약 함수에 닿기 전에 흐름을 끊어 노출을 줄인다. 그림 3은 각 대응책이 흐름의 어느 단계를 막는지 보여 준다.

![USB 연결부터 scsi_cdl_enable()까지 네 단계와, 대응책(authorized_default=0·USBGuard, 모듈 차단, 커널 패치)이 각각 흐름을 끊는 위치](./assets/usb2shell-defense.svg)
*그림 3. 대응책이 흐름을 끊는 위치*

**1. 저장장치 드라이버를 쓰지 않게 한다.** 대용량 저장장치가 필요 없는 시스템이라면 `usb-storage`와 `uas`를 아예 빌드하지 않는 것(`CONFIG_USB_STORAGE`, `CONFIG_USB_UAS` 비활성화)이 가장 확실하다. 배포판 커널이라면 modprobe 설정으로 로드를 막는다.

```text
# /etc/modprobe.d/disable-usb-storage.conf
install usb-storage /bin/false
install uas /bin/false
```

`blacklist` 지시어는 장치 연결 시 별칭을 통한 자동 로드만 막고 다른 모듈의 의존성이나 명시적 `modprobe`는 막지 못한다. `install ... /bin/false`는 로드 시도 자체를 실패시킨다. 이미 로드된 모듈은 설정을 바꿔도 남아 있으므로 `modprobe -r uas usb-storage`로 내리거나 재부팅해야 하고, initramfs에 모듈이 포함되어 있다면 initramfs도 다시 만들어야 한다. 이 방법은 시스템 전체에 적용되므로 정상적인 USB 메모리도 쓸 수 없게 된다.

**2. 허가한 장치만 드라이버에 연결한다.** 리눅스 USB 코어에는 장치 인증(authorization) 기능이 있다. USB 버스(루트 허브)별 `authorized_default`를 0으로 두면 새로 연결된 장치는 인증되기 전까지 인터페이스에 드라이버가 붙지 않는다. 드라이버가 붙지 않으니 SCSI 스캔도, `scsi_cdl_enable()` 호출도 일어나지 않는다.

```bash
# 특정 버스(usb1)에 새로 연결되는 장치를 기본적으로 인증하지 않음
echo 0 | sudo tee /sys/bus/usb/devices/usb1/authorized_default
```

부팅 시점부터 적용하려면 커널 명령줄에 `usbcore.authorized_default=0`을 넣는다. 이 설정은 키보드처럼 꼭 필요한 장치도 막으므로, 실제 운영에서는 USBGuard 같은 데몬으로 허용 목록 정책을 관리한다. 버스 단위로 걸 수 있어서, 외부에 노출된 포트가 연결된 버스에만 적용하는 식의 구성이 가능하다. 다만 제조사·제품 ID 같은 장치 식별자는 장치가 스스로 보고하는 값이라 공격 장치가 위조할 수 있다. 허용 목록은 장치가 꽂히는 포트 위치 같은 조건과 함께 설계해야 효과가 있다.

## 공개 경과

usb2shell은 비공개 보고에서 수정 커밋까지 1주일이 걸렸고, 공격 체인과 시연은 수정 커밋에서 약 석 달, CVE 공개에서 약 두 달 뒤에 공개됐다.

| 날짜 | 내용 |
| --- | --- |
| 2026-08-26 | Drivesec 연구팀이 버그 발견 |
| 2026-08-28 | 실제 하드웨어에서 root 명령 실행 성공 |
| 2026-09-02 | SCSI 메인테이너에게 비공개 보고 |
| 2026-09-04 | linux-scsi에 패치 제출 |
| 2026-09-09 | 수정 커밋 반영(`3d676e458fe0`) |
| 2026-09-25 | CVE-2026-98232 예약 |
| 2026-10-06 | 리눅스 CNA가 CVE 공개 |
| 2026-11-30 | usb2shell 공개 |

## 정리

usb2shell의 주요 정보는 다음과 같다.

| 항목 | 내용 |
| --- | --- |
| 취약 위치 | `drivers/scsi/scsi.c`의 `scsi_cdl_enable()` |
| 유형 | 장치가 보고한 길이 필드를 검증하지 않아 생기는 스택 경계 밖 읽기·쓰기 |
| 도달 경로 | USB 저장장치 연결 → `usb-storage`/`uas` → SCSI 자동 스캔 → CDL 확인 → `scsi_cdl_enable()` |
| 공격 조건 | USB 포트에 대한 짧은 물리적 접근. 로그인·마운트·클릭 불필요 |
| 영향 | 스택 최대 64바이트 노출, 스택 1바이트의 하위 2비트 삭제. 이를 묶어 root 권한 명령 실행 시연 |
| 영향 버전 | 리눅스 6.5 이상, 6.6.158·6.12.112·6.18.54·7.2.8·7.3 미만 |
| 수정 | 업스트림 커밋 `3d676e458fe0`: 길이를 단계적으로 검증·소비하고 어긋나면 `-EINVAL` |
| 완화 | 저장장치 드라이버 비활성화, USB 장치 인증(`authorized_default=0`, USBGuard) |

usb2shell의 원인은 장치가 보낸 길이 값을 믿고 포인터 연산과 부호 없는 뺄셈에 바로 쓴 데 있다. 패치는 남은 길이를 기준으로 각 필드를 검사한 뒤에만 소비하는 방식으로 이를 막는다. USB 장치는 연결되는 순간부터 커널 드라이버와 대화하므로, 물리적으로 노출된 포트를 가진 리눅스 기기에서는 커널 업데이트와 함께 어떤 장치에 드라이버를 붙일지 제한하는 설정이 공격 표면을 줄인다.

## 출처

- [usb2shell: Root on Linux from a USB Plug-In (CVE-2026-98232)](https://usb2shell.com/) (확인 2026-12-04)
- [Linux 커널 커밋, scsi: core: Validate MODE SENSE lengths in scsi_cdl_enable()](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/commit/?id=3d676e458fe0c566f5a62753dc696b6a862fc412) (확인 2026-12-04)
- [CVE-2026-98232](https://www.cve.org/CVERecord?id=CVE-2026-98232) (확인 2026-12-04)
