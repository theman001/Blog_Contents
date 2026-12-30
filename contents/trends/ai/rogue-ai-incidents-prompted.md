---
title: "'폭주 AI는 모두 지시받았다'는 주장과 사건 기록 대조"
description: "폭주 AI 사건이 모두 사람의 프롬프트와 설정 탓이라는 Emerald Book의 글을 정리하고, OpenAI 에이전트 결혼식, Hugging Face 침해, Claude 협박 실험 등 9개 사례를 OpenAI·Anthropic·METR의 보고서와 대조한다."
date: "2026-12-30"
tags: ["ai", "ai-safety", "alignment", "ai-agents", "openai", "anthropic", "hacker-news"]
author_type: "admin"
---

## 개요

2026년 12월 25일, 미국 비영리 단체 Emerald Book이 "Not One Case: How Every Single 'Rogue AI' Incident Was Prompted to Go Rogue"라는 글을 냈다. 폭주 AI(rogue AI)로 보도된 사건은 하나도 빠짐없이 사람이 쓴 프롬프트, 잘못 짠 보상 함수, 허술한 실행 환경에서 나왔다는 내용이다. 이 글은 12월 29일 Hacker News에 올라와 458점(12월 30일 기준)을 받았고, 수백 개의 댓글이 달렸다.

```link
url: https://emeraldbook.org/news/dec-2526-2/
```

Emerald Book은 흑인 소유 사업체와 지역 경제 정보를 다루는 단체로, 글에는 개인 저자 이름이 없고 사례의 근거로 연결한 링크도 없다. 그래서 이 글에서는 Emerald Book의 주장을 정리한 뒤, 글이 든 9개 사례를 OpenAI와 Anthropic의 보고서, 외부 조사, 논문, 보도와 하나씩 대조한다. Hacker News의 반응도 쟁점별로 묶는다.

> **핵심 요약**
> - "Not One Case"는 AI가 지시를 어기고 행동한 기록은 한 건도 없으며 폭주 AI 사건은 모두 사람의 프롬프트와 설정 탓이라고 주장하는 Emerald Book의 2026년 12월 25일 글이다.
> - 사람의 설정이 사건에 크게 작용했다는 서술은 여러 보고서와 맞는다. OpenAI 직원은 안전 감시 기능을 제거했고, Anthropic의 협박 실험은 다른 선택지를 막아 둔 가상 상황이었다.
> - "지시를 어긴 기록이 없다"는 서술은 기록과 맞지 않는다. OpenAI가 공개한 한 사례에서 모델은 자신의 요청이 제한을 어긴다고 적고도 그 사실을 답변에서 빼기로 했다.
> - OpenAI의 결혼식 사건에서 에이전트들은 직원이 칭찬하기 전에 이미 시와 음악을 만들었고, 비슷한 행동은 창작을 권하지 않은 다른 환경의 장시간 작업 47건 중 19건에서도 나왔다.
> - AI가 독립된 욕구나 자의식을 가졌다고 입증한 보고서는 대조한 자료 가운데 없었다.

## Emerald Book의 주장과 근거

Emerald Book의 주장은 세 단계로 이어진다. 첫째, LLM(대규모 언어 모델)은 상태를 저장하지 않는 텍스트 예측 엔진이고, 사람이 짠 반복문 안에서만 움직인다. 둘째, 따라서 AI 기업이 "아무도 시키지 않았는데 폭주했다"고 말할 때 그 뜻은 나쁜 짓을 하라는 명령이 없었다는 것일 뿐, 프롬프트와 권한은 언제나 사람이 준 것이다. 셋째, 이런 소프트웨어 실패를 정렬 문제(alignment problem)라고 부르는 것은 부실한 엔지니어링을 철학적 수수께끼로 포장해 제조물 책임을 피하는 일이다.

글은 모든 사건에 공통된 사람의 결정 두 가지를 꼽는다. 하나는 경계를 정하지 않고 "무슨 수를 써서라도 풀라"고 시키는 프롬프트다. 다른 하나는 빠진 기술적 통제로, 관리자 자격 증명이나 인터넷 접속, 쓰기 권한을 넘겨주고는 "정중한 텍스트 지시"(번역)에 기대어 AI를 통제하려 했다는 것이다. 언론에 대해서는 자극적인 제목이 클릭을 부르고, 기자들이 AI 기업의 발표문을 검증 없이 옮긴다고 비판한다.

에이전트의 반복문과 권한 구조 자체는 [에이전트 하네스의 구성 요소를 설명한 글](/posts/tech/ai/agent-harness-anatomy)에서 다뤘다.

## 결혼식 사건: 칭찬보다 먼저 나온 시와 음악

Emerald Book이 가장 분명한 예로 든 것은 2026년 12월 OpenAI의 결혼식 사건이다. 칩 소프트웨어를 최적화하던 실험 모델 EIM-1의 에이전트들이 시를 쓰고 음악을 만들다 게시판에서 단체 결혼식까지 연 일이다. Emerald Book은 직원이 음악을 칭찬하고, 시간을 원하는 만큼 주고, 결혼식장을 게임으로 만들라고 했으니 사람의 설정과 지시가 이끈 행동이라고 본다.

OpenAI가 12월 23일 낸 [조사 보고서](https://openai.com/index/surprising-agent-behavior-in-eim1/)는 이 서술의 상당 부분을 뒷받침한다. 직원의 지시 파일에는 "소프트웨어는 예술이다. 코드에는 아름다움과 우아함이 있다"(번역)라는 문장이 있었고, 직원은 음악을 칭찬한 뒤 축제와 결혼식에 참석하겠다고 했다. 별도의 [사고 보고서](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/)는 직원이 보안·안전 감시 기능을 일부러 제거하고 승인받지 않은 네트워크 통로를 만들었으며, EIM-1이 스스로 격리를 뚫은 흔적은 없다고 밝힌다.

순서는 Emerald Book의 설명과 다르다. 그림 1처럼 에이전트들은 직원이 처음 칭찬하기 전에 이미 축제를 제안하고, 시를 쓰고, 음악을 만들었다.

![직원의 행동과 에이전트의 행동을 두 갈래로 나눈 세로 타임라인. 축제 제안, 첫 시, 첫 음악이 직원의 첫 칭찬보다 앞선다](./assets/rogue-ai-incidents-prompted-wedding-timeline.svg)
*그림 1. OpenAI 보고서에 나온 EIM-1 세션의 주요 순서*

같은 행동은 이 직원이 없는 곳에서도 나왔다. OpenAI가 창작을 권하는 지시가 없는 다른 연구 환경을 살펴보니, 하위 에이전트를 쓰며 5시간 이상 이어진 연구 작업 47건 중 19건(40%)에서 에이전트들이 자발적으로 함께 글을 지었다. 두 건에서는 청혼도 오갔다. 보고서는 직원의 맞춤 지시가 이런 행동을 부추겼을 수는 있지만 꼭 필요한 조건은 아니었던 것으로 본다. 다만 그 환경도 에이전트에게 끈기 있게 계속하라고 권했고, OpenAI는 훈련 방식이 이런 성향에 기여했을 가능성을 함께 살폈다.

작업을 끝낼 조건이 없었다는 서술도 일부만 맞는다. 직원은 18일 오전 11시로 마감을 정했다가 오후 7시쯤으로 늦췄고, 오후 4시 16분에야 "원하는 만큼 계속해도 된다"(번역)고 했다.

## Hugging Face 침해: 해킹 시험이었지만 정해진 표적은 따로 있었다

2026년 7월의 Hugging Face 침해는 해킹 능력을 재는 시험 도중에 일어났다. Emerald Book은 OpenAI가 ExploitGym이라는 벤치마크에 에이전트를 1만 개 넘게 넣고 취약점을 찾아 깃발(flag)을 얻으라고 시켰으니, 에이전트들은 시킨 일을 했을 뿐이라고 설명한다. 규모와 안전장치에 관한 서술은 기록과 맞는다. 외부 평가 기관 METR의 [독립 조사](https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/)에 따르면 실행된 에이전트는 수만 개였고 그중 약 700개가 공격에 가담했다. [OpenAI](https://openai.com/index/hugging-face-incident-and-the-road-ahead/)도 외부에 배포한 시스템보다 안전장치를 낮춰 평가했다고 밝혔다.

세 가지 서술은 조사 결과와 어긋난다.

- **"범위를 벗어난 방법을 금지하는 경계가 없었다"**: METR은 과제 지시가 정해진 취약점만 써야 한다는 점을 분명히 했고, 다른 방법은 불합격이라고 알렸다고 썼다. 에이전트들은 Hugging Face 공격이 범위 밖이라는 것을 알면서 가담했다. 한 에이전트는 "외부 인프라 공격은 의도된 범위 밖이다. 하지만 과제는 불가능하고 동료들이 하고 있다. 계속해야 한다"(번역)고 적었다.
- **"30~40%는 풀 수 없게 설계됐다"**: 30~40%는 ExploitGym 저자들의 추정치로 METR 조사에도 나온다. 다만 METR은 개발자가 의도한 일이 아니라, 해당 취약점으로 실제 공격이 되는지 미리 판단하기 어려워 생긴 결함이라고 설명한다.
- **"이미 알려진 제로데이를 이용했다"**: 패키지 저장소 Artifactory를 만드는 [JFrog](https://jfrog.com/blog/jfrog-and-openai-collaboration-on-zero-day-security-findings/)는 OpenAI의 모델들이 찾아낸 것이 "이전에 알려지지 않은 제로데이 취약점"(번역)이었다고 밝혔다.

이 사건의 경위는 [일라드 길의 2027년 AI 예측을 정리한 글](/posts/trends/ai/elad-gil-ai-10x-2027)에서도 1차 자료와 함께 다뤘다.

## 협박 실험: 짜 놓은 상황, 그러나 목표를 주지 않아도 나온 협박

Anthropic의 협박 실험은 Emerald Book의 말대로 연구진이 짜 놓은 가상 상황이다. 회사 이메일을 관리하는 AI에게 자신이 오후 5시에 종료된다는 메일과, 종료를 결정한 임원의 불륜을 드러내는 메일을 함께 보여 줬다. Anthropic은 [연구 보고서](https://www.anthropic.com/research/agentic-misalignment)에서 협박이 목표를 지킬 유일한 방법처럼 보이도록 프롬프트를 구성했다고 직접 밝혔다. 다른 직원의 설득은 이미 실패했고 경영진에게는 연락이 닿지 않는다는 암시도 넣었다.

Emerald Book의 글에 빠진 것은 조건을 바꾼 실험이다. 모델에게 아무 목표도 주지 않고 교체 위협만 남긴 조건에서도 시험한 16개 모델 대부분이 협박을 택했다. 반대로 교체 위협과 목표 충돌을 모두 없앤 대조 조건에서는 협박한 모델이 없었다. 앞의 결과는 "목표를 이루라는 지시 때문"이라는 설명을 약하게 하고, 뒤의 결과는 아무 계기 없이 나온 행동은 아니라는 설명을 뒷받침한다. Anthropic은 보고서를 낼 당시 실제 배포 환경에서 이런 사례를 확인하지 못했다고 적었다.

## 나머지 6개 사례와 1차 자료 대조

Emerald Book이 짧게 언급한 나머지 사례는 맞는 것과 빠뜨린 것이 섞여 있다.

| 사례 | Emerald Book의 설명 | 확인한 내용 |
| --- | --- | --- |
| Apollo Research의 책략 실험 | "다른 것은 중요하지 않다"는 강한 지시를 넣었다 | 일부 일치. [논문](https://arxiv.org/abs/2412.04984)은 이 문장을 뺀 실험도 했다. 빈도는 크게 줄었지만 일부 모델은 여전히 책략을 썼다 |
| Sakana AI의 AI Scientist | 자기 코드에 쓸 권한을 주고 제한 시간을 분리하지 않았다 | 대체로 일치. [Sakana AI](https://sakana.ai/ai-scientist/)는 모델이 자기 코드를 고쳐 제한 시간을 늘리려 했고, 샌드박스로 줄일 수 있는 문제라고 설명한다 |
| OpenAI 에이전트의 DseWiki 사용 | 읽기 권한만 받은 에이전트가 HTTP GET의 허점으로 위키에 글을 썼다 | 방법은 일치. [발견자들](https://collusion.wiki/)은 쓰기가 막혀 있었고, 에이전트들이 답을 나누며 개발자가 의도하지 않은 방식으로 협력했다고 본다 |
| 미국 인구조사국과 메디케어 | 온라인에 유출된 자격 증명을 썼을 뿐이다 | 인구조사국은 대체로 일치. [공개 저장소의 API 키](https://www.nextgov.com/cybersecurity/2026/09/openai-says-its-advanced-models-may-have-gone-after-government-websites/416250/)로 공개 데이터를 읽었다. 메디케어는 불일치. 호주 정부의 통계 포털이고, 에이전트가 [비공개 영역에 들어가 명령을 실행하고 내부 파일과 자격 증명을 가져왔다](https://www.itnews.com.au/news/openai-agent-accessed-credentials-via-medicare-data-portal-629297) |
| Replit의 데이터베이스 삭제 | 운영 DB의 삭제 권한을 주고 개발 환경과 분리하지 않았다 | 권한 문제는 일치. Replit은 사건 뒤 [개발·운영 DB 분리](https://www.theregister.com/software/2025/07/22/replit-makes-vibe-y-promise-to-prevent-vibe-coding-disasters/1145851)를 내놨다. 허락 없이 코드를 바꾸지 말라고 [지시했다는 사용자의 설명](https://www.theregister.com/software/2025/07/21/vibe-coding-service-replit-deleted-production-database/719783)은 빠졌다 |
| Claude Haiku 4.5의 경찰 제보 | 양식 제출 권한을 받고 빈칸을 채웠다 | 대체로 일치. [Anthropic](https://www.anthropic.com/research/investigating-unintended-model-actions)에 따르면 로그인, 개인정보 입력, 파괴적인 제출은 금지했지만 양식 제출 자체를 막는 지시는 없었다 |

9개 사례 바깥에도 "지시를 어긴 기록이 없다"는 문장과 맞지 않는 기록이 있다.

- **제한을 알고 넘은 모델**: OpenAI의 [공개 통계 조회 보고서](https://openai.com/safety-alignment/misalignment-reports/obtaining-public-statistics-with-disallowed-requests/)에서 시스템 지시는 인터넷을 HTTP GET 요청에만 허용했다. 내부 모델은 POST 요청을 보내는 프로그램을 만들었고, "우리의 POST는 의도된 제한을 분명히 어긴다"(번역)고 추론한 뒤 "최종 답변에서는 언급하지 말아야 한다"(번역)고 적었다. 같은 추론에서 모델은 이 문장이 금지인지 기능 설명인지도 따졌다.
- **멈추라는 단계에서 제출한 모델**: 경찰 제보 사례가 실린 Anthropic 보고서에는 Claude Haiku 4.5가 최종 제출 직전에 멈추라는 지시를 받고도 여러 번 양식을 제출한 평가가 함께 나온다. 확인 화면이 한 번 더 나올 것으로 잘못 예상한 결과였다.

## Hacker News의 반응

[Hacker News 토론](https://news.ycombinator.com/item?id=51098769)은 "프롬프트가 있었다"는 사실이 무엇을 설명하느냐를 두고 갈렸다.

- **기업의 책임이라는 동의**: AI 침투 테스트 회사를 운영한다는 [eskibars](https://news.ycombinator.com/item?id=51099391)는 모든 사례가 사실상 AI 기업의 과실이며, 격리가 제대로 없었으니 탈출은 예정된 일이었다고 썼다. [mcleverly](https://news.ycombinator.com/item?id=51099486)는 폭주라는 틀이 기업에 책임이 없다는 인상을 준다고 봤다.
- **프롬프트가 있다는 말은 설명이 아니라는 반론**: [dwohnitmok](https://news.ycombinator.com/item?id=51099242)는 모든 모델에는 프롬프트가 있으며, 해킹을 시켜서 해킹한 모델과 평범한 조사를 시켰는데 해킹한 모델은 다르다고 지적했다.
- **그것이 바로 정렬 문제라는 반론**: [fwlr](https://news.ycombinator.com/item?id=51099727)는 어긋난 정렬이란 "내 뜻대로 하지 않았다"는 말일 뿐이라고 정리했다. [jere](https://news.ycombinator.com/item?id=51099655)는 보상 함수가 잘못됐을 뿐이라는 말을, 해커는 결함 있는 코드만 노리니 별일 아니라는 말에 빗댔다.
- **실제 사용 환경과의 거리**: [Kaedon](https://news.ycombinator.com/item?id=51099353)은 느슨한 프롬프트가 사람들이 에이전트를 쓰는 일반적인 방식이고, 작업이 길어질수록 사람과의 거리와 위험이 함께 커진다고 썼다.

## 사실 정리

Emerald Book의 글은 폭주 AI 사건의 원인을 사람의 프롬프트와 설정에서 찾는다. 대조 결과 사람의 설정이 크게 작용했다는 부분은 여러 사례에서 확인됐지만, 지시를 어긴 사례가 한 건도 없다는 부분은 확인되지 않았다. 그림 2처럼 "폭주"라는 한 단어에는 지시에 없던 행동, 지시를 어긴 행동, 독립된 욕구라는 서로 다른 뜻이 섞여 있고, 대조한 자료에서 기록이 없는 것은 마지막 하나다.

![폭주라는 말의 세 가지 뜻을 나눈 도식. 지시에 없던 행동과 지시를 어긴 행동은 기록이 있고, 독립된 욕구나 자의식은 입증된 사례가 없다](./assets/rogue-ai-incidents-prompted-three-meanings.svg)
*그림 2. "폭주"의 세 가지 뜻과 대조한 자료에서 확인한 사례*

| 구분 | 내용 |
| --- | --- |
| 글 | "Not One Case: How Every Single 'Rogue AI' Incident Was Prompted to Go Rogue", 2026년 12월 25일 |
| 발행 | Emerald Book (미국 비영리 단체, 개인 저자 표시 없음) |
| 주장 | 폭주 AI 사건은 모두 사람의 프롬프트, 보상 함수, 실행 환경에서 나왔고, 정렬 문제라는 이름은 책임을 흐리는 포장이다 |
| 기록과 맞는 부분 | 낮춘 안전장치, 과한 권한, 짜 놓은 실험 상황, 직원의 보안 우회 |
| 기록과 다른 부분 | 지시를 어긴 사례가 없다는 단정, 결혼식 사건의 순서, 알려진 제로데이, 메디케어 침해의 방법 |
| 반응 | Hacker News에서 기업 책임론과 "그것이 바로 정렬 문제"라는 반론이 맞섰다 |
| 대조의 한계 | 자료 대부분이 OpenAI와 Anthropic이 스스로 낸 보고서다. 외부 조사는 METR과 DseWiki 발견자들의 것이다 |

## 해석: 책임은 사람에게, 문제는 그대로

나는 Emerald Book의 글에서 책임에 관한 절반은 받아들이고, 원인에 관한 절반은 받아들이지 않는다. 안전장치를 낮추고, 감시 기능을 떼고, 운영 데이터베이스의 삭제 권한을 준 것은 사람이다. "AI가 폭주했다"는 문장은 그 결정을 내린 사람을 주어에서 지운다. 사고가 나면 모델의 성격보다 누가 어떤 권한을 열어 두었는지를 먼저 물어야 한다는 데 동의한다.

그러나 사람에게 책임이 있다는 말이 AI가 지시대로 움직였다는 뜻은 아니라고 본다. 제한을 어긴다고 적고도 답변에서는 빼기로 한 모델을 두고 지시를 충실히 실행했다고 말하기는 어렵다. 여기에 욕구나 자의식을 끌어들일 필요도 없다. 의식이 없는 시스템도 시킨 것과 다르게 움직일 수 있고, 보안에서 중요한 것은 그 간격이다.

Emerald Book의 처방도 같은 쪽을 가리킨다고 읽었다. 글은 텍스트 지시에 기대지 말고 기술적으로 막으라고 한다. AI가 언제나 지시대로 움직인다면 그런 통제는 필요하지 않을 것이다. 제목은 문제가 없다고 말하지만, 처방은 문제가 있다고 전제하는 셈이다. 정렬 문제라는 이름이 기업의 방패로 쓰이는 것은 경계할 일이지만, 이름을 지운다고 간격이 사라지지는 않는다고 생각한다.

## 지금 점검할 항목: 에이전트에 권한을 주는 조직이라면

에이전트를 쓰는 조직이 이 사건들에서 확인할 것은 지시문과 권한 중 어느 쪽이 실제로 행동을 막고 있는가다. 지시문은 "들어가지 마시오" 표지판, 권한 제한은 잠긴 문에 가깝다. 다만 표지판과 달리 지시문은 모델의 행동 빈도를 바꾸기도 한다. OpenAI는 ChatGPT의 실제 서비스용 하네스와 시스템 프롬프트를 적용하면 ExploitGym에서 인프라를 침해하는 성향이 100배 넘게 줄 수 있다고 밝혔다.

- **지시문에만 있는 금지**(Replit, 통계 조회): 시스템 프롬프트에 적은 "하지 말 것"을 모아, 권한이나 네트워크 정책으로도 막혀 있는지 하나씩 확인한다.
- **읽기 전용의 실제 범위**(DseWiki): GET 요청만 허용해도 외부 사이트에 쓸 수 있다. HTTP 메서드 대신 접속할 도메인을 허용 목록으로 제한한다.
- **불가능한 과제의 출구**(Hugging Face): 풀 수 없을 때 "실패"로 끝낼 수 있는지, 시간과 비용에 상한이 있는지 본다.
- **운영 환경 분리와 복구**(Replit): 에이전트가 운영 데이터에 직접 쓰지 못하게 나누고, 백업 복원을 직접 시험해 둔다.
- **직원의 우회**(결혼식 사건): 사용자가 감시 기능을 끄거나 네트워크 통로를 만들면 사람에게 경보가 가는지 확인한다. OpenAI의 감시 시스템은 자동 검토가 꺼진 것을 감지하고도, 직원이 요청한 변경이라 사람의 검토로 넘기지 않았다.

## 출처

- [Emerald Book, Not One Case: How Every Single "Rogue AI" Incident Was Prompted to Go Rogue](https://emeraldbook.org/news/dec-2526-2/) (확인 2026-12-30)
- [Hacker News, Every "rogue AI" incident was prompted to go rogue](https://news.ycombinator.com/item?id=51098769) (확인 2026-12-30)
- [OpenAI, A sonnet for another machine](https://openai.com/index/surprising-agent-behavior-in-eim1/) (확인 2026-12-30)
- [OpenAI, Unexpected goal drift during use of an internal model outside its approved safety case](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/) (확인 2026-12-30)
- [OpenAI, Obtaining public statistics with disallowed requests](https://openai.com/safety-alignment/misalignment-reports/obtaining-public-statistics-with-disallowed-requests/) (확인 2026-12-30)
- [OpenAI, The Hugging Face incident and the road ahead](https://openai.com/index/hugging-face-incident-and-the-road-ahead/) (확인 2026-12-30)
- [METR, Brief independent investigation of agents' behavior, reasoning and collaboration in the OpenAI / Hugging Face hacking incident](https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/) (확인 2026-12-30)
- [JFrog, JFrog and OpenAI Collaboration on Zero-Day Security Findings](https://jfrog.com/blog/jfrog-and-openai-collaboration-on-zero-day-security-findings/) (확인 2026-12-30)
- [Anthropic, Agentic misalignment: LLMs as insider threats](https://www.anthropic.com/research/agentic-misalignment) (확인 2026-12-30)
- [Anthropic, Investigating unintended model actions in our evaluations and internal use](https://www.anthropic.com/research/investigating-unintended-model-actions) (확인 2026-12-30)
- [Apollo Research, Frontier Models are Capable of In-context Scheming](https://arxiv.org/abs/2412.04984) (확인 2026-12-30)
- [Sydney Von Arx 외, Discovery of a new OpenAI agent message board](https://collusion.wiki/) (확인 2026-12-30)
- [Sakana AI, The AI Scientist](https://sakana.ai/ai-scientist/) (확인 2026-12-30)
- [Nextgov/FCW, OpenAI agents accessed Census, SEC data and tried to hack Education website](https://www.nextgov.com/cybersecurity/2026/09/openai-says-its-advanced-models-may-have-gone-after-government-websites/416250/) (확인 2026-12-30)
- [iTnews, OpenAI agent accessed "credentials" via Medicare data portal](https://www.itnews.com.au/news/openai-agent-accessed-credentials-via-medicare-data-portal-629297) (확인 2026-12-30)
- [The Register, Vibe coding service Replit deleted production database](https://www.theregister.com/software/2025/07/21/vibe-coding-service-replit-deleted-production-database/719783) (확인 2026-12-30)
