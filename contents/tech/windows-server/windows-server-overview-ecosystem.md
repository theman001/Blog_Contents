---
title: "Windows Server 구조 정리: AD·GPO·DNS·WSUS"
description: "Windows Server의 버전·에디션·설치 옵션과 역할(Role) 구조를 살펴보고, Active Directory를 중심으로 GPO, DNS·DHCP, WSUS, Hyper-V, IIS, 파일 서비스가 어떻게 맞물려 동작하는지 정리한다."
date: 2026-11-29
updated: "2026-12-04"
tags: ["windows-server", "active-directory", "group-policy", "wsus", "hyper-v", "iis", "dns", "dhcp", "powershell"]
author_type: "admin"
---

> **확인 기준** 2026-11-29 · **실습 환경** Windows Server 2022 · **작성 방식** 명령은 직접 실행해 확인, AI로 초안 작성, 사실 확인과 최종 판단은 운영자

## 개요

Windows Server는 Microsoft가 서버 용도로 배포하는 운영체제다. 데스크톱용 Windows와 같은 Windows NT 커널을 공유하지만, 여러 사용자와 컴퓨터를 한곳에서 관리하고 네트워크 서비스를 제공하는 데 필요한 기능을 **역할(Role)** 단위로 추가할 수 있다는 점이 다르다. 1993년 Windows NT 3.1 Advanced Server에서 출발해 Windows 2000 Server에서 Active Directory가 도입되었고, 이후 2003, 2008, 2012, 2016, 2019, 2022를 거쳐 현재 최신 장기 지원 버전은 2024년 11월에 정식 출시된 **Windows Server 2025**다.

Windows Server를 이해할 때는 운영체제 하나만 보기보다 그 위에서 함께 동작하는 구성 요소의 묶음, 즉 **생태계**로 보는 편이 정확하다. 기업 네트워크에서 Windows Server가 맡는 일은 대체로 다음과 같다.

- **ID·인증**: 사용자와 컴퓨터 계정을 한곳에 모으고 로그인을 처리 (Active Directory Domain Services)
- **구성 관리**: 수천 대의 PC와 서버에 같은 보안 설정과 소프트웨어 정책을 배포 (그룹 정책, GPO)
- **네트워크 기반 서비스**: 이름 해석과 IP 주소 할당 (DNS, DHCP)
- **업데이트 관리**: 사내 PC와 서버의 Windows 업데이트를 승인하고 배포 (WSUS)
- **워크로드 실행**: 가상 머신, 웹 애플리케이션, 파일 공유 (Hyper-V, IIS, 파일 서비스)

그림 1처럼 이 구성 요소들은 서로 독립된 제품이 아니라, Active Directory를 중심으로 DNS가 위치를 알려주고 GPO가 설정을 내려보내며 WSUS가 업데이트를 공급하는 식으로 맞물려 동작한다.

![Windows Server를 가운데 두고 ID·인증, 네트워크 기반, 구성·업데이트 관리, 워크로드, 관리 도구, 클라우드 연계 여섯 묶음이 둘러싼 구성도](./assets/windows-server-overview-ecosystem-map.svg)
*그림 1. Windows Server 생태계의 주요 구성 요소*

이 글에서는 Windows Server의 버전과 에디션, 설치 옵션, 역할과 기능의 구조를 먼저 정리한 뒤, Active Directory를 중심으로 GPO, DNS·DHCP, WSUS, Hyper-V, IIS, 파일 서비스가 각각 무엇을 하고 어떻게 연결되는지를 차례로 살펴본다. 설명과 예시는 Windows Server 2022를 기준으로 하고, Windows Server 2025에서 달라진 부분은 따로 표시한다.

## 버전, 에디션, 설치 옵션

Windows Server는 LTSC 채널로 2~3년마다 새 버전이 나오며, 설치할 때 에디션과 설치 옵션(Server Core 또는 데스크톱 환경)을 고른다.

### 출시 채널과 지원 주기

현재 Windows Server의 주력 출시 방식은 **LTSC(Long-Term Servicing Channel)**다. LTSC 버전은 대략 2~3년마다 나오며, 출시 후 5년의 기본 지원(Mainstream Support)과 5년의 연장 지원(Extended Support)을 합쳐 약 10년 동안 보안 업데이트를 받는다. 과거에는 반년마다 새 기능을 내놓는 SAC(Semi-Annual Channel)도 있었지만 Windows Server 2022부터 서버 OS용 SAC는 중단되었고, 컨테이너 호스트용 빠른 주기 채널은 Annual Channel로 바뀌었다.

| 버전 | 출시 | 주요 변화 |
| --- | --- | --- |
| Windows Server 2016 | 2016년 | Nano Server, Windows 컨테이너, Storage Spaces Direct 도입 |
| Windows Server 2019 | 2018년 | Windows Admin Center 연계, Kubernetes 지원 강화, 시스템 인사이트 |
| Windows Server 2022 | 2021년 | Secured-core 서버, SMB over QUIC(Azure Edition), TLS 1.3 기본 지원 |
| Windows Server 2025 | 2024년 | 핫패치(Azure Arc 연결 시), AD DS 32k 데이터베이스 페이지, 새 기능 수준, SMB 보안 기본값 강화 |

### 에디션

같은 버전 안에서도 에디션에 따라 쓸 수 있는 기능과 가상화 권한이 달라진다. 라이선스는 물리 서버의 CPU 코어 수를 기준으로 하는 코어 기반 모델이다.

| 에디션 | 대상 | 특징 |
| --- | --- | --- |
| Standard | 물리 서버 또는 가상화가 적은 환경 | 라이선스 하나로 가상 머신(OSE) 2개 실행 권한. 대부분의 역할 사용 가능 |
| Datacenter | 가상화 밀도가 높은 데이터센터 | 가상 머신 수 제한 없음. Storage Spaces Direct, 소프트웨어 정의 네트워킹(SDN), 보호된 VM 등 추가 |
| Datacenter: Azure Edition | Azure, Azure Local(구 Azure Stack HCI) | 핫패치, SMB over QUIC 등 Azure 환경 전용 기능을 먼저 제공 |
| Essentials | 소규모 사업장 | 사용자 25명, 장치 50대 이하. OEM 하드웨어와 함께 판매 |

### 설치 옵션: Server Core와 데스크톱 환경

설치할 때는 GUI 유무를 고른다.

- **Server Core**: 그래픽 셸(탐색기, 시작 메뉴) 없이 명령줄과 PowerShell만 제공한다. 설치되는 구성 요소가 적어 디스크 사용량과 공격 표면이 작고, 적용해야 할 업데이트와 재부팅도 줄어든다. Microsoft가 기본값으로 권장하는 옵션이다.
- **데스크톱 환경(Desktop Experience)**: 일반 Windows처럼 GUI가 포함된다. GUI가 필요한 관리 도구나 애플리케이션을 서버에서 직접 써야 할 때 선택한다.

Server Core 서버는 보통 원격에서 관리한다. 관리자 PC의 서버 관리자, RSAT(원격 서버 관리 도구), Windows Admin Center, PowerShell 원격(WinRM, 기본 포트 5985/5986)을 이용한다. 한편 Nano Server는 Windows Server 2016에서 설치 옵션으로 소개되었지만 현재는 컨테이너 기본 이미지로만 제공된다.

## 역할, 역할 서비스, 기능

Windows Server는 설치 직후에는 최소한의 기능만 갖추고 있고, 서버의 목적에 맞는 구성 요소를 골라 추가하는 구조다. 이 구성 요소는 세 단계로 나뉜다.

| 구분 | 의미 | 예시 |
| --- | --- | --- |
| 역할(Role) | 서버가 네트워크에 제공하는 주된 서비스 | AD DS, DNS 서버, DHCP 서버, Hyper-V, 웹 서버(IIS), WSUS |
| 역할 서비스(Role Service) | 한 역할 안의 세부 구성 요소 | IIS의 ASP.NET, FTP 서버 / 파일 서비스의 DFS 복제 |
| 기능(Feature) | 서버 자체를 보조하는 구성 요소 | 장애 조치(Failover) 클러스터링, BitLocker, .NET Framework, Windows Server 백업 |

역할과 기능은 서버 관리자의 "역할 및 기능 추가" 마법사로 설치할 수도 있고, PowerShell의 `ServerManager` 모듈로 설치할 수도 있다.

```powershell
# 설치 가능한 역할·기능 중 이미 설치된 항목만 보기
Get-WindowsFeature | Where-Object Installed

# DNS 서버 역할과 관리 도구 설치
Install-WindowsFeature -Name DNS -IncludeManagementTools

# 여러 서버에 같은 구성을 적용할 때는 원격 대상 지정
Install-WindowsFeature -Name Web-Server -ComputerName web01 -IncludeManagementTools
```

`-IncludeManagementTools`를 붙이면 해당 역할의 MMC 스냅인이나 PowerShell 모듈 같은 관리 도구가 함께 설치된다. Server Core에서는 GUI 관리 도구가 설치되지 않으므로 이 옵션의 효과는 주로 PowerShell 모듈에 한정된다.

## Active Directory Domain Services

**Active Directory Domain Services(AD DS)**는 Windows Server 생태계의 중심이다. 조직의 사용자, 그룹, 컴퓨터, 프린터 같은 개체(Object)를 계층형 디렉터리 데이터베이스에 저장하고, 이 정보를 바탕으로 인증(누구인가)과 권한 부여(무엇을 할 수 있는가)를 처리한다. AD DS 역할이 설치되어 디렉터리 데이터베이스를 보관하는 서버를 **도메인 컨트롤러(DC, Domain Controller)**라고 한다.

### 논리 구조: 포리스트, 트리, 도메인, OU

AD DS의 논리 구조는 그림 2처럼 큰 단위에서 작은 단위로 포함 관계를 이룬다.

![Active Directory 논리 구조도. 포리스트 안의 두 트리와 자식 도메인, 도메인 안의 OU 계층과 사용자·컴퓨터 개체, 도메인 사이의 트러스트](./assets/windows-server-overview-ecosystem-ad-structure.svg)
*그림 2. Active Directory의 논리 구조*

| 단위 | 설명 |
| --- | --- |
| 포리스트(Forest) | AD의 최상위 경계. 하나의 스키마(개체 정의)와 구성 정보, 글로벌 카탈로그를 공유한다. **보안 경계**는 도메인이 아니라 포리스트다 |
| 트리(Tree) | 연속된 DNS 이름 공간을 공유하는 도메인의 묶음 (예: corp.example.com과 kr.corp.example.com) |
| 도메인(Domain) | 계정 데이터베이스와 복제, 관리의 기본 단위. 같은 포리스트 안의 도메인끼리는 자동으로 양방향 트러스트가 맺어진다 |
| 조직 구성 단위(OU) | 도메인 안에서 개체를 묶는 폴더 같은 컨테이너. GPO를 연결하고 관리 권한을 위임하는 단위 |
| 개체(Object) | 사용자, 그룹, 컴퓨터, 연락처 등 실제 항목. 각각 고유한 SID(보안 식별자)를 가진다 |

이와 별도로 **사이트(Site)**는 물리적 네트워크 구조를 나타낸다. 사이트는 IP 서브넷의 묶음으로 정의되며, 클라이언트가 가까운 DC를 찾고 DC끼리 WAN을 고려해 복제 일정을 조정하는 데 쓰인다. 즉 도메인과 OU는 관리 구조, 사이트는 네트워크 구조를 표현한다.

### 도메인 컨트롤러와 복제, FSMO 역할

한 도메인에는 가용성을 위해 보통 두 대 이상의 DC를 둔다. AD DS는 **다중 마스터 복제(multi-master replication)** 방식이어서 어느 DC에서 변경해도 다른 DC로 복제된다. 같은 사이트 안에서는 변경 후 짧은 간격으로 복제가 일어나고, 사이트 사이에서는 사이트 링크에 설정한 일정(기본 180분)에 따라 복제된다. 디렉터리 데이터베이스 파일은 DC의 `%SystemRoot%\NTDS\ntds.dit`에 있고, 로그온 스크립트와 GPO 파일이 담긴 `SYSVOL` 공유 폴더는 DFS 복제(DFSR)로 동기화된다.

다만 두 DC에서 동시에 처리하면 충돌이 생기는 작업은 한 DC만 맡도록 정해져 있는데, 이를 **FSMO(Flexible Single Master Operation) 역할**이라고 한다.

| 범위 | FSMO 역할 | 담당 작업 |
| --- | --- | --- |
| 포리스트당 1개 | 스키마 마스터(Schema Master) | 스키마 변경 (예: Exchange 설치 시 스키마 확장) |
| 포리스트당 1개 | 도메인 명명 마스터(Domain Naming Master) | 포리스트에 도메인 추가·제거 |
| 도메인당 1개 | RID 마스터 | 각 DC에 SID 생성용 RID 풀 할당 |
| 도메인당 1개 | PDC 에뮬레이터 | 시간 동기화 기준, 암호 변경 우선 반영, 계정 잠금 처리, GPO 편집 기본 대상 |
| 도메인당 1개 | 인프라 마스터(Infrastructure Master) | 다른 도메인 개체를 참조하는 그룹 구성원 정보 갱신 |

일부 DC는 **글로벌 카탈로그(GC)** 역할도 맡는다. GC는 포리스트 안 모든 도메인 개체의 일부 속성을 보관해, 다른 도메인의 사용자를 검색하거나 유니버설 그룹 구성원을 확인할 때 쓰인다.

### 인증 프로토콜과 포트

도메인 환경의 기본 인증 프로토콜은 **Kerberos**다. 사용자가 로그인하면 DC에서 동작하는 KDC(Key Distribution Center)가 TGT(Ticket Granting Ticket)를 발급하고, 이후 파일 서버나 웹 서버에 접근할 때는 TGT로 서비스 티켓을 받아 제시한다. 암호 자체는 네트워크로 전송되지 않는다. Kerberos를 쓸 수 없는 경우(IP 주소로 접근하는 경우, 도메인에 속하지 않은 장비 등)에는 구형 프로토콜인 NTLM으로 대체(fallback)된다. Kerberos는 시간 차이가 기본 5분을 넘으면 인증에 실패하므로, 도메인 전체가 PDC 에뮬레이터를 기준으로 시간을 맞춘다.

| 프로토콜 | 포트 | 용도 |
| --- | --- | --- |
| DNS | 53 (TCP/UDP) | DC 위치 확인, 이름 해석 |
| Kerberos | 88 (TCP/UDP) | 인증, 티켓 발급 |
| LDAP / LDAPS | 389 / 636 | 디렉터리 조회·수정 |
| 글로벌 카탈로그 | 3268 / 3269 | 포리스트 전체 검색 |
| SMB | 445 | SYSVOL·NETLOGON 공유 접근(GPO, 로그온 스크립트) |
| RPC 엔드포인트 매퍼 | 135 + 동적 포트(49152~65535) | 복제, 관리 작업 |

### 도메인 가입과 로그온 흐름

AD DS는 DNS 없이 동작하지 않는다. 클라이언트는 DC의 IP 주소를 직접 알지 못하고, DNS의 SRV 레코드를 조회해 자신의 사이트에 있는 DC를 찾는다. 그림 3은 도메인에 가입한 PC가 부팅해서 사용자가 로그인하기까지의 흐름이다.

![도메인 로그온 시퀀스. 클라이언트가 DNS SRV 질의로 DC를 찾고, LDAP 확인과 Kerberos TGT 발급을 거쳐 SYSVOL에서 GPO를 받아 적용한다](./assets/windows-server-overview-ecosystem-logon-flow.svg)
*그림 3. 도메인에 가입한 PC의 DC 탐색, 인증, GPO 적용 흐름*

1. 클라이언트가 DNS 서버에 `_ldap._tcp.<사이트>._sites.dc._msdcs.<도메인>` 같은 SRV 레코드를 질의해 DC 목록을 얻는다.
2. 응답한 DC 중 하나에 LDAP(UDP 389) 핑을 보내 자신이 속한 사이트와 도메인 정보를 확인한다.
3. 컴퓨터 계정과 사용자 계정이 각각 Kerberos로 인증하고 TGT를 받는다.
4. 서비스 티켓을 이용해 DC의 `SYSVOL` 공유에 SMB로 접근하고, 적용 대상 GPO를 내려받아 적용한다.

DC를 찾는 SRV 레코드가 제대로 조회되는지는 다음과 같이 확인할 수 있다.

```powershell
# DC 위치용 SRV 레코드 조회
Resolve-DnsName -Type SRV -Name _ldap._tcp.dc._msdcs.corp.example.com

# 현재 컴퓨터가 찾은 DC와 사이트 확인
nltest /dsgetdc:corp.example.com
```

```text
Name                                     Type   TTL   Section    NameTarget                     Priority Weight Port
----                                     ----   ---   -------    ----------                     -------- ------ ----
_ldap._tcp.dc._msdcs.corp.example.com    SRV    600   Answer     dc01.corp.example.com          0        100    389
_ldap._tcp.dc._msdcs.corp.example.com    SRV    600   Answer     dc02.corp.example.com          0        100    389
```

### 새 포리스트 만들기 예시

첫 번째 DC를 구성하는 과정은 AD DS 역할 설치와 DC로의 승격(promotion), 두 단계로 나뉜다. `Install-ADDSForest`는 새 포리스트를 만들면서 DNS 서버 역할도 함께 설치하도록 지정할 수 있다.

```powershell
# 1단계: AD DS 역할 설치
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools

# 2단계: 새 포리스트를 만들고 이 서버를 첫 번째 DC로 승격 (완료 후 자동 재부팅)
Install-ADDSForest `
    -DomainName "corp.example.com" `
    -DomainNetbiosName "CORP" `
    -InstallDns `
    -SafeModeAdministratorPassword (Read-Host -AsSecureString "DSRM 암호")

# 기존 도메인에 DC를 추가할 때
# Install-ADDSDomainController -DomainName "corp.example.com" -InstallDns -Credential (Get-Credential)
```

DSRM(Directory Services Restore Mode) 암호는 AD 데이터베이스를 복구할 때 쓰는 로컬 관리자 암호이므로 별도로 안전하게 보관해야 한다.

### AD 관련 다른 역할과 Microsoft Entra ID

Active Directory라는 이름이 붙은 역할은 AD DS 외에도 여럿 있다.

| 역할 | 용도 |
| --- | --- |
| AD CS(Certificate Services) | 사내 공개 키 인프라(PKI). 사용자·컴퓨터·웹 서버 인증서를 발급하고 GPO로 자동 등록 |
| AD FS(Federation Services) | SAML, WS-Federation, OpenID Connect 기반 SSO로 외부 웹 서비스에 AD 계정 로그인 제공 |
| AD LDS(Lightweight Directory Services) | 도메인 없이 애플리케이션 전용 LDAP 디렉터리만 제공 |
| AD RMS(Rights Management Services) | 문서·메일의 열람·복사 권한 제어 (현재는 클라우드 서비스로 대체되는 추세) |

클라우드 쪽에는 **Microsoft Entra ID**(구 Azure Active Directory)가 있다. 이름은 비슷하지만 Entra ID는 OU나 GPO, Kerberos 중심의 AD DS와 구조가 다른 클라우드 ID 서비스로, OAuth 2.0·OpenID Connect·SAML 기반으로 Microsoft 365 같은 SaaS 로그인을 처리한다. 많은 기업이 온프레미스 AD DS의 계정을 **Microsoft Entra Connect**(또는 Cloud Sync)로 Entra ID에 동기화하는 **하이브리드 ID** 구성을 사용한다.

## 그룹 정책(GPO)

**그룹 정책(Group Policy)**은 AD DS에 가입한 컴퓨터와 사용자에게 설정을 일괄 적용하는 기능이다. 설정의 묶음 하나를 **GPO(Group Policy Object)**라고 하며, GPO를 사이트·도메인·OU에 연결(link)하면 그 아래의 개체에 적용된다. 암호 정책, 화면 잠금, 방화벽 규칙, 드라이브 매핑, 소프트웨어 설치, 레지스트리 값, 그리고 뒤에서 볼 WSUS 서버 주소까지 대부분의 Windows 설정을 GPO로 관리할 수 있다.

### GPO의 구성

GPO 하나는 두 부분으로 나뉜다.

- **컴퓨터 구성**: 컴퓨터가 부팅할 때 적용. 대상은 컴퓨터 개체
- **사용자 구성**: 사용자가 로그인할 때 적용. 대상은 사용자 개체

각 구성 아래에는 다시 **정책(Policies)**과 **기본 설정(Preferences)**이 있다. 정책은 강제로 적용되고 사용자가 바꿀 수 없으며, GPO가 제거되면 원래대로 돌아간다. 기본 설정은 초기값을 넣어주는 성격이어서 사용자가 변경할 수 있고, GPO가 제거되어도 값이 남는다. 저장 위치도 둘로 나뉘어, GPO의 메타데이터(GPC)는 AD 데이터베이스에, 실제 설정 파일(GPT)은 DC의 `SYSVOL\<도메인>\Policies\{GUID}` 폴더에 저장된다.

### 적용 순서와 우선순위

여러 GPO가 같은 설정을 다르게 지정하면 **나중에 적용된 것이 이긴다.** 적용 순서는 앞 글자를 따서 **LSDOU**라고 부른다.

| 순서 | 수준 | 설명 |
| --- | --- | --- |
| 1 | Local | 각 컴퓨터의 로컬 그룹 정책 |
| 2 | Site | 컴퓨터가 속한 AD 사이트에 연결된 GPO |
| 3 | Domain | 도메인에 연결된 GPO (예: Default Domain Policy) |
| 4 | OU | 상위 OU부터 하위 OU 순서로 적용. 개체에 가장 가까운 OU가 최종 우선 |

이 기본 순서는 몇 가지 옵션으로 조정할 수 있다.

- **상속 차단(Block Inheritance)**: OU에 설정하면 상위에서 내려오는 GPO를 받지 않는다.
- **강제(Enforced)**: GPO 링크에 설정하면 하위 OU의 상속 차단을 무시하고, 하위 GPO가 같은 설정을 덮어써도 이 GPO가 이긴다.
- **보안 필터링**: GPO를 특정 보안 그룹에만 적용한다(대상에게 "읽기"와 "그룹 정책 적용" 권한 필요).
- **WMI 필터**: OS 버전이나 하드웨어 조건 같은 WMI 쿼리 결과에 따라 적용 여부를 정한다.

### 갱신 주기와 확인 방법

GPO는 부팅과 로그인 때 적용된 뒤, 백그라운드에서 일반 컴퓨터는 **90분 간격(0~30분 무작위 지연)**, DC는 **5분 간격**으로 다시 확인된다. 소프트웨어 설치나 폴더 리디렉션처럼 일부 설정은 백그라운드 갱신 때 적용되지 않고 다음 부팅이나 로그인을 기다린다.

```powershell
# 즉시 GPO 갱신
gpupdate /force

# 현재 컴퓨터와 사용자에게 적용된 GPO 요약
gpresult /r

# 결과를 HTML 보고서로 저장
gpresult /h C:\Temp\gpo-report.html

# (GroupPolicy 모듈) 새 GPO를 만들고 OU에 연결
New-GPO -Name "Workstation-Baseline" | New-GPLink -Target "OU=Workstations,DC=corp,DC=example,DC=com"
```

## DNS와 DHCP

Windows Server의 DNS 서버는 클라이언트가 도메인 컨트롤러를 찾게 하는 AD DS의 전제 조건이고, DHCP 서버는 범위·예약·장애 조치로 IP 주소를 할당한다.

### DNS 서버

Windows Server의 DNS 서버 역할은 일반적인 권한 DNS 서버이자 캐시 DNS 서버로 동작하지만, AD DS와 결합할 때 특유의 기능을 갖는다.

- **AD 통합 영역(AD-integrated zone)**: 영역 데이터를 파일이 아니라 AD 데이터베이스에 저장한다. DC끼리의 AD 복제로 영역이 동기화되므로 주/보조 서버 구분 없이 모든 DC가 영역을 수정할 수 있다.
- **보안 동적 업데이트(Secure dynamic update)**: 도메인에 가입한 컴퓨터가 자기 A 레코드를 직접 등록·갱신하되, Kerberos로 인증된 소유자만 해당 레코드를 바꿀 수 있다.
- **SRV 레코드 자동 등록**: DC는 Netlogon 서비스가 `_msdcs` 아래의 SRV 레코드를 스스로 등록해, 앞에서 본 DC 탐색이 가능해진다.
- **조건부 전달자(Conditional Forwarder)**: 특정 도메인에 대한 질의만 지정한 DNS 서버로 보낸다. 다른 포리스트와 트러스트를 맺을 때 자주 쓴다.

도메인에 가입한 클라이언트는 DNS 서버 주소로 반드시 **사내 AD DNS 서버**를 가리켜야 한다. 공용 DNS(예: 8.8.8.8)를 직접 가리키면 `_msdcs` SRV 레코드를 찾지 못해 도메인 로그온과 GPO 적용이 실패한다. 외부 이름 해석은 사내 DNS 서버의 전달자(Forwarder)나 루트 힌트를 통해 처리한다.

### DHCP 서버

DHCP 서버는 클라이언트에 IP 주소, 서브넷 마스크, 기본 게이트웨이, DNS 서버 주소를 자동으로 할당한다. 할당 과정은 Discover, Offer, Request, Acknowledge의 네 단계(DORA)로 이루어진다. Windows Server DHCP의 주요 개념은 다음과 같다.

| 개념 | 설명 |
| --- | --- |
| 범위(Scope) | 한 서브넷에 나눠줄 IP 주소 구간과 임대 기간 |
| 예약(Reservation) | 특정 MAC 주소에 항상 같은 IP를 할당 (프린터, 서버 등) |
| 옵션 | 003 라우터, 006 DNS 서버, 015 DNS 도메인 이름 등 함께 전달할 값 |
| DHCP 장애 조치 | 두 서버가 범위를 공유. 부하 분산(Load Balance) 또는 핫 스탠바이(Hot Standby) 모드 |
| AD 권한 부여 | 도메인 환경에서는 AD에 권한이 부여된(authorized) DHCP 서버만 주소를 할당해, 무단 DHCP 서버를 막는다 |

DHCP 서버는 클라이언트를 대신해 DNS 레코드를 등록하도록 설정할 수도 있어, 도메인에 가입하지 않은 장비도 이름으로 찾을 수 있게 된다.

## WSUS: 업데이트 관리

**WSUS(Windows Server Update Services)**는 Microsoft Update에서 업데이트를 받아 사내에 보관하고, 관리자가 승인한 업데이트만 클라이언트에 배포하는 역할이다. 수백, 수천 대의 PC가 각자 인터넷에서 업데이트를 받는 대신 사내 서버 한 곳에서 받아 가므로 인터넷 대역폭을 아끼고, 무엇을 언제 설치할지 통제하며, 설치 현황을 한 화면에서 보고받을 수 있다.

### 동작 구조

WSUS의 구성과 업데이트 흐름은 그림 4와 같다.

![WSUS 업데이트 흐름도. 업스트림 WSUS가 Microsoft Update와 동기화해 그룹별로 승인하고, 지사 다운스트림 서버와 클라이언트가 승인된 업데이트를 받는다](./assets/windows-server-overview-ecosystem-wsus-flow.svg)
*그림 4. WSUS 서버 계층과 업데이트 배포 흐름*

1. **동기화**: WSUS 서버가 Microsoft Update와 동기화해 업데이트 목록(메타데이터)과 설치 파일을 받는다. 어떤 제품(Windows 11, Windows Server 2025, Microsoft 365 앱 등)과 분류(보안 업데이트, 누적 업데이트, 정의 업데이트 등)를 받을지 지정할 수 있다.
2. **승인**: 관리자가 업데이트를 **컴퓨터 그룹**별로 승인하거나 거부한다. 일반적으로 파일럿 그룹에 먼저 승인해 문제가 없는지 확인한 뒤 전체로 넓힌다. 자동 승인 규칙을 만들 수도 있다.
3. **배포**: 클라이언트의 Windows Update 에이전트가 WSUS 서버에 접속해 자신에게 승인된 업데이트를 찾아 내려받고 설치한다.
4. **보고**: 클라이언트는 설치 결과와 필요 업데이트 목록을 WSUS 서버에 보고한다.

### 서버 계층과 저장소

규모가 큰 조직은 WSUS 서버를 계층으로 구성한다. 인터넷과 동기화하는 최상위 서버를 **업스트림**, 업스트림에서 받아오는 서버를 **다운스트림**이라고 한다. 다운스트림 서버는 두 가지 모드 중 하나로 동작한다.

- **복제본(Replica) 모드**: 업스트림의 승인 정보와 컴퓨터 그룹을 그대로 받아쓴다. 승인을 본사에서 일괄 관리할 때 사용한다.
- **자치(Autonomous) 모드**: 업데이트 파일만 받고 승인은 다운스트림 서버에서 따로 관리한다.

WSUS는 업데이트 메타데이터와 승인·보고 정보를 데이터베이스에 저장한다. 기본은 Windows 내부 데이터베이스(WID)이고, 대규모 환경에서는 SQL Server를 쓸 수 있다. 업데이트 파일은 지정한 콘텐츠 폴더(보통 별도 데이터 디스크)에 저장되며, 클라이언트는 IIS 위에서 동작하는 WSUS 웹 서비스에 **HTTP 8530 또는 HTTPS 8531** 포트로 접속한다.

### 설치와 클라이언트 설정

```powershell
# WSUS 역할(WID 데이터베이스)과 관리 도구 설치
Install-WindowsFeature -Name UpdateServices -IncludeManagementTools

# 설치 후 구성: 업데이트 파일을 저장할 폴더 지정
& "C:\Program Files\Update Services\Tools\wsusutil.exe" postinstall CONTENT_DIR=D:\WSUS
```

클라이언트가 어느 WSUS 서버를 바라볼지는 대개 GPO로 지정한다. `컴퓨터 구성 > 정책 > 관리 템플릿 > Windows 구성 요소 > Windows 업데이트` 경로의 주요 정책은 다음과 같다(Windows 버전에 따라 하위 폴더 이름이 조금 다를 수 있다).

| 정책 | 설정 예 |
| --- | --- |
| 인트라넷 Microsoft 업데이트 서비스 위치 지정 | `https://wsus01.corp.example.com:8531` |
| 자동 업데이트 구성 | 자동 다운로드 및 예약 설치, 설치 요일·시간 |
| 클라이언트 쪽 대상 지정 사용 | 그룹 이름 `Pilot` 등. 클라이언트가 스스로 소속 컴퓨터 그룹을 알림 |

이 정책은 결국 레지스트리의 `HKLM\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate` 아래 값으로 기록되며, 클라이언트에서 다음과 같이 확인할 수 있다.

```powershell
Get-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate" |
    Select-Object WUServer, WUStatusServer, TargetGroup
```

### WSUS의 현재 위치와 대안

Microsoft는 2024년 9월 WSUS를 **사용 중단 예정(deprecated)** 기능으로 발표했다. 이는 즉시 제거된다는 뜻이 아니라 새 기능 개발을 멈춘다는 의미로, WSUS는 Windows Server 2025에도 포함되어 있고 해당 OS의 지원 기간 동안 업데이트 콘텐츠 배포와 보안 수정은 계속된다. 다만 장기적으로는 클라우드 기반 관리 도구가 주력이 되는 흐름이다.

| 도구 | 대상 | 특징 |
| --- | --- | --- |
| WSUS | 온프레미스 PC·서버 | 사내 서버에서 승인·배포. 인터넷 연결이 제한된 환경에 적합 |
| Microsoft Configuration Manager | 대규모 온프레미스·하이브리드 | WSUS를 내부적으로 활용하면서 배포 일정, 소프트웨어 배포, 보고 기능을 확장 |
| Microsoft Intune / Windows Autopatch | 클라이언트 PC | 클라우드에서 업데이트 링(ring)으로 단계적 배포 |
| Azure Update Manager | 서버 (Azure VM, Azure Arc 연결 서버) | 온프레미스 서버도 Azure Arc에 연결하면 클라우드에서 패치 평가·예약 |

## Hyper-V: 가상화

**Hyper-V**는 Windows Server에 포함된 하이퍼바이저다. 역할을 설치하면 하이퍼바이저가 하드웨어 바로 위에서 동작하는 **Type 1(베어메탈)** 구조가 되고, 기존에 설치했던 Windows Server 자체도 하이퍼바이저 위의 특별한 파티션으로 옮겨진다.

- **부모 파티션(루트 파티션)**: 관리용 OS가 실행되는 파티션. 실제 하드웨어 드라이버를 가지고 있으며, 가상 머신의 생성·관리를 담당한다.
- **자식 파티션**: 각 가상 머신. 하드웨어에 직접 접근하지 않고, **VMBus**라는 고속 통신 채널을 통해 부모 파티션에 장치 I/O를 요청한다. 게스트 OS에 통합 서비스(Integration Services)가 있으면 이 경로로 효율적인 가상 장치(합성 장치)를 쓴다.

| 기능 | 설명 |
| --- | --- |
| 1세대 / 2세대 VM | 1세대는 BIOS 기반 레거시 장치 에뮬레이션, 2세대는 UEFI·보안 부팅·가상 TPM 지원 |
| 가상 스위치 | 외부(물리 NIC 연결), 내부(호스트와 VM 사이), 개인(VM끼리만) 세 종류 |
| 검사점(Checkpoint) | VM 상태를 특정 시점으로 저장. 프로덕션 검사점은 게스트의 VSS를 이용해 일관성 있게 저장 |
| 실시간 마이그레이션 | 실행 중인 VM을 중단 없이 다른 호스트로 이동 |
| Hyper-V 복제본 | VM을 다른 호스트나 사이트로 비동기 복제해 재해 복구에 대비 |
| 장애 조치 클러스터링과 결합 | 여러 호스트를 클러스터로 묶어 호스트 장애 시 VM을 다른 노드에서 자동 재시작 |

```powershell
# Hyper-V 역할 설치 (완료 후 재부팅)
Install-WindowsFeature -Name Hyper-V -IncludeManagementTools -Restart

# 외부 가상 스위치와 2세대 VM 만들기
New-VMSwitch -Name "External" -NetAdapterName "Ethernet0" -AllowManagementOS $true
New-VM -Name "app01" -Generation 2 -MemoryStartupBytes 4GB `
    -NewVHDPath "D:\VMs\app01.vhdx" -NewVHDSizeBytes 80GB -SwitchName "External"
```

Hyper-V는 Windows 컨테이너의 격리 방식 중 하나(Hyper-V 격리)와 Windows의 가상화 기반 보안(VBS), 자격 증명 보호(Credential Guard)의 기반 기술이기도 하다.

## IIS: 웹 서버

**IIS(Internet Information Services)**는 Windows Server의 웹 서버 역할로, Windows Server 2016부터 현재까지 버전 10.0이다. ASP.NET, ASP.NET Core(ASP.NET Core 모듈 사용), 정적 파일, PHP(FastCGI) 등을 서비스하며, WSUS의 웹 서비스나 Exchange Server의 웹 메일(Outlook on the web)처럼 다른 Microsoft 제품의 웹 구성 요소를 띄우는 기반으로도 쓰인다.

IIS의 처리 구조는 커널 모드와 사용자 모드로 나뉜다.

- **HTTP.sys**: 커널 모드 드라이버로, 포트에서 HTTP 요청을 받아 큐에 넣고 응답 캐시를 처리한다.
- **WAS(Windows Process Activation Service)와 W3SVC**: 구성 정보를 읽고, 요청이 들어온 애플리케이션 풀의 작업자 프로세스를 관리한다.
- **애플리케이션 풀과 w3wp.exe**: 애플리케이션 풀마다 별도 작업자 프로세스(`w3wp.exe`)가 실행되어, 한 사이트의 장애나 메모리 누수가 다른 사이트에 번지지 않도록 격리한다. 풀마다 실행 ID(기본 `ApplicationPoolIdentity`)와 재활용(recycling) 조건을 정할 수 있다.

| 개념 | 설명 |
| --- | --- |
| 사이트(Site) | 바인딩(프로토콜, IP, 포트, 호스트 이름)으로 구분되는 웹 사이트 단위 |
| 애플리케이션 / 가상 디렉터리 | 사이트 안의 하위 경로별 애플리케이션과 실제 폴더 매핑 |
| `applicationHost.config` | 서버 수준 구성 파일 (`%windir%\System32\inetsrv\config`) |
| `web.config` | 사이트·애플리케이션 수준 구성 파일. 상위 설정을 상속하고 덮어씀 |
| 로그 | 기본 W3C 형식, `%SystemDrive%\inetpub\logs\LogFiles` |

```powershell
# IIS 설치와 사이트 생성 (WebAdministration 모듈)
Install-WindowsFeature -Name Web-Server -IncludeManagementTools
New-WebAppPool -Name "IntranetPool"
New-Website -Name "Intranet" -Port 80 -HostHeader "intranet.corp.example.com" `
    -PhysicalPath "D:\Sites\Intranet" -ApplicationPool "IntranetPool"
```

## 파일·스토리지 서비스와 그 밖의 역할

파일 서버는 Windows Server의 가장 오래된 용도 중 하나다. **파일 및 저장소 서비스** 역할 아래에 다음 구성 요소가 있다.

| 구성 요소 | 설명 |
| --- | --- |
| SMB 파일 공유 | SMB 3.x 프로토콜로 공유 폴더 제공. 공유 권한과 NTFS 권한이 함께 적용되어 더 엄격한 쪽이 유효 |
| DFS 네임스페이스 | 여러 서버의 공유를 `\\corp.example.com\shares` 같은 하나의 논리 경로로 묶음 |
| DFS 복제(DFSR) | 서버 사이의 폴더를 변경분 단위로 복제. SYSVOL 복제에도 사용 |
| FSRM(파일 서버 리소스 관리자) | 폴더 할당량, 파일 형식 차단, 스토리지 보고서 |
| 데이터 중복 제거 | 같은 데이터 블록을 한 번만 저장해 용량 절감 |
| 저장소 공간 / 저장소 공간 다이렉트(S2D) | 여러 디스크를 풀로 묶어 가상 디스크 생성. S2D는 여러 서버의 로컬 디스크로 공유 스토리지 구성(Datacenter) |

이 외에도 자주 쓰이는 역할로는 원격 데스크톱 서비스(RDS, 다중 사용자 원격 데스크톱과 앱 게시), 원격 액세스(VPN, DirectAccess, 웹 응용 프로그램 프록시), 네트워크 정책 서버(NPS, RADIUS 인증), 인쇄 서비스, Windows 배포 서비스(WDS, 네트워크 부팅으로 OS 설치)가 있다.

## 관리 도구

Windows Server는 서버 관리자, MMC 스냅인, RSAT, Windows Admin Center, PowerShell로 관리한다.

| 도구 | 용도 |
| --- | --- |
| 서버 관리자(Server Manager) | 역할·기능 설치, 여러 서버 상태 대시보드 |
| MMC 스냅인 | Active Directory 사용자 및 컴퓨터(ADUC), 그룹 정책 관리(GPMC), DNS 관리자, DHCP 관리자, Hyper-V 관리자, IIS 관리자 등 역할별 콘솔 |
| RSAT | 관리자 PC(Windows 10/11)에 위 콘솔과 PowerShell 모듈을 설치해 원격 관리 |
| Windows Admin Center | 브라우저 기반 관리 도구. Server Core 관리에 유용하고 Azure 서비스와 연계 |
| PowerShell | 모든 역할에 대응하는 모듈(ActiveDirectory, GroupPolicy, DnsServer, DhcpServer, Hyper-V, WebAdministration, UpdateServices 등). 자동화와 대량 작업의 표준 도구 |
| Azure Arc | 온프레미스·다른 클라우드의 서버를 Azure 포털에 등록해 정책, 업데이트, 모니터링을 클라우드에서 관리 |

## 정리

Windows Server는 계정과 인증을 맡는 AD DS를 중심으로 GPO, DNS·DHCP, WSUS, Hyper-V, IIS가 각각 구성 관리, 네트워크 기반, 업데이트, 가상화, 웹 서비스를 맡는 구조다. 그림 5는 각 구성 요소가 어떤 질문에 답하는지 한눈에 비교한 것이다.

![AD DS, GPO, DNS·DHCP, WSUS, Hyper-V, IIS가 각각 답하는 질문과 핵심 개념, 주요 포트·경로를 행으로 정리한 비교표](./assets/windows-server-overview-ecosystem-summary.svg)
*그림 5. 구성 요소별 역할 비교 요약*

- Windows Server는 Windows NT 커널 기반의 서버 OS로, 현재 최신 LTSC 버전은 **Windows Server 2025**다. 에디션은 Standard, Datacenter, Datacenter: Azure Edition, Essentials로 나뉘고, 설치 옵션은 권장 기본값인 **Server Core**와 GUI가 있는 데스크톱 환경 중에서 고른다.
- 서버의 기능은 **역할, 역할 서비스, 기능** 단위로 추가하며, 서버 관리자나 `Install-WindowsFeature`로 설치한다.
- **AD DS**는 포리스트·트리·도메인·OU로 개체를 관리하고, 도메인 컨트롤러가 Kerberos 인증과 다중 마스터 복제를 담당한다. 충돌이 생길 수 있는 작업은 다섯 가지 **FSMO 역할**로 나뉘어 있다.
- **DNS**는 AD의 전제 조건이다. 클라이언트는 SRV 레코드로 DC를 찾고, AD 통합 영역과 보안 동적 업데이트로 레코드를 관리한다. **DHCP**는 범위·예약·장애 조치로 주소를 할당한다.
- **GPO**는 사이트·도메인·OU에 연결되어 **LSDOU** 순서로 적용되며, 나중에 적용된 설정이 이긴다. 강제, 상속 차단, 보안 필터링으로 범위를 조정한다.
- **WSUS**는 Microsoft Update와 동기화한 업데이트를 컴퓨터 그룹별로 승인해 배포하며, 클라이언트는 GPO로 WSUS 주소를 받는다. 2024년 사용 중단 예정으로 발표되어 새 기능 개발은 멈췄고, Intune·Windows Autopatch·Azure Update Manager 같은 클라우드 도구가 대안으로 자리 잡고 있다.
- **Hyper-V**는 Type 1 하이퍼바이저로 부모·자식 파티션 구조를 가지며, **IIS**는 HTTP.sys와 애플리케이션 풀(w3wp.exe)로 웹 애플리케이션을 격리해 실행한다.

이 구성 요소들을 실제로 운영하는 방법, 즉 이벤트 로그와 성능 모니터링, 패치 전략, 그리고 AD 보안 강화(계층형 관리 모델, LAPS, Kerberos·NTLM 관련 설정)는 [Windows Server 운영을 다룬 다음 편](/posts/tech/windows-server/windows-server-operations-monitoring-security)에서 다룬다.

## 출처

- [Microsoft Learn, What's new in Windows Server 2025](https://learn.microsoft.com/en-us/windows-server/get-started/whats-new-windows-server-2025) (확인 2026-12-04)
- [Microsoft Learn, Windows Server 2022 수명 주기](https://learn.microsoft.com/en-us/lifecycle/products/windows-server-2022) (확인 2026-12-04)
- [Microsoft Learn, What is Server Core?](https://learn.microsoft.com/en-us/windows-server/administration/server-core/what-is-server-core) (확인 2026-12-04)
- [Microsoft Learn, Active Directory FSMO roles](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/fsmo-roles) (확인 2026-12-04)
- [Windows IT Pro Blog, Windows Server Update Services (WSUS) deprecation](https://techcommunity.microsoft.com/blog/windows-itpro-blog/windows-server-update-services-wsus-deprecation/4250436) (확인 2026-12-04)
