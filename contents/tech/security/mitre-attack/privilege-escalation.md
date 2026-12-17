---
title: "MITRE ATT&CK 권한 상승 전술(TA0004): 더 높은 권한을 얻는 방법"
description: "MITRE ATT&CK 권한 상승(Privilege Escalation, TA0004) 전술의 13개 기법을 네 묶음으로 나눠 설명하고, 프로세스 인젝션·취약점 익스플로잇·UAC 우회·setuid·sudo의 동작과 탐지 방법, 완화책을 정리한다."
date: "2026-12-16"
tags: ["security", "mitre-attack", "privilege-escalation", "linux", "threat-intelligence"]
author_type: "admin"
---

## 개요

권한 상승(Privilege Escalation, TA0004)은 공격자가 시스템이나 네트워크에서 더 높은 권한을 얻는 MITRE ATT&CK® 전술이다. ATT&CK는 공격자가 낮은 권한으로도 네트워크에 들어와 둘러볼 수 있지만 목표를 이루려면 높은 권한이 필요한 경우가 많다고 설명하고, 높은 권한의 예로 SYSTEM·root 수준, 로컬 관리자, 관리자에 준하는 권한을 가진 사용자 계정, 특정 시스템에 접근하거나 특정 기능을 수행할 수 있는 계정을 든다.

권한 상승은 방문객 출입증으로 들어온 사람이 관리자용 마스터키를 손에 넣는 과정과 비슷하다. 고장 난 잠금장치를 이용하거나, 관리실이 열쇠를 잘못 맡겨 둔 곳을 찾거나, 마스터키를 가진 직원 뒤에 붙어 문을 함께 지나갈 수 있다. 다만 건물과 달리 컴퓨터에서는 권한이 사람이 아니라 실행 중인 프로세스마다 붙어 있어서, 공격자는 관리자 계정의 비밀번호를 몰라도 높은 권한으로 돌고 있는 프로그램을 거쳐 그 권한을 얻을 수 있다.

이 글은 [지속성(Persistence) 전술](/posts/tech/security/mitre-attack/persistence)에 이어 매트릭스의 여섯 번째 열인 권한 상승 전술을 다룬다. 수치는 ATT&CK v20.1(2026년 10월) 기준이다.

## 권한 상승 전술의 범위

권한 상승 전술은 이미 얻은 접근의 권한 수준을 높이는 행동을 다룬다. ATT&CK는 흔한 방법으로 시스템의 약점, 잘못된 설정, 취약점을 이용하는 것을 든다.

권한 상승 기법 13개 가운데 10개는 다른 전술에도 함께 속하고, 권한 상승 전술에만 속하는 기법은 권한 상승용 익스플로잇(T1068), 권한 상승 제어 악용(T1548), 호스트로 탈출(T1611)의 3개뿐이다. 가장 많이 겹치는 전술은 지속성으로, 7개 기법이 두 전술에 모두 속한다. ATT&CK는 공격자가 지속성에 쓰는 운영체제 기능이 높은 권한으로 실행될 수 있어서 두 전술의 기법이 자주 겹친다고 설명한다. 프로세스 인젝션(T1055)과 액세스 토큰 조작(T1134)은 은닉(Stealth) 전술에도, 도메인·테넌트 정책 수정(T1484)은 방어 무력화(Defense Impairment) 전술에도 속한다. 같은 행동이 목적에 따라 여러 전술로 분류되는 방식은 [MITRE ATT&CK 개요](/posts/tech/security/mitre-attack/overview)의 매트릭스 읽는 법에서 다룬다.

## 권한 상승 기법의 구성

권한 상승 전술에는 기법 13개와 하위 기법 83개가 있다. 기법 수는 13개지만 이벤트 트리거 실행(18개), 부팅·로그온 자동 실행(14개), 프로세스 인젝션(12개)처럼 하위 기법이 많은 기법이 들어 있다. 그림 1은 기법을 공격자가 무엇을 거쳐 권한을 높이는지에 따라 네 묶음으로 정리한 것이다.

![권한 상승 전술의 13개 기법을 취약점·제어 우회 3개, 토큰·프로세스 2개, 높은 권한의 자동 실행 5개, 계정·정책 3개의 네 묶음으로 나눈 기법 지도](./assets/privilege-escalation-techniques.svg)
*그림 1. 권한 상승 전술의 기법 지도(ATT&CK v20.1)*

| 묶음 | 기법 | 내용 |
| --- | --- | --- |
| 취약점·제어 우회 | T1068 권한 상승용 익스플로잇(Exploitation for Privilege Escalation) | 운영체제, 커널, 높은 권한으로 도는 소프트웨어의 취약점을 이용해 권한을 높임 |
| | T1548 권한 상승 제어 악용(Abuse Elevation Control Mechanism) | UAC, sudo, setuid처럼 권한 상승을 통제하는 장치를 우회하거나 악용 |
| | T1611 호스트로 탈출(Escape to Host) | 컨테이너나 가상 머신에서 빠져나와 그 아래 호스트에 접근 |
| 토큰·프로세스 | T1134 액세스 토큰 조작(Access Token Manipulation) | 윈도 액세스 토큰을 복사하거나 바꿔 다른 사용자나 SYSTEM의 보안 문맥으로 동작 |
| | T1055 프로세스 인젝션(Process Injection) | 실행 중인 다른 프로세스의 주소 공간에 코드를 넣어 그 프로세스의 권한으로 실행 |
| 높은 권한의 자동 실행 | T1037 부팅·로그온 초기화 스크립트(Boot or Logon Initialization Scripts) | RC 스크립트처럼 부팅 때 root 권한으로 실행되는 스크립트를 이용 |
| | T1053 예약 작업(Scheduled Task/Job) | 작업을 SYSTEM 같은 높은 권한의 계정으로 실행되게 예약 |
| | T1543 시스템 프로세스 생성·수정(Create or Modify System Process) | 관리자 권한으로 만들지만 SYSTEM·root 권한으로 실행되는 서비스를 만들거나 고침 |
| | T1546 이벤트 트리거 실행(Event Triggered Execution) | 높은 권한으로 실행되는 이벤트 처리 기능에 코드를 걸어 둠 |
| | T1547 부팅·로그온 자동 실행(Boot or Logon Autostart Execution) | 높은 권한으로 실행되는 자동 실행 위치에 프로그램을 등록 |
| 계정·정책 | T1078 유효한 계정(Valid Accounts) | 높은 권한을 가진 기존 계정의 자격 증명을 씀 |
| | T1098 계정 조작(Account Manipulation) | 장악한 계정에 권한 그룹이나 클라우드 역할을 추가 |
| | T1484 도메인·테넌트 정책 수정(Domain or Tenant Policy Modification) | 그룹 정책 개체(GPO)나 도메인 신뢰, ID 페더레이션 설정을 바꿔 여러 시스템과 계정에 영향을 줌 |

도메인·테넌트 정책 수정(T1484)은 한 번의 변경이 많은 시스템에 적용된다. ATT&CK는 GPO를 고쳐 도메인 전체 컴퓨터에 악성 예약 작업을 배포하거나, 공격자가 제어하는 ID 공급자를 테넌트에 페더레이션으로 추가해 그 테넌트의 어느 사용자로든 인증하는 경우를 예로 들고, 공격자가 정책을 잠시 바꿨다가 작업 뒤 되돌려 흔적을 줄일 수 있다고 설명한다.

## 자주 기록된 권한 상승 기법

ATT&CK v20.1 데이터에서 사용 그룹이 가장 많이 기록된 권한 상승 기법은 유효한 계정(70개 그룹), 부팅·로그온 자동 실행(61개 그룹), 예약 작업(59개 그룹), 시스템 프로세스 생성·수정(31개 그룹), 프로세스 인젝션(30개 그룹), 권한 상승용 익스플로잇(23개 그룹) 순이다.

앞의 네 기법은 지난 글에서 동작과 완화책을 다뤘다. 유효한 계정은 [초기 접근 전술](/posts/tech/security/mitre-attack/initial-access)에서, 예약 작업은 [실행 전술](/posts/tech/security/mitre-attack/execution)에서, 부팅·로그온 자동 실행과 시스템 프로세스 생성·수정은 [지속성 전술](/posts/tech/security/mitre-attack/persistence)에서 설명했다. 권한 상승에서 네 기법은 높은 권한이 이미 붙어 있는 계정이나 실행 경로를 쓰는 방식이다. 예를 들어 윈도 서비스는 관리자 권한으로 만들지만 SYSTEM 권한으로 실행되고, 예약 작업은 지정한 높은 권한 계정의 문맥으로 프로세스를 돌릴 수 있다. 이 글에서는 다음 순위인 프로세스 인젝션, 권한 상승용 익스플로잇과, 권한 상승 전술에만 속하는 권한 상승 제어 악용을 다룬다.

### 프로세스 인젝션

프로세스 인젝션(Process Injection, T1055)은 실행 중인 다른 프로세스의 주소 공간에 코드를 넣어 실행하는 기법이다. 다른 프로세스의 문맥에서 코드가 돌면 그 프로세스의 메모리, 시스템·네트워크 자원, 경우에 따라 더 높은 권한까지 쓸 수 있고, 실행이 정상 프로세스 뒤에 가려져 보안 제품의 탐지도 피할 수 있다. 은닉 전술에도 속하는 이유다. 하위 기법은 12개로, DLL 인젝션(T1055.001)과 프로세스 할로잉(Process Hollowing, T1055.012)이 각각 10개, 8개 그룹으로 가장 많이 기록됐고, 리눅스에는 ptrace 시스템 콜(T1055.008), `/proc` 메모리(T1055.009) 같은 방식이 있다.

프로세스 인젝션의 탐지 전략은 다른 프로세스의 메모리를 다루는 API 호출(`VirtualAllocEx`, `WriteProcessMemory`), 원격 스레드 생성(`CreateRemoteThread`), 다른 프로세스 안에서 평소와 다른 DLL이 로드되는 기록을 묶어 본다. ATT&CK가 제시하는 완화책은 엔드포인트 보안 제품의 행위 기반 차단(M1040)으로, 윈도에서는 ASR(Attack Surface Reduction, 공격 표면 감소) 규칙으로 Office 애플리케이션의 코드 인젝션을 막을 수 있다. 리눅스에서는 Yama 보안 모듈의 `ptrace_scope` 설정으로 ptrace 사용을 특권 사용자로 제한하고, SELinux, AppArmor 같은 접근 제어 모듈을 쓰라고 제시한다(M1026).

`ptrace_scope` 값은 `/proc/sys/kernel/yama/ptrace_scope`에서 읽을 수 있고, 우분투 26.04(커널 7.0)에서 `cat`으로 읽은 값은 `1`이었다(2026-12-16 실행). 리눅스 커널 문서는 각 값을 다음과 같이 설명한다.

| 값 | 의미 |
| --- | --- |
| `0` | 같은 UID로 실행 중인 다른 프로세스에 붙을 수 있는 기존 방식 |
| `1` | 자기 자손 프로세스처럼 미리 정해진 관계가 있는 프로세스에만 붙을 수 있음 |
| `2` | `CAP_SYS_PTRACE` 권한이 있는 프로세스만 ptrace를 쓸 수 있음 |
| `3` | ptrace로 붙을 수 없고, 한 번 설정하면 바꿀 수 없음 |

`1`이면 공격자가 같은 사용자 권한을 얻었어도 그 사용자로 실행 중인 프로세스 가운데 자기 자손이 아닌 프로세스에는 ptrace로 붙어 코드를 넣을 수 없다. ATT&CK가 말하는 "특권 사용자로 제한"은 `2`에 해당한다.

### 권한 상승용 익스플로잇

권한 상승용 익스플로잇(Exploitation for Privilege Escalation, T1068)은 소프트웨어 취약점을 이용해 권한을 높이는 기법이다. ATT&CK는 처음 들어온 공격자가 낮은 권한의 프로세스로 움직여야 하는 경우가 많고, 운영체제 구성 요소나 높은 권한으로 도는 소프트웨어의 취약점을 이용하면 일반 사용자 권한에서 SYSTEM·root 권한으로 올라갈 수 있다고 설명한다. 가상 머신이나 컨테이너 안에서 그 아래 호스트로 넘어가는 데 쓰이기도 하며, 다른 권한 상승 방법이 막힐 만큼 설정이 잘 된 시스템에서는 이 기법이 필요한 단계일 수 있다.

ATT&CK는 공격자가 정상 서명이 있지만 취약한 드라이버를 직접 가져와 그 취약점으로 커널 모드에서 코드를 실행하는 방식도 이 기법에 넣고, 이를 BYOVD(Bring Your Own Vulnerable Driver)라고 부른다. 서명이 정상이므로 드라이버 서명 검사만으로는 막히지 않는다. 탐지 전략은 취약한 커널 드라이버나 운영체제 구성 요소를 노린 익스플로잇 시도와, 그 뒤에 이어지는 평소와 다른 프로세스나 토큰 동작을 묶어 본다.

완화책은 다음과 같다.

- **취약점 줄이기**: 패치 관리로 엔드포인트와 서버의 소프트웨어를 정기적으로 업데이트한다(M1051). 알려진 취약 드라이버의 실행을 차단하되, 차단 규칙은 감사 모드에서 먼저 검증해 시스템 안정성을 확인한다(M1038).
- **익스플로잇 동작 막기**: Windows Defender Exploit Guard처럼 익스플로잇에 쓰이는 동작을 찾는 보안 기능이나 제어 흐름 무결성(Control Flow Integrity) 검사를 쓴다(M1050). 샌드박스로 아직 알려지지 않았거나 패치되지 않은 취약점이 악용되더라도 공격자가 더 나아가기 어렵게 만든다(M1048).

### 권한 상승 제어 악용

권한 상승 제어 악용(Abuse Elevation Control Mechanism, T1548)은 권한 상승을 통제하려고 만든 운영체제의 장치를 우회하거나 악용하는 기법이다. 대부분의 현대 운영체제는 위험한 작업을 허가받은 사용자만 하도록 권한 상승을 통제하는 장치를 갖고 있다. 하위 기법은 setuid·setgid(T1548.001), UAC 우회(T1548.002), sudo·sudo 캐싱(T1548.003), 프롬프트를 통한 권한 상승 실행(T1548.004), 임시 클라우드 권한 상승(T1548.005), TCC 조작(T1548.006)의 6개이며, 13개 사용 그룹 가운데 11개가 UAC 우회로 기록됐다.

윈도의 사용자 계정 컨트롤(UAC, User Account Control)은 프로그램이 관리자 권한으로 작업하려 할 때 무결성 수준(integrity level)을 높이며, 필요하면 사용자에게 확인을 받는다. ATT&CK는 UAC 보호 수준이 가장 높은 단계가 아니면 일부 윈도 프로그램이 확인 창 없이 권한을 높이거나 권한이 높은 COM 객체를 실행할 수 있다고 설명한다. `eventvwr.exe`가 자동으로 권한을 높인 상태에서 지정한 바이너리나 스크립트를 실행하는 것이 알려진 예다. UAC는 한 시스템 안에서만 동작하는 장치이므로, 관리자 계정의 자격 증명을 알면 원격 시스템에서는 처음부터 높은 무결성 수준으로 동작한다. UAC 우회의 탐지 전략은 자동으로 권한이 높아지는 바이너리(`eventvwr.exe`, `sdclt.exe`)의 실행, UAC 관련 레지스트리 키 변경, 표준적인 부모·자식 관계 없이 높은 권한으로 실행된 프로세스를 묶어 본다.

리눅스와 macOS에서는 setuid·setgid 비트가 권한 상승 장치다. 실행 파일에 setuid 비트가 있으면 그 프로그램은 실행한 사용자가 아니라 파일 소유자의 권한으로 돈다. 공격자는 자기 악성코드에 이 비트를 붙여 나중에 높은 권한으로 실행하거나, 이미 setuid가 붙은 프로그램 가운데 취약하거나 셸로 빠져나갈 수 있는 것을 찾는다. 다음은 우분투 26.04(GNU findutils 4.10.0)에서 루트 파일 시스템의 setuid 파일을 찾은 결과다(2026-12-16 실행).

```bash
find / -xdev -perm -4000 -type f 2>/dev/null | sort
ls -l /usr/bin/passwd
```

```text
/usr/bin/chfn
/usr/bin/chsh
/usr/bin/fusermount3
/usr/bin/gpasswd
/usr/bin/mount
/usr/bin/newgrp
/usr/bin/ntfs-3g
/usr/bin/passwd
/usr/bin/su
/usr/bin/sudo.ws
/usr/bin/umount
/usr/lib/cargo/bin/su
/usr/lib/cargo/bin/sudo
/usr/lib/dbus-1.0/dbus-daemon-launch-helper
/usr/lib/openssh/ssh-keysign
-rwsr-xr-x 1 root root 93640 Dec  4 23:47 /usr/bin/passwd
```

`-perm -4000`은 setuid 비트(4000)가 켜진 파일을, `-xdev`는 다른 파일 시스템으로 넘어가지 않고 루트 파일 시스템만 찾으라는 뜻이다. `/boot`처럼 따로 마운트된 파일 시스템은 따로 찾아야 한다. 결과는 15개로, 모두 root 사용자 소유라서 실행하면 root 권한으로 돈다. `passwd`, `su`, `mount`처럼 일반 사용자가 root 권한이 필요한 작업을 하도록 만든 프로그램이고, `ls -l`에서 소유자 실행 권한 자리가 `x` 대신 `s`로 보인다. `/usr/lib/cargo/bin/`의 `su`와 `sudo`는 이 시스템에 설치된 sudo-rs 패키지의 파일이고, `sudo.ws`는 sudo 패키지의 파일이다. ATT&CK 설명에 나오는 `find / -perm +4000` 형식은 GNU findutils에서 더 이상 지원하지 않아 `invalid mode` 오류가 나므로, 지금은 `-perm -4000`이나 `-perm /4000`을 쓴다.

setuid의 탐지 전략은 `chmod`로 setuid·setgid 비트를 켠 기록 뒤에, 실제 사용자 ID와 유효 사용자 ID가 다른(EUID != UID) 프로세스가 사용자가 쓸 수 있는 경로나 평소와 다른 경로에서 실행되는 흐름을 본다. ATT&CK는 알려진 취약점이나 셸 탈출 방법이 있는 프로그램에는 setuid·setgid 비트를 붙이지 말고, 시스템 전체에서 이런 프로그램의 수를 최소로 유지하라고 제시한다(M1028). 위와 같은 목록을 기준으로 저장해 두면 새로 생긴 setuid 파일을 찾을 수 있다.

sudo는 sudoers 파일(`/etc/sudoers`)에 정한 대로 사용자가 다른 사용자나 root 권한으로 명령을 실행하게 하는 도구다. sudo는 한 번 비밀번호를 입력하면 `timestamp_timeout` 동안 다시 묻지 않고, `tty_tickets`가 켜져 있으면 이 유예를 터미널 세션마다 따로 적용한다. sudoers에 `user1 ALL=(ALL) NOPASSWD: ALL` 같은 줄이 있으면 비밀번호 없이 모든 명령을 root로 실행할 수 있다. ATT&CK는 sudoers 파일이 항상 비밀번호를 요구하도록 관리하고(M1022), `timestamp_timeout`을 0으로 두어 sudo를 실행할 때마다 비밀번호를 묻게 하며(M1026), `tty_tickets`를 켜 터미널 세션 사이에 유예가 새지 않게 하라고 제시한다(M1028).

## 권한 상승을 탐지하고 줄이는 방법

권한 상승은 프로세스의 권한이 바뀌는 순간을 남기므로, 탐지는 실행된 프로세스의 권한이 그 부모 프로세스나 실행한 사용자의 권한과 맞지 않는 지점을 찾는다. setuid 탐지는 실제 사용자 ID와 유효 사용자 ID가 다른 프로세스를, UAC 우회 탐지는 표준적인 부모·자식 관계 없이 높은 권한으로 실행된 프로세스를, 액세스 토큰 조작 탐지는 다른 보안 문맥(예: SYSTEM)으로 생성된 새 프로세스와 맞지 않는 부모·자식 관계를 찾는다. 권한 상승용 익스플로잇도 익스플로잇 시도 뒤의 평소와 다른 프로세스·토큰 동작을 본다.

권한 상승 기법 13개에 가장 많이 연결된 완화책은 다음과 같다(ATT&CK v20.1, 연결된 기법 수 기준).

| 완화책 | 연결된 권한 상승 기법 | 권한 상승 전술에서의 조치 예 |
| --- | --- | --- |
| M1026 특권 계정 관리(Privileged Account Management) | 11개 | 로컬 관리자 그룹에서 일반 사용자를 빼고, 컨테이너를 기본으로 root로 실행하지 않으며, 토큰 생성 권한을 제한 |
| M1018 사용자 계정 관리(User Account Management) | 9개 | 클라우드 계정이 다른 역할·정책을 맡거나 만들 수 있는 권한을 필요한 만큼만 주고, 임시 권한 상승에 수동 승인을 둠 |
| M1022 파일·디렉터리 권한 제한(Restrict File and Directory Permissions) | 8개 | sudoers 파일을 항상 비밀번호를 요구하도록 엄격하게 관리 |
| M1047 감사(Audit) | 5개 | 흔한 UAC 우회 약점을 점검 |
| M1038 실행 방지(Execution Prevention) | 5개 | 알려진 취약 드라이버 실행 차단, 컨테이너에 읽기 전용 파일 시스템과 최소 이미지 사용 |
| M1028 운영체제 설정(Operating System Configuration) | 5개 | setuid·setgid 프로그램 최소화, sudo의 `tty_tickets` 켜기 |

로컬 관리자 권한을 줄이는 조치는 UAC 우회와 액세스 토큰 조작에 함께 쓰인다. UAC 확인 창을 거쳐 관리자 권한으로 작업할 수 있는 사용자는 로컬 관리자 그룹 구성원이므로, ATT&CK는 UAC 우회에 대해 로컬 관리자 그룹에서 사용자를 빼라고 제시한다(M1026). 액세스 토큰 조작은 이미 로컬 관리자 권한이 있어야 제대로 쓸 수 있으므로, 사용자와 계정을 필요한 최소 권한으로 제한하라고 제시한다(M1018).

## 정리

권한 상승 전술은 공격자가 취약점, 권한 상승 제어 장치의 약점, 높은 권한으로 도는 프로세스나 자동 실행 경로, 높은 권한의 계정을 이용해 SYSTEM·root나 관리자 수준의 권한을 얻는 행동이다.

| 항목 | 내용 |
| --- | --- |
| 전술 ID | TA0004 |
| 목표 | 시스템이나 네트워크에서 더 높은 권한 획득 |
| 규모 | 기법 13개, 하위 기법 83개(v20.1) |
| 구분 | 취약점·제어 우회, 토큰·프로세스, 높은 권한의 자동 실행, 계정·정책 |
| 자주 기록된 기법 | 유효한 계정 T1078, 부팅·로그온 자동 실행 T1547, 예약 작업 T1053 |
| 권한 상승 전용 기법 | 권한 상승용 익스플로잇 T1068, 권한 상승 제어 악용 T1548, 호스트로 탈출 T1611 |
| 대응 | 패치와 취약 드라이버 차단, 로컬 관리자 권한 축소, setuid 프로그램 최소화, sudo 비밀번호 요구, 권한이 맞지 않는 프로세스 탐지 |

프로세스 인젝션과 액세스 토큰 조작이 은닉 전술에도 속하는 것처럼, 높은 권한을 얻은 공격자는 정상 활동처럼 보이며 탐지를 피하려 한다. 다음 글에서는 이 행동을 다루는 [은닉(Stealth) 전술](/posts/tech/security/mitre-attack/stealth)을 살펴본다.

## 출처

- [MITRE ATT&CK, Privilege Escalation (TA0004)](https://attack.mitre.org/tactics/TA0004/) (확인 2026-12-16)
- [MITRE ATT&CK, Process Injection (T1055)](https://attack.mitre.org/techniques/T1055/) (확인 2026-12-16)
- [MITRE ATT&CK, Exploitation for Privilege Escalation (T1068)](https://attack.mitre.org/techniques/T1068/) (확인 2026-12-16)
- [MITRE ATT&CK, Abuse Elevation Control Mechanism (T1548)](https://attack.mitre.org/techniques/T1548/) (확인 2026-12-16)
- [MITRE ATT&CK, Abuse Elevation Control Mechanism: Setuid and Setgid (T1548.001)](https://attack.mitre.org/techniques/T1548/001/) (확인 2026-12-16)
- [MITRE ATT&CK, Abuse Elevation Control Mechanism: Bypass User Account Control (T1548.002)](https://attack.mitre.org/techniques/T1548/002/) (확인 2026-12-16)
- [Linux kernel documentation, Yama](https://www.kernel.org/doc/html/latest/admin-guide/LSM/Yama.html) (확인 2026-12-16)
- [find(1), Linux manual page](https://man7.org/linux/man-pages/man1/find.1.html) (확인 2026-12-16)
