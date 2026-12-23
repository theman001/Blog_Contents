---
title: "MITRE ATT&CK 개요: 전술·기법·절차로 공격자 행동 읽기"
description: "MITRE ATT&CK의 전술·기법·하위 기법·절차 구조와 매트릭스 읽는 법을 설명하고, v20.1 기준 Enterprise 15개 전술, v19의 Defense Evasion 분리, 그룹·완화책·탐지 전략 객체를 정리한다."
date: "2026-12-09"
tags: ["security", "mitre-attack", "threat-intelligence", "detection-engineering", "ttp"]
author_type: "admin"
---

## 개요

MITRE ATT&CK®는 실제 공격에서 관찰된 공격자 행동을 "무엇을 이루려 하는가"와 "어떻게 하는가"에 따라 분류한 지식 베이스다. MITRE(The MITRE Corporation)가 만들고 관리하며, 공개된 위협 인텔리전스와 사고 보고서에서 공통된 공격 방식을 뽑아 정리한다. 보안 업계에서는 공격자의 행동을 설명할 때 "T1566 피싱으로 들어와 T1003으로 자격 증명을 덤프했다"처럼 ATT&CK의 번호와 이름을 공통어로 쓴다.

ATT&CK의 구조는 요리책에 빗대면 이해하기 쉽다. "국물을 낸다"는 지금 이루려는 목표이고, "뼈를 우린다"는 그 목표를 이루는 방법이며, "사골을 우린다"는 그 방법을 더 구체적으로 적은 것이다. 그리고 어느 식당이 실제로 끓인 레시피가 있다. ATT&CK도 똑같이 목표(전술), 방법(기법), 구체적인 방법(하위 기법), 실제 사례(절차)의 네 층으로 공격자 행동을 정리한다. 다만 요리 순서와 달리 ATT&CK의 전술에는 정해진 순서가 없다. 공격자는 어떤 전술을 건너뛰기도 하고, 한 번의 침입에서 같은 전술을 여러 번 되풀이하기도 한다.

이 글은 ATT&CK 연재의 첫 글로, ATT&CK가 무엇을 담고 있고 어떻게 읽는지를 설명한다. 이 연재는 이어서 Enterprise 매트릭스의 15개 전술을 한 편씩 다룬다. 수치와 목록은 2026년 10월 13일 공개된 ATT&CK v20.1 기준이다.

## ATT&CK의 출발과 범위

ATT&CK는 공격자가 네트워크에 들어온 뒤의 행동을 탐지하려는 연구에서 출발했다. MITRE는 2013년 FMX라는 연구 프로젝트에서 엔드포인트 텔레메트리(단말에서 수집한 동작 기록)와 분석 규칙으로 침입 후 공격자를 얼마나 잘 찾을 수 있는지 시험했고, 이때 지능형 지속 위협(APT, Advanced Persistent Threat)이 윈도 기업 네트워크에서 쓰는 전술·기법·절차를 정리한 것이 ATT&CK의 시작이다. ATT&CK는 FMX에서 센서와 분석 규칙의 효과를 시험하는 기준이었고, 공격 쪽과 방어 쪽이 함께 쓰는 공통 언어 역할을 했다.

지금의 ATT&CK는 세 개의 기술 도메인으로 나뉜다. 도메인마다 매트릭스와 전술 목록이 따로 있다.

| 도메인 | 대상 | 전술 | 기법 | 하위 기법 |
| --- | --- | --- | --- | --- |
| Enterprise | 기업 IT 네트워크와 클라우드 | 15 | 227 | 479 |
| Mobile | 안드로이드·iOS 모바일 기기 | 12 | 78 | 47 |
| ICS | 산업 제어 시스템 | 12 | 78 | 26 |

*v20 릴리스 노트 기준*

이 연재가 다루는 Enterprise 도메인은 다시 플랫폼으로 나뉜다. 윈도, macOS, 리눅스 같은 운영체제와 IaaS·SaaS·Office Suite·Identity Provider 같은 클라우드 환경, 네트워크 장비, 컨테이너, ESXi 하이퍼바이저가 있고, 침입 전 단계의 기법에는 PRE라는 플랫폼이 붙는다. 하나의 기법이 여러 플랫폼에 걸칠 수 있다.

ATT&CK는 1년에 두 번 갱신된다. 최근에는 4월과 10월에 새 버전이 나왔다(v17 2025년 4월, v18 2025년 10월, v19 2026년 4월, v20 2026년 10월). 그래서 ATT&CK를 인용할 때는 버전을 함께 적는 것이 좋다. 같은 기법이 버전에 따라 다른 전술로 옮겨 가거나 번호가 바뀌기도 하기 때문이다.

## 전술, 기법, 하위 기법, 절차

ATT&CK의 네 층은 각각 다른 질문에 답한다. 그림 1은 자격 증명 탈취를 예로 네 층을 나란히 놓은 것이다.

- **전술(tactic)**: 공격자가 그 행동을 "왜" 하는지, 즉 전술적 목표다. 예를 들어 자격 증명 접근(Credential Access) 전술의 목표는 계정 이름과 비밀번호를 훔치는 것이다. ID는 `TA0006`처럼 `TA`로 시작한다.
- **기법(technique)**: 그 목표를 "어떻게" 이루는지다. OS 자격 증명 덤프(OS Credential Dumping, `T1003`)는 운영체제가 보관한 해시나 평문 비밀번호를 빼내는 기법이다.
- **하위 기법(sub-technique)**: 기법을 더 낮은 수준에서 구체적으로 나눈 것이다. `T1003.001` LSASS 메모리는 윈도의 인증 프로세스인 LSASS(Local Security Authority Subsystem Service)의 메모리에서 자격 증명을 꺼내는 방식이다. ID는 기법 번호 뒤에 점과 세 자리 숫자를 붙인다.
- **절차(procedure)**: 특정 공격자가 그 기법을 실제로 어떻게 구현했는지다. "PowerShell로 lsass.exe에 코드를 주입해 메모리를 긁어 자격 증명을 덤프했다"가 절차의 예다. 절차에는 따로 ID가 없고, 기법 페이지의 "Procedure Examples" 절에 실제 사례로 실린다.

![자격 증명 탈취를 예로 전술 TA0006, 기법 T1003, 하위 기법 T1003.001, 실제 절차 사례를 위에서 아래로 연결한 ATT&CK 네 층 구조도](./assets/overview-hierarchy.svg)
*그림 1. 전술, 기법, 하위 기법, 절차의 관계*

하위 기법과 절차는 둘 다 기법보다 구체적이지만 목적이 다르다. 하위 기법은 행동을 분류하는 칸이고, 절차는 실제로 일어난 일을 기록한 사례다. 그래서 절차 하나에 여러 기법이 섞일 수 있다. 위의 절차 예시에는 PowerShell 실행, 프로세스 인젝션, LSASS 메모리 덤프라는 세 가지 행동이 함께 들어 있다. 보안 업계에서 흔히 쓰는 TTP(Tactics, Techniques, and Procedures)라는 말은 이 세 층을 묶어 부르는 이름이다.

## 매트릭스 읽는 법

ATT&CK 매트릭스는 전술을 열로, 기법을 그 아래 칸으로 늘어놓은 표다. Enterprise 매트릭스를 열면 맨 왼쪽 정찰(Reconnaissance)부터 맨 오른쪽 영향(Impact)까지 15개 열이 있고, 각 열 아래에 그 전술에 속한 기법이 나열된다. 기법 이름 옆 괄호 속 숫자는 하위 기법의 개수다.

매트릭스를 읽을 때 알아 둘 점은 세 가지다.

1. **기법 하나가 여러 열에 나올 수 있다.** 유효한 계정(Valid Accounts, `T1078`)은 초기 접근, 지속성, 권한 상승, 은닉의 네 전술에 동시에 속한다. 훔친 계정으로 처음 들어올 수도, 접근을 유지할 수도, 더 높은 권한을 얻을 수도, 정상 사용자처럼 보일 수도 있기 때문이다. 같은 행동이라도 공격자의 목적에 따라 다른 전술로 분류된다. 15개 전술의 기법 수를 모두 더하면 259개지만 중복을 빼면 227개인 이유가 여기에 있다.
2. **열의 순서는 진행 순서가 아니다.** ATT&CK의 FAQ는 전술에 순서가 없고 한 번의 침입에서 모든 전술이 나타나지도 않는다고 설명한다. 공격자의 목표는 작전 중에 계속 바뀐다. 전술 ID 번호도 열 순서와 맞지 않는다. 명령 및 제어(`TA0011`)는 유출(`TA0010`)보다 앞 열에 있다.
3. **매트릭스는 관찰된 행동만 담는다.** 공개 보고서로 확인된 행동만 기법이 되므로, 매트릭스에 없는 공격 방식도 얼마든지 있을 수 있다.

ATT&CK와 자주 비교되는 모델이 록히드 마틴의 사이버 킬 체인(Cyber Kill Chain)이다. 킬 체인은 공격의 큰 흐름을 순서가 있는 단계로 나눠 보여 준다. ATT&CK는 그보다 낮은 수준에서 개별 행동을 기술하고, 전술 사이에 순서를 두지 않는다. 두 모델은 서로 대체하는 관계가 아니라 쓰임새가 다른 보완 관계다.

## Enterprise의 15개 전술

Enterprise 매트릭스의 15개 전술은 다음과 같다. "공격자의 목표"는 ATT&CK가 각 전술 페이지 첫 줄에 적은 설명을 옮긴 것이고, 링크가 걸린 전술 이름은 이 연재에서 그 전술을 다룬 글로 이어진다.

| ID | 전술 | 공격자의 목표 | 기법 수 |
| --- | --- | --- | --- |
| TA0043 | [정찰(Reconnaissance)](/posts/tech/security/mitre-attack/reconnaissance) | 앞으로의 작전을 계획하는 데 쓸 정보를 모은다 | 12 |
| TA0042 | [자원 개발(Resource Development)](/posts/tech/security/mitre-attack/resource-development) | 작전을 뒷받침할 자원을 마련한다 | 9 |
| TA0001 | [초기 접근(Initial Access)](/posts/tech/security/mitre-attack/initial-access) | 네트워크 안으로 들어온다 | 11 |
| TA0002 | [실행(Execution)](/posts/tech/security/mitre-attack/execution) | 시스템에서 악성 코드나 명령을 실행한다 | 22 |
| TA0003 | [지속성(Persistence)](/posts/tech/security/mitre-attack/persistence) | 확보한 발판을 유지한다 | 22 |
| TA0004 | [권한 상승(Privilege Escalation)](/posts/tech/security/mitre-attack/privilege-escalation) | 더 높은 권한을 얻는다 | 13 |
| TA0005 | [은닉(Stealth)](/posts/tech/security/mitre-attack/stealth) | 행동을 숨겨 정상 활동처럼 보이게 한다 | 31 |
| TA0112 | [방어 무력화(Defense Impairment)](/posts/tech/security/mitre-attack/defense-impairment) | 보안 장치·파이프라인·도구를 망가뜨려 방어자가 상황을 보거나 믿지 못하게 한다 | 18 |
| TA0006 | [자격 증명 접근(Credential Access)](/posts/tech/security/mitre-attack/credential-access) | 계정 이름과 비밀번호를 훔친다 | 18 |
| TA0007 | [탐색(Discovery)](/posts/tech/security/mitre-attack/discovery) | 침입한 환경을 파악한다 | 34 |
| TA0008 | [측면 이동(Lateral Movement)](/posts/tech/security/mitre-attack/lateral-movement) | 환경 안의 다른 시스템으로 옮겨 간다 | 9 |
| TA0009 | [수집(Collection)](/posts/tech/security/mitre-attack/collection) | 목표에 필요한 데이터를 모은다 | 17 |
| TA0011 | [명령 및 제어(Command and Control)](/posts/tech/security/mitre-attack/command-and-control) | 장악한 시스템과 통신하며 조종한다 | 18 |
| TA0010 | [유출(Exfiltration)](/posts/tech/security/mitre-attack/exfiltration) | 데이터를 훔쳐 낸다 | 10 |
| TA0040 | [영향(Impact)](/posts/tech/security/mitre-attack/impact) | 시스템과 데이터를 조작·중단·파괴한다 | 15 |

15개 전술을 침입이 흔히 흘러가는 순서로 묶으면 그림 2와 같다. 정찰과 자원 개발은 피해 조직 바깥에서 일어나는 준비 단계이고, 초기 접근으로 들어온 공격자는 실행·지속성·권한 상승으로 자리를 잡는다. 은닉과 방어 무력화로 탐지를 피하면서 자격 증명 접근·탐색·측면 이동으로 내부를 넓히고, 마지막으로 수집·명령 및 제어·유출·영향으로 목표를 이룬다. 이 묶음은 이해를 돕기 위한 것이고, 앞에서 설명했듯 실제 침입은 이 순서를 따르지 않는 경우가 많다.

![Enterprise ATT&CK 15개 전술을 침입 전 준비, 진입, 자리 잡기, 숨기와 무력화, 내부 확장, 목표 달성의 여섯 묶음으로 나누고 전술별 ID와 기법 수를 적은 도식](./assets/overview-tactics.svg)
*그림 2. Enterprise ATT&CK의 15개 전술과 전술별 기법 수(v20.1)*

## 최근 변화: v19의 전술 분리와 v20의 AI 기법

2026년 4월의 v19는 Enterprise 매트릭스의 전술 구성을 바꿨다. 그전까지 있던 방어 회피(Defense Evasion) 전술을 은닉(Stealth)과 방어 무력화(Defense Impairment)로 나눈 것이다. ATT&CK 팀의 설명에 따르면 방어 회피에는 40개가 넘는 기법이 모여 있었고, 그 안에 성격이 전혀 다른 두 행동이 섞여 있었다.

- **은닉**: 보안 장치는 정상으로 돌아가는데 공격자가 정상 활동처럼 보여서 잡히지 않는 경우다. 윈도 기본 프로그램을 거쳐 악성 코드를 실행하거나, 파일을 난독화하거나, 정상 프로세스로 위장하는 기법이 여기에 속한다. 방어 쪽에는 정상과 악성을 가려내는 행위 분석이 필요하다.
- **방어 무력화**: 공격자가 보안 장치 자체를 망가뜨리는 경우다. EDR(Endpoint Detection and Response) 에이전트를 끄거나, 로그 수집 경로를 끊거나, 신뢰 체계를 무너뜨리는 기법이 여기에 속한다. 방어 쪽에는 변조 방지와 보안 장치가 제대로 동작하는지 계속 확인하는 일이 필요하다.

은닉은 방어 회피의 전술 ID `TA0005`를 물려받았고, 방어 무력화는 새 ID `TA0112`를 받았다. 대부분의 기법은 번호를 유지한 채 소속 전술만 바뀌었지만, 방어 무력화(Impair Defenses, `T1562`) 기법은 해체됐다. `T1562`와 하위 기법 일부는 새 기법 도구 비활성화·수정(Disable or Modify Tools, `T1685`)으로 합쳐졌고, 나머지 하위 기법은 새 번호로 다시 발급됐다. ATT&CK 팀은 옛 번호와 새 번호를 대응시킨 대조표(crosswalk)를 JSON과 CSV로 함께 공개했다. 탐지 규칙이나 보고서에 `T1562` 계열 번호를 써 왔다면 이 대조표로 다시 매핑해야 한다. 이 변경은 Enterprise에만 적용됐고 Mobile과 ICS의 전술은 그대로다.

2026년 10월의 v20은 AI와 관련된 기법을 더했다. 직접 프롬프트 인젝션(Direct Prompt Injection, `T1699`)과 간접 프롬프트 인젝션(Indirect Prompt Injection, `T1698`)은 LLM(대규모 언어 모델)에 악성 지시를 넣는 실행 기법이고, AI를 이용한 유출(AI-Enabled Exfiltration, `T1700`)은 기업의 AI 에이전트를 조종해 데이터를 빼내는 유출 기법이다. 각 기법은 해당 전술 글에서 다룬다.

## 기법에 연결된 객체: 그룹, 완화책, 탐지 전략

ATT&CK에는 기법 말고도 여러 종류의 객체가 있고, 모두 기법을 중심으로 연결된다. 그림 3은 그 관계를 나타낸다. 왼쪽은 "누가 이 기법을 썼나"에 답하는 위협 정보이고, 오른쪽은 "어떻게 막고 찾나"에 답하는 방어 정보다.

![기법·하위 기법을 가운데 두고 위쪽 전술, 왼쪽의 그룹·소프트웨어·캠페인(사용 관계), 오른쪽의 완화책(완화 관계)과 탐지 전략·분석·데이터 구성 요소(탐지 관계)를 연결한 ATT&CK 객체 관계도](./assets/overview-objects.svg)
*그림 3. 기법을 중심으로 연결된 ATT&CK 객체*

| 객체 | ID | 내용 | Enterprise 개수(v20) |
| --- | --- | --- | --- |
| 그룹(Group) | G#### | 보안 업계가 공통 이름으로 추적하는 공격 활동 집단 | 178 |
| 소프트웨어(Software) | S#### | 공격에 쓰인 악성코드, 상용·오픈소스 도구, OS 유틸리티 | 842 |
| 캠페인(Campaign) | C#### | 특정 기간에 공통된 대상과 목표로 벌어진 침입 활동 묶음 | 57 |
| 완화책(Mitigation) | M#### | 기법이 성공하지 못하게 막는 보안 개념과 기술 분류 | 44 |
| 탐지 전략(Detection Strategy) | DET#### | 특정 기법을 탐지하는 상위 수준의 접근 방식 | 703 |
| 분석(Analytic) | AN#### | 탐지 전략을 플랫폼별로 구현한 탐지 로직 | 1,770 |
| 데이터 구성 요소(Data Component) | DC#### | 기법 탐지에 필요한 로그·텔레메트리의 속성 | 106 |

그룹·소프트웨어·캠페인은 "사용(uses)" 관계로 기법과 이어진다. 기법 페이지의 절차 사례가 바로 이 관계에서 나온다. 완화책은 "완화(mitigates)" 관계로 기법과 이어지고, 탐지 전략은 "탐지(detects)" 관계로 이어진다. 탐지 전략은 2025년 10월 v18에서 도입된 구조로, 하나의 탐지 전략이 윈도·리눅스 같은 플랫폼별 분석을 담고, 각 분석은 어떤 로그 소스의 어떤 데이터 구성 요소가 필요한지를 가리킨다. 예를 들어 LSASS 메모리 덤프(`T1003.001`)를 잡는 탐지 전략의 윈도 분석은 "평소와 다른 프로세스가 lsass.exe에 전체 접근 권한으로 핸들을 열고 이어서 메모리 덤프나 파일 생성을 하는 흐름"을 잡도록 설명한다.

## ATT&CK 데이터 다루기

ATT&CK의 모든 내용은 웹사이트 말고도 기계가 읽을 수 있는 데이터로 공개된다. MITRE는 위협 정보 교환 표준인 STIX(Structured Threat Information Expression) 2.1 형식의 JSON을 GitHub 저장소 `mitre-attack/attack-stix-data`에 버전별로 올린다. 그래서 웹 페이지를 하나씩 열지 않고도 스크립트로 기법을 세거나 관계를 따라갈 수 있다.

다음은 Enterprise 데이터에서 전술별 기법 수를 세는 파이썬 스크립트다. 폐기(deprecated)되거나 다른 객체로 대체(revoked)된 기법은 빼고, 하위 기법이 아닌 기법만 센다.

```bash
curl -LO https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/enterprise-attack/enterprise-attack.json
```

```python
import json
from collections import Counter

with open("enterprise-attack.json", encoding="utf-8") as f:
    objects = json.load(f)["objects"]

def active(o):
    return not o.get("revoked") and not o.get("x_mitre_deprecated")

counts = Counter()
for o in objects:
    if o["type"] == "attack-pattern" and active(o) and not o.get("x_mitre_is_subtechnique"):
        for phase in o["kill_chain_phases"]:
            counts[phase["phase_name"]] += 1

for name, n in counts.most_common(5):
    print(f"{name:22} {n}")
```

2026년 12월 9일 기준 데이터(v20.1)와 Python 3.14에서 실행한 결과는 다음과 같다. 기법은 STIX에서 `attack-pattern` 객체이고, 소속 전술은 `kill_chain_phases` 필드에 전술의 짧은 이름으로 들어 있다.

```text
discovery              34
stealth                31
execution              22
persistence            22
defense-impairment     18
```

화면에서 직접 다루고 싶다면 MITRE가 공개한 웹 도구 ATT&CK Navigator를 쓴다. Navigator는 매트릭스의 칸마다 색, 점수, 메모를 붙인 "레이어"를 만드는 도구로, 우리 조직이 탐지할 수 있는 기법, 특정 그룹이 쓴 기법, 레드팀 훈련에서 다룬 기법 같은 것을 색으로 표시해 비교할 수 있다.

```link
url: https://mitre-attack.github.io/attack-navigator/
```

ATT&CK의 Get Started 페이지는 대표적인 활용 분야로 탐지·분석 규칙 개발, 위협 인텔리전스 정리, 공격자 모방(adversary emulation)과 레드팀 훈련, 방어 체계 평가와 설계의 네 가지를 든다. 같은 페이지는 피해야 할 사용법도 함께 적는다.

- **커버리지 100%를 목표로 하지 않는다.** 조직마다 마주하는 위협이 다르고 모든 기법이 모든 조직에 해당하지는 않으므로, 관련 있는 기법부터 우선순위를 정한다.
- **절차 하나를 막았다고 기법 칸을 초록색으로 칠하지 않는다.** 공격자는 대부분의 기법을 여러 방식으로 수행한다.
- **매트릭스 밖을 보지 않는 실수를 하지 않는다.** 매트릭스는 공개적으로 관찰된 행동만 담으므로, 자체 위협 정보와 직접 관찰한 기법, 그리고 시의적절한 침해 지표도 함께 쓴다.

## 정리

MITRE ATT&CK는 공격자 행동을 목표(전술)와 방법(기법·하위 기법), 실제 사례(절차)로 나눠 정리한 공통 언어다.

| 항목 | 내용 |
| --- | --- |
| 관리 주체·출발 | MITRE, 2013년 FMX 연구 프로젝트 |
| 현재 버전 | v20.1(2026년 10월 13일), 1년에 두 번 갱신 |
| 도메인 | Enterprise, Mobile, ICS |
| Enterprise 규모 | 전술 15개, 기법 227개, 하위 기법 479개 |
| 네 층 | 전술(왜, TA####) → 기법(어떻게, T####) → 하위 기법(T####.###) → 절차(실제 사례) |
| 읽는 법 | 기법은 여러 전술에 속할 수 있고, 전술에는 순서가 없으며, 관찰된 행동만 담는다 |
| 최근 변화 | v19에서 방어 회피를 은닉과 방어 무력화로 분리, v20에서 프롬프트 인젝션 등 AI 기법 추가 |
| 관련 객체 | 그룹·소프트웨어·캠페인(누가 썼나), 완화책·탐지 전략(어떻게 막고 찾나) |
| 데이터 | GitHub `mitre-attack/attack-stix-data`의 STIX 2.1 JSON, 시각화는 ATT&CK Navigator |

다음 글부터는 Enterprise의 전술을 하나씩 살펴본다. 첫 전술은 침입 전에 대상을 조사하는 [정찰(Reconnaissance) 전술](/posts/tech/security/mitre-attack/reconnaissance)이다.

## 출처

- [MITRE ATT&CK, Enterprise Tactics](https://attack.mitre.org/tactics/enterprise/) (확인 2026-12-09)
- [MITRE ATT&CK, Enterprise Matrix](https://attack.mitre.org/matrices/enterprise/) (확인 2026-12-09)
- [MITRE ATT&CK, FAQ](https://attack.mitre.org/resources/faq/) (확인 2026-12-09)
- [MITRE ATT&CK, Get Started](https://attack.mitre.org/resources/) (확인 2026-12-09)
- [MITRE ATT&CK, Updates - October 2026](https://attack.mitre.org/resources/updates/) (확인 2026-12-09)
- [MITRE ATT&CK, Version History](https://attack.mitre.org/resources/versions/) (확인 2026-12-09)
- [Defense Evasion Split: A Tale of Two Tactics, MITRE ATT&CK 블로그](https://medium.com/mitre-attack/defense-evasion-split-5d533545fa32) (확인 2026-12-09)
- [ATT&CK v19, MITRE ATT&CK 블로그](https://medium.com/mitre-attack/attack-v19-ff329cb65d66) (확인 2026-12-09)
- [mitre-attack/attack-stix-data, GitHub](https://github.com/mitre-attack/attack-stix-data) (확인 2026-12-09)
