---
title: "MITRE ATT&CK 탐색 전술(TA0007): 침입한 환경을 파악하는 방법"
description: "MITRE ATT&CK 탐색(Discovery, TA0007) 전술의 34개 기법을 다섯 묶음으로 나눠 설명하고, 시스템 정보·파일·네트워크·계정 탐색과 분석 환경 확인의 동작, 완화책 대신 탐지에 기대는 대응을 정리한다."
date: "2026-12-22"
tags: ["security", "mitre-attack", "discovery", "linux", "threat-intelligence"]
author_type: "admin"
---

## 개요

탐색(Discovery, TA0007)은 공격자가 장악한 시스템과 내부 네트워크에 대한 정보를 얻는 MITRE ATT&CK® 전술이다. ATT&CK는 탐색 기법이 공격자가 어떻게 행동할지 정하기 전에 환경을 관찰하고 방향을 잡게 해 주며, 진입 지점 주변에 무엇이 있고 무엇을 제어할 수 있는지 알아내게 한다고 설명한다.

탐색은 건물에 들어온 침입자가 층별 안내도를 읽고, 사무실 문패와 조직도를 훑고, 어느 방에 금고가 있고 어디에 CCTV가 달렸는지 살피는 것과 비슷하다. 다만 건물 안의 낯선 사람은 얼굴만으로도 눈에 띄지만, 탐색에 쓰이는 명령은 관리자가 매일 치는 명령과 같다. ATT&CK도 탐색에는 운영체제에 기본으로 들어 있는 도구가 자주 쓰인다고 적는다. 처음 들어간 시스템에서 `whoami`부터 쳐 보는 것은 관리자나 공격자나 마찬가지라서, 명령 하나만 보고는 누가 쳤는지 알기 어렵다.

이 글은 [자격 증명 접근(Credential Access) 전술](/posts/tech/security/mitre-attack/credential-access)에 이어 매트릭스의 열 번째 열인 탐색 전술을 다룬다. 수치는 ATT&CK v20.1(2026년 10월) 기준이다.

## 탐색 전술의 범위

탐색 전술은 이미 침입한 공격자가 시스템 안에서 주변을 살피는 행동만 다룬다. 침입하기 전에 피해 조직 바깥에서 정보를 모으는 행동은 [정찰(Reconnaissance) 전술](/posts/tech/security/mitre-attack/reconnaissance)에 속하고, 공격 목표가 되는 데이터를 모으는 행동은 수집(Collection) 전술에 속한다. ATT&CK는 탐색을 침입 뒤(post-compromise)의 정보 수집으로 설명한다.

탐색 결과는 공격자의 다음 행동을 정하는 데 쓰인다. ATT&CK는 탐색 기법 34개 가운데 16개의 설명에 공격자가 얻은 정보로 이후 행동을 정한다고 적고, 시스템 정보 탐색(T1082) 설명에서는 그 판단에 피해 시스템을 완전히 감염시킬지, 특정 행동을 시도할지가 들어간다고 쓴다. 여러 기법 설명은 이 판단이 자동화된 탐색(automated discovery) 중에 이뤄질 수 있다고도 적는다. 사람이 명령을 하나씩 치지 않아도 도구가 정보를 모으고 다음 행동을 고른다는 뜻이다.

탐색 기법 34개 가운데 3개는 다른 전술에도 함께 속한다. 가상화·샌드박스 회피(T1497)와 디버거 회피(T1622)는 [은닉(Stealth) 전술](/posts/tech/security/mitre-attack/stealth)에도 속하며, 이 글의 "분석 환경을 확인하는 탐색" 절에서 다룬다. 네트워크 스니핑(Network Sniffing, T1040)은 자격 증명 접근 전술에도 속한다. ATT&CK는 네트워크 스니핑을 네트워크로 전달되는 인증 정보를 포함해 환경 정보를 얻으려고 트래픽을 수동적으로 엿듣는 기법으로 정의한다.

## 탐색 기법의 구성

탐색 전술에는 기법 34개와 하위 기법 15개가 있다. 기법 수는 Enterprise의 15개 전술 가운데 가장 많지만, 하위 기법이 있는 기법은 6개뿐이다. 그림 1은 기법을 무엇을 알아내는지에 따라 다섯 묶음으로 정리한 것이다. 그림과 표에서는 기법 이름 끝의 "탐색(Discovery)"을 뺐다.

![탐색 전술의 34개 기법을 시스템 14개, 계정·권한 6개, 네트워크 6개, 클라우드·가상화·컨테이너 6개, 분석 환경 확인 2개의 다섯 묶음으로 나눈 기법 지도](./assets/discovery-techniques.svg)
*그림 1. 탐색 전술의 기법 지도(ATT&CK v20.1)*

| 묶음 | 기법 | 알아내는 것 |
| --- | --- | --- |
| 시스템 | T1082 시스템 정보, T1083 파일·디렉터리, T1057 프로세스, T1007 시스템 서비스, T1012 레지스트리 조회, T1124 시스템 시간, T1614 시스템 위치, T1120 주변 장치, T1652 장치 드라이버, T1680 로컬 저장소, T1010 애플리케이션 창, T1217 브라우저 정보, T1518 소프트웨어, T1654 로그 열람 | 운영체제와 하드웨어, 파일, 실행 중인 프로세스와 서비스, 설치된 소프트웨어, 로그 같은 장악한 시스템 자체의 정보 |
| 계정·권한 | T1087 계정, T1069 권한 그룹, T1033 시스템 소유자·사용자, T1201 비밀번호 정책, T1615 그룹 정책, T1482 도메인 트러스트 | 어떤 계정과 그룹이 있고, 누가 시스템을 쓰며, 도메인이 어떤 정책과 신뢰 관계로 묶여 있는지 |
| 네트워크 | T1016 시스템 네트워크 설정, T1049 시스템 네트워크 연결, T1018 원격 시스템, T1046 네트워크 서비스, T1135 네트워크 공유, T1040 네트워크 스니핑 | 장악한 시스템의 네트워크 설정과 연결, 주변 시스템과 그 위에서 도는 서비스, 공유 폴더 |
| 클라우드·가상화·컨테이너 | T1526 클라우드 서비스, T1538 클라우드 서비스 대시보드, T1580 클라우드 인프라, T1619 클라우드 스토리지 객체, T1613 컨테이너·리소스, T1673 가상 머신 | 클라우드 계정에서 쓰는 서비스와 인스턴스·스토리지, 컨테이너와 가상 머신 |
| 분석 환경 확인 | T1497 가상화·샌드박스 회피, T1622 디버거 회피 | 지금 실행되는 곳이 가상 머신, 샌드박스, 디버거 같은 분석 환경인지 |

최근에 추가된 탐색 기법은 랜섬웨어 같은 파괴 행동의 준비 단계와 이어진다. 2025년 10월 v18에서 추가된 로컬 저장소 탐색(Local Storage Discovery, T1680)은 로컬 드라이브, 디스크, 볼륨과 그 전체·남은 용량, 볼륨 일련번호 같은 속성을 나열하는 기법이다. ATT&CK는 이 기법이 랜섬웨어 암호화 준비, 측면 이동, 직접 볼륨 접근(Direct Volume Access)의 사전 단계로 쓰일 수 있다고 설명한다. 같은 버전에서 추가된 백업 소프트웨어 탐색(Backup Software Discovery, T1518.002)은 설치된 백업 소프트웨어와 그 설정을 나열하는 하위 기법으로, 공격자는 이 정보로 데이터 파괴, 시스템 복구 방해, 영향을 위한 데이터 암호화 같은 이후 행동을 정한다. 그보다 앞서 2025년 4월 v17에서 추가된 가상 머신 탐색(Virtual Machine Discovery, T1673)은 ESXi 같은 하이퍼바이저에서 실행 중인 가상 머신을 나열하는 기법으로, ATT&CK는 찾아낸 가상 머신이 서비스 중지나 영향을 위한 데이터 암호화에 쓰일 수 있다고 적는다.

## 자주 기록된 탐색 기법

ATT&CK v20.1 데이터에서 사용 그룹이 가장 많이 기록된 탐색 기법은 시스템 정보 탐색(59개 그룹), 파일·디렉터리 탐색(52개 그룹), 시스템 네트워크 설정 탐색(49개 그룹), 원격 시스템 탐색(43개 그룹), 계정 탐색과 프로세스 탐색(각 42개 그룹) 순이다. 사용 그룹 수로 Enterprise 기법 227개를 줄 세우면 30위 안에 탐색 기법이 7개 든다(공동 순위 포함). 일곱 번째는 시스템 소유자·사용자 탐색(T1033, 40개 그룹)이다.

| 기법 | 사용 그룹 | 하위 기법 수 | ATT&CK가 예로 드는 명령 |
| --- | --- | --- | --- |
| T1082 시스템 정보 탐색 | 59개 | 없음 | `systeminfo`(윈도), `systemsetup`(macOS), `show version`(네트워크 장비), `esxcli system version get`(ESXi) |
| T1083 파일·디렉터리 탐색 | 52개 | 없음 | `dir`, `tree`, `ls`, `find`, `locate` |
| T1016 시스템 네트워크 설정 탐색 | 49개 | 2개 | `arp`, `ipconfig`·`ifconfig`, `nbtstat`, `route`, `show ip route`(네트워크 장비) |
| T1018 원격 시스템 탐색 | 43개 | 없음 | `ping`, `net view`, hosts 파일과 ARP 캐시 읽기, `show cdp neighbors`(네트워크 장비) |
| T1087 계정 탐색 | 42개 | 4개 | `net user /domain`, `Get-ADUser`, `id`, `ldapsearch` |
| T1057 프로세스 탐색 | 42개 | 없음 | `tasklist`, `Get-Process`, `ps`, `/proc` 읽기 |

### 시스템 정보 탐색

시스템 정보 탐색(System Information Discovery, T1082)은 운영체제와 하드웨어의 상세 정보를 얻는 기법이다. ATT&CK는 버전, 패치, 핫픽스, 서비스 팩, 아키텍처를 예로 든다. 윈도에서는 `systeminfo`가, 권한이 있으면 macOS의 `systemsetup`이 쓰이고, 네트워크 장비에서는 `show version` 같은 CLI 명령이, ESXi 서버에서는 `esxcli system hostname get`과 `esxcli system version get`이 쓰인다. AWS, GCP, Azure 같은 IaaS(Infrastructure as a Service) 클라우드에서는 인증된 API 호출로 인스턴스의 운영체제 플랫폼과 상태를 얻을 수 있다. ATT&CK는 이 정보가 다른 탐색·정찰 정보와 합쳐져 페이로드 개발과 은폐에 쓰인다고 설명한다.

시스템 정보 탐색의 탐지 전략은 리눅스에서 `uname`, `df`, `uptime`, `hostname`, `lscpu`, `cat /etc/os-release` 같은 명령이 터미널이나 스크립트로 실행되는 것을 찾는다. 윈도에서는 프로세스가 시작 직후 운영체제 버전, 아키텍처, 패치 수준, 하드웨어 특성을 알려 주는 API나 레지스트리 위치에 접근하는 흐름을 찾고, 클라우드에서는 AWS EC2 `DescribeInstances` 같은 API로 여러 자산의 구성을 나열하는 호출을 본다.

### 파일·디렉터리 탐색

파일·디렉터리 탐색(File and Directory Discovery, T1083)은 호스트나 네트워크 공유의 파일 시스템에서 파일과 디렉터리를 나열하거나 특정 위치에서 정보를 찾는 기법이다. ATT&CK는 `dir`, `tree`, `ls`, `find`, `locate` 같은 셸 명령을 예로 들고, 공격자가 직접 만든 도구로 네이티브 API를 불러 같은 정보를 얻거나 네트워크 장비에서 `dir`, `show flash` 같은 CLI 명령을 쓰기도 한다고 설명한다. 일부 파일과 디렉터리는 높은 권한이나 특정 사용자 권한이 있어야 볼 수 있다.

파일·디렉터리 탐색의 탐지 전략은 명령 자체보다 누가 어디를 훑는지를 본다. 평소와 다른 프로세스나 사용자 맥락에서 `dir`, `tree`, `ls`, `find`, `locate`가 실행되고, 이어서 넓은 디렉터리 구조를 재귀적으로 훑거나 접근이 제한된 디렉터리에 들어가는 흐름을 찾는다.

### 시스템 네트워크 설정 탐색

시스템 네트워크 설정 탐색(System Network Configuration Discovery, T1016)은 접근한 시스템이나 원격 시스템의 IP 주소, MAC 주소 같은 네트워크 설정을 알아내는 기법이다. ATT&CK는 `arp`, `ipconfig`·`ifconfig`, `nbtstat`, `route` 같은 운영체제 관리 도구와 네트워크 장비의 `show ip route`, `show ip interface`, ESXi의 `esxcli network nic list`(MAC 주소)와 `esxcli network ip interface ipv4 get`(IPv4 주소)을 예로 든다.

하위 기법인 인터넷 연결 탐색(Internet Connection Discovery, T1016.001, 11개 그룹)은 장악한 시스템이 인터넷에 연결되는지 확인한다. 공격자는 `ping`, `tracert`, 웹사이트 GET 요청, 속도 측정으로 연결을 확인하고, 그 결과로 C2(Command and Control, 명령 및 제어) 서버에 연결을 시도하기 전에 통신이 가능한지 판단한다. 다른 하위 기법인 Wi-Fi 탐색(Wi-Fi Discovery, T1016.002)은 이름과 비밀번호 같은 Wi-Fi 네트워크 정보를 찾는다. ATT&CK는 윈도에서 `netsh wlan show profiles`로 예전에 연결했던 Wi-Fi 이름을 나열하고, `netsh wlan show profile` 명령에 `key=clear`를 붙여 저장된 비밀번호를 볼 수 있다고 설명한다. 시스템 네트워크 설정 탐색의 탐지 전략은 리눅스에서 `ifconfig`, `ip a` 실행이나 `/proc/net/` 접근을, 윈도에서 `ipconfig`, `route`, `netsh` 실행이나 PowerShell·WMI 조회를 찾는다.

### 원격 시스템 탐색

원격 시스템 탐색(Remote System Discovery, T1018)은 현재 시스템에서 측면 이동(Lateral Movement)에 쓸 수 있는 다른 시스템의 IP 주소, 호스트 이름 같은 목록을 얻는 기법이다. 원격 접근 도구의 기능을 쓰기도 하지만 `ping`, `net view`, ESXi의 `esxcli network diag ping` 같은 운영체제 도구로도 할 수 있다. ATT&CK는 네트워크로 요청을 보내지 않는 수동적인 방법도 든다. 윈도의 `C:\Windows\System32\Drivers\etc\hosts`나 리눅스의 `/etc/hosts` 같은 hosts 파일과 로컬 ARP 캐시 항목을 읽어 주변 시스템을 알아내는 방법이다. 네트워크 장비에서는 `show cdp neighbors`, `show arp`가 쓰인다.

원격 시스템 탐색의 탐지 전략은 명령이 실행되는 순서와 간격을 본다. 윈도에서는 `net.exe`, `ping.exe`, `tracert.exe` 같은 네트워크 열거 도구가 짧은 시간에 연달아 실행되고, 측면 이동 도구나 시스템 열거 명령과 이어지는 흐름을 찾는다. 리눅스에서는 bash 스크립트나 대화형 셸이 `ping`, `arp`, `traceroute`를 차례로 실행해 원격 호스트를 훑는 행동을 찾는다.

### 계정 탐색

계정 탐색(Account Discovery, T1087)은 시스템이나 장악한 환경에서 유효한 계정, 사용자 이름, 이메일 주소의 목록을 얻는 기법이다. ATT&CK는 이 정보가 어떤 계정이 있는지 알려 줘서 무차별 대입, 스피어피싱, 계정 탈취 같은 이후 행동에 쓰인다고 설명한다. 무차별 대입은 [자격 증명 접근 전술의 무차별 대입 설명](/posts/tech/security/mitre-attack/credential-access)에서 다뤘다.

계정 탐색의 하위 기법은 로컬 계정(T1087.001, 19개 그룹), 도메인 계정(T1087.002, 30개 그룹), 이메일 계정(T1087.003, 4개 그룹), 클라우드 계정(T1087.004, 2개 그룹)의 4개다. 로컬 계정은 윈도의 `net user`, `net localgroup`, macOS와 리눅스의 `id`, `groups`로 나열하고, 리눅스에서는 `/etc/passwd` 파일로도 나열할 수 있다. 자격 증명 접근 전술 글의 실습에서 본 것처럼 `/etc/passwd`는 모든 사용자가 읽을 수 있다. 도메인 계정은 `net user /domain`, `net group /domain`, macOS의 `dscacheutil -q group`, 리눅스의 `ldapsearch`, PowerShell의 `Get-ADUser`, `Get-ADGroupMember`로 나열한다.

사용 그룹이 많은 상위 6개 탐색 기법 가운데 ATT&CK가 완화책을 연결한 기법은 계정 탐색뿐이다. 윈도에서는 UAC(User Account Control, 사용자 계정 컨트롤)로 권한을 올릴 때 관리자 계정 이름이 나열되지 않게 막는다(M1028). 레지스트리 값 `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\CredUI\EnumerateAdministrators`나 그룹 정책의 "Enumerate administrator accounts on elevation" 설정으로 끌 수 있다. 클라우드에서는 클라우드 계정을 나열할 수 있는 권한을 최소 권한 원칙에 따라 제한하고(M1018), IAM(Identity and Access Management) 신원을 나열할 수 있는 사용자가 예상한 사용자뿐인지 정기적으로 점검한다(M1047). 계정 탐색의 탐지 전략은 리눅스에서 수상한 셸 명령으로 사용자와 그룹을 나열하거나 권한 없이 `/etc/passwd`, `/etc/shadow`에 접근하는 행동을, 클라우드에서는 API로 IAM 사용자나 역할의 정보를 빠르게 연달아 조회하는 행동을 찾는다.

## 분석 환경을 확인하는 탐색

가상화·샌드박스 회피(Virtualization/Sandbox Evasion, T1497)와 디버거 회피(Debugger Evasion, T1622)는 악성코드가 지금 분석 환경에서 실행되고 있는지 확인하는 기법이다. 방어자는 의심스러운 파일을 가상 머신이나 샌드박스에서 실행해 보거나 디버거로 실행 과정을 따라가며 분석한다. ATT&CK는 공격자가 분석 환경의 흔적을 찾으면 악성코드가 피해 시스템에서 손을 떼거나 핵심 기능을 숨기며, 추가 페이로드를 내려놓기 전에 이런 흔적을 먼저 찾기도 한다고 설명한다.

가상화·샌드박스 회피의 하위 기법은 3개다. 시스템 확인(System Checks, T1497.001, 7개 그룹)은 메모리, 프로세스, 파일 시스템, 하드웨어, 레지스트리에서 가상 머신 환경의 흔적을 찾는다. ATT&CK는 호스트·도메인 이름, 네트워크 어댑터 주소, CPU 코어 수, 사용 가능한 메모리와 드라이브 크기 확인을 예로 들고, 이런 확인을 스크립트 하나로 자동화해 가상 환경이면 프로그램을 끝내기도 한다고 설명한다. 사용자 활동 확인(User Activity Based Checks, T1497.002)은 마우스 움직임과 클릭의 속도·빈도, 브라우저 기록·캐시·북마크, 홈이나 바탕화면 디렉터리의 파일 수로 실제 사용자의 활동이 있는지 본다. 시간 기반 확인(Time Based Checks, T1497.003)은 가동 시간이나 시스템 시계를 확인하고, 잠자기(sleep) 함수 실행 전후의 타임스탬프를 비교해 시간을 빨리 흐르게 하는 샌드박스를 알아낸다.

디버거 회피(T1622)는 디버거가 붙어 있는지 확인한다. 윈도에서는 `IsDebuggerPresent()`, `NtQueryInformationProcess()` 같은 네이티브 API를 부르거나 PEB(Process Environment Block, 프로세스 환경 블록)의 `BeingDebugged` 플래그를 직접 확인하고, 리눅스에서는 `/proc/self/status`의 `TracerPid` 필드를 조회한다. 다음은 우분투 26.04(GNU grep 3.12, strace 6.19, systemd 259)에서 리눅스의 디버거 확인과 가상화 확인을 해 본 결과다(2026-12-22 실행).

```bash
grep TracerPid /proc/self/status
strace -o /dev/null grep TracerPid /proc/self/status
systemd-detect-virt
```

```text
TracerPid:	0
TracerPid:	1869917
none
```

`TracerPid`는 이 프로세스를 추적(trace)하는 프로세스의 PID이고, 추적되지 않으면 0이다(proc_pid_status(5)). `/proc/self`는 `/proc`에 접근하는 프로세스 자신의 디렉터리를 가리키므로(proc_self(5)), 두 줄 모두 grep이 자기 상태를 읽은 결과다. 그냥 실행한 첫 번째 grep은 0을 출력한다. 두 번째 grep은 시스템 호출을 추적해 기록하는 도구인 strace 아래에서 실행돼서, `TracerPid`에 strace 프로세스의 PID가 나온다. `-o /dev/null`은 strace의 기록을 화면 대신 `/dev/null`로 보내 버리는 옵션이다(strace(1)). 악성코드는 자기 프로세스의 이 값을 읽어 0이 아니면 동적 분석 도구에 추적되고 있다고 판단할 수 있다.

`systemd-detect-virt`는 가상화 환경에서 실행 중인지 확인해 `kvm`, `vmware`, `oracle`(VirtualBox), `microsoft`(Hyper-V) 같은 짧은 식별자를 출력하고, 가상화를 찾으면 0, 찾지 못하면 0이 아닌 종료 코드를 돌려준다(systemd-detect-virt(1)). 실습한 시스템에서는 가상화가 감지되지 않아 `none`이 나왔다. 시스템 확인(T1497.001)은 이런 정보를 악성코드가 직접 조회하는 행동이다. 가상화·샌드박스 회피의 탐지 전략은 리눅스에서 `/sys/class/dmi/id/product_name`, `dmesg`, `lscpu`, `lspci`처럼 가상화 흔적을 보여 주는 파일과 명령을 악성코드 실행 전에 조회하는 행동을 찾는다. 디버거 회피의 탐지 전략은 리눅스에서 `/proc/self/status`의 `TracerPid` 필드를 조회하는 접근과, 일부러 예외를 일으켜 디버거가 그 예외를 처리하는지 보는 행동을 찾는다.

## 탐색을 탐지하고 줄이는 방법

탐색 기법 34개 가운데 23개에는 ATT&CK 완화책이 연결되어 있지 않고, 34개 모두에 탐지 전략이 있다. 사용 그룹이 가장 많은 6개 가운데 계정 탐색을 뺀 5개도 완화책이 없는 쪽에 든다. ATT&CK는 이 기법들의 완화책 항목에 "시스템 기능을 악용하는 기법이라 예방 통제로 쉽게 막을 수 없다"고 적는다. 탐색에 쓰이는 것은 대부분 운영체제가 원래 제공하는 명령과 API다.

앞에서 본 탐지 전략은 명령 하나가 아니라 명령이 실행된 맥락을 본다.

- **누가 실행했나**: 평소와 다른 프로세스나 사용자 맥락에서 실행된 파일 열거 명령(파일·디렉터리 탐색), 부모 프로세스 계보나 원격에서 시작된 세션과 함께 나타난 프로세스 열거(프로세스 탐색)
- **얼마나 몰아서 실행했나**: 짧은 시간에 연달아 실행된 네트워크 열거 도구(원격 시스템 탐색), 빠르게 연달아 호출된 IAM 조회 API(계정 탐색)
- **다음에 무엇이 이어지나**: 네트워크 열거 뒤에 이어진 측면 이동 도구(원격 시스템 탐색), 프로세스 시작 직후의 시스템 설정 조회(시스템 정보 탐색), 악성코드 실행 전의 가상화 흔적 조회(가상화·샌드박스 회피)

완화책이 있는 11개 기법에 가장 많이 연결된 완화책은 다음과 같다(ATT&CK v20.1, 하위 기법을 부모 기법으로 합쳐 센 연결 기법 수 기준).

| 완화책 | 연결된 탐색 기법 | 탐색 전술에서의 조치 예 |
| --- | --- | --- |
| M1018 사용자 계정 관리(User Account Management) | 7개 | 클라우드 계정·인프라·스토리지 객체를 나열하는 권한과 대시보드에서 볼 수 있는 범위를 필요한 사용자와 리소스로 제한하고, 민감한 로그를 열람·내보내는 권한을 특권 계정으로 제한 |
| M1030 네트워크 분리(Network Segmentation) | 4개 | 중요한 서버와 장치, 민감한 도메인을 네트워크 분리로 보호하고, 프록시·게이트웨이·방화벽으로 내부 시스템에 대한 직접 원격 접근을 막음 |
| M1047 감사(Audit) | 2개 | 도메인·포리스트 사이의 트러스트 관계를 파악해 최소로 유지하고, 클라우드 계정을 나열할 수 있는 사용자를 정기적으로 점검 |
| M1028 운영체제 설정(Operating System Configuration) | 2개 | UAC 권한 상승 때 관리자 계정 나열을 끄고, 그룹 정책 "Do Not Allow Anonymous Enumeration of SAM Accounts and Shares"로 네트워크 공유를 나열할 수 있는 사용자를 제한 |

## 정리

탐색 전술은 침입한 공격자가 운영체제의 기본 명령과 API로 시스템, 계정, 네트워크, 클라우드 자원, 분석 환경 여부를 알아내 다음 행동을 정하는 단계다.

| 항목 | 내용 |
| --- | --- |
| 전술 ID | TA0007 |
| 목표 | 장악한 시스템과 내부 네트워크의 정보를 얻어 다음 행동을 정함 |
| 규모 | 기법 34개(15개 전술 중 가장 많음), 하위 기법 15개(v20.1) |
| 구분 | 시스템, 계정·권한, 네트워크, 클라우드·가상화·컨테이너, 분석 환경 확인 |
| 자주 기록된 기법 | 시스템 정보 탐색 T1082, 파일·디렉터리 탐색 T1083, 시스템 네트워크 설정 탐색 T1016 |
| 최근 추가 | 로컬 저장소 탐색 T1680, 백업 소프트웨어 탐색 T1518.002(v18) |
| 대응 | 34개 중 23개는 완화책 없음, 실행 맥락(누가·얼마나 몰아서·다음에 무엇을)으로 탐지, 계정·리소스 나열 권한 최소화, 네트워크 분리 |

탐색은 공격자가 침입한 환경의 지도를 그리는 전술이다. 다음 글에서는 그 지도를 따라 다른 시스템으로 옮겨 가는 [측면 이동(Lateral Movement) 전술](/posts/tech/security/mitre-attack/lateral-movement)을 살펴본다.

## 출처

- [MITRE ATT&CK, Discovery (TA0007)](https://attack.mitre.org/tactics/TA0007/) (확인 2026-12-22)
- [MITRE ATT&CK, System Information Discovery (T1082)](https://attack.mitre.org/techniques/T1082/) (확인 2026-12-22)
- [MITRE ATT&CK, File and Directory Discovery (T1083)](https://attack.mitre.org/techniques/T1083/) (확인 2026-12-22)
- [MITRE ATT&CK, System Network Configuration Discovery (T1016)](https://attack.mitre.org/techniques/T1016/) (확인 2026-12-22)
- [MITRE ATT&CK, Remote System Discovery (T1018)](https://attack.mitre.org/techniques/T1018/) (확인 2026-12-22)
- [MITRE ATT&CK, Account Discovery (T1087)](https://attack.mitre.org/techniques/T1087/) (확인 2026-12-22)
- [MITRE ATT&CK, Virtualization/Sandbox Evasion (T1497)](https://attack.mitre.org/techniques/T1497/) (확인 2026-12-22)
- [MITRE ATT&CK, Debugger Evasion (T1622)](https://attack.mitre.org/techniques/T1622/) (확인 2026-12-22)
- [MITRE ATT&CK, Local Storage Discovery (T1680)](https://attack.mitre.org/techniques/T1680/) (확인 2026-12-22)
- [MITRE ATT&CK, Updates - April 2025](https://attack.mitre.org/resources/updates/updates-april-2025/) (확인 2026-12-22)
- [MITRE ATT&CK, Updates - October 2025](https://attack.mitre.org/resources/updates/updates-october-2025/) (확인 2026-12-22)
- [Ubuntu Manpage, proc_pid_status(5)](https://manpages.ubuntu.com/manpages/resolute/man5/proc_pid_status.5.html) (확인 2026-12-22)
- [Ubuntu Manpage, proc_self(5)](https://manpages.ubuntu.com/manpages/resolute/man5/proc_self.5.html) (확인 2026-12-22)
- [Ubuntu Manpage, strace(1)](https://manpages.ubuntu.com/manpages/resolute/man1/strace.1.html) (확인 2026-12-22)
- [Ubuntu Manpage, systemd-detect-virt(1)](https://manpages.ubuntu.com/manpages/resolute/man1/systemd-detect-virt.1.html) (확인 2026-12-22)
