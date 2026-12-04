---
title: "Windows Server 운영: 모니터링·이벤트 로그·패치"
description: "Windows Server 운영에 쓰는 성능 카운터와 Get-Counter, 주요 이벤트 ID와 Get-WinEvent 검색, WSUS 링 기반 패치 전략, 계층형 관리 모델·LAPS·Kerberos 중심의 AD 보안 강화를 정리한다."
date: 2026-11-29
updated: "2026-12-04"
tags: ["windows-server", "operations", "monitoring", "event-log", "patch-management", "active-directory", "security", "powershell"]
author_type: "admin"
---

> **확인 기준** 2026-11-29 · **실습 환경** Windows Server 2022, PowerShell 5.1 · **작성 방식** 명령은 직접 실행해 확인, AI로 초안 작성, 사실 확인과 최종 판단은 운영자

## 개요

[Windows Server의 구성 요소와 생태계를 다룬 이전 글](/posts/tech/windows-server/windows-server-overview-ecosystem)에 이어, 이 글은 서버와 도메인을 실제로 **운영**할 때 필요한 내용을 다룬다. 운영 작업은 크게 세 영역으로 나눌 수 있다.

- **관찰**: 서버가 지금 어떤 상태인지 수치와 로그로 확인한다. 성능 카운터, 프로세스·네트워크 조회, 이벤트 로그가 여기에 속한다.
- **대응**: 관찰한 결과에 따라 서비스를 재시작하거나, 업데이트를 적용하거나, 삭제된 개체를 복구한다.
- **보호**: 공격이 들어오기 전에 표면을 줄인다. 관리 계정 분리, 로컬 관리자 암호 관리, 인증 프로토콜 설정, 방화벽, 감사 정책이 여기에 속한다.

그림 1처럼 세 영역은 따로 떨어져 있지 않다. 감사 정책(보호)을 켜 두어야 보안 로그(관찰)에 근거가 남고, 그 로그를 보고 계정을 잠그거나 패치를 앞당기는(대응) 식으로 순환한다.

![Windows Server 운영의 세 영역인 관찰(성능·이벤트), 대응(서비스·패치·백업), 보호(계층 모델·LAPS·인증 설정)와 대표 도구가 순환하는 구조도](./assets/windows-server-operations-monitoring-security-overview.svg)
*그림 1. Windows Server 운영의 세 영역과 대표 도구*

이 글의 명령은 Windows Server 2022와 PowerShell 5.1(Windows Server 기본 탑재) 기준이며, Windows Server 2025에서 달라진 부분은 따로 표시한다. 명령은 관리자 권한으로 실행한다고 가정한다. 한국어판 Windows에서는 성능 카운터 이름, 방화벽 규칙 그룹 이름, 감사 정책 하위 범주 이름이 현지화되어 영문 예시와 다를 수 있다.

## 리소스 모니터링

Windows Server의 리소스 모니터링은 성능 카운터로 CPU·메모리·디스크 지연·네트워크를 보고, 데이터 수집기 집합으로 기준선을 남겨 비교하는 작업이다.

### GUI 도구: 작업 관리자, 리소스 모니터, 성능 모니터

데스크톱 환경이 설치된 서버라면 세 가지 기본 도구로 대부분의 상황을 먼저 파악할 수 있다.

| 도구 | 실행 | 용도 |
| --- | --- | --- |
| 작업 관리자 | `taskmgr` | CPU·메모리·디스크·네트워크 사용률과 프로세스 목록을 빠르게 확인 |
| 리소스 모니터 | `resmon` | 어떤 프로세스가 어떤 파일을 읽고 쓰는지, 어떤 포트로 통신하는지까지 세부 확인 |
| 성능 모니터 | `perfmon` | 성능 카운터를 그래프로 보거나, 데이터 수집기 집합으로 장시간 기록 |

Server Core 서버나 여러 대를 한꺼번에 볼 때는 Windows Admin Center나 PowerShell을 쓴다.

### 성능 카운터와 Get-Counter

Windows의 성능 지표는 **성능 카운터**라는 공통 형식으로 노출된다. 카운터 경로는 `\개체(인스턴스)\카운터` 형태이며, 성능 모니터와 PowerShell의 `Get-Counter`가 같은 값을 읽는다.

```powershell
# 주요 카운터를 5초 간격으로 3번 수집
$counters = @(
    '\Processor(_Total)\% Processor Time',
    '\System\Processor Queue Length',
    '\Memory\Available MBytes',
    '\Memory\Pages/sec',
    '\PhysicalDisk(_Total)\Avg. Disk sec/Read',
    '\PhysicalDisk(_Total)\Avg. Disk sec/Write',
    '\Network Interface(*)\Bytes Total/sec'
)
Get-Counter -Counter $counters -SampleInterval 5 -MaxSamples 3

# 사용 가능한 카운터 이름 찾기 (예: 메모리 관련)
Get-Counter -ListSet Memory | Select-Object -ExpandProperty Paths
```

각 카운터를 해석할 때 흔히 쓰는 기준은 다음과 같다. 서버 용도와 하드웨어에 따라 정상 범위가 다르므로, 평소 값을 **기준선(baseline)**으로 기록해 두고 그와 비교하는 것이 가장 정확하다.

| 카운터 | 의미 | 일반적인 주의 기준 |
| --- | --- | --- |
| `Processor(_Total)\% Processor Time` | 전체 CPU 사용률 | 80~85% 이상이 지속 |
| `System\Processor Queue Length` | CPU를 기다리는 스레드 수 | 코어당 2개 이상이 지속 |
| `Memory\Available MBytes` | 즉시 쓸 수 있는 물리 메모리 | 전체의 10% 미만 |
| `Memory\Pages/sec` | 디스크와 주고받은 페이지 수 | 평소보다 크게 높고 Available MBytes도 낮을 때 메모리 부족 의심 |
| `PhysicalDisk\Avg. Disk sec/Read`, `/Write` | I/O 한 번의 평균 지연(초) | 0.020(20ms) 이상이 지속 |
| `LogicalDisk\% Free Space` | 볼륨 여유 공간 비율 | 10~15% 미만 |
| `Network Interface\Bytes Total/sec` | NIC 송수신량 | 링크 속도의 70% 이상이 지속 |

### 장기 기록: 데이터 수집기 집합

간헐적으로 느려지는 문제는 그 순간을 직접 보기 어렵다. **데이터 수집기 집합(Data Collector Set)**을 만들어 두면 지정한 카운터를 일정 간격으로 파일(.blg)에 기록하고, 나중에 성능 모니터로 열어 분석할 수 있다.

```powershell
# 15초 간격으로 CPU·메모리·디스크 지연을 기록하는 수집기 생성 후 시작
logman create counter BaselinePerf -si 00:00:15 -o C:\PerfLogs\BaselinePerf `
    -c "\Processor(_Total)\% Processor Time" "\Memory\Available MBytes" "\PhysicalDisk(_Total)\Avg. Disk sec/Transfer"
logman start BaselinePerf

# 상태 확인과 중지
logman query BaselinePerf
logman stop BaselinePerf
```

### 프로세스, 디스크, 네트워크 조회

```powershell
# CPU 누적 시간이 큰 프로세스 상위 10개
Get-Process | Sort-Object CPU -Descending | Select-Object -First 10 Name, Id, CPU, WorkingSet64

# 메모리(작업 집합)를 많이 쓰는 프로세스 상위 10개
Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 Name, Id, @{n='MB';e={ '{0:N0}' -f ($_.WorkingSet64 / 1MB) }}

# 볼륨별 용량과 여유 공간
Get-Volume | Where-Object DriveLetter | Select-Object DriveLetter, FileSystemLabel, @{n='SizeGB';e={ '{0:N1}' -f ($_.Size / 1GB) }}, @{n='FreeGB';e={ '{0:N1}' -f ($_.SizeRemaining / 1GB) }}

# 대기 중인 TCP 포트와 소유 프로세스
Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess, @{n='Process';e={ (Get-Process -Id $_.OwningProcess).Name }} | Sort-Object LocalPort

# 원격 포트 연결 테스트 (예: DC의 LDAP)
Test-NetConnection -ComputerName dc01.corp.example.com -Port 389

# 마지막 부팅 시각
(Get-CimInstance Win32_OperatingSystem).LastBootUpTime
```

`svchost.exe`처럼 여러 서비스를 한 프로세스에서 실행하는 경우가 있으므로, 특정 PID에 어떤 서비스가 들어 있는지는 `tasklist /svc /fi "PID eq 1234"`로 확인한다.

### 장애 점검 순서

"서버가 느리다"거나 "로그인이 안 된다"는 보고를 받았을 때는 범위가 넓은 지표에서 좁은 원인으로 내려가는 순서로 확인하면 놓치는 부분이 줄어든다. 그림 2는 그 순서를 정리한 것이다.

![Windows Server 장애 점검 6단계 흐름도. 증상·범위, CPU·메모리, 디스크, 네트워크·이름 해석, 이벤트 로그, 최근 변경 이력 순서로 확인한다](./assets/windows-server-operations-monitoring-security-triage.svg)
*그림 2. Windows Server 장애 점검 순서*

1. **증상과 범위**: 한 서버만의 문제인지, 같은 사이트나 같은 역할의 서버 전체 문제인지 먼저 구분한다. 여러 대가 동시에 이상하다면 DNS, DC, 네트워크, 스토리지처럼 공유 자원을 의심한다.
2. **CPU·메모리**: 사용률과 대기열, 사용 가능한 메모리를 확인하고, 원인 프로세스를 찾는다.
3. **디스크**: I/O 지연과 여유 공간을 본다. 시스템 볼륨이 가득 차면 업데이트, 로그 기록, 페이지 파일이 모두 실패한다.
4. **네트워크·이름 해석**: 대상 포트에 연결되는지, 이름이 올바른 주소로 해석되는지 확인한다. 도메인 관련 증상은 대부분 여기서 DNS 문제로 드러난다.
5. **이벤트 로그**: 같은 시각의 System, Application 로그에서 오류와 경고를 찾는다.
6. **최근 변경**: 직전에 설치된 업데이트, 새로 설치된 서비스, 바뀐 GPO가 없는지 확인한다.

## 서비스와 이벤트 로그 관리

Windows Server의 서비스는 서비스 제어 관리자(SCM)가 시작 유형과 실행 계정, 실패 시 복구 동작으로 관리하고, 문제의 원인은 이벤트 로그에서 핵심 이벤트 ID를 `Get-WinEvent`로 검색해 찾는다.

### 서비스 관리

Windows 서비스는 서비스 제어 관리자(SCM)가 관리하며, 시작 유형(자동, 자동(지연된 시작), 수동, 사용 안 함)과 실행 계정, 실패 시 복구 동작을 가진다.

```powershell
# 상태 확인과 제어
Get-Service -Name W3SVC, WsusService, DNS
Restart-Service -Name W3SVC
Set-Service -Name Spooler -StartupType Disabled   # 인쇄 서버가 아니라면 스풀러 비활성화

# 자동 시작인데 실행 중이 아닌 서비스 찾기
Get-CimInstance Win32_Service -Filter "StartMode='Auto' AND State<>'Running'" |
    Select-Object Name, DisplayName, State, ExitCode

# 실패 시 복구 동작: 1분 뒤 재시작을 두 번, 실패 횟수는 하루마다 초기화
sc.exe failure MyAppService reset= 86400 actions= restart/60000/restart/60000//
sc.exe qfailure MyAppService
```

`sc` 대신 `sc.exe`라고 쓰는 이유는 PowerShell에서 `sc`가 `Set-Content`의 별칭이기 때문이다. 인쇄 스풀러는 DC를 포함해 인쇄 역할이 없는 서버에서 끄는 것이 권장된다(2021년 PrintNightmare 취약점 이후 일반화된 권고).

### 이벤트 로그의 구조

Windows의 로그는 **이벤트 로그** 서비스가 `.evtx` 파일(`%SystemRoot%\System32\winevt\Logs`)로 기록한다. 이벤트 하나는 로그 이름, 공급자(Source), **이벤트 ID**, 수준(정보·경고·오류·위험), 시각, 컴퓨터, 사용자, 상세 데이터로 이루어진다.

| 로그 | 내용 |
| --- | --- |
| System | 드라이버, 서비스 시작·중지, 부팅·종료 등 OS 구성 요소의 이벤트 |
| Application | 애플리케이션과 일부 서버 역할의 이벤트 |
| Security | 감사 정책에 따라 기록되는 로그온, 계정 관리, 권한 사용, 개체 접근 이벤트 |
| Setup | 역할·기능·업데이트 설치 관련 이벤트 |
| Forwarded Events | 다른 컴퓨터에서 전달받은 이벤트(이벤트 전달 사용 시) |
| 응용 프로그램 및 서비스 로그 | `Directory Service`, `DNS Server`, `DFS Replication`, `Microsoft-Windows-GroupPolicy/Operational` 등 역할별 상세 로그 |

### 운영자가 자주 보는 이벤트 ID

| 이벤트 ID | 로그 | 의미 |
| --- | --- | --- |
| 4624 / 4625 | Security | 로그온 성공 / 실패 (로그온 유형 2: 대화형, 3: 네트워크, 10: 원격 대화형(RDP)) |
| 4634 | Security | 로그오프 |
| 4648 | Security | 명시적 자격 증명으로 로그온 시도 (runas 등) |
| 4672 | Security | 특수 권한이 할당된 로그온 (관리자급 계정 로그온) |
| 4688 | Security | 새 프로세스 생성 (명령줄 포함 설정 시 실행 인수까지 기록) |
| 4720 / 4726 | Security | 사용자 계정 생성 / 삭제 |
| 4728 / 4732 / 4756 | Security | 전역 / 로컬 / 유니버설 보안 그룹에 구성원 추가 |
| 4740 | Security | 계정 잠김 (DC, 특히 PDC 에뮬레이터에 기록) |
| 4768 / 4769 / 4771 | Security | Kerberos TGT 요청 / 서비스 티켓 요청 / 사전 인증 실패 (DC) |
| 4776 | Security | NTLM 자격 증명 검증 |
| 1102 | Security | 보안 로그가 지워짐 |
| 7045 | System | 새 서비스 설치 |
| 6005 / 6006 / 6008 | System | 이벤트 로그 서비스 시작 / 정상 중지 / 예기치 않은 종료 |
| 1074 | System | 사용자나 프로세스에 의한 종료·재시작 (누가, 왜) |
| 41 | System | Kernel-Power: 정상 종료 없이 재부팅됨 (전원 차단, 멈춤 등) |

### Get-WinEvent로 로그 검색

이벤트 뷰어(`eventvwr.msc`)에서 필터를 걸어도 되지만, 여러 서버를 반복해서 조회할 때는 `Get-WinEvent`가 편하다. `-FilterHashtable`을 쓰면 필터링이 이벤트 로그 서비스 쪽에서 이루어져 `Where-Object`로 거르는 것보다 훨씬 빠르다.

```powershell
# 최근 24시간 System 로그의 오류(2)와 위험(1)
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2; StartTime = (Get-Date).AddHours(-24) } |
    Select-Object TimeCreated, Id, ProviderName, Message -First 20

# 최근 1시간의 로그온 실패를 계정별로 집계 (DC 또는 대상 서버에서 실행)
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-1) } |
    ForEach-Object { $_.Properties.Item(5).Value } | Group-Object | Sort-Object Count -Descending

# 최근 재시작 원인 (누가, 어떤 이유로)
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 1074, 6008, 41 } -MaxEvents 10 |
    Select-Object TimeCreated, Id, Message

# 원격 서버 조회
Get-WinEvent -ComputerName dc01 -FilterHashtable @{ LogName = 'Security'; Id = 4740 } -MaxEvents 5
```

4625 이벤트의 `Properties.Item(5)`는 실패한 계정 이름(TargetUserName) 필드다. 필드 순서는 이벤트 ID마다 다르므로, 다른 이벤트를 파싱할 때는 이벤트 뷰어의 "자세히" 탭에서 XML 구조를 먼저 확인한다.

### 로그 크기와 중앙 수집

Security 로그의 기본 최대 크기는 작아서(대략 20MB 수준) 바쁜 DC에서는 몇 시간 만에 덮어써질 수 있다. 조사에 필요한 기간을 보존하도록 크기를 늘리고, 여러 서버의 로그는 한곳으로 모은다.

```powershell
# Security 로그 최대 크기를 1GB로 변경하고 설정 확인
wevtutil sl Security /ms:1073741824
wevtutil gl Security
```

여러 서버의 로그를 모으는 방법으로는 Windows에 내장된 **WEF(Windows Event Forwarding)**가 있다. 수집 서버(Windows Event Collector)에 구독을 만들고 GPO로 각 서버가 이벤트를 전달하게 하면, 원본 서버의 로그가 지워지더라도 수집 서버에 사본이 남는다. 규모가 크면 SIEM(Microsoft Sentinel, Splunk, Elastic 등)으로 보내 상관 분석을 한다. 크기 설정과 중앙 수집 모두 GPO(`컴퓨터 구성 > 관리 템플릿 > Windows 구성 요소 > 이벤트 로그 서비스`, `이벤트 전달`)로 일괄 적용할 수 있다.

## 패치 관리

Windows Server의 패치는 Patch Tuesday 주기에 맞춰 WSUS 컴퓨터 그룹으로 업데이트 링을 만들어 단계적으로 배포하고, 설치 상태와 재부팅 필요 여부를 확인한다.

### Microsoft의 업데이트 주기

Microsoft는 매월 **둘째 주 화요일(미국 태평양 시간 기준)**에 정기 보안 업데이트를 공개한다. 이를 흔히 **Patch Tuesday**라고 부르며, 한국 시간으로는 수요일 새벽에 공개된다. 긴급한 취약점은 이 주기와 상관없이 **비정기(Out-of-band) 업데이트**로 나오기도 한다.

| 업데이트 종류 | 설명 |
| --- | --- |
| 누적 업데이트(LCU) | 그달까지의 보안·품질 수정을 모두 포함. 최신 LCU 하나만 설치하면 이전 달 수정도 함께 적용 |
| 서비스 스택 업데이트(SSU) | 업데이트를 설치하는 구성 요소 자체의 수정. 최근 버전은 LCU와 한 패키지로 결합되어 배포 |
| .NET Framework 누적 업데이트 | OS LCU와 별도로 배포 |
| 정의 업데이트 | Microsoft Defender 바이러스 백신 정의. 하루에도 여러 번 배포 |

### 업데이트 링으로 단계적 배포

모든 서버에 같은 날 업데이트를 설치하면, 업데이트에 문제가 있을 때 전체가 함께 멈춘다. 그래서 대상을 몇 개의 **링(ring)**으로 나누고 앞 링에서 문제가 없을 때 다음 링으로 넓힌다. 그림 3은 WSUS 컴퓨터 그룹을 이용한 링 배포 일정의 예다.

![Patch Tuesday부터 월말까지의 업데이트 링 배포 일정. 테스트 링, 일반 PC 링, 서버 유지 관리 창 순으로 승인하고 문제가 보이면 보류한다](./assets/windows-server-operations-monitoring-security-patch-rings.svg)
*그림 3. 업데이트 링 배포 일정 예시*

- **D+0**: WSUS가 새 업데이트를 동기화한다. 공개된 릴리스 노트의 "알려진 문제(Known issues)"와 Windows 릴리스 상태 페이지를 확인한다.
- **D+1~2 파일럿**: 테스트 서버와 IT 부서 PC 그룹에 먼저 승인한다.
- **D+3~7 일반**: 문제가 없으면 일반 PC 그룹으로 넓힌다.
- **D+7~14 서버**: 서비스 영향이 큰 서버는 미리 정한 유지 관리 창(maintenance window)에서 설치하고 재부팅한다. DC는 한 번에 한 대씩 재부팅해 인증이 끊기지 않게 한다.
- **월말**: WSUS 보고서로 준수율을 확인하고, 설치에 실패한 서버를 따로 조치한다.

장애 조치 클러스터는 **클러스터 인식 업데이트(CAU, Cluster-Aware Updating)**로 노드를 하나씩 비우고(drain) 업데이트·재부팅한 뒤 다음 노드로 넘어가게 하면 서비스 중단 없이 패치할 수 있다. Windows Server 2025 Standard·Datacenter는 Azure Arc에 연결하고 핫패치 구독을 사용하면 분기별 기준 업데이트(1·4·7·10월)를 제외한 달에는 재부팅 없이 보안 업데이트를 적용하는 **핫패치(Hotpatch)**도 쓸 수 있다.

### 설치 상태와 재부팅 필요 여부 확인

```powershell
# 최근 설치된 업데이트
Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10 HotFixID, Description, InstalledOn

# 재부팅 대기 여부 (둘 중 하나라도 True면 재부팅 필요)
Test-Path "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending"
Test-Path "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired"

# OS 빌드 번호 (월별 누적 업데이트가 적용되면 UBR 값이 올라간다)
Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion" | Select-Object ProductName, CurrentBuild, UBR
```

`Get-HotFix`는 Win32_QuickFixEngineering 정보를 읽기 때문에 일부 업데이트(.NET, 드라이버 등)는 목록에 나오지 않는다. 정확한 패치 수준은 빌드 번호(`CurrentBuild.UBR`)를 Microsoft 업데이트 기록 페이지의 KB 번호와 대조해 확인한다.

## Active Directory 보안 강화

AD DS는 조직의 모든 계정을 쥐고 있으므로, 공격자에게는 DC나 도메인 관리자 계정이 최종 목표가 된다. 실제 침해 사고는 대부분 일반 PC 한 대를 장악한 뒤 그 PC에 남은 자격 증명을 이용해 점점 높은 권한으로 옮겨 가는(lateral movement) 방식으로 진행된다. 아래 설정들은 이 이동 경로를 끊는 데 초점을 둔다.

### 계층형 관리 모델

**계층형 관리 모델(Tiered Administration Model)**은 자산과 관리 계정을 중요도에 따라 계층으로 나누고, **높은 계층의 계정이 낮은 계층의 시스템에 로그인하지 않도록** 하는 원칙이다. 높은 권한의 계정으로 일반 PC에 로그인하면 그 PC의 메모리에 자격 증명이 남고, PC가 장악되면 그 계정도 함께 넘어가기 때문이다. 그림 4는 세 계층과 허용·차단되는 로그온 방향을 보여준다.

![계층형 관리 모델 도식. Tier 0(도메인 컨트롤러 등), Tier 1(서버), Tier 2(사용자 PC)의 관리 계정이 같은 계층에만 로그인하고 하위 계층 로그인은 막힌다](./assets/windows-server-operations-monitoring-security-tier-model.svg)
*그림 4. 계층형 관리 모델과 로그온 제한 방향*

| 계층 | 포함 자산 | 관리 계정 예시 |
| --- | --- | --- |
| Tier 0 | DC, AD CS, AD FS, Entra Connect 서버, 이들을 관리하는 시스템 | `t0-kim` (Domain Admins 등) |
| Tier 1 | 멤버 서버, 업무 애플리케이션, 데이터베이스 | `t1-kim` (서버 관리 그룹) |
| Tier 2 | 사용자 PC, 프린터 | `t2-kim` (헬프데스크 그룹) |

한 관리자는 계층마다 별도 계정을 갖고, 일상 업무(메일, 웹)는 권한 없는 일반 계정으로 한다. 로그온 제한은 GPO의 사용자 권한 할당(`로컬 로그온 거부`, `원격 데스크톱 서비스를 통한 로그온 거부`, `네트워크에서 이 컴퓨터 액세스 거부` 등)이나 인증 정책·사일로(Authentication Policy Silo)로 강제한다. 최상위 계정은 인터넷과 메일이 차단된 **관리 전용 PC(PAW, Privileged Access Workstation)**에서만 사용한다. Microsoft는 이 모델을 클라우드까지 포함하도록 확장한 **엔터프라이즈 액세스 모델**을 현재 권장 체계로 제시하지만, 온프레미스 AD에서는 세 계층 구분이 여전히 널리 쓰인다.

이와 함께 다음을 점검한다.

- **특권 그룹 최소화**: Domain Admins, Enterprise Admins, Schema Admins, Administrators, Account Operators, Backup Operators의 구성원을 주기적으로 확인한다. Enterprise Admins와 Schema Admins는 평소 비워 두고 필요할 때만 넣는다.
- **Protected Users 그룹**: 이 그룹의 계정은 NTLM 인증, Kerberos DES·RC4 사용, 자격 증명 위임, 자격 증명 캐싱이 막힌다. 관리 계정을 넣으면 자격 증명 탈취 위험이 크게 줄어든다(서비스 계정이나 컴퓨터 계정에는 쓰지 않는다).
- **"계정이 중요하므로 위임할 수 없음"**: 관리 계정에 설정해 다른 서버가 이 계정의 자격 증명을 대신 쓰지 못하게 한다.

```powershell
# 주요 특권 그룹의 구성원 확인 (중첩 그룹까지 펼쳐서)
foreach ($g in 'Domain Admins', 'Enterprise Admins', 'Schema Admins', 'Administrators') {
    Get-ADGroupMember -Identity $g -Recursive | Select-Object @{n='Group';e={ $g }}, SamAccountName, objectClass
}

# 90일 넘게 로그인하지 않은 활성 사용자 계정
Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object Enabled |
    Select-Object SamAccountName, LastLogonDate
```

### Windows LAPS: 로컬 관리자 암호 관리

이미지로 PC를 배포하면 모든 PC의 로컬 Administrator 암호가 같아지기 쉽다. 그러면 한 대에서 얻은 암호 해시로 나머지 모든 PC에 로그인할 수 있다(Pass-the-Hash). **Windows LAPS(Local Administrator Password Solution)**는 컴퓨터마다 로컬 관리자 암호를 무작위로 만들고 주기적으로 바꾼 뒤, 그 값을 AD(또는 Microsoft Entra ID)의 컴퓨터 개체에 저장한다. 2023년 4월 업데이트부터 Windows Server 2019 이상과 Windows 10/11에 OS 기능으로 내장되었으며, 예전의 별도 설치형 LAPS(레거시 Microsoft LAPS)를 대체한다.

```powershell
# 1. 스키마 확장 (스키마 관리자 권한, 포리스트당 한 번)
Update-LapsADSchema

# 2. 대상 OU의 컴퓨터가 자기 암호 속성을 갱신할 수 있도록 권한 부여
Set-LapsADComputerSelfPermission -Identity "OU=Servers,DC=corp,DC=example,DC=com"

# 3. GPO 설정 후, 권한 있는 관리자가 암호 조회
Get-LapsADPassword -Identity srv01 -AsPlainText

# 대상 컴퓨터에서 즉시 정책 처리 / 암호 즉시 교체
Invoke-LapsPolicyProcessing
Reset-LapsPassword
```

정책은 `컴퓨터 구성 > 정책 > 관리 템플릿 > 시스템 > LAPS`에서 설정한다. 백업 위치(AD 또는 Entra ID), 암호 길이·복잡도, 교체 주기, **암호 암호화**(도메인 기능 수준 2016 이상 필요), 암호 사용 후 자동 교체 등을 지정할 수 있다. DC에서는 로컬 계정 대신 DSRM 암호를 백업하도록 설정할 수 있다.

### Kerberos와 NTLM 설정

이전 글에서 본 것처럼 도메인 인증의 기본은 Kerberos이고 NTLM은 대체 수단이다. 보안 측면에서는 NTLM 사용을 줄이고 Kerberos를 강한 암호화로 쓰도록 맞추는 것이 방향이다.

- **NTLMv1과 LM 차단**: `네트워크 보안: LAN Manager 인증 수준`을 "NTLMv2 응답만 보내고 LM 및 NTLM은 거부"(레지스트리 `LmCompatibilityLevel` = 5)로 설정한다. Microsoft는 2024년에 NTLM 전체를 사용 중단 예정 기능으로 발표했고, Windows 11 24H2와 Windows Server 2025에서는 NTLMv1이 제거되었다.
- **NTLM 감사 후 제한**: `네트워크 보안: NTLM 제한` 정책을 먼저 "감사"로 설정해 NTLM을 쓰는 애플리케이션과 서버를 찾고(`Microsoft-Windows-NTLM/Operational` 로그), 예외를 정리한 뒤 차단 범위를 넓힌다. 4776 이벤트도 근거가 된다.
- **Kerberos 암호화 형식**: RC4·DES 대신 AES(AES128, AES256)만 쓰도록 `네트워크 보안: Kerberos에 허용할 암호화 유형 구성`을 설정한다. RC4로 암호화된 서비스 티켓은 오프라인 암호 추측에 취약하다.
- **Kerberoasting 대비**: SPN이 등록된 서비스 계정은 누구나 서비스 티켓을 요청해 오프라인으로 암호를 추측해 볼 수 있다. 사람이 정한 짧은 암호 대신 **gMSA(그룹 관리 서비스 계정)**를 써서 AD가 240바이트 무작위 암호를 자동 관리하게 한다.
- **AS-REP Roasting 대비**: "Kerberos 사전 인증 요구 안 함" 옵션이 켜진 계정이 없는지 확인한다.
- **krbtgt 암호 주기적 재설정**: TGT를 서명하는 `krbtgt` 계정의 암호는 침해가 의심될 때와 정기적으로 재설정한다. 이전 암호도 한 번은 유효하므로, 복제가 끝난 뒤 **두 번** 재설정해야 기존 위조 티켓(Golden Ticket)이 무효화된다.

```powershell
# SPN이 등록된 사용자 계정 (Kerberoasting 대상 후보)
Get-ADUser -Filter "ServicePrincipalName -like '*'" -Properties ServicePrincipalName, PasswordLastSet |
    Select-Object SamAccountName, PasswordLastSet, ServicePrincipalName

# 사전 인증이 꺼진 계정 (AS-REP Roasting 대상 후보)
Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true' | Select-Object SamAccountName

# gMSA 만들기 (포리스트에 KDS 루트 키가 없으면 먼저 Add-KdsRootKey 실행)
New-ADServiceAccount -Name svc-sql -DNSHostName svc-sql.corp.example.com `
    -PrincipalsAllowedToRetrieveManagedPassword "SQL-Servers"
# 사용할 서버에서 설치·확인
Install-ADServiceAccount -Identity svc-sql
Test-ADServiceAccount -Identity svc-sql
```

### SMB, LDAP, RDP 설정

| 대상 | 설정 | 이유 |
| --- | --- | --- |
| SMBv1 | 제거 (`Uninstall-WindowsFeature FS-SMB1`). Windows Server 2019 이후 기본 미설치 | EternalBlue(WannaCry) 등 치명적 취약점의 통로 |
| SMB 서명 | 서버·클라이언트 모두 서명 요구. Windows Server 2025, Windows 11 24H2부터 기본값이 강화됨 | 중간자 공격과 NTLM 릴레이 방지 |
| LDAP 서명·채널 바인딩 | `도메인 컨트롤러: LDAP 서버 서명 요구 사항`을 서명 필요로, LDAPS 채널 바인딩 토큰 요구 | LDAP 릴레이 공격 방지 |
| RDP | 네트워크 수준 인증(NLA) 필수, 관리 대역에서만 3389 허용, 외부 노출 금지(RD 게이트웨이나 VPN 경유) | 무차별 대입과 RDP 취약점 노출 감소 |
| 인쇄 스풀러 | 인쇄 역할이 없는 서버(특히 DC)에서 중지·사용 안 함 | PrintNightmare 계열 취약점, 강제 인증 유도 경로 |

```powershell
# SMB 서버 설정 확인
Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol, RequireSecuritySignature, EncryptData

# 서명 요구 설정
Set-SmbServerConfiguration -RequireSecuritySignature $true -Force
```

### 방화벽, 바이러스 백신, 자격 증명 보호

Windows Server는 프로필(도메인, 개인, 공용)별로 동작하는 **Windows Defender 방화벽**을 기본으로 켠 상태로 설치된다. 역할을 설치하면 필요한 규칙이 자동으로 추가되므로, 운영자는 주로 원격 관리 포트의 허용 범위를 좁히는 데 집중한다.

```powershell
# 프로필별 방화벽 상태
Get-NetFirewallProfile | Select-Object Name, Enabled, DefaultInboundAction, DefaultOutboundAction

# 관리 대역(10.10.0.0/24)에서만 RDP 허용하는 규칙 추가
New-NetFirewallRule -DisplayName "RDP from admin subnet" -Direction Inbound -Protocol TCP `
    -LocalPort 3389 -RemoteAddress 10.10.0.0/24 -Action Allow -Profile Domain

# 기본 RDP 허용 규칙 확인 (한국어판은 그룹 이름이 '원격 데스크톱')
Get-NetFirewallRule -DisplayGroup "Remote Desktop" | Select-Object DisplayName, Enabled, Profile

# Microsoft Defender 바이러스 백신 상태
Get-MpComputerStatus | Select-Object AMServiceEnabled, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated
```

Windows Server 2016부터 **Microsoft Defender 바이러스 백신**이 기본 탑재되어 있고, 엔드포인트 탐지·대응(EDR)이 필요하면 Microsoft Defender for Endpoint 같은 제품에 온보딩한다. **Credential Guard**는 가상화 기반 보안(VBS)으로 LSASS의 자격 증명 비밀을 격리해, 메모리에서 해시를 빼내는 공격(Mimikatz 등)을 막는다. Windows Server 2025에서는 요구 사항을 만족하는 도메인 가입 서버(DC 제외)에서 기본으로 켜진다. 보안 설정의 출발점으로는 Microsoft Security Compliance Toolkit의 **보안 기준(Security Baseline)** GPO나 CIS Benchmark를 가져와 환경에 맞게 조정하는 방법이 많이 쓰인다.

### 감사 정책

Security 로그에 무엇이 남는지는 **감사 정책**이 정한다. 기본 감사 정책(9개 범주) 대신 **고급 감사 정책 구성**(`컴퓨터 구성 > 정책 > Windows 설정 > 보안 설정 > 고급 감사 정책 구성`)의 하위 범주 단위로 설정하는 것이 권장되며, 두 방식을 섞으면 결과가 예측하기 어려워진다.

| 하위 범주 | 권장 | 남는 이벤트 예 |
| --- | --- | --- |
| 자격 증명 유효성 검사 | 성공·실패 | 4776 |
| Kerberos 인증 서비스 / 서비스 티켓 작업 | 성공·실패 (DC) | 4768, 4769, 4771 |
| 로그온 / 특수 로그온 | 성공·실패 / 성공 | 4624, 4625, 4672 |
| 사용자 계정 관리 / 보안 그룹 관리 | 성공·실패 / 성공 | 4720, 4740, 4728 |
| 프로세스 만들기 | 성공 | 4688 (`프로세스 만들기 이벤트에 명령줄 포함` 정책 함께 사용) |
| 디렉터리 서비스 변경 | 성공 (DC) | 5136 (AD 개체 속성 변경) |
| 감사 정책 변경 | 성공 | 4719 |

```powershell
# 현재 적용된 감사 정책 전체 보기
auditpol /get /category:*
```

## 백업과 복구

도메인 컨트롤러(DC)는 시스템 상태 백업과 AD 휴지통으로 복구 수단을 미리 갖춰 둔다.

### 시스템 상태 백업

DC를 복구하려면 AD 데이터베이스, SYSVOL, 레지스트리, 부팅 파일 등을 묶은 **시스템 상태(System State)** 백업이 필요하다. Windows Server 백업 기능이나 이를 지원하는 백업 제품으로 받으며, 백업이 **삭제 표시 수명(tombstone lifetime, 기본 180일)**보다 오래되면 복원에 쓸 수 없으므로 정기적으로 갱신해야 한다.

```powershell
# Windows Server 백업 기능 설치 후 시스템 상태 백업
Install-WindowsFeature -Name Windows-Server-Backup
wbadmin start systemstatebackup -backupTarget:E: -quiet

# 백업 목록 확인
wbadmin get versions
```

### AD 휴지통

사용자나 OU를 실수로 지웠을 때 백업 복원 없이 되살리려면 **AD 휴지통(Recycle Bin)**을 미리 켜 두어야 한다. 포리스트 기능 수준 Windows Server 2008 R2 이상에서 쓸 수 있고, 한 번 켜면 끌 수 없다. 삭제된 개체는 그룹 구성원 같은 속성까지 유지된 채 보관된다.

```powershell
# AD 휴지통 사용 (포리스트당 한 번, 되돌릴 수 없음)
Enable-ADOptionalFeature -Identity "Recycle Bin Feature" -Scope ForestOrConfigurationSet -Target "corp.example.com"

# 삭제된 사용자 찾기와 복원
Get-ADObject -Filter "samAccountName -eq 'kim.minsu'" -IncludeDeletedObjects | Restore-ADObject
```

OU에는 **실수로 삭제되지 않도록 보호** 옵션이 기본으로 켜져 있지만, 사용자·그룹 개체에는 기본으로 켜져 있지 않다. 중요한 서비스 계정과 그룹에는 이 옵션을 직접 설정한다.

## 정리

- 운영은 **관찰(모니터링·로그) → 대응(서비스·패치·복구) → 보호(계정·인증·감사)**가 맞물려 순환하는 작업이다.
- 성능은 **성능 카운터**(`Get-Counter`, 성능 모니터)로 CPU·메모리·디스크 지연·네트워크를 보고, 데이터 수집기 집합으로 **기준선**을 남겨 비교한다. 장애는 범위 확인 → 리소스 → 네트워크·DNS → 이벤트 로그 → 최근 변경 순으로 좁혀 간다.
- **이벤트 로그**는 `Get-WinEvent -FilterHashtable`로 검색하고, 4624·4625·4740·4768·4769·7045·1102 같은 핵심 이벤트 ID를 기억해 둔다. Security 로그 크기를 늘리고 WEF나 SIEM으로 중앙 수집한다.
- 패치는 **Patch Tuesday** 주기에 맞춰 WSUS 컴퓨터 그룹으로 **업데이트 링**을 만들어 단계적으로 배포하고, 클러스터는 CAU, Windows Server 2025는 핫패치를 활용할 수 있다.
- AD 보안은 **계층형 관리 모델**로 상위 계정의 자격 증명 노출을 막는 데서 시작한다. **Windows LAPS**로 로컬 관리자 암호를 컴퓨터마다 다르게 하고, NTLM 축소·Kerberos AES·gMSA·krbtgt 재설정, SMB 서명과 LDAP 서명으로 인증 경로를 강화한다.
- **감사 정책**은 고급 감사 정책 구성으로 하위 범주 단위로 켜고, DC는 **시스템 상태 백업**과 **AD 휴지통**으로 복구 수단을 미리 갖춰 둔다.

## 출처

- [Microsoft Learn, Get-Counter](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-counter) (확인 2026-12-04)
- [Microsoft Learn, Windows LAPS overview](https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview) (확인 2026-12-04)
- [Microsoft Learn, Enterprise access model](https://learn.microsoft.com/en-us/security/privileged-access-workstations/privileged-access-access-model) (확인 2026-12-04)
- [Microsoft Learn, Hotpatch for Windows Server](https://learn.microsoft.com/en-us/windows-server/get-started/hotpatch) (확인 2026-12-04)
- [Microsoft Learn, Credential Guard](https://learn.microsoft.com/en-us/windows/security/identity-protection/credential-guard/) (확인 2026-12-04)
