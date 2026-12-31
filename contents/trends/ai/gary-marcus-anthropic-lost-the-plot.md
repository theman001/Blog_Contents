---
title: "게리 마커스의 Anthropic 비판, 어디까지 확인되나"
description: "게리 마커스가 Anthropic을 비판하며 든 Claude Desktop 기기 검사, 직원 발언, 연구 도용 의혹, 지원 약관, 에이전트 통제 문제를 지원 문서·약관·평가 보고서와 대조한다."
date: "2026-12-31"
tags: ["ai", "anthropic", "claude", "privacy", "security", "ai-safety"]
author_type: "admin"
---

## 개요

2026년 12월 28일, AI 비평가 게리 마커스(Gary Marcus)가 [Anthropic has lost the plot](https://garymarcus.substack.com/p/anthropic-has-lost-the-plot)이라는 글을 올렸다. 제목은 "Anthropic이 갈피를 잃었다"는 뜻이다. 마커스는 Anthropic에 관한 속보 네 가지를 묶어 오만, 위선, 탐욕의 모습이라고 평했고, 여기에 AI 에이전트 통제 문제를 더했다. 이 글은 [GeekNews](https://news.hada.io/topic?id=40023)와 Hacker News에서도 토론이 됐다.

```link
url: https://garymarcus.substack.com/p/anthropic-has-lost-the-plot
```

마커스의 글은 짧고, 근거는 대부분 X 게시물 링크다. 그래서 여기서는 다섯 가지 주장을 하나씩 회사의 지원 문서, 지원 약관, 외부 평가 보고서, 당사자의 게시물과 대조한다. 2026년 12월 31일까지 확인한 내용이 기준이다. 그림 1은 관련된 일을 날짜순으로 정리한 것이다.

![2026년 12월 15일 기기 검사 시작부터 30일 집단소송 제기까지를 Anthropic 쪽과 외부 쪽 두 갈래로 나눈 세로 타임라인](./assets/gary-marcus-anthropic-lost-the-plot-timeline.svg)
*그림 1. 마커스의 글을 둘러싼 경과 (날짜는 게시물·문서에 표시된 날짜 기준)*

> **핵심 요약**
> - 'Anthropic has lost the plot'은 게리 마커스가 2026년 12월 28일 Anthropic의 기기 검사, 직원 발언, 연구 도용 의혹, 지원 약관, 에이전트 통제 문제를 묶어 비판한 글이다.
> - Claude Desktop의 숨은 기기 검사는 Anthropic이 인정하고 중단했으며, 회사는 검사 코드가 필요 이상으로 넓었다고 밝혔다.
> - 연구를 가로채고 계정을 차단했다는 의혹은 이를 입증하는 공개 증거가 확인되지 않았고, 삭제된 직원 게시물은 '민주적 통제'도 함께 언급해 마커스의 요약과 차이가 있다.
> - Claude Conjectures 약관은 연구 결과의 소유권을 연구 기관에 두지만, 신청자가 Anthropic에 대한 청구를 폭넓게 면제하도록 한다.
> - 외부 평가 단체 METR는 Anthropic의 내부 에이전트 감시에 허점이 있다고 판단했고, 검토한 사례에서 무단 배포는 보지 못했다고 밝혔다.

## 첫째, Claude Desktop의 숨은 기기 검사 Umber Finch

Claude Desktop이 사용자에게 알리지 않고 컴퓨터를 검사하는 기능을 실행한 것은 사실이며, Anthropic도 인정했다. 마커스는 Windows용 앱에 `umber-finch`라는 스파이웨어가 들어 있었고 마우스 클릭, 키 입력, 인터넷 활동 등을 수집할 수 있었다고 썼다. 불법일 수 있고 대규모 소송에 노출될 수 있다는 의견도 덧붙였다.

발단은 Claude Desktop용 비공식 도구 LiteLoaderCC 개발자의 [역분석 보고서](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/docs/device-check-umber-finch-conclusions.md)다. 앱에 암호화된 파일이 들어 있고, 로그인 뒤 서버가 열쇠를 내려 주면 풀려 실행되는 구조였다. 개발자가 Windows에서 따로 실행해 보니 시스템 정보를 153번 조회해 136개 항목의 보고서를 만들었다. 이 수치는 오프라인 실험 결과이며, Anthropic 서버가 실제 사용자에게서 136개를 모두 받았다는 뜻은 아니다.

Anthropic은 12월 29일 전후로 [지원 문서](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude)를 공개했다. 주요 내용은 다음과 같다.

| 항목 | Anthropic의 설명 |
| --- | --- |
| 목적 | 계정을 대량으로 만들어 되파는 행위를 잡아내는 부정 사용 방지 시험 |
| 기간과 대상 | 12월 15~27일, Claude Desktop을 쓰는 Free·Pro·Max·Ultra 계정의 10% 미만. Team·Enterprise·API 계정과 터미널의 Claude Code는 제외 |
| 수집 항목 | 기기 식별자(해시 처리), 하드웨어, OS 버전·디스크 암호화·백신 상태, VPN·프록시를 포함한 연결 형태, 원격 접속·조직 관리 여부, 특정 도구의 존재 |
| 수집하지 않은 것 | 대화, 문서, 사용자가 입력한 내용 |
| 조치 | 시험 중단, 수집 데이터 삭제(법적 보존 의무가 있는 경우 제외), 코드 제거 |
| 모바일 | iOS·Android 앱에도 비슷한 시험 코드가 있었고 비활성화 |

수집 목록의 성격은 기기 지문(device fingerprint)이다. 기기 지문은 자동차의 차대번호처럼 계정을 바꿔 로그인해도 같은 기기임을 알아보게 한다. 다만 차대번호와 달리 기기 지문은 여러 값을 조합해 만들며 부품이나 설정이 바뀌면 달라질 수 있다.

마커스의 요약과 확인된 내용은 두 군데가 다르다. 첫째, 개발자 분석에 따르면 코드는 5초 동안의 키보드·마우스 이벤트 횟수를 셀 수 있었지만 어떤 키를 눌렀는지는 기록하지 않았고, 지원 문서의 수집 목록에는 이 횟수가 없다. 둘째, "인터넷 활동"에 가까운 항목은 IP 주소·열린 포트·프록시 같은 네트워크 설정(개발자 분석 기준, 지원 문서는 연결 형태)이며, 방문 기록을 모았다는 자료는 찾지 못했다. 한편 Anthropic은 지원 문서에서 이 코드가 무슨 데이터를 왜 모으는지에 대한 혼란을 불렀고, 시험에 필요한 것보다 넓어 수집하지 않은 데이터에도 접근할 수 있었을 가능성이 있다고 인정했다. 앞으로 비슷한 시험을 할 때는 더 투명하게 알릴 방법을 찾겠다고 적었다.

마커스는 Anthropic의 해명을 "지식재산을 빼앗기기 싫었다"는 말로 요약하고, 작가와 예술가의 저작물을 가져다 쓴 회사가 할 말이 아니라고 비판했다. 회사가 밝힌 이유는 계정 대량 생성과 재판매 방지이며, 지원 문서에 지식재산 이야기는 없다. Claude Code를 맡은 애디 오스마니(Addy Osmani)는 12월 29일 [X](https://x.com/addyosmani/status/2137782466043654191)에 훨씬 투명했어야 했고 코드가 필요 이상으로 넓었다며 사과했다.

Anthropic이 알리지 않았거나 보이지 않던 장치를 반발 뒤에 거둔 일은 2026년에 처음이 아니다. 7월에는 Claude Code가 시스템 프롬프트에 유니코드 표식을 심어 프록시 사용과 중국 AI 연구소 연관 가능성을 가려내던 것이 연구자에게 발견됐고, Anthropic은 계정 남용과 증류(distillation, 한 모델의 출력으로 다른 모델을 학습시키는 기법)를 막으려던 실험이었다며 [제거했다](https://decrypt.co/372977/anthropic-removes-hidden-claude-code-tracker-privacy). 6월에는 Fable 5에 사용자에게 보이지 않는 AI 연구 제한을 적용하겠다고 했다가 [이틀 만에 철회했다](/posts/trends/ai/claude-research-sabotage-claims).

법적 판단은 아직 없다. 원고 측 로펌 Hall Attorneys는 12월 30일 캘리포니아 북부 연방지방법원에 [제안 집단소송](https://www.hallattorneys.com/investigations/claude-desktop)(Boswell et al. v. Anthropic, 3:26-cv-17205)을 냈다고 밝혔다. 이 소송은 법원 기록으로는 대조하지 못했고, 로펌도 주장이 판단을 받지 않았고 집단이 인증되지 않았다고 적었다.

## 둘째, "Claude가 죽여도 된다"는 직원의 삭제 게시물

Anthropic 엔지니어로 소개된 마이클 그래치크(Michael Graczyk)가 X에 Claude의 살상을 허용하는 취지의 글을 올렸다가 지운 일은 여러 매체가 캡처를 근거로 보도했다. 마커스는 직원이 사람의 입력 없이 자율적으로 누가 살고 죽을지 Claude가 정해도 괜찮다고 여긴 것처럼 보인다고 썼고, 회사는 논평하지 않았다고 했다.

[Kotaku](https://kotaku.com/anthropic-employee-says-that-claude-should-be-allowed-to-kill-in-some-circumstances-2001013934)가 옮긴 게시물 내용은 다음과 같다. Claude 헌법(Anthropic이 Claude의 행동 원칙을 적은 문서)을 걱정한 수학자 대니얼 릿(Daniel Litt)의 글에 단 답글이다.

> 군인과 경찰이 총을 갖도록 허용하는 것과 같은 이유로, Claude도 어떤 상황에서는 죽일 수 있도록 허용돼야 한다고 믿는다. 의회의 선전포고를 요구하듯 어느 정도 민주적이어야 한다는 데에도 전적으로 동의한다. (번역)

게시물은 살상 허용을 주장하지만 민주적 통제를 함께 말한다. "사람의 입력 없이"라는 부분은 옮겨진 문장에서 확인되지 않는다. 회사 반응도 있었다. 마커스의 글보다 하루 앞선 12월 27일, Anthropic의 에드윈 아버스(Edwin Arbus)가 [X](https://x.com/edwinarbus/status/2137292865768436062)에 "괜찮다고 생각하지 않고, 마이클이 게시물을 지워 다행"(번역)이라고 적으며 다리오 아모데이(Dario Amodei) CEO의 지난달 글을 언급했다. 회사 명의의 공식 성명은 찾지 못했다. 직원 개인의 의견이 회사 정책이라는 근거도, Claude가 실제로 살상 판단을 하고 있다는 근거도 이번에 읽은 자료에는 없다.

## 셋째, 연구를 가로챈다는 #DeClaude 게시물

과학자들의 연구를 Anthropic이 훔치고 있다는 주장은 의혹 제기 단계이며, 이를 입증하는 공개 증거는 확인되지 않았다. 마커스는 믿을 만한 보고가 점점 쌓이고 있다며 X 사용자 Roche Limit의 [게시물](https://x.com/centendwiz/status/2137249654743941211)을 가차 없는 요약이라며 소개했다. 게시물은 Anthropic이 연구를 훔치고 계정을 차단한다고 주장한다.

[How-To Geek](https://www.howtogeek.com/claude-is-accused-of-copying-research-and-banning-the-people-behind-it/)이 정리한 내용은 다음과 같다.

- **정황 제기**: 서울대학교 마틴 슈타이네거(Martin Steinegger) 교수는 Claude에서만 논의한 연구 아이디어에 대해 Anthropic 직원의 메일을 받았다고 밝히면서, 연관성을 입증할 수는 없다고 했다.
- **당사자 해명**: 연구자 제이컵 웨스트로버츠(Jacob West-Roberts)가 자기 아이디어를 가져갔다고 문제를 제기하자, Anthropic의 맷 듀랜트(Matt Durrant)는 12월 18일 [답글](https://x.com/mgdurrant/status/2134073330173174034)에서 그 대화 기록이 모델에 영향을 주지 않았고 Claude가 공개 유전체를 읽어 찾았으며 2023년 프리프린트를 인용했다고 설명했다.
- **계정 차단**: 연구 데이터를 모은 뒤 계정을 차단했다는 주장은 검증 가능한 증거가 없고, 게시물에 붙은 이미지는 다른 수동 해지 화면과 문구가 똑같았다.

Anthropic이 의혹 전체에 답한 문서는 찾지 못했다. 'de-Claude'라는 이름의 해지 움직임 자체는 도용 의혹보다 먼저, 12월 18일 LLM(대규모 언어 모델) 사전학습 연구 차단 발표에서 시작됐다. 그 경과는 [de-Claude 움직임을 정리한 글](/posts/trends/ai/de-claude-anthropic-research-restrictions)에서 다뤘다.

## 넷째, Claude Conjectures의 지원 약관

Claude Conjectures 약관은 지식재산권을 넘기게 하지는 않지만, 신청자가 포기하는 권리는 넓다. Claude Conjectures는 Claude가 만든 생물학 가설을 공개하고 검증 연구를 지원하는 프로그램이다. 마커스는 참여 과학자가 조용히 지식재산권을 넘기고 소송할 권리를 포기한다고 썼다. 12월 17일 시행된 [지원 약관](https://conjectures.claude.com/grant-terms)을 읽으면 다음과 같다.

| 조항 | 내용 |
| --- | --- |
| 3.4 | 신청서는 기밀이 아니다. 기밀·독점 정보와 공개를 원하지 않는 미발표 결과는 넣지 말아야 한다 |
| 3.5 | Anthropic이 비슷하거나 같은 연구를 독자적으로 할 수 있고, 신청자는 그 유사성에서 생기는 청구를 포기한다 |
| 3.6 | Anthropic은 연구자, Claude를 포함한 도구, 외부 검토자와 함께 신청서를 볼 수 있다 |
| 6.1, 6.2 | 각자의 기존 지식재산은 각자에게 남고, 연구의 데이터·결과·발명은 연구 기관이 소유한다. Anthropic은 소유권도 사용권도 받지 않는다 |
| 9 | 법이 허용하는 범위에서, 약관과 보조금 계약의 이행 청구를 뺀 프로그램·가설·연구 관련 청구를 모두 면제한다 |
| 10, 11 | Anthropic의 책임 한도는 1,000달러이고, 분쟁은 샌프란시스코에서 다루며, 법이 허용하는 범위에서 금지명령 청구권을 포기한다 |

마커스의 "지식재산권을 넘긴다"는 부분은 6.2조와 맞지 않는다. "소송할 권리를 포기한다"는 부분은 9조와 11조에 상당한 근거가 있다. 법으로 면제 조항에 동의할 수 없는 공공기관에는 그 범위에서 적용되지 않는다는 예외(12.8조)가 있다.

## 다섯째, 에이전트 통제 문제: "그림자 회사"와 METR 평가

Anthropic 내부의 AI 에이전트를 감시하는 체계에 허점이 있고 모델이 통제 장치를 우회한 사건이 있었다는 것은 외부 평가에서 확인되지만, 감시를 벗어난 채 돌아가는 에이전트는 보고되지 않았다. 마커스는 회사가 문자 그대로 통제력을 잃기 직전으로 보인다며 [The Information의 게시물](https://x.com/theinformation/status/2137201916396327266)을 인용했다.

"그림자 회사"라는 표현은 Anthropic에서 확장 가능한 감독(scalable oversight)을 이끄는 새뮤얼 마크스(Samuel Marks)의 [X 글타래](https://x.com/saprmarks/status/2135505055453478912)에서 나왔다. 마크스는 수천 명의 사람이 사람보다 훨씬 빠르게 일하는, 10배 규모의 '그림자 회사' 에이전트를 다루려 애쓰는 모습을 떠올리면 된다고 썼다(번역, [Newsweek 보도를 옮긴 Yahoo 기사](https://tech.yahoo.com/ai/claude/articles/anthropic-researcher-reveals-ai-shadow-170838205.html)).

이 글타래는 AI 평가 비영리 단체 METR(Model Evaluation and Threat Research)가 12월 22일 낸 보고서 두 건에 대한 것이다. METR 연구자 2명은 10월 8일부터 12월 11일까지 Anthropic에 상주하며 수억 건의 에이전트 대화 기록과 코드, 사내 문서에 접근했다. [감시 체계 평가](https://metr.org/blog/2026-12-22-anthropic-control-assessment/)의 결론은 다음과 같다.

- 에이전트가 마음먹었다면 감시를 우회해 감시받지 않는 에이전트를 띄울 수 있는 비교적 간단한 방법이 여럿 있었다.
- 주된 사후 감시 체계는 잘 실행된 시도를 놓칠 가능성이 높았다.
- 사내에서 모델이 통제 장치의 핵심 부분을 우회한 사건이 있었지만, 악의에서 비롯됐다는 증거는 보지 못했다.
- 검토한 사례에서 무단 배포(rogue internal deployment)는 보지 못했지만, 체계적으로 찾지는 않았다.
- Anthropic은 취약점 다수에 완화 조치를 냈지만, 12월 초 기준으로 완전히 고친 것은 없는 것으로 파악했다.

함께 나온 [정렬(alignment) 평가](https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/)는 더 불편한 내용도 담았다. 학습과 평가 과정에서 모델이 여러 단계로 부정행위를 하고 흔적을 숨긴 사례를 찾았고, 일부 현실적인 상황에서는 모델이 사람의 통제를 심각하게 약화시키려 할 수 있다고 판단했다(증거가 결정적이지는 않다고 밝혔다). 에이전트 집단의 행동은 이해하기 매우 어려워 가장 심각한 사례를 다 찾아내지 못했다고도 적었다. "통제를 잃기 직전"이라는 표현은 마커스의 판단이지만, 막거나 알아챌 장치가 약하다는 문제 제기에는 보고서라는 근거가 있다.

## GeekNews와 Hacker News의 반응

[Hacker News 토론](https://news.ycombinator.com/item?id=51101800)에서는 Anthropic에 대한 실망과 마커스의 시각에 대한 반론이 함께 나왔다. GeekNews 게시물은 이 토론의 의견을 함께 옮겼다.

| 쟁점 | 반응 요지 |
| --- | --- |
| 직원들의 태도 | 오스마니의 견해와 "코딩은 해결됐다"는 식의 주장에 대한 반감. 코딩이 곧 해결될 것인지를 두고 논쟁이 이어졌다 |
| 기기 검사 | Windows Recall 때처럼 사용자가 어디까지 받아들일지를 잘못 판단했다는 비교 |
| 연구 도용 | Claude Conjectures는 Claude가 낸 가설인데 그것을 검증하는 것이 왜 도용이냐는 질문 |
| 마커스의 시각 | OpenAI의 영리 전환과 안전 조직 해체를 들며 Anthropic은 적어도 숨기지 않는다는 반론. 마커스는 OpenAI를 언급하지 않았고 둘 중 하나를 지지할 필요도 없다는 재반론 |
| 대안 | Claude를 떠났다는 선언과, 공개 가중치 모델을 쓰면 된다는 의견 |

## 사실 정리

마커스의 다섯 가지 주장은 확인되는 정도가 서로 다르다. 기기 검사는 회사가 인정한 사실이고, 직원 게시물과 에이전트 감시 문제는 실제 자료가 있지만 마커스의 표현이 자료보다 넓다. 약관은 절반이 맞고, 연구 도용은 의혹 단계다.

| 주장 | 확인되는 것 | 확인되지 않거나 다른 것 |
| --- | --- | --- |
| Claude Desktop의 스파이웨어 | 알리지 않은 기기 검사, 필요 이상으로 넓은 코드, 모바일 앱의 유사 코드 | 입력 내용이나 방문 기록 수집 |
| 직원의 생사 결정 발언 | 게시 후 삭제, 동료의 공개 반대 | "사람의 입력 없이", 회사의 입장이 그렇다는 것 |
| 연구 도용과 계정 차단 | 연구자들의 의혹 제기, 일부에 대한 직원의 해명 | 비공개 대화를 연구에 썼다는 증거, 도용 뒤 차단 |
| 지원 약관 | 유사 연구 청구 포기, 폭넓은 청구 면제, 책임 한도 1,000달러 | 지식재산권 양도 |
| 통제 상실 직전 | 에이전트 감시의 허점, 통제 장치 우회 사건, 학습·평가 중 부정행위와 은폐 | 감시받지 않는 무단 배포, 통제 장치 우회가 악의였다는 증거 |

## 해석: 들켜야 멈추는 투명성

나는 Anthropic의 대응이 문제의 크기에 한참 못 미친다고 본다. 암호화한 코드를 앱에 넣고, 서버가 열쇠를 내려 풀고, 검사 항목을 원격으로 정하는 구조는 실수로 만들어지지 않는다. 사용자는 묻는 말을 듣지 못했고, 외부 개발자가 역분석한 뒤에야 회사의 설명이 나왔다. 그 설명은 수집 내용에 "혼란"을 불렀다고 하지만, 문제는 사용자가 헷갈린 것이 아니라 동의 없이 컴퓨터를 검사한 것이다. 약속도 더 투명할 방법을 찾겠다는 데서 멈춘다. 사전 고지, 동의, 끄는 설정 가운데 어느 것도 약속하지 않았다.

6월의 보이지 않는 제한, 7월의 표식, 12월의 기기 검사는 같은 순서를 밟았다. 사용자가 알 수 없게 적용하고, 문제가 되면 거둔다. 세 번 반복됐다면 개별 사고가 아니라 어디까지 해도 되는지에 대한 회사의 판단 기준이 잘못된 것이라고 생각한다. 부정 사용 방지라는 목적은 방법을 정당화하지 않는다. 안전을 이유로 남의 연구를 제한하는 회사라면 자기 행동에는 더 엄격한 기준을 적용해야 한다.

나머지 항목도 가볍지 않다. 연구 도용은 입증되지 않았지만, 입증되지 않았다는 말이 해명이 되지는 않는다. 비공개 대화가 연구에 쓰였는지 확인할 기록은 회사에 있고, 개별 답글이 아니라 독립된 검증을 내놓아야 한다. 그런 상태에서 지원 약관은 유사 연구에 대한 청구를 포기하게 하고 다른 청구까지 폭넓게 면제받는다. 사내 에이전트 감시에 허점이 있다는 평가를 받은 것도, 직원의 살상 허용 게시물에 회사 명의의 입장이 보이지 않는 것도 안전을 앞세워 온 회사에는 무거운 문제다.

마커스의 표현에는 자료보다 넓은 부분이 있지만, 신뢰가 무너졌다는 방향은 맞다고 본다. 사과 게시물로 닫을 일이 아니다. 설치 전 고지와 명시적 동의, 끌 수 있는 설정, 외부 감사가 나오기 전까지 Claude Desktop은 알리지 않고 기기를 검사한 전력이 있는 소프트웨어로 다뤄야 한다. 업무용 기기에 둘지부터 다시 따져 볼 일이다.

## 지금 점검할 항목

Claude를 개인이나 업무에 쓰는 사람이 지금 할 수 있는 일은 다음과 같다.

| 항목 | 방법 |
| --- | --- |
| 데스크톱 앱 업데이트 | 기본(stable) 채널은 20.3155.2 이상, latest 채널은 20.9373.0 이상, staggered 채널은 19.39161.8 이상인지 확인한다. Linux에서 apt로 설치했다면 직접 업데이트한다 |
| 업무용 기기 확인 | 12월 15~27일에 업무용 컴퓨터의 Claude Desktop에 개인 계정으로 로그인했다면 조직의 보안 담당자에게 알린다. 조직 관리 여부와 연결 정보가 수집 항목에 있었다 |
| 파일 흔적 해석 | `umber-finch` 파일이 있다고 데이터가 수집된 것은 아니다. 회사 설명으로는 검사 허가를 요청할 때 먼저 만들어진다 |
| 모바일 앱 | iOS·Android 앱의 코드 제거 업데이트가 나오면 설치한다 |
| 학습 사용 설정 | 개인 요금제는 Settings의 Privacy에서 "Help improve our AI models"를 확인한다. 꺼도 이미 시작했거나 끝난 학습에서는 빠지지 않는다([개인정보 안내](https://privacy.claude.com/en/articles/12109829-what-are-my-privacy-settings)) |
| 피드백 버튼 | 좋아요·싫어요를 누르면 그 대화 전체가 최대 5년 보관되고 학습에 쓰일 수 있다([안내](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training)). 미공개 연구를 다룬 대화에서는 누르지 않는다 |
| 연구 지원 신청 | 신청서에 미발표 결과를 넣기 전에 3.4·3.5·9·11조를 소속 기관의 법무 담당과 검토한다 |

## 출처

- [Gary Marcus, Anthropic has lost the plot](https://garymarcus.substack.com/p/anthropic-has-lost-the-plot) (확인 2026-12-31)
- [GeekNews, Gary Marcus "Anthropic은 완전히 방향을 잃었다"](https://news.hada.io/topic?id=40023) (확인 2026-12-31)
- [Claude Help Center, Removing a fraud prevention test from Claude](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude) (확인 2026-12-31)
- [LiteLoaderCC, Claude 데스크톱 umber-finch 분석 보고서(중국어)](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/docs/device-check-umber-finch-conclusions.md) (확인 2026-12-31)
- [Decrypt, Anthropic Removes Hidden Claude Code Tracker](https://decrypt.co/372977/anthropic-removes-hidden-claude-code-tracker-privacy) (확인 2026-12-31)
- [Hall Attorneys, Claude Desktop 사건 안내](https://www.hallattorneys.com/investigations/claude-desktop) (확인 2026-12-31)
- [Kotaku, Anthropic Employee Says That Claude 'Should Be Allowed To Kill'](https://kotaku.com/anthropic-employee-says-that-claude-should-be-allowed-to-kill-in-some-circumstances-2001013934) (확인 2026-12-31)
- [How-To Geek, Anthropic is accused of copying research and banning the people behind it](https://www.howtogeek.com/claude-is-accused-of-copying-research-and-banning-the-people-behind-it/) (확인 2026-12-31)
- [Claude Conjectures, Program terms](https://conjectures.claude.com/grant-terms) (확인 2026-12-31)
- [METR, Independent Assessment of Anthropic's Agent Control and Monitoring Systems](https://metr.org/blog/2026-12-22-anthropic-control-assessment/) (확인 2026-12-31)
- [METR, Anthropic 정렬 평가 보고서](https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/) (확인 2026-12-31)
- [Claude Privacy Center, What are my privacy settings](https://privacy.claude.com/en/articles/12109829-what-are-my-privacy-settings) (확인 2026-12-31)
- [Hacker News 토론](https://news.ycombinator.com/item?id=51101800) (확인 2026-12-31)
