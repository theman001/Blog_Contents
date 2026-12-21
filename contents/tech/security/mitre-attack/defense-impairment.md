---
title: "MITRE ATT&CK 방어 무력화 전술(TA0112): 보안 도구와 로그를 끄는 방법"
description: "MITRE ATT&CK 방어 무력화(Defense Impairment, TA0112) 전술의 18개 기법을 네 묶음으로 나눠 설명하고, 보안 도구·로그 끄기, 신뢰 제어 무력화, 방화벽 변경, 명령 기록 차단의 동작과 탐지 방법, 완화책을 정리한다."
date: "2026-12-18"
tags: ["security", "mitre-attack", "defense-impairment", "defense-evasion", "threat-intelligence"]
author_type: "admin"
---

## 개요

방어 무력화(Defense Impairment, TA0112)는 공격자가 보안 메커니즘, 파이프라인, 도구를 망가뜨려 방어자가 상황을 보거나 믿을 수 없게 만드는 MITRE ATT&CK® 전술이다. ATT&CK는 이 전술의 기법이 보안 통제와 모니터링 장치의 효과와 신뢰성을 떨어뜨리거나 끄거나 약하게 만들며, 방어 시스템에 직접 손을 대는 것이 특징이라고 설명한다. 목표는 방어자가 공격 활동을 탐지하고 해석하고 대응하는 능력을 줄이는 것이다.

방어 무력화는 건물에 들어온 침입자가 CCTV 전원을 뽑고, 녹화본을 지우고, 경비실 모니터에는 평소 화면을 띄워 두는 것과 비슷하다. 은닉 전술이 CCTV를 그대로 두고 그 앞을 직원처럼 지나가는 것이라면, 방어 무력화는 CCTV 자체를 건드린다. 다만 건물의 CCTV는 침입 대상과 떨어진 별도 장비지만, 컴퓨터의 보안 도구와 로그는 공격자가 장악한 바로 그 시스템 위에서 돈다. 관리자 권한을 얻은 공격자는 관리자가 쓰는 것과 같은 명령으로 보안 서비스를 멈추고 설정을 바꿀 수 있다.

이 글은 [은닉(Stealth) 전술](/posts/tech/security/mitre-attack/stealth)에 이어 매트릭스의 여덟 번째 열인 방어 무력화 전술을 다룬다. 수치는 ATT&CK v20.1(2026년 10월) 기준이다.

## 방어 무력화 전술의 범위

방어 무력화 전술은 2026년 4월 v19에서 방어 회피(Defense Evasion) 전술이 은닉(TA0005)과 방어 무력화로 나뉘면서 새 ID TA0112를 받아 생겼다. 두 전술을 가르는 기준은 보안 장치에 직접 손을 대는지다. 은닉은 보안 장치를 그대로 두고 그 눈을 피하고, 방어 무력화는 보안 도구, 로그, 방화벽, 신뢰 검사를 끄거나 바꾼다. 분리 배경과 옛 번호를 새 번호로 바꾸는 대조표(crosswalk)는 [MITRE ATT&CK 개요의 v19 전술 분리 설명](/posts/tech/security/mitre-attack/overview)에서 다룬다.

방어 무력화 기법 18개 가운데 6개(T1685~T1690)는 v19에서 새 번호로 만들어졌고, 그 가운데 5개는 v18까지 방어 회피 전술에 있던 Impair Defenses(T1562) 기법과 그 하위 기법을 다시 묶은 것이다. ATT&CK 데이터의 대체 관계를 보면 T1562 자체는 도구 비활성화·수정(Disable or Modify Tools, T1685)으로, 방화벽을 끄는 T1562.004는 시스템 방화벽 비활성화·수정(T1686)으로, 명령 기록을 방해하는 T1562.003은 명령 기록 차단(T1690)으로, 안전 모드 부팅(T1562.009)과 다운그레이드 공격(T1562.010)은 T1688과 T1689로 옮겨졌다. 방어 무력화용 익스플로잇(T1687)만 옮겨 온 옛 번호가 없다.

같은 "흔적 지우기"라도 두 전술로 갈린다. 윈도 이벤트 로그 지우기와 리눅스·macOS 시스템 로그 지우기는 v19에서 은닉의 흔적 제거(T1070) 아래를 떠나 도구 비활성화·수정 아래 하위 기법(T1685.005, T1685.006)이 됐다. 명령 기록도 이미 남은 기록을 지우면 은닉의 명령 기록 지우기(T1070.003)이고, 처음부터 기록되지 않게 막으면 방어 무력화의 명령 기록 차단(T1690)이다.

방어 무력화 기법 18개 가운데 다른 전술에도 속하는 기법은 3개다. 레지스트리 수정(T1112)은 지속성, 인증 과정 수정(T1556)은 지속성과 자격 증명 접근, 도메인·테넌트 정책 수정(T1484)은 권한 상승 전술에도 속한다. 도메인·테넌트 정책 수정은 [권한 상승 전술](/posts/tech/security/mitre-attack/privilege-escalation)에서 다뤘다.

## 방어 무력화 기법의 구성

방어 무력화 전술에는 기법 18개와 하위 기법 39개가 있다. 그림 1은 기법을 무엇을 무력화하는지에 따라 네 묶음으로 정리한 것이다.

![방어 무력화 전술의 18개 기법을 보안 도구·로그 5개, 신뢰·인증 체계 5개, 설정·권한 변경 3개, 클라우드·네트워크 장비 5개의 네 묶음으로 나눈 기법 지도](./assets/defense-impairment-techniques.svg)
*그림 1. 방어 무력화 전술의 기법 지도(ATT&CK v20.1)*

| 묶음 | 기법 | 무력화하는 방식 |
| --- | --- | --- |
| 보안 도구·로그 | T1685 도구 비활성화·수정, T1686 시스템 방화벽 비활성화·수정, T1690 명령 기록 차단, T1688 안전 모드 부팅, T1687 방어 무력화용 익스플로잇 | 보안 도구·방화벽·로그·명령 기록을 끄거나 설정을 바꿔 감시와 차단을 멈춤 |
| 신뢰·인증 체계 | T1553 신뢰 제어 무력화, T1556 인증 과정 수정, T1207 비인가 도메인 컨트롤러, T1484 도메인·테넌트 정책 수정, T1689 다운그레이드 공격 | 서명·인증서·인증·도메인 정책처럼 무엇을 믿을지 정하는 장치를 속이거나 바꾸고, 보안 기능이 없는 이전 버전으로 낮춤 |
| 설정·권한 변경 | T1112 레지스트리 수정, T1222 파일·디렉터리 권한 수정, T1647 plist 파일 수정 | 레지스트리, 파일 권한, macOS 설정 파일을 고쳐 다른 기법이 통하게 함 |
| 클라우드·네트워크 장비 | T1578 클라우드 컴퓨팅 인프라 수정, T1666 클라우드 리소스 계층 수정, T1599 네트워크 경계 연결, T1600 암호화 약화, T1601 시스템 이미지 수정 | 클라우드 인스턴스·계정 구조나 라우터·방화벽 장비의 설정과 운영체제를 바꿔 경계와 암호화를 약하게 만듦 |

v19에서 옮겨 온 번호 없이 처음 생긴 방어 무력화용 익스플로잇(Exploitation for Defense Impairment, T1687)은 보안 소프트웨어나 방어 구성 요소의 취약점을 악용해 방어 기능을 떨어뜨리거나 끄는 기법이다. 안전 모드 부팅(Safe Mode Boot, T1688)은 윈도를 최소한의 드라이버와 서비스로 시작하는 안전 모드에서 EDR(Endpoint Detection and Response, 엔드포인트 탐지·대응) 같은 서드파티 보안 소프트웨어가 시작되지 않을 수 있다는 점을 악용한다. 다운그레이드 공격(Downgrade Attack, T1689)은 스크립트 내용을 기록하는 스크립트 블록 로깅(Script Block Logging)이 없는 이전 버전의 PowerShell을 실행하는 것처럼, 보안 기능이 없는 이전 버전으로 시스템을 쓰게 만든다. 2026년 10월 v20에서는 도구 비활성화·수정 아래에 자율 방어 무력화(Impair Autonomous Defenses, T1685.007) 하위 기법이 추가됐다.

## 자주 기록된 방어 무력화 기법

ATT&CK v20.1 데이터에서 사용 그룹이 가장 많이 기록된 방어 무력화 기법은 도구 비활성화·수정(45개 그룹), 신뢰 제어 무력화(33개 그룹), 레지스트리 수정(29개 그룹), 시스템 방화벽 비활성화·수정(19개 그룹) 순이다. 레지스트리 수정은 ATT&CK 설명대로 다른 여러 기법을 돕는 수단이라, 이 글에서는 이벤트 로그와 방화벽을 레지스트리로 바꾸는 예에서 함께 다룬다. 마지막으로 은닉 전술의 명령 기록 지우기와 짝을 이루는 명령 기록 차단(4개 그룹)을 다룬다.

| 기법 | 사용 그룹 | 하위 기법 수 | 가장 많이 기록된 하위 기법 |
| --- | --- | --- | --- |
| T1685 도구 비활성화·수정 | 45개 | 7개 | 윈도 이벤트 로그 지우기 T1685.005(14개 그룹), 리눅스·macOS 시스템 로그 지우기 T1685.006(4개 그룹) |
| T1553 신뢰 제어 무력화 | 33개 | 6개 | 코드 서명 T1553.002(28개 그룹), MOTW(Mark-of-the-Web) 우회 T1553.005(3개 그룹) |
| T1686 시스템 방화벽 비활성화·수정 | 19개 | 3개 | 윈도 호스트 방화벽 T1686.003(6개 그룹), 네트워크 장비 방화벽 T1686.002(2개 그룹) |
| T1690 명령 기록 차단 | 4개 | 없음 | 해당 없음 |

### 도구 비활성화·수정

도구 비활성화·수정(Disable or Modify Tools, T1685)은 EDR, 침입 탐지 시스템(IDS, Intrusion Detection System), 백신, 로깅 에이전트, 센서 같은 보안 도구를 끄거나 성능을 떨어뜨리거나 조작해 방어자의 가시성을 줄이는 기법이다. ATT&CK는 서비스 중지, 프로세스 종료, 도구 설정 파일과 레지스트리 키 수정·삭제, 도구 업데이트 차단을 예로 들고, ETW(Event Tracing for Windows) 같은 센서를 끄거나 다른 곳으로 돌리는 것, 이벤트 로그 설정을 바꾸는 것, SIEM(Security Information and Event Management, 보안 정보·이벤트 관리) 수집 같은 로그 전달 경로를 방해하는 것도 여기에 넣는다. 정상 드라이버를 악용해 보안 도구를 멈추게 하는 방식도 있으며, 서명은 정상이지만 취약한 드라이버를 가져와 쓰는 BYOVD(Bring Your Own Vulnerable Driver)는 [권한 상승 전술의 권한 상승용 익스플로잇 설명](/posts/tech/security/mitre-attack/privilege-escalation)에서 다뤘다.

하위 기법은 7개로, 무엇을 끄거나 바꾸는지에 따라 나뉜다.

| 하위 기법 | 하는 일 |
| --- | --- |
| T1685.001 윈도 이벤트 로그 비활성화·수정 | EventLog 서비스를 멈추거나 감사 정책을 바꿔 기록 자체를 줄임 |
| T1685.002 클라우드 로그 비활성화·수정 | AWS CloudTrail 같은 클라우드 감사 로그 수집을 끄거나 바꿈 |
| T1685.003 도구 UI 수정·위조 | 보안 도구가 꺼진 상태에서도 화면에는 정상 상태를 표시 |
| T1685.004 리눅스 감사 시스템 로그 비활성화·수정 | auditd를 멈추거나 감사 규칙 파일 `/etc/audit/audit.rules`를 고침 |
| T1685.005 윈도 이벤트 로그 지우기 | System, Application, Security 로그를 지움 |
| T1685.006 리눅스·macOS 시스템 로그 지우기 | `/var/log` 아래 로그 파일을 지움 |
| T1685.007 자율 방어 무력화 | LLM(Large Language Model, 대규모 언어 모델) 기반 분석이 악성 코드 분석을 중단하거나 경보를 내지 않게 만듦 |

윈도 이벤트 로그 지우기(Clear Windows Event Logs, T1685.005)는 하위 기법 가운데 사용 그룹이 가장 많이 기록됐다(14개 그룹). 관리자 권한이 있으면 `wevtutil cl security` 같은 명령으로 로그를 지울 수 있고, 이벤트 뷰어나 PowerShell을 쓰거나 `C:\Windows\System32\winevt\logs\` 아래 로그 파일을 직접 지우기도 한다. 로그를 지우는 행동도 기록을 남긴다. 윈도는 보안 로그가 지워지면 이벤트 ID 1102(감사 로그가 지워짐)를 남기고(Microsoft 문서), ATT&CK의 탐지 전략은 권한을 높인 뒤 `wevtutil`, PowerShell, `.evtx` 파일 직접 삭제로 로그를 지우는 행동의 흐름을 찾는다. 로그를 지우는 대신 처음부터 쌓이지 않게 할 수도 있다. EventLog 서비스는 `sc config eventlog start=disabled`로 시작 유형을 바꾼 뒤 서비스를 멈춰 끌 수 있고, 레지스트리 `HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\EventLog`의 `Start` 값을 바꾼 뒤 재부팅해 끌 수도 있다(T1685.001). 레지스트리 수정(T1112)이 다른 기법의 수단으로 쓰이는 예다.

v20에서 추가된 자율 방어 무력화(T1685.007)는 보안 분석에 쓰이는 LLM을 겨냥한다. ATT&CK는 공격자가 간접 프롬프트 인젝션 같은 방법으로 LLM이 악성 코드나 활동을 분석하는 기능을 방해한다고 설명하고, 악성 코드 안에 LLM 프롬프트 형식을 흉내 낸 가짜 시스템 메시지를 넣어 LLM이 오류가 났다고 믿고 분석을 중단하거나 줄이게 하는 경우를 예로 든다. 간접 프롬프트 인젝션은 [실행 전술의 프롬프트 인젝션 설명](/posts/tech/security/mitre-attack/execution)에서 다뤘다. 자율 방어 무력화의 완화책은 분석 대상의 내용이 분석 흐름을 직접 제어하거나 분석을 끝내지 못하게 하고(M1038), 분석 상태와 종료 이유를 남겨 중간에 끝난 분석을 따로 검토할 수 있게 하는 것(M1047)이다.

도구 비활성화·수정의 탐지 전략은 보안 도구 프로세스 종료, 서비스 중지, Sysmon 레지스트리 키 변경, 예외 목록 조작을 찾고, 있어야 할 텔레메트리가 사라지는 것 자체도 신호로 본다. 리눅스에서는 EDR, auditd, rsyslog, journald 같은 에이전트를 겨냥한 `kill`·`systemctl` 명령과, 특권 셸이 실행된 뒤 로그가 갑자기 끊기는 것을 본다. ATT&CK의 완화책은 EDR이나 모니터링 에이전트가 있어야 할 모든 호스트가 중앙 콘솔에 보고하는지, 예상치 못한 예외 경로가 추가되지 않았는지 정기적으로 확인하는 것(M1047)과, 보안 서비스를 끄거나 방해하지 못하게 사용자·파일·레지스트리 권한을 제한하는 것(M1018, M1022, M1024)이다. 로그 지우기에 대해서는 이벤트를 로그 서버로 자동 전달해 로컬에 머무는 시간을 줄이라고 제시한다(M1029).

### 신뢰 제어 무력화

신뢰 제어 무력화(Subvert Trust Controls, T1553)는 신뢰하지 않는 활동을 경고하거나 신뢰하지 않는 프로그램의 실행을 막는 보안 통제를 무력화하는 기법이다. 운영체제와 보안 제품은 유효한 코드 서명 인증서로 서명된 프로그램의 실행을 허용하거나, 인터넷에서 받은 파일에 경고를 띄우거나, 신뢰하지 않는 사이트에 연결할 때 경고하는 식으로 무엇을 믿을지 판단한다. 신뢰 제어 무력화는 이 판단 기준을 속이거나 바꾼다.

하위 기법 가운데 가장 많이 기록된 코드 서명(Code Signing, T1553.002, 28개 그룹)은 공격자가 코드 서명 인증서를 만들거나 구하거나 훔쳐 악성 코드에 서명하는 하위 기법이다. 은닉 전술의 위장(T1036) 아래 있는 잘못된 코드 서명(Invalid Code Signature, T1036.001)과 달리 결과가 유효한 서명이어서, 서명된 코드만 실행하게 하는 보안 정책을 통과할 수 있다. ATT&CK는 처음 실행할 때 서명을 검증하는 방식이 윈도와 macOS에서 쓰이고, 리눅스에서는 플랫폼이 분산돼 있어 쓰이지 않는다고 설명한다.

MOTW 우회(Mark-of-the-Web Bypass, T1553.005)는 윈도가 인터넷에서 받은 파일에 붙이는 표시인 MOTW를 피하는 하위 기법이다. 윈도는 MOTW를 NTFS 대체 데이터 스트림 `Zone.Identifier`에 기록하고, MOTW가 붙은 Office 문서는 제한된 보기(Protected View)로 열며 실행 파일은 SmartScreen 검사를 거치게 한다. 공격자는 압축 파일이나 `.iso`, `.vhd` 같은 디스크 이미지에 페이로드를 담는다. 컨테이너 파일 자체에는 MOTW가 붙어도, 압축을 풀거나 마운트한 안쪽 파일에는 MOTW가 이어지지 않을 수 있다.

루트 인증서 설치(Install Root Certificate, T1553.004)는 장악한 시스템에 루트 인증서를 설치해, 공격자가 제어하는 웹 서버에 접속할 때 경고가 뜨지 않게 하는 하위 기법이다. 루트 인증서가 설치되면 시스템은 그 루트가 서명한 인증서 체인을 믿는다. ATT&CK는 정상 사이트를 흉내 낸 공격자의 HTTPS 서버에서 로그인 정보를 수집할 때 보안 경고를 없애려고 이 하위 기법이 쓰였다고 설명하고, 윈도의 `certutil -addstore -f -user ROOT` 명령과 macOS의 `security add-trusted-cert` 명령을 쓴 사례를 든다. 탐지 전략은 시스템 인증서 저장소에 예상치 못한 인증서가 추가되거나 인증서를 신뢰 저장소에 넣는 명령이 실행되는지 본다.

우분투에서는 `update-ca-certificates`가 시스템 인증서 저장소를 관리한다. 이 명령은 `/etc/ca-certificates.conf`에 적힌 `/usr/share/ca-certificates` 아래 인증서와 `/usr/local/share/ca-certificates` 아래의 모든 `.crt` 파일을 신뢰 대상으로 삼아 묶음 파일 `/etc/ssl/certs/ca-certificates.crt`를 만든다(update-ca-certificates(8)). 다음은 우분투 26.04(ca-certificates 20261130ubuntu0.26.04.1)에서 따로 추가된 인증서가 있는지 확인한 결과다(2026-12-18 실행).

```bash
ls -A /usr/local/share/ca-certificates | wc -l
ls /usr/share/ca-certificates/mozilla | wc -l
grep -c 'BEGIN CERTIFICATE' /etc/ssl/certs/ca-certificates.crt
```

```text
0
112
112
```

첫 줄은 직접 추가한 인증서를 두는 디렉터리의 파일 수, 둘째 줄은 ca-certificates 패키지가 넣은 인증서 수, 셋째 줄은 묶음 파일에 실제로 든 인증서 수다. 이 시스템에는 직접 추가한 인증서가 없고, 묶음 파일의 인증서 수가 패키지 인증서 수와 같다. 누군가 `/usr/local/share/ca-certificates`에 인증서를 넣고 `update-ca-certificates`를 실행했다면 첫 줄이 0이 아니게 된다. 이 점검은 `update-ca-certificates`가 관리하는 시스템 저장소만 본다.

신뢰 제어 무력화의 완화책으로 ATT&CK는 윈도에서 그룹 정책으로 루트 인증서를 관리하고, 레지스트리 `HKLM\SOFTWARE\Policies\Microsoft\SystemCertificates\Root\ProtectedRoots`의 `Flags` 값을 1로 두어 관리자가 아닌 사용자가 자기 인증서 저장소에 루트 인증서를 더 넣지 못하게 하라고 제시한다(M1028). 애플리케이션 제어로 신뢰하지 않는 프로그램의 실행을 막는 것(M1038)과 SYSTEM·root 같은 특권 계정을 관리하는 것(M1026)도 완화책에 들어 있다.

### 시스템 방화벽 비활성화·수정

시스템 방화벽 비활성화·수정(Disable or Modify System Firewall, T1686)은 호스트나 네트워크의 방화벽을 끄거나 규칙을 바꿔 들어오고 나가는 트래픽의 제한을 없애는 기법이다. ATT&CK는 방화벽 프로필을 끄는 것, 막혀 있던 포트나 프로토콜을 허용하도록 기존 규칙을 바꾸는 것, RDP(Remote Desktop Protocol) 같은 잘 알려진 프로토콜을 기본이 아닌 포트로 여는 규칙을 새로 넣어 은밀한 통신 경로를 만드는 것을 예로 든다. 하위 기법은 클라우드 방화벽(T1686.001), 네트워크 장비 방화벽(T1686.002), 윈도 호스트 방화벽(T1686.003)의 3개다.

윈도 호스트 방화벽은 `netsh advfirewall` 명령, `Set-NetFirewallProfile`·`New-NetFirewallRule` 같은 PowerShell cmdlet, 레지스트리 수정, 제어판으로 바꿀 수 있다. 클라우드에서는 기존 보안 그룹에 새 인바운드 규칙을 넣거나 보안 그룹을 새로 만들어 모든 TCP/IP 연결을 허용하는 방식이 쓰이고, ESXi에서는 `esxcli network firewall set` 명령이나 vCenter 화면으로 규칙을 바꾼다.

시스템 방화벽 비활성화·수정의 탐지 전략은 플랫폼마다 방화벽을 바꾸는 명령과 설정 변경을 본다. 윈도에서는 `netsh`, `Set-NetFirewallProfile`, 방화벽 서비스를 멈추는 `sc stop mpssvc`를 실행하는 프로세스와 레지스트리 `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy` 아래의 변경을, 리눅스에서는 iptables, nftables, firewalld 규칙 변경과 활성 규칙 수가 갑자기 줄어드는 것을, 네트워크 장비에서는 `no access-list`나 `permit any any` 같은 ACL(Access Control List) 변경을 찾는다. 완화책은 방화벽 설정을 바꿀 수 있는 사용자와 권한을 제한하고(M1018, M1022, M1024), 그 권한을 가진 계정과 역할을 정기적으로 점검하는 것(M1047)이다.

### 명령 기록 차단

명령 기록 차단(Prevent Command History Logging, T1690)은 명령 해석기가 사용자가 입력한 명령을 기록하는 기능을 방해해 실행한 명령을 숨기는 기법이다. 리눅스와 macOS의 bash는 `HISTFILE` 환경 변수가 가리키는 파일에 명령 기록을 저장하고, 로그오프할 때 기록을 홈 디렉터리의 `~/.bash_history`에 쓴다. ATT&CK는 공격자가 `unset HISTFILE`로 기록 파일 지정을 없애거나, `export HISTFILESIZE=0`으로 기록 크기를 0으로 만들거나, `HISTCONTROL` 환경 변수의 `ignorespace` 설정을 이용해 명령 앞에 공백을 붙여 기록을 피한다고 설명한다. 윈도에서는 PowerShell의 PSReadLine 모듈이 남기는 기록을 `Set-PSReadLineOption -HistorySaveStyle SaveNothing`으로 끄는 방식이 있다.

우분투 26.04는 새 사용자의 홈 디렉터리에 복사되는 기본 설정 파일 `/etc/skel/.bashrc`에 `HISTCONTROL=ignoreboth`를 넣어 둔다. bash 매뉴얼에 따르면 `ignoreboth`는 공백으로 시작하는 줄을 기록하지 않는 `ignorespace`와 바로 앞 기록과 같은 줄을 기록하지 않는 `ignoredups`를 합친 값이다. 다음은 같은 우분투 26.04(GNU bash 5.3.9)에서 이 설정을 확인하고, 두 번째 명령만 앞에 공백을 붙여 대화형 bash에 넣은 결과다(2026-12-18 실행).

```bash
grep -n '^HISTCONTROL' /etc/skel/.bashrc
printf 'echo one\n echo two\nhistory\n' | HISTCONTROL=ignoreboth HISTFILE=/dev/null bash --norc -i 2>/dev/null
```

```text
13:HISTCONTROL=ignoreboth
one
two
    1  echo one
    2  history
```

`--norc`는 사용자 설정 파일을 읽지 않게 하고, `HISTFILE=/dev/null`은 실제 기록 파일에 아무것도 남기지 않게 하며, `2>/dev/null`은 표준 오류로 나오는 프롬프트를 숨긴다. 두 `echo` 명령은 모두 실행돼 `one`과 `two`를 출력했지만, `history`가 보여 주는 기록에는 공백으로 시작한 두 번째 명령(`echo two`)이 없다. 이미 남은 기록을 지우는 [은닉 전술의 명령 기록 지우기](/posts/tech/security/mitre-attack/stealth)(T1070.003)와 달리, 명령 기록 차단은 기록이 처음부터 생기지 않게 한다.

명령 기록 차단의 탐지 전략은 셸 세션에서 `HISTFILE`, `HISTCONTROL`, `HISTFILESIZE`가 지워지거나 0으로 바뀌는 것과, 셸을 쓰고 있는데 기록 파일이 갱신되지 않는 것을 본다. ATT&CK는 사용자가 이 세 환경 변수를 바꾸지 못하게 하고(M1039), `HISTCONTROL`을 `ignoreboth`나 `ignorespace` 대신 `ignoredups`로 두라고(M1028) 제시한다. 우분투 26.04의 기본값 `ignoreboth`는 이 권고와 다르다.

## 방어 무력화를 탐지하고 줄이는 방법

방어 무력화 기법은 보안 장치에 직접 손을 대므로, 장치를 바꾸는 행동 자체와 그 뒤에 기록이 끊기는 현상이 탐지 단서가 된다. 탐지 전략은 보안 도구 서비스 중지, 방화벽 규칙 변경, 루트 인증서 추가, 기록 관련 환경 변수 변경처럼 방어 장치를 바꾸는 명령과 설정 변경을 찾고, 있어야 할 로그나 텔레메트리가 사라지는 것을 함께 본다.

방어 무력화 기법 18개에 가장 많이 연결된 완화책은 다음과 같다(ATT&CK v20.1, 하위 기법을 부모 기법으로 합쳐 센 연결 기법 수 기준).

| 완화책 | 연결된 방어 무력화 기법 | 방어 무력화 전술에서의 조치 예 |
| --- | --- | --- |
| M1026 특권 계정 관리(Privileged Account Management) | 8개 | 관리자 계정 수를 최소로 하고, 원격으로 안전 모드 부팅을 시킬 수 있는 계정과 도메인 컨트롤러·AD FS(Active Directory Federation Services) 서버의 관리 접근을 보호 |
| M1018 사용자 계정 관리(User Account Management) | 6개 | 보안 서비스와 방화벽 설정을 끄거나 바꿀 수 있는 권한, 클라우드 컴퓨팅 구성 요소를 바꿀 수 있는 권한을 최소로 제한 |
| M1047 감사(Audit) | 6개 | 모든 호스트의 EDR 보고 여부와 예외 경로를 정기 점검하고, 방화벽을 바꿀 수 있는 계정·역할을 확인 |
| M1054 소프트웨어 설정(Software Configuration) | 5개 | 안전 모드에서도 엔드포인트 방어가 동작하게 하고, 로그 전달 장치를 주기적으로 다시 시작 |
| M1022 파일·디렉터리 권한 제한(Restrict File and Directory Permissions) | 5개 | 보안 도구·방화벽 관련 파일과 로컬 이벤트 파일을 권한으로 보호 |
| M1024 레지스트리 권한 제한(Restrict Registry Permissions) | 5개 | 보안 도구·방화벽 설정과 신뢰 공급자 관련 레지스트리 키를 권한으로 보호 |

## 정리

방어 무력화 전술은 공격자가 보안 도구, 로그, 방화벽, 신뢰 검사 같은 방어 장치를 직접 끄거나 바꿔 방어자가 공격을 보지 못하거나 믿지 못하게 만드는 행동이다.

| 항목 | 내용 |
| --- | --- |
| 전술 ID | TA0112(v19에서 방어 회피가 나뉘며 새로 생김) |
| 목표 | 보안 장치·파이프라인·도구를 망가뜨려 방어자가 상황을 보거나 믿지 못하게 함 |
| 규모 | 기법 18개, 하위 기법 39개(v20.1) |
| 구분 | 보안 도구·로그, 신뢰·인증 체계, 설정·권한 변경, 클라우드·네트워크 장비 |
| 자주 기록된 기법 | 도구 비활성화·수정 T1685, 신뢰 제어 무력화 T1553, 레지스트리 수정 T1112 |
| 최근 추가 | T1685~T1690(v19), 자율 방어 무력화 T1685.007(v20) |
| 대응 | 방어 장치를 바꾸는 명령·설정 탐지, 텔레메트리 단절 감시, 보안 설정 변경 권한 제한, 로그 원격 전달 |

방어 무력화는 방어 장치를 직접 끄거나 바꾸는 전술이다. 다음 글에서는 계정 이름과 비밀번호 같은 자격 증명을 훔치는 [자격 증명 접근(Credential Access) 전술](/posts/tech/security/mitre-attack/credential-access)을 살펴본다.

## 출처

- [MITRE ATT&CK, Defense Impairment (TA0112)](https://attack.mitre.org/tactics/TA0112/) (확인 2026-12-18)
- [MITRE ATT&CK, Disable or Modify Tools (T1685)](https://attack.mitre.org/techniques/T1685/) (확인 2026-12-18)
- [MITRE ATT&CK, Subvert Trust Controls (T1553)](https://attack.mitre.org/techniques/T1553/) (확인 2026-12-18)
- [MITRE ATT&CK, Install Root Certificate (T1553.004)](https://attack.mitre.org/techniques/T1553/004/) (확인 2026-12-18)
- [MITRE ATT&CK, Disable or Modify System Firewall (T1686)](https://attack.mitre.org/techniques/T1686/) (확인 2026-12-18)
- [MITRE ATT&CK, Prevent Command History Logging (T1690)](https://attack.mitre.org/techniques/T1690/) (확인 2026-12-18)
- [MITRE ATT&CK, Updates - April 2026](https://attack.mitre.org/resources/updates/updates-april-2026/) (확인 2026-12-18)
- [MITRE ATT&CK, Updates - October 2026](https://attack.mitre.org/resources/updates/updates-october-2026/) (확인 2026-12-18)
- [Microsoft Learn, 1102(S): The audit log was cleared](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-1102) (확인 2026-12-18)
- [Ubuntu Manpage, update-ca-certificates(8)](https://manpages.ubuntu.com/manpages/resolute/man8/update-ca-certificates.8.html) (확인 2026-12-18)
- [Ubuntu Manpage, bash(1)](https://manpages.ubuntu.com/manpages/resolute/man1/bash.1.html) (확인 2026-12-18)
