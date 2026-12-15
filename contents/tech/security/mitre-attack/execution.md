---
title: "MITRE ATT&CK 실행 전술(TA0002): 공격자의 코드를 돌리는 방법"
description: "MITRE ATT&CK 실행(Execution, TA0002) 전술의 22개 기법을 다섯 묶음으로 나눠 설명하고, 명령·스크립트 인터프리터·사용자 실행·예약 작업의 동작과 탐지 방법, 애플리케이션 제어 같은 완화책을 정리한다."
date: "2026-12-14"
tags: ["security", "mitre-attack", "execution", "powershell", "threat-intelligence"]
author_type: "admin"
---

## 개요

실행(Execution, TA0002)은 공격자가 제어하는 코드가 로컬이나 원격 시스템에서 돌아가게 하는 MITRE ATT&CK® 전술이다. ATT&CK는 이 전술에서 공격자가 노리는 것을 "시스템에서 악성 코드나 명령을 실행하는 것"으로 정리한다. 예를 들어 공격자는 원격 접근 도구로 PowerShell 스크립트를 돌려 네트워크 안의 다른 시스템을 찾을 수 있다.

실행은 건물에 들어온 사람이 안에서 실제로 일을 벌이는 단계와 비슷하다. 가져온 공구를 꺼낼 수도 있고, 관리실의 방송 장비나 정해진 시각에 켜지는 타이머처럼 건물에 원래 있던 설비를 쓸 수도 있고, 직원을 속여 수상한 상자를 대신 열게 할 수도 있다. 다만 건물 침입과 달리 컴퓨터에서는 공격자가 하는 거의 모든 일이 결국 코드 실행이어서 실행 기법은 다른 전술의 기법과 함께 쓰인다. 또 PowerShell이나 예약 작업처럼 관리자가 매일 쓰는 기능을 쓰면 실행 기록 하나만 보고는 정상 작업과 구별하기 어렵다.

이 글은 [초기 접근(Initial Access) 전술](/posts/tech/security/mitre-attack/initial-access)에 이어 매트릭스의 네 번째 열인 실행 전술을 다룬다. 수치는 ATT&CK v20.1(2026년 10월) 기준이다.

## 실행 전술의 범위

실행 전술은 코드를 돌리는 수단을 다루고, 그 코드로 무엇을 하는지는 다른 전술이 다룬다. ATT&CK는 악성 코드를 실행하는 기법이 네트워크 탐색이나 데이터 탈취 같은 더 큰 목표를 위해 다른 모든 전술의 기법과 흔히 짝지어 쓰인다고 설명한다. 원격 접근 도구로 PowerShell 스크립트를 돌려 다른 시스템을 찾는 경우, 스크립트를 돌리는 행동은 실행 전술에, 그 스크립트가 다른 시스템을 찾는 행동은 탐색(Discovery) 전술의 원격 시스템 탐색(Remote System Discovery) 기법에 속한다.

일부 실행 기법은 다른 전술에도 함께 속한다. 예약 작업(T1053)은 지속성·권한 상승에, BITS 작업(T1197)은 지속성·은닉에, 실행 흐름 가로채기(T1574)와 신뢰된 개발자 유틸리티 프록시 실행(T1127)은 은닉에, 소프트웨어 배포 도구(T1072)는 측면 이동에도 속한다. 예약 작업으로 코드를 한 번 돌리면 실행이고, 시스템이 시작될 때마다 다시 돌게 하면 지속성, 더 높은 권한의 계정으로 돌게 하면 권한 상승이 된다. 같은 행동이 목적에 따라 여러 전술로 분류되는 방식은 [MITRE ATT&CK 개요](/posts/tech/security/mitre-attack/overview)의 매트릭스 읽는 법에서 다룬다.

## 실행 기법의 구성

실행 전술에는 기법 22개와 하위 기법 44개가 있다. 하위 기법은 명령·스크립트 인터프리터(13개), 실행 흐름 가로채기(12개), 사용자 실행(5개), 예약 작업(5개), 시스템 서비스·프로세스 간 통신·신뢰된 개발자 유틸리티 프록시 실행(각 3개)에만 있다. 그림 1은 기법을 공격자가 무엇을 거쳐 코드를 돌리는지에 따라 다섯 묶음으로 정리한 것이다.

![실행 전술의 22개 기법을 인터프리터·API 4개, 사용자·클라이언트 3개, OS 기능 악용 6개, 관리·배포 도구 5개, 클라우드·파이프라인·AI 4개의 다섯 묶음으로 나눈 기법 지도](./assets/execution-techniques.svg)
*그림 1. 실행 전술의 기법 지도(ATT&CK v20.1)*

| 묶음 | 기법 | 내용 |
| --- | --- | --- |
| 인터프리터·API | T1059 명령·스크립트 인터프리터(Command and Scripting Interpreter) | PowerShell, 유닉스 셸, Python 같은 명령 해석기와 스크립트 언어로 명령·스크립트·바이너리를 실행 |
| | T1106 네이티브 API(Native API) | 프로세스·메모리·장치 같은 커널의 저수준 서비스를 부르는 운영체제 API를 직접 호출 |
| | T1129 공유 모듈(Shared Modules) | 윈도의 DLL이나 리눅스·macOS의 공유 객체(shared object)를 프로세스에 불러와 악성 코드를 실행 |
| | T1559 프로세스 간 통신(Inter-Process Communication) | COM(Component Object Model), DDE(Dynamic Data Exchange) 같은 프로세스 간 통신 기능으로 코드나 명령을 실행 |
| 사용자·클라이언트 | T1204 사용자 실행(User Execution) | 사회공학으로 사용자가 악성 파일이나 링크를 직접 열게 함 |
| | T1203 클라이언트 실행용 익스플로잇(Exploitation for Client Execution) | 웹 브라우저, 오피스 프로그램 같은 클라이언트 애플리케이션의 취약점으로 코드를 실행 |
| | T1674 입력 주입(Input Injection) | 키 입력을 흉내 내 명령 해석기를 띄우거나 스크립트를 입력 |
| OS 기능 악용 | T1047 WMI(Windows Management Instrumentation) | 윈도 관리 기반 구조인 WMI로 로컬·원격 시스템에서 명령을 실행 |
| | T1053 예약 작업(Scheduled Task/Job) | 작업 스케줄러, cron, systemd 타이머로 정해진 시각이나 시스템 시작 때 코드를 실행 |
| | T1569 시스템 서비스(System Services) | 서비스나 데몬을 만들거나 조작해 명령·프로그램을 실행 |
| | T1197 BITS 작업(BITS Jobs) | 윈도의 백그라운드 파일 전송 서비스(BITS) 작업으로 코드를 실행 |
| | T1127 신뢰된 개발자 유틸리티 프록시 실행(Trusted Developer Utilities Proxy Execution) | MSBuild처럼 정상 인증서로 서명된 개발 도구를 거쳐 악성 코드를 실행 |
| | T1574 실행 흐름 가로채기(Hijack Execution Flow) | 운영체제가 실행할 프로그램이나 라이브러리를 찾는 방식을 가로채 자기 코드를 실행 |
| 관리·배포 도구 | T1072 소프트웨어 배포 도구(Software Deployment Tools) | SCCM 같은 중앙 배포·구성 관리 도구로 여러 시스템에 명령을 실행 |
| | T1651 클라우드 관리 명령(Cloud Administration Command) | AWS Systems Manager, Azure RunCommand 같은 클라우드 관리 서비스로 가상 머신 안에서 명령을 실행 |
| | T1675 ESXi 관리 명령(ESXi Administration Command) | VMware Tools 데몬 같은 ESXi 관리 서비스로 게스트 가상 머신에서 명령을 실행 |
| | T1609 컨테이너 관리 명령(Container Administration Command) | Docker 데몬, Kubernetes API 서버, kubelet으로 컨테이너 안에서 명령을 실행 |
| | T1610 컨테이너 배포(Deploy Container) | 새 컨테이너를 배포해 악성 프로세스를 돌리거나 기존 방어 설정을 피함 |
| 클라우드·파이프라인·AI | T1648 서버리스 실행(Serverless Execution) | 클라우드의 서버리스 함수와 자동화 서비스로 임의 코드를 실행 |
| | T1677 오염된 파이프라인 실행(Poisoned Pipeline Execution) | CI/CD 설정 파일 등을 조작해 빌드 과정에 악성 코드를 넣음 |
| | T1698 간접 프롬프트 인젝션(Indirect Prompt Injection) | AI 시스템이 읽어 들일 웹 페이지·문서·메일에 악성 지시를 숨김 |
| | T1699 직접 프롬프트 인젝션(Direct Prompt Injection) | LLM의 사용자 인터페이스에 악성 프롬프트를 직접 입력 |

가장 최근에 추가된 실행 기법은 2026년 10월 v20에서 추가된 간접 프롬프트 인젝션(T1698)과 직접 프롬프트 인젝션(T1699)이다. 두 기법은 운영체제가 아니라 LLM(Large Language Model, 대규모 언어 모델)이 공격자의 지시를 따르게 만든다. ATT&CK는 에이전트나 코파일럿 같은 AI 시스템이 가져와 처리하는 웹 페이지, 문서, 메일, 티켓, 코드에 지시가 숨어 있으면 LLM이 쓸 수 있는 기능이 허가 없이 실행될 수 있다고 설명한다. 두 기법에 연결된 실행 방지(M1038) 완화책은 도구, API, 명령에 대한 권한 확인을 모델 밖에서 하고, 요청한 사용자나 에이전트 작업의 권한을 넘는 동작은 거부하라고 제시한다.

## 자주 기록된 실행 기법

ATT&CK v20.1 데이터에서 사용 그룹이 가장 많이 기록된 실행 기법은 명령·스크립트 인터프리터(126개 그룹), 사용자 실행(100개 그룹), 예약 작업(59개 그룹) 순이다. 명령·스크립트 인터프리터와 사용자 실행은 Enterprise 전체 기법 227개 가운데 사용 그룹 수가 1번째와 2번째로 많고, 초기 접근 전술의 피싱(99개 그룹)이 그다음이다.

### 명령·스크립트 인터프리터

명령·스크립트 인터프리터(Command and Scripting Interpreter, T1059)는 명령 해석기와 스크립트 언어로 명령, 스크립트, 바이너리를 실행하는 기법이다. 대부분의 시스템에는 명령줄 인터페이스와 스크립트 기능이 기본으로 들어 있다. 리눅스와 macOS에는 유닉스 셸이, 윈도에는 명령 프롬프트(Windows Command Shell)와 PowerShell이 있고, Python처럼 여러 운영체제에서 쓰는 인터프리터와 JavaScript, Visual Basic처럼 클라이언트 애플리케이션에 딸린 언어도 있다. 하위 기법은 PowerShell(T1059.001), 윈도 명령 셸(T1059.003), 유닉스 셸(T1059.004), Python(T1059.006)처럼 인터프리터 종류에 따라 13개로 나뉘고, 네트워크 장비 CLI, 클라우드 API, 하이퍼바이저 CLI, 컨테이너 CLI·API 같은 관리 인터페이스도 포함한다.

ATT&CK는 명령과 스크립트가 미끼 문서에 담겨 초기 접근 단계에서 전달되거나, 이미 연결된 명령 및 제어(C2, Command and Control) 서버에서 2차 페이로드로 내려받아진다고 설명한다. PowerShell은 `powershell.exe`를 띄우지 않고도 .NET의 `System.Management.Automation` 어셈블리를 거쳐 명령을 실행할 수 있다. ATT&CK의 PowerShell 탐지 전략도 `powershell.exe`를 직접 띄운 경우와 .NET 자동화를 거친 간접 실행을 함께 다룬다.

명령·스크립트 인터프리터의 탐지 전략은 인터프리터가 평소 관리 작업 시간대를 벗어나거나 평소와 다른 사용자 문맥에서 실행되는지 보고, 뒤따르는 인코딩·난독화된 인자나 2차 실행을 함께 살핀다. PowerShell이라면 인코딩된 명령, 평소와 다른 부모 프로세스, 의심스러운 모듈 로드, 그 뒤의 네트워크 연결이나 자식 프로세스 생성을 하나의 흐름으로 묶는다. ATT&CK가 제시하는 완화책은 다음과 같다.

| 완화책 | ATT&CK가 제시하는 조치 |
| --- | --- |
| M1042 기능·프로그램 비활성화·제거(Disable or Remove Feature or Program) | 쓰지 않는 셸과 인터프리터를 비활성화하거나 제거 |
| M1038 실행 방지(Execution Prevention) | 애플리케이션 제어를 적용하고, PowerShell 제한 언어 모드(Constrained Language Mode)로 `Add-Type`처럼 임의의 윈도 API나 파일을 실행하는 언어 요소를 제한 |
| M1045 코드 서명(Code Signing) | PowerShell 실행 정책을 서명된 스크립트만 실행하도록 설정 |
| M1026 특권 계정 관리(Privileged Account Management) | PowerShell 실행 정책을 관리자로 제한하고, JEA(Just Enough Administration)로 원격 PowerShell 세션에서 실행할 수 있는 명령을 제한 |

ATT&CK는 PowerShell 실행 정책이 환경 설정에 따라 우회될 수 있다는 점도 함께 적는다.

### 사용자 실행

사용자 실행(User Execution, T1204)은 사용자가 특정 행동을 하게 만들어 코드를 실행하는 기법이다. 사회공학으로 사용자가 악성 문서를 열거나 링크를 누르게 하는 방식이 대표적이며, ATT&CK는 이런 행동이 보통 피싱의 후속 행동으로 관찰된다고 설명한다. [초기 접근 전술의 피싱](/posts/tech/security/mitre-attack/initial-access)으로 받은 첨부 파일을 사용자가 여는 순간이 사용자 실행에 해당한다. 공유 폴더나 사용자 바탕화면에 파일을 두고 누군가 열기를 기다리는 것처럼 침입의 다른 단계에서도 쓰인다.

하위 기법은 악성 링크(T1204.001), 악성 파일(T1204.002), 악성 이미지(T1204.003), 악성 복사·붙여넣기(T1204.004), 악성 라이브러리(T1204.005)의 5개다. 악성 이미지는 AWS의 AMI나 Docker 이미지처럼 클라우드·컨테이너 이미지에 백도어를 심어 사용자가 그 이미지로 인스턴스나 컨테이너를 띄우게 하는 방식이고, 악성 라이브러리는 NPM, PyPI 같은 패키지 저장소에 올린 악성 패키지를 사용자가 설치하게 하는 방식이다.

악성 복사·붙여넣기(T1204.004)는 사용자가 직접 명령을 붙여 넣어 실행하게 만드는 하위 기법이다. ATT&CK는 오류를 고치거나 CAPTCHA를 통과하는 방법처럼 보이는 안내로 악성 코드를 복사해 붙여 넣게 하는 방식을 "ClickFix"라는 이름으로 소개한다. 악성 웹사이트나 피싱 메일의 첨부 파일이 가짜 오류 메시지를 띄우고, 터미널이나 윈도의 실행(Run) 대화 상자를 열어 명령을 붙여 넣으라고 안내하는 식이다. 사용자가 스스로 명령을 실행하므로 메일 필터링, 브라우저 샌드박스처럼 내려받은 악성 파일을 막도록 만든 방어 수단을 피해 갈 수 있다.

사용자 실행의 탐지 전략은 사용자 애플리케이션에서 시작되는 흐름을 네 단계로 묶는다.

1. 오피스, PDF 리더, 압축 프로그램, 브라우저 같은 사용자 애플리케이션에서 파일 열기나 링크 클릭이 기록된다.
2. 내려받은 파일이 다운로드·임시 폴더처럼 사용자가 쓸 수 있는 경로에 생기거나 압축이 풀린다.
3. 그 사용자 애플리케이션이 PowerShell, cmd, mshta, rundll32, msiexec 같은 LOLBins(Living Off the Land Binaries, 운영체제에 기본으로 들어 있어 공격에 쓰이는 도구)나 설치 프로그램을 자식 프로세스로 띄운다.
4. 같은 프로세스 계보에서 곧바로 외부로 HTTP(S), DNS, SMB 연결이 나간다.

완화책은 실행 자체를 막는 조치와 사용자에게 닿는 파일을 줄이는 조치로 나뉜다.

- **실행 막기**: 윈도의 공격 표면 감소(ASR, Attack Surface Reduction) 규칙으로 오피스 프로그램이 실행 파일을 디스크에 쓰지 못하게 하고, 보급도·사용 기간·신뢰 목록 기준을 충족하지 않는 실행 파일을 막는다(M1040). 애플리케이션 제어로 다른 파일로 위장한 실행 파일이 실행되지 않게 한다(M1038).
- **닿는 파일 줄이기**: `.scr`, `.exe`, `.pif`, `.cpl`처럼 알 수 없거나 쓰지 않는 파일 형식은 기본적으로 내려받지 못하게 하고(M1021), 개발자가 외부 저장소 대신 검증된 패키지만 둔 내부 저장소에서 라이브러리를 받게 한다(M1033). 사용자 교육으로 피싱과 의심스러운 동작을 알아보게 한다(M1017).

### 예약 작업

예약 작업(Scheduled Task/Job, T1053)은 운영체제의 작업 예약 기능으로 악성 코드를 처음 한 번 또는 반복해서 실행하는 기법이다. 주요 운영체제에는 정해진 날짜와 시각에 프로그램이나 스크립트를 실행하는 도구가 있고, 하위 기법은 그 도구에 따라 at(T1053.002), cron(T1053.003), 윈도 작업 스케줄러(T1053.005), systemd 타이머(T1053.006), 컨테이너 오케스트레이션 작업(T1053.007)으로 나뉜다. 원격 시스템에도 작업을 예약할 수 있는데, 보통 그 시스템의 관리자 그룹 같은 높은 권한이 필요하다.

윈도 작업 스케줄러에서는 작업을 숨길 수도 있다. ATT&CK는 SYSTEM 권한으로 예약 작업의 보안 설명자(SD, Security Descriptor) 레지스트리 값을 지우면 `schtasks /query`와 작업 스케줄러 화면에 그 작업이 보이지 않는다고 설명한다.

systemd 타이머는 확장자가 `.timer`인 유닛 파일로, 달력 기준 시각이나 어떤 시점에서 지난 시간에 맞춰 다른 유닛을 실행하며 리눅스에서 cron 대신 쓰인다. 타이머는 기본적으로 이름이 같은 서비스를 실행하고(`foo.timer`는 `foo.service`), 실행할 유닛은 `Unit=` 설정으로 바꿀 수 있다(systemd.timer(5)). ATT&CK는 관리자 권한 타이머가 `/etc/systemd/system/`과 `/usr/lib/systemd/system`에, 사용자 수준 타이머가 `~/.config/systemd/user/`에 저장된다고 설명한다. systemd 문서에 따르면 `/usr/lib/systemd/system`은 배포판 패키지 관리자가, `/etc/systemd/system`은 관리자가 유닛을 두는 경로다(systemd.unit(5)).

등록된 타이머가 무엇을 실행하는지는 `systemctl`로 확인할 수 있다. 다음은 우분투 26.04(systemd 259)에 기본으로 들어 있는 `logrotate.timer`를 조회한 결과다(2026-12-14 실행).

```bash
systemctl list-timers --all | grep -E 'UNIT|logrotate'
systemctl cat logrotate.timer | grep -E '^# /|OnCalendar'
systemctl cat logrotate.service | grep -E '^# /|ExecStart'
```

```text
NEXT                            LEFT LAST                              PASSED UNIT                           ACTIVATES
Tue 2026-12-15 00:42:29 KST      22h Mon 2026-12-14 00:39:55 KST 1h 13min ago logrotate.timer                logrotate.service
# /usr/lib/systemd/system/logrotate.timer
OnCalendar=daily
# /usr/lib/systemd/system/logrotate.service
ExecStart=/usr/sbin/logrotate /etc/logrotate.conf
```

`systemctl list-timers --all`은 타이머마다 다음 실행 시각(NEXT), 마지막 실행 시각(LAST), 실행할 유닛(ACTIVATES)을 보여 준다. `systemctl cat`은 유닛 파일의 내용을 출력하면서 파일 경로를 주석으로 먼저 보여 준다. `logrotate.timer`는 패키지가 설치하는 `/usr/lib/systemd/system/`에 있고, 매일(`daily`) `logrotate.service`를 실행하며, 그 서비스는 `/usr/sbin/logrotate`를 돌린다. 점검할 때는 같은 순서로 목록에 모르는 타이머가 있는지, 그 유닛 파일이 어디에 있는지, 짝이 되는 서비스의 `ExecStart`가 무엇을 돌리는지를 본다. 사용자 수준 타이머는 이 시스템 목록에 나오지 않으므로 각 사용자 계정에서 `systemctl --user list-timers --all`로 따로 확인한다. 유닛 파일의 구조는 [리눅스 서버의 systemd 서비스 관리와 auditd 감사 설정](/posts/tech/linux/linux-operations-monitoring-security)에서 다룬다.

ATT&CK의 systemd 타이머 탐지 전략은 시스템 디렉터리에서 `.timer`·`.service` 유닛 파일이 생기거나 바뀐 기록과, systemd(PID 1)가 평소와 다른 자식 프로세스를 띄운 기록을 묶어 보고, 그 프로세스가 root로 실행될 때를 특히 살핀다. cron이라면 root가 아닌 사용자나 평소와 다른 부모 프로세스가 crontab을 만들거나 고친 뒤 정해진 간격으로 흔치 않은 바이너리가 실행되는 흐름을 본다.

완화책은 예약할 수 있는 사람과 예약 작업 파일을 고칠 수 있는 사람을 줄이는 쪽이다. cron 사용 권한은 `/etc/cron.allow`와 `/etc/cron.deny`로 정하고, `systemctl`과 `systemd-run`은 필요한 사용자만 쓰게 한다(M1018). `.timer` 유닛 파일의 쓰기 권한은 서비스 관리가 필요한 특권 사용자로 제한한다(M1022). 윈도에서는 원격 시스템에 예약 작업을 만들 수 있는 사람을 승인된 관리자로 제한하고(M1018), 예약 작업이 SYSTEM 대신 인증된 계정 권한으로 실행되도록 설정한다(M1028).

## 실행을 탐지하고 줄이는 방법

실행을 탐지하는 기본 자료는 프로세스 생성 기록, 곧 어떤 프로세스가 어떤 인자로 어떤 자식 프로세스를 띄웠는지에 대한 기록이다. 명령·스크립트 인터프리터, 사용자 실행, 예약 작업의 탐지 전략은 모두 부모 프로세스(오피스 프로그램, systemd, 작업 스케줄러), 자식 프로세스, 명령줄 인자, 뒤따르는 네트워크 연결을 하나의 흐름으로 묶어 본다. 윈도 보안 로그에 명령줄 인자까지 남기려면 프로세스 만들기 감사(이벤트 4688)와 "프로세스 만들기 이벤트에 명령줄 포함" 정책을 함께 켜야 하며, 명령줄 포함 정책은 기본으로 꺼져 있다. 하위 범주별 설정은 [Windows Server 감사 정책 설정](/posts/tech/windows-server/windows-server-operations-monitoring-security)에서 다룬다.

실행할 수 있는 코드와 사람을 줄이는 완화책이 여러 실행 기법에 함께 연결된다. 실행 기법 22개에 가장 많이 연결된 완화책은 다음과 같다(ATT&CK v20.1, 연결된 기법 수 기준).

| 완화책 | 연결된 실행 기법 | 실행 전술에서의 조치 예 |
| --- | --- | --- |
| M1018 사용자 계정 관리(User Account Management) | 14개 | 원격 예약 작업 생성과 `systemctl` 사용을 필요한 사용자로 제한 |
| M1038 실행 방지(Execution Prevention) | 11개 | 애플리케이션 제어, PowerShell 제한 언어 모드 |
| M1026 특권 계정 관리(Privileged Account Management) | 10개 | PowerShell 실행 정책을 관리자로 제한, JEA |
| M1040 엔드포인트 행위 차단(Behavior Prevention on Endpoint) | 7개 | ASR 규칙으로 오피스 프로그램과 스크립트가 내려받은 실행 파일을 막음 |
| M1047 감사(Audit) | 5개 | 승인되지 않은 인터프리터 설치 점검, cron 일정 변경 검토 |

실행 방지(M1038)에 대해 ATT&CK는 AppLocker나 WDAC(Windows Defender Application Control)로 허용한 애플리케이션만 실행되게 하고, 리눅스에서는 SELinux나 AppArmor로 실행 정책을 정하라고 제시한다. 실행 방지는 명령·스크립트 인터프리터, 사용자 실행, 실행 흐름 가로채기, 공유 모듈, 프롬프트 인젝션 두 기법을 포함해 실행 기법 11개에 연결돼 있다.

## 정리

실행 전술은 공격자가 인터프리터, 사용자, 운영체제의 예약·서비스 기능, 관리 도구, AI 시스템을 거쳐 피해 시스템에서 자기 코드나 명령을 돌리는 행동이다.

| 항목 | 내용 |
| --- | --- |
| 전술 ID | TA0002 |
| 목표 | 시스템에서 악성 코드나 명령 실행 |
| 규모 | 기법 22개, 하위 기법 44개(v20.1) |
| 구분 | 인터프리터·API, 사용자·클라이언트, OS 기능 악용, 관리·배포 도구, 클라우드·파이프라인·AI |
| 자주 기록된 기법 | 명령·스크립트 인터프리터 T1059, 사용자 실행 T1204, 예약 작업 T1053 |
| 최근 추가 | 간접 프롬프트 인젝션 T1698, 직접 프롬프트 인젝션 T1699(v20) |
| 대응 | 애플리케이션 제어, 쓰지 않는 인터프리터 제거, ASR 규칙, 예약 작업 권한 제한, 부모·자식 프로세스 흐름을 묶은 탐지 |

코드를 한 번 돌린 공격자는 다음으로 재부팅이나 비밀번호 변경 뒤에도 접근이 끊기지 않게 만든다. 다음 글에서는 이 단계를 다루는 [지속성(Persistence) 전술](/posts/tech/security/mitre-attack/persistence)을 살펴본다.

## 출처

- [MITRE ATT&CK, Execution (TA0002)](https://attack.mitre.org/tactics/TA0002/) (확인 2026-12-14)
- [MITRE ATT&CK, Command and Scripting Interpreter (T1059)](https://attack.mitre.org/techniques/T1059/) (확인 2026-12-14)
- [MITRE ATT&CK, User Execution (T1204)](https://attack.mitre.org/techniques/T1204/) (확인 2026-12-14)
- [MITRE ATT&CK, Scheduled Task/Job (T1053)](https://attack.mitre.org/techniques/T1053/) (확인 2026-12-14)
- [MITRE ATT&CK, Updates - October 2026](https://attack.mitre.org/resources/updates/updates-october-2026/) (확인 2026-12-14)
- [systemd.timer(5)](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html) (확인 2026-12-14)
- [systemd.unit(5)](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html) (확인 2026-12-14)
- [Microsoft Learn, Command line process auditing](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/component-updates/command-line-process-auditing) (확인 2026-12-14)
