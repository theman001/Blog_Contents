---
title: "MITRE ATT&CK 지속성 전술(TA0003): 재부팅 뒤에도 접근을 유지하는 방법"
description: "MITRE ATT&CK 지속성(Persistence, TA0003) 전술의 22개 기법을 다섯 묶음으로 나눠 설명하고, 레지스트리 Run 키·웹 셸·윈도 서비스 같은 자동 실행 수단의 동작과 탐지 방법, 완화책을 정리한다."
date: "2026-12-15"
tags: ["security", "mitre-attack", "persistence", "web-shell", "threat-intelligence"]
author_type: "admin"
---

## 개요

지속성(Persistence, TA0003)은 재시작, 자격 증명 변경, 그 밖에 접근을 끊을 수 있는 일이 생겨도 공격자가 시스템 접근을 유지하는 MITRE ATT&CK® 전술이다. ATT&CK는 정상 코드를 바꾸거나 가로채는 것, 시작할 때 실행되는 코드를 추가하는 것처럼 발판을 유지하게 해 주는 모든 접근, 행동, 설정 변경을 이 전술에 넣는다.

지속성은 건물에 한 번 들어온 사람이 다음에도 들어올 수 있게 장치를 남기는 것과 비슷하다. 열쇠를 복사하거나, 직원 명부에 이름을 올리거나, 매일 아침 저절로 열리는 문을 하나 더 만들어 두는 식이다. 들어온 창문을 안에서 잠가 다른 침입자가 쓰지 못하게 하는 침입자도 있다. 다만 건물과 달리 컴퓨터에는 프로그램이 자동으로 실행되는 위치가 레지스트리, 시작 폴더, 서비스, 예약 작업, 브라우저 확장처럼 여러 곳이고, 정상 프로그램도 같은 위치를 쓴다.

이 글은 [실행(Execution) 전술](/posts/tech/security/mitre-attack/execution)에 이어 매트릭스의 다섯 번째 열인 지속성 전술을 다룬다. 수치는 ATT&CK v20.1(2026년 10월) 기준이다.

## 지속성 전술의 범위

지속성 전술은 한 번 얻은 접근을 잃지 않게 만드는 행동을 다룬다. 코드를 한 번 돌리는 것은 실행 전술이고, 그 코드가 재부팅 뒤에도 다시 돌게 만들거나 비밀번호가 바뀌어도 다시 들어올 수단을 남기는 것이 지속성 전술이다.

지속성 기법 22개 가운데 13개는 다른 전술에도 함께 속한다. 가장 많이 겹치는 전술은 권한 상승(Privilege Escalation)으로, 부팅·로그온 자동 실행(T1547), 예약 작업(T1053), 시스템 프로세스 생성·수정(T1543), 이벤트 트리거 실행(T1546), 유효한 계정(T1078), 계정 조작(T1098), 부팅·로그온 초기화 스크립트(T1037)의 7개가 두 전술에 모두 속한다. ATT&CK는 자동으로 실행되는 프로그램 가운데 일부가 높은 권한으로 돌기 때문에 공격자가 이를 권한 상승에도 쓸 수 있다고 설명한다. 윈도 서비스는 관리자 권한으로 만들지만 SYSTEM 권한으로 실행되는 것이 그 예다. 같은 행동이 목적에 따라 여러 전술로 분류되는 방식은 [MITRE ATT&CK 개요](/posts/tech/security/mitre-attack/overview)의 매트릭스 읽는 법에서 다룬다.

## 지속성 기법의 구성

지속성 전술에는 기법 22개와 하위 기법 91개가 있다. 하위 기법이 가장 많은 기법은 이벤트 트리거 실행(18개)과 부팅·로그온 자동 실행(14개)이다. 그림 1은 기법을 공격자가 무엇에 기대어 접근을 유지하는지에 따라 다섯 묶음으로 정리한 것이다.

![지속성 전술의 22개 기법을 부팅·로그온 시 자동 실행 4개, 예약·서비스·이벤트 4개, 계정·인증 5개, 소프트웨어·이미지 변조 6개, 원격 접근 유지 3개의 다섯 묶음으로 나눈 기법 지도](./assets/persistence-techniques.svg)
*그림 1. 지속성 전술의 기법 지도(ATT&CK v20.1)*

| 묶음 | 기법 | 내용 |
| --- | --- | --- |
| 부팅·로그온 시 자동 실행 | T1547 부팅·로그온 자동 실행(Boot or Logon Autostart Execution) | 레지스트리 Run 키, 시작 폴더, 커널 모듈처럼 부팅이나 로그온 때 프로그램을 자동으로 실행하는 설정을 이용 |
| | T1037 부팅·로그온 초기화 스크립트(Boot or Logon Initialization Scripts) | 로그온 스크립트, RC 스크립트처럼 부팅이나 로그온 때 자동으로 실행되는 스크립트를 이용 |
| | T1542 OS 이전 부팅(Pre-OS Boot) | BIOS·UEFI 같은 펌웨어나 부트 드라이버를 고쳐 운영체제보다 먼저 실행 |
| | T1653 전원 설정(Power Settings) | 절전, 재부팅, 종료를 막아 감염된 시스템이 계속 켜져 있게 함 |
| 예약·서비스·이벤트 | T1053 예약 작업(Scheduled Task/Job) | 시스템 시작 때나 정해진 일정에 따라 코드를 다시 실행 |
| | T1543 시스템 프로세스 생성·수정(Create or Modify System Process) | 윈도 서비스, systemd 서비스, macOS의 Launch Daemon·Launch Agent를 만들거나 고침 |
| | T1546 이벤트 트리거 실행(Event Triggered Execution) | 로그온이나 특정 프로그램 실행 같은 이벤트가 일어날 때 코드가 실행되게 함 |
| | T1197 BITS 작업(BITS Jobs) | 윈도의 백그라운드 파일 전송 서비스(BITS) 작업으로 코드를 계속 실행 |
| 계정·인증 | T1078 유효한 계정(Valid Accounts) | 기존 계정의 자격 증명으로 접근을 유지 |
| | T1098 계정 조작(Account Manipulation) | 자격 증명이나 권한 그룹을 바꿔 장악한 계정의 접근을 유지 |
| | T1136 계정 생성(Create Account) | 로컬·도메인·클라우드 계정을 새로 만들어 원격 접근 도구 없이도 다시 들어올 수단을 마련 |
| | T1556 인증 과정 수정(Modify Authentication Process) | LSASS, PAM 같은 인증 구성 요소를 고쳐 자격 증명을 빼내거나 인증을 우회 |
| | T1671 클라우드 애플리케이션 연동(Cloud Application Integration) | Microsoft 365, Google Workspace 같은 SaaS 환경에 OAuth 애플리케이션을 연동해 접근을 유지 |
| 소프트웨어·이미지 변조 | T1505 서버 소프트웨어 구성 요소(Server Software Component) | 웹 셸, IIS 구성 요소, SQL 저장 프로시저처럼 서버 애플리케이션의 확장 기능으로 악성 구성 요소를 설치 |
| | T1137 Office 애플리케이션 시작(Office Application Startup) | Office 템플릿 매크로, 추가 기능, Outlook 규칙처럼 Office 프로그램이 시작될 때 실행되는 기능을 이용 |
| | T1176 소프트웨어 확장(Software Extensions) | 웹 브라우저나 IDE(통합 개발 환경)에 악성 확장 기능을 설치 |
| | T1554 호스트 소프트웨어 바이너리 변조(Compromise Host Software Binary) | SSH 클라이언트, 메일 클라이언트처럼 시스템에 설치된 소프트웨어의 실행 파일을 고침 |
| | T1525 내부 이미지 이식(Implant Internal Image) | 피해 조직 환경의 클라우드·컨테이너 이미지에 악성 코드를 심음 |
| | T1112 레지스트리 수정(Modify Registry) | 윈도 레지스트리를 고쳐 다른 지속성 기법을 돕거나 설정을 바꿈 |
| 원격 접근 유지 | T1133 외부 원격 서비스(External Remote Services) | VPN, Citrix 같은 외부 접속 서비스로 계속 들어옴 |
| | T1205 트래픽 시그널링(Traffic Signaling) | 정해진 순서의 패킷 같은 신호를 받아야 포트를 열거나 기능을 실행해 열린 포트를 숨김 |
| | T1668 배타적 통제(Exclusive Control) | 들어온 취약점을 패치하거나 다른 악성코드를 지워 다른 공격자가 같은 시스템에 들어오지 못하게 함 |

가장 최근에 추가된 지속성 기법은 2025년 4월 v17에서 추가된 배타적 통제(T1668)와 클라우드 애플리케이션 연동(T1671)이다. ATT&CK는 클라우드 애플리케이션 연동에 대해, 공격자가 높은 권한의 계정으로 OAuth 애플리케이션에 동의를 해 두면 그 계정 접근을 잃어도 애플리케이션을 통해 데이터에 계속 접근할 수 있고, 경우에 따라 동의한 계정이 비활성화된 뒤에도 연동이 유효하게 남는다고 설명한다. 애플리케이션 액세스 토큰을 쓰면 다중 인증 요구도 거치지 않을 수 있다.

## 자주 기록된 지속성 기법

ATT&CK v20.1 데이터에서 사용 그룹이 가장 많이 기록된 지속성 기법은 유효한 계정(70개 그룹), 부팅·로그온 자동 실행(61개 그룹), 예약 작업(59개 그룹), 서버 소프트웨어 구성 요소(32개 그룹), 시스템 프로세스 생성·수정(31개 그룹) 순이다. 부팅·로그온 자동 실행은 Enterprise 전체 기법 227개 가운데 사용 그룹 수가 12번째로 많다.

유효한 계정은 [초기 접근 전술](/posts/tech/security/mitre-attack/initial-access)에서, 예약 작업은 [실행 전술](/posts/tech/security/mitre-attack/execution)에서 동작과 완화책을 다뤘다. 지속성에서 유효한 계정은 VPN, Outlook 웹 액세스, 원격 데스크톱 같은 외부 서비스에 계속 접근하는 데 쓰이고, 예약 작업은 시스템 시작 때나 정해진 일정에 맞춰 같은 코드를 다시 실행하는 데 쓰인다. 이 글에서는 나머지 세 기법인 부팅·로그온 자동 실행, 서버 소프트웨어 구성 요소, 시스템 프로세스 생성·수정을 다룬다. 세 기법 모두 기록이 한 하위 기법에 몰려 있다.

| 기법 | 사용 그룹 | 가장 많이 기록된 하위 기법 |
| --- | --- | --- |
| T1547 부팅·로그온 자동 실행 | 61개 | T1547.001 레지스트리 Run 키·시작 폴더(59개 그룹) |
| T1505 서버 소프트웨어 구성 요소 | 32개 | T1505.003 웹 셸(31개 그룹) |
| T1543 시스템 프로세스 생성·수정 | 31개 | T1543.003 윈도 서비스(26개 그룹) |

### 부팅·로그온 자동 실행

부팅·로그온 자동 실행(Boot or Logon Autostart Execution, T1547)은 시스템이 부팅되거나 사용자가 로그온할 때 프로그램이 자동으로 실행되도록 시스템 설정을 바꾸는 기법이다. 운영체제는 지정된 디렉터리에 놓인 프로그램이나, 윈도 레지스트리 같은 설정 저장소에 등록된 프로그램을 자동으로 실행하는 기능을 갖고 있고, 공격자는 여기에 자기 프로그램을 넣는다. 하위 기법은 14개로, 레지스트리 Run 키·시작 폴더(T1547.001), Winlogon 도우미 DLL(T1547.004), 커널 모듈·확장(T1547.006), XDG 자동 시작 항목(T1547.013)처럼 운영체제마다 다른 자동 실행 위치에 따라 나뉜다.

레지스트리 Run 키·시작 폴더(T1547.001)는 레지스트리의 Run 키에 프로그램을 등록하거나 시작 폴더에 프로그램을 넣어, 사용자가 로그온할 때 그 프로그램이 실행되게 하는 하위 기법이다. 윈도에는 다음 네 Run 키가 기본으로 있다.

- `HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Run`
- `HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\RunOnce`
- `HKEY_LOCAL_MACHINE\Software\Microsoft\Windows\CurrentVersion\Run`
- `HKEY_LOCAL_MACHINE\Software\Microsoft\Windows\CurrentVersion\RunOnce`

이렇게 실행된 프로그램은 로그온한 사용자의 권한으로 돈다. 시작 폴더는 사용자별 폴더(`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup`)와 어느 사용자가 로그온하든 확인하는 전체 사용자 폴더(`C:\ProgramData\Microsoft\Windows\Start Menu\Programs\StartUp`)가 있다.

ATT&CK는 레지스트리 Run 키·시작 폴더를 시스템 기능을 악용하는 방식이라 예방 통제로 쉽게 막을 수 없다고 적는다. 그래서 ATT&CK의 이 하위 기법 페이지에는 완화책 대신 탐지 전략만 있다. 탐지 전략은 Run 키나 시작 폴더 관련 키가 만들어지거나 바뀐 기록을 보고, 새롭거나 평소와 다른 실행 파일 경로나 스크립트가 등록됐는지, 그 뒤 표준이 아닌 디렉터리에서 프로세스가 실행되는지를 함께 본다.

리눅스 데스크톱에서 시작 폴더와 같은 역할을 하는 것이 XDG 자동 시작 항목(T1547.013)이다. 사용자의 데스크톱 환경이 로그인 때 불러오면 자동 시작 디렉터리의 `.desktop` 파일에 적힌 `Exec` 명령이 실행되며, 시스템 전체 항목은 `/etc/xdg/autostart`에, 사용자 항목은 `~/.config/autostart`에 있다. 다음은 우분투 26.04(dpkg 1.23.7)에서 시스템 전체 항목이 무엇을 실행하는지, 어느 패키지가 설치한 파일인지 조회한 결과다(2026-12-15 실행).

```bash
grep -H '^Exec=' /etc/xdg/autostart/*.desktop
dpkg -S /etc/xdg/autostart/*.desktop
```

```text
/etc/xdg/autostart/snap-userd-autostart.desktop:Exec=/usr/bin/snap userd --autostart
/etc/xdg/autostart/xdg-user-dirs.desktop:Exec=xdg-user-dirs-update
snapd: /etc/xdg/autostart/snap-userd-autostart.desktop
xdg-user-dirs: /etc/xdg/autostart/xdg-user-dirs.desktop
```

`grep`으로 뽑은 `Exec=` 줄은 로그인 때 실행될 명령이고, `dpkg -S`는 파일마다 그 파일을 설치한 패키지 이름(`snapd`, `xdg-user-dirs`)을 보여 준다. 어느 패키지에도 속하지 않은 파일이면 `dpkg-query: no path found matching pattern`이라는 메시지가 나온다. ATT&CK의 XDG 자동 시작 항목 탐지 전략도 악성 항목은 대개 `Exec` 경로가 수상하거나 이름이 이상하고, 설치된 패키지와 연결되지 않는다고 설명한다. 사용자 항목은 각 사용자의 `~/.config/autostart`를 따로 확인하며, 이 시스템에는 그 디렉터리가 없었다.

### 서버 소프트웨어 구성 요소

서버 소프트웨어 구성 요소(Server Software Component, T1505)는 서버 애플리케이션이 제공하는 정상 확장 기능으로 악성 구성 요소를 설치해 접근을 유지하는 기법이다. 기업용 서버 애플리케이션에는 개발자가 기능을 넓히는 소프트웨어나 스크립트를 쓰고 설치할 수 있는 기능이 있고, 공격자는 같은 기능으로 악성 구성 요소를 넣는다. 하위 기법은 SQL 저장 프로시저(T1505.001), 메일 서버의 전송 에이전트(T1505.002), 웹 셸(T1505.003), IIS 구성 요소(T1505.004), 터미널 서비스 DLL(T1505.005), vSphere 설치 번들(T1505.006)의 6개다.

웹 셸(Web Shell, T1505.003)은 외부에서 접근할 수 있는 웹 서버에 올려 두는 웹 스크립트로, 공격자는 이것을 그 웹 서버를 거쳐 내부 네트워크로 들어가는 관문으로 쓴다. 웹 셸은 실행할 수 있는 기능 묶음이나 웹 서버가 돌아가는 시스템의 명령줄 인터페이스를 제공하고, 서버 쪽 스크립트와 별도로 그 웹 서버와 통신하는 클라이언트 프로그램을 쓰기도 한다.

웹 셸 탐지 전략은 웹 디렉터리에 예상하지 못한 파일이 생긴 뒤 웹 서버 프로세스(예: IIS의 `w3wp.exe`)가 `cmd.exe`나 `powershell.exe` 같은 셸·스크립트 인터프리터를 띄우는 흐름을 본다. 웹 서버 프로세스가 셸을 띄우는 신호는 초기 접근 전술의 공개 애플리케이션 익스플로잇(T1190) 탐지에도 쓰인다. ATT&CK가 제시하는 완화책은 웹 디렉터리를 고칠 수 있는 계정을 최소 권한 원칙에 따라 제한하고(M1018), 웹 셸에 악용될 수 있는 PHP의 `eval()` 같은 함수를 비활성화하는 것이다(M1042). 서버 구성 요소 전반에 대해서는 구성 요소 바이너리가 정상 개발사의 서명을 갖췄는지 확인하고(M1045), 중요한 서비스의 구성 요소를 정기적으로 점검해 예상하지 못한 변경을 찾으라고 제시한다(M1047).

### 시스템 프로세스 생성·수정

시스템 프로세스 생성·수정(Create or Modify System Process, T1543)은 시스템 수준 프로세스를 새로 만들거나 고쳐 악성 페이로드를 반복 실행하는 기법이다. 운영체제는 부팅할 때 백그라운드 기능을 맡는 프로세스를 시작하는데, 윈도와 리눅스에서는 이를 서비스라고 부르고 macOS에서는 launchd가 Launch Daemon과 Launch Agent를 실행한다. 하위 기법은 Launch Agent(T1543.001), systemd 서비스(T1543.002), 윈도 서비스(T1543.003), Launch Daemon(T1543.004), 컨테이너 서비스(T1543.005)의 5개다.

윈도 서비스(T1543.003)의 실행 파일 경로 같은 설정은 레지스트리에 저장되고, 공격자는 `sc.exe` 같은 시스템 유틸리티, 레지스트리 직접 수정, 윈도 API로 서비스를 만들거나 고친다. ATT&CK는 서비스로 악성 드라이버를 설치하는 경우도 설명한다. 정상 서명이 있지만 취약한 드라이버를 올리는 방식은 BYOVD(Bring Your Own Vulnerable Driver)라고 부른다. 또 `sc sdset` 명령으로 서비스 권한을 SDDL(Security Descriptor Definition Language)로 바꾸면 `Get-Service`, `sc query`, `services.exe` 같은 일반적인 서비스 조회 방법에서 그 서비스가 보이지 않을 수 있다.

윈도 서비스 탐지 전략은 `sc.exe`나 `powershell.exe`로 서비스를 만들거나 고친 기록, `HKLM\System\CurrentControlSet\Services` 아래 레지스트리 변경, 서명이 없거나 경로가 평소와 다른 바이너리가 SYSTEM 권한으로 실행되는 기록을 묶어 보고, 드물게 나타나는 서비스 이름도 함께 살핀다. 완화책은 다음과 같다.

| 완화책 | ATT&CK가 제시하는 조치 |
| --- | --- |
| M1018 사용자 계정 관리(User Account Management) | 서비스 변경과 서비스 설정은 승인된 관리자만 다루도록 권한을 제한 |
| M1028 운영체제 설정(Operating System Configuration) | 드라이버 서명 강제(Driver Signature Enforcement)를 켜서 서명 없는 드라이버 설치를 막음 |
| M1040 엔드포인트 행위 차단(Behavior Prevention on Endpoint) | ASR(Attack Surface Reduction, 공격 표면 감소) 규칙으로 애플리케이션이 서명된 취약 드라이버를 시스템에 쓰지 못하게 하고, Microsoft 취약 드라이버 차단 목록을 켬 |
| M1045 코드 서명(Code Signing) | 정상적으로 서명된 서비스 드라이버만 등록·실행되게 함 |

## 지속성을 탐지하고 줄이는 방법

지속성 기법은 레지스트리 값, 파일, 서비스, 계정처럼 시스템에 무언가를 남기므로, 탐지는 자동 실행 위치의 변경 기록을 평소 상태와 비교하는 데서 시작한다. 레지스트리 Run 키·시작 폴더, XDG 자동 시작 항목, 웹 셸, 윈도 서비스의 탐지 전략은 모두 레지스트리 키나 파일이 새로 생기거나 바뀐 기록을 출발점으로 삼고, 그 뒤에 이어지는 프로세스 실행을 함께 본다.

지속성 전술의 정의에 자격 증명 변경까지 견디는 접근이 들어 있다는 점은 침해 대응에도 영향을 준다. 계정 비밀번호만 바꾸면 그 계정의 SSH `authorized_keys`에 추가된 공개 키(T1098.004), 웹 서버에 남은 웹 셸, 동의가 끝난 OAuth 애플리케이션 연동(T1671)으로 남긴 접근은 그대로 유지된다. SSH 키 로그인은 비밀번호를 쓰지 않기 때문이다.

지속성 기법 22개에 가장 많이 연결된 완화책은 다음과 같다(ATT&CK v20.1, 연결된 기법 수 기준).

| 완화책 | 연결된 지속성 기법 | 지속성 전술에서의 조치 예 |
| --- | --- | --- |
| M1026 특권 계정 관리(Privileged Account Management) | 11개 | 다른 계정을 만들 수 있는 계정 수를 제한하고, 도메인 관리자 계정을 일상 업무에 쓰지 않음 |
| M1047 감사(Audit) | 10개 | 중요한 서비스의 구성 요소를 정기적으로 점검하고, 서비스를 악용할 수 있는 권한 설정을 찾아 고침 |
| M1018 사용자 계정 관리(User Account Management) | 9개 | 서비스 설정, 웹 디렉터리, XDG 자동 시작 항목을 고칠 수 있는 계정을 제한 |
| M1042 기능·프로그램 비활성화·제거(Disable or Remove Feature or Program) | 8개 | 쓰지 않는 서버 구성 요소와 SSH를 끄고, PHP `eval()` 같은 함수를 비활성화 |
| M1028 운영체제 설정(Operating System Configuration) | 8개 | 드라이버 서명 강제를 켜고, 도메인 컨트롤러에 보안 설정을 적용 |

## 정리

지속성 전술은 공격자가 자동 실행 설정, 서비스, 계정, 서버 구성 요소 같은 장치를 남겨 재부팅이나 비밀번호 변경 뒤에도 피해 시스템 접근을 유지하는 행동이다.

| 항목 | 내용 |
| --- | --- |
| 전술 ID | TA0003 |
| 목표 | 재시작, 자격 증명 변경 같은 중단을 넘어 발판 유지 |
| 규모 | 기법 22개, 하위 기법 91개(v20.1) |
| 구분 | 부팅·로그온 시 자동 실행, 예약·서비스·이벤트, 계정·인증, 소프트웨어·이미지 변조, 원격 접근 유지 |
| 자주 기록된 기법 | 유효한 계정 T1078, 부팅·로그온 자동 실행 T1547, 예약 작업 T1053 |
| 최근 추가 | 배타적 통제 T1668, 클라우드 애플리케이션 연동 T1671(v17) |
| 대응 | 자동 실행 위치의 변경 기록 탐지, 서비스·웹 디렉터리 쓰기 권한 제한, 드라이버 서명 강제, 침해 대응 시 키·웹 셸·OAuth 연동까지 점검 |

지속성 기법 가운데 7개가 권한 상승 전술에도 속하는 것처럼, 자리를 잡은 공격자는 다음으로 더 높은 권한을 노린다. 다음 글에서는 이 단계를 다루는 [권한 상승(Privilege Escalation) 전술](/posts/tech/security/mitre-attack/privilege-escalation)을 살펴본다.

## 출처

- [MITRE ATT&CK, Persistence (TA0003)](https://attack.mitre.org/tactics/TA0003/) (확인 2026-12-15)
- [MITRE ATT&CK, Boot or Logon Autostart Execution: Registry Run Keys / Startup Folder (T1547.001)](https://attack.mitre.org/techniques/T1547/001/) (확인 2026-12-15)
- [MITRE ATT&CK, Boot or Logon Autostart Execution: XDG Autostart Entries (T1547.013)](https://attack.mitre.org/techniques/T1547/013/) (확인 2026-12-15)
- [MITRE ATT&CK, Server Software Component: Web Shell (T1505.003)](https://attack.mitre.org/techniques/T1505/003/) (확인 2026-12-15)
- [MITRE ATT&CK, Create or Modify System Process: Windows Service (T1543.003)](https://attack.mitre.org/techniques/T1543/003/) (확인 2026-12-15)
- [MITRE ATT&CK, Cloud Application Integration (T1671)](https://attack.mitre.org/techniques/T1671/) (확인 2026-12-15)
- [MITRE ATT&CK, Updates - April 2025](https://attack.mitre.org/resources/updates/updates-april-2025/) (확인 2026-12-15)
- [dpkg-query(1)](https://manpages.debian.org/unstable/dpkg/dpkg-query.1.en.html) (확인 2026-12-15)
