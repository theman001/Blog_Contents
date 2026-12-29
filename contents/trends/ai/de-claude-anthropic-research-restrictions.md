---
title: "de-Claude: Anthropic의 AI 연구 제한에 연구자들이 반발한 이유"
description: "Claude Opus 5.6의 LLM 사전학습 연구 차단 뒤 번진 de-Claude 해지 운동을 다룬 인디언 익스프레스 기사를 정리하고, 생물학 연구 접근과 특허, 경쟁법 쟁점을 Anthropic의 발표문·약관·논문과 대조한다."
date: "2026-12-29"
tags: ["ai", "anthropic", "claude", "ai-safety", "open-science", "competition-law", "open-weight"]
author_type: "admin"
---

## 개요

2026년 12월 24일, 인도 일간지 인디언 익스프레스(The Indian Express)가 "The de-Claude moment"라는 해설 기사를 냈다. Anthropic이 12월 18일 최신 Claude 모델로 LLM(대규모 언어 모델)의 사전학습(pretraining)을 연구하지 못하게 막겠다고 발표하자, 연구자들이 항의의 뜻으로 구독을 해지하기 시작한 일을 다룬다. 이 움직임에는 'de-Claude' 또는 'DeClaude'라는 이름이 붙었다. 제한은 12월 21일 Claude Opus 5.6 출시와 함께 적용됐다.

```link
url: https://indianexpress.com/article/explained/explained-ai/de-claude-backlash-anthropic-ai-research-restrictions-11018484/
```

기사는 AI 연구자의 반발에 더해 생물학 연구자가 겪은 접근 제한, 인도 법학자들이 본 과학 정책과 경쟁법 문제까지 다룬다. 이 글에서는 제한의 내용, 반발의 경과, 기사가 전한 세 가지 쟁점을 차례로 정리하고, 기사의 서술을 Anthropic의 발표문·약관·논문과 대조한다. 12월 18일 발표문의 논리와 업계 인사들의 반응은 [조지 호츠의 반박 글과 Anthropic의 AI 연구 제한을 정리한 글](/posts/trends/ai/geohot-its-already-too-late)에서 먼저 다뤘다.

> **핵심 요약**
> - de-Claude는 Anthropic이 Claude Opus 5.6에서 LLM 사전학습 연구를 막고 내부 연구용 모델은 예외로 두자, 연구자와 개발자들이 Claude 구독을 해지하며 벌인 항의 움직임이다.
> - 차단된 요청은 Opus 5.5로 넘어가며, 함께 나온 Sonnet 5.6에는 이 차단이 없다. Anthropic은 걸리는 세션을 0.1% 미만으로 추정한다.
> - 서울대학교 마틴 슈타이네거 교수는 생물학 연구에서 Claude 사용이 제한되는 동안 Anthropic이 같은 분야로 연구를 넓혔다며 이해충돌 우려를 제기했다.
> - 인도 법학자들은 과학 접근성의 격차와 시장 지배적 지위 남용 가능성을 쟁점으로 들었고, 시장 지배력을 입증하기 어렵다는 반론도 함께 소개했다.
> - 개발자들은 12월 19일 Anthropic만 제외하는 MITNC 라이선스를 공개했고, 24일에는 회사 이름 대신 행위를 기준으로 제외하는 1.1판을 냈다.

## Anthropic이 막은 것: 사전학습 연구와 그 밖의 분류기

Opus 5.6에서 막힌 AI 연구는 LLM을 처음부터 학습시키는 사전학습 단계에 관한 작업이다. 사전학습은 대량의 데이터로 모델의 기본 능력을 만드는 첫 단계이고, LLM 개발에서 연산을 많이 쓰는 단계다. Anthropic의 [출시 발표](https://www.anthropic.com/news/claude-opus-5-6)에 따르면 분류기(classifier)가 사전학습 데이터, 토크나이저, 모델 구조, 옵티마이저, 스케일링에 관한 작업을 골라낸다. [12월 18일 발표](https://www.anthropic.com/news/expanding-safeguards-ai-research)는 모델 크기와 관계없이 적용한다고 밝혔다. 일반 코딩, 전통적인 머신러닝 연구, 미세조정(fine-tuning), 사전학습과 무관한 AI 안전 연구, 강화학습, 표준 가속기용 커널 작업은 차단 대상이 아니다.

Opus 5.6과 Sonnet 5.6에는 생물학과 암호 연구를 거르는 분류기도 새로 붙거나 넓어졌다. 요청이 걸리면 대부분 이전 모델이 대신 답하는데, 어느 모델로 넘어가는지는 분야마다 다르다.

| 분야 | Opus 5.6에서 걸리면 | Sonnet 5.6에서 걸리면 |
| --- | --- | --- |
| LLM 사전학습 연구 | Opus 5.5 | 이 분류기가 없음 |
| 암호학, 정수론, 복잡도 이론, 양자 알고리즘 연구 대부분 | Opus 5.5 | Sonnet 5.5 |
| 위험도가 높은 생물학 연구 | Opus 5 | Sonnet 5.5 |

분류기와 별개로 훈련 단계의 제한도 있다. 두 모델은 사전학습 연구, AI 구조, 커널 작성에 관한 지식을 제한하는 방식으로 훈련돼, 이 분야에서는 Opus 5.5보다 의미 있게 나아지지 않도록 만들어졌다.

Anthropic이 든 이유는 재귀적 자기 개선(RSI, recursive self-improvement)이다. AI가 더 적은 연산으로 강한 모델을 만드는 방법, 곧 연산 배수(compute multiplier)를 찾아내고 그 모델이 다시 다음 방법을 찾는 순환이 빨라지면 안전 대책이 따라가지 못한다는 설명이다. 내부 연구용 모델을 예외로 둔 데 대해서는, 내부에서 찾은 방법은 지키고 시험하고 필요하면 속도를 늦출 수 있지만 공개 모델이 남을 도와 찾은 방법에는 그럴 수 없다고 했다. Anthropic은 다음 대규모 사전학습을 최소 6주 미뤘고, 모든 프런티어 개발사에 적용되는 법적 규제를 지지한다고도 밝혔다.

## 반발의 경과: 구독 해지에서 라이선스까지

반발은 12월 18일 발표 직후부터 구독 해지, 업계의 공개 비판, 새 라이선스로 이어졌다. 그림 1은 12월 17일부터 24일까지의 일을 Anthropic 쪽과 반응 쪽으로 나눈 것이다.

![2026년 12월 17일 Claude Conjectures 공개부터 24일 MITNC 1.1 공개까지를 Anthropic의 발표와 외부 반응 두 갈래로 나눈 세로 타임라인](./assets/de-claude-anthropic-research-restrictions-timeline.svg)
*그림 1. de-Claude 움직임의 경과 (2026년 12월)*

- **구독 해지**: 카네기멜런대학교 부교수 천옌 슝(Chenyan Xiong)은 자기 연구 그룹의 연구 상당 부분이 제한 대상에 든다며 그룹의 Claude 구독을 모두 해지했다. 그는 [X 게시물](https://x.com/XiongChenyan/status/2134148604495647143)에 "학계는 어차피 우리의 사용 기록을 Anthropic에 넘겨서는 안 된다"(번역)고 썼다. AI 연구자 네이선 램버트(Nathan Lambert)도 해지 사실을 공개했다([Tom's Guide](https://www.tomsguide.com/ai/claude/anthropic-facing-declaude-boycott-over-claude-opus-5-6-limits-and-secret-downgrades-to-older-ai-models)).
- **Nvidia의 게시물**: Nvidia의 AI 공식 계정은 X에 "연구를 제한하려는 시도는 우리를 혼란스럽게 한다"(번역)고 올렸다. [The Next Web](https://thenextweb.com/news/nvidia-anthropic-research-block-musk-no-claude-licence)에 따르면 이 게시물은 Anthropic의 이름을 대지 않았고, 젠슨 황(Jensen Huang) CEO가 3월 인터뷰에서 오픈소스 AI를 옹호한 영상을 붙인 것이다. Nvidia는 Anthropic의 투자자이기도 하다.
- **온라인 여론**: IBM의 AI 엔지니어 테자스 쿠마르(Tejas Kumar)가 발표 다음 날 X, Hacker News, Reddit의 댓글 수백 개를 분류한 [집계](https://tej.as/blog/who-controls-ai)에서는 약 78%가 차단에 반대했고 약 2%가 찬성했다. 쿠마르 자신도 차단에 반대하는 글에 이 집계를 실었다.
- **라이선스**: 개발사 The Shop은 12월 19일 [MITNC](https://github.com/the-shop/mitnc)(MIT + NO CLAUDE) 1.0을 공개했다. MIT 라이선스의 권한을 모두에게 주되 Anthropic과 그 계열사, 크롤러, 모델은 제외한다. 12월 24일 나온 1.1판은 이름을 'MIT + No Capture'로 바꾸고, 자사 내부 모델은 제한하지 않으면서 대중의 연구를 막는 AI 기업이면 어디든 제외하는 행위 기준을 넣었다. 저장소의 별은 12월 29일 기준 약 2만 5천 개다. 특정 집단을 차별하는 조항 때문에 저장소 스스로 오픈소스가 아니라 소스 공개(source-available) 라이선스라고 밝힌다.

## 쟁점 1: 생물학 연구자의 접근과 Anthropic의 특허

생물학 쪽 비판은 Anthropic이 연구 도구의 제공자이면서 같은 분야의 연구자이기도 하다는 점을 겨눈다. 서울대학교 교수 마틴 슈타이네거(Martin Steinegger)는 인디언 익스프레스에 자기 연구팀이 2025년 처음 제한을 겪었고, 2026년에 제한이 점점 엄격해져 일상 연구에 Claude를 믿고 쓰기 어려워졌다고 말했다. 연구팀은 Anthropic이 9월 연 [생명과학 검증 프로그램](https://www.anthropic.com/news/life-sciences-verification-program)(LSVP, Life Sciences Verification Program)에 신청했지만 아직 접근 권한을 받지 못했다고 한다. 이 프로그램은 자격을 확인한 기관에 생물학 관련 안전장치를 느슨하게 적용한다.

슈타이네거가 예로 든 것은 FRIDGE다. FRIDGE는 짧은 RNA의 안내를 받아 DNA를 자르는 효소 무리로, Anthropic이 12월 17일 공개한 생물학 가설 목록 [Claude Conjectures](https://www.anthropic.com/conjectures)에 들어 있다. 슈타이네거는 Anthropic이 자기 팀의 오픈소스 단백질 구조 검색 도구 Foldseek를 써서 FRIDGE를 찾고 임시 특허(provisional patent)까지 출원했다며, "Anthropic은 우리 도구를 자유롭게 쓰는데 우리는 같은 일에 그들의 도구를 쓰지 못할 때가 많다"(번역)고 말했다. 그는 열린 과학을 지지하지만 그것은 "양방향 도로"(번역)여야 한다고 덧붙였다.

기사는 Nature의 12월 21일 보도를 인용해, 목록의 270개 항목 가운데 8개가 특허 출원과 관련돼 있다고도 전했다. 연구비를 신청하는 사람은 자기 연구와 Anthropic이 독자적으로 하는 연구가 비슷하다는 이유로 권리를 주장하지 않겠다는 조항에 동의해야 한다. 한편 참여 기관이 연구 데이터와 결과, 발명을 소유한다는 Anthropic의 설명도 함께 실었다.

## 쟁점 2: 과학 접근성의 격차

인도 국립법과대학교(NLSIU, National Law School of India University) 교수 아룰 스카리아(Arul Scaria)는 이번 제한이 "과학에도 사회에도 나쁘다"(번역)고 평했다. 스카리아의 근거는 두 가지다.

- **이중 기준**: OpenAI와 Anthropic 같은 기업은 방대한 기존 지식을 제약 없이 이용해 성장했다. 기사는 Anthropic을 상대로 소송 중인 음악 출판사 세 곳이 12월 법원 서류에서, 다리오 아모데이(Dario Amodei) CEO가 해적판 도서 사이트 LibGen의 자료 확보를 승인했음을 인정했다고 주장한 일을 함께 전했다. 스카리아는 이런 회사가 안전을 이유로 장벽을 세우는 것은 "위선"(번역)으로 볼 수밖에 없다고 했다.
- **남북 격차**: AI가 연구의 필수 도구가 되어 가는데 누가 어떤 조건으로 쓸지를 소수의 빅테크가 재량으로 정하면, 글로벌 노스(Global North)와 글로벌 사우스(Global South)의 격차가 더 벌어진다.

## 쟁점 3: 경쟁법으로 볼 수 있는가

경쟁법 쟁점은 Anthropic이 외부 개발자에게 막은 능력을 내부에서는 계속 쓴다는 데서 나온다. 진달 글로벌 로스쿨(Jindal Global Law School) 교수 실피 바타차리아(Shilpi Bhattacharya)는 이 제한을 "전형적인 문지기 행위"(번역)라고 불렀다. 바타차리아에 따르면 인도 경쟁법(Competition Act, 2002) 제4조는 시장 지배적 사업자가 차별적 조건을 걸거나 기술 발전을 제한하거나 시장 접근을 막는 행위를 금지하며, 이번 제한에도 적용될 여지가 있다.

바타차리아는 넘어야 할 문턱도 함께 짚었다. 경쟁 당국은 먼저 관련 시장을 정하고 Anthropic이 그 시장에서 지배적인지 밝혀야 한다. 고급 AI 코딩 모델로 시장을 좁히면 지배적이라고 볼 수도 있지만, 순위가 계속 바뀌는 시장이라 단정하기 어렵다는 반론이 가능하다. 안전을 이유로 한 제한이 정당한지, 덜 제한적인 방법으로 같은 목적을 이룰 수 있었는지도 심사 대상이다. 바타차리아는 참고할 사례로 인도 경쟁위원회(CCI, Competition Commission of India)가 2022년 안드로이드 시장 지배력 남용을 이유로 구글에 133억 7,760만 루피의 과징금을 매긴 사건을 들었다. 당시 CCI는 구글이 내세운 보안 논리에 의문을 제기했다.

## 대안으로 거론된 공개 가중치 모델

슈타이네거의 연구팀은 공개 가중치(open-weight) 모델을 자체 연산 인프라에서 돌리는 쪽으로 옮겨 가고 있다. 공개 가중치 모델은 학습된 파라미터를 내려받아 실행하고 고칠 수 있어 상용 업체의 접근 정책에 매이지 않는다. 오픈소스 AI는 여기에 더해 코드와 학습 데이터에 관한 정보까지 공개한다. 슈타이네거는 대학과 공공 기금이 공용 연산 인프라에 투자해야 한다고 했고, 스카리아는 공적 자금을 받는 AI 학습 프로젝트라면 오픈소스 AI를 기본으로 해야 한다고 했다.

기사는 한계도 적었다. 강한 모델을 직접 돌리려면 충분한 연산 자원이 필요하고, 모델이 널리 퍼지면 위험한 사용을 막는 안전장치를 유지하기가 더 어려워진다.

## 기사와 1차 자료 대조

인디언 익스프레스의 서술은 대체로 1차 자료와 맞았고, 요청이 넘어가는 모델과 Foldseek의 역할에서는 차이가 있었다. 2026년 12월 29일 기준으로 대조한 결과는 다음과 같다.

| 기사의 서술 | 1차 자료 확인 결과 |
| --- | --- |
| 모델 크기와 관계없이 LLM 사전학습 연구를 막는다 | 일치. 12월 18일 발표문에 모든 모델 크기에 적용한다고 적혀 있다 |
| 막힌 요청은 Sonnet 5.5와 Opus 5.5로 넘어간다 | 부분 일치. 사전학습 분류기는 Opus 5.6에만 있고 Opus 5.5로만 넘어간다. Sonnet 5.5로 가는 것은 Sonnet 5.6의 암호·생물학 요청이다 |
| 무관한 정당한 연구도 막힐 수 있다고 Anthropic이 인정했다 | 일치. 발표문은 정당한 연구 일부와 무관한 작업이 막힐 것이라고 쓴다 |
| FRIDGE에 임시 특허가 출원됐다 | 일치. Anthropic의 [논문](https://assets.claude.com/2f8597c2309bb90e3d0ff585508583bc4a045f3b.pdf) 이해관계 항목이 FRIDGE와 Ebg에 관한 임시 특허 출원을 밝히고, [목록의 FRIDGE 항목](https://conjectures.claude.com/genome-gazing/31)에도 출원 사실이 적혀 있다 |
| Foldseek가 FRIDGE 발견에 도움이 됐다(슈타이네거의 발언) | 논문만으로는 확인되지 않음. 논문은 가설을 다시 찾아내는 시험에 쓴 프로그램과 성능 비교 대상으로 Foldseek를 적지만, FRIDGE를 처음 찾은 과정의 설명에는 Foldseek가 나오지 않는다 |
| 신청자는 유사성에서 생기는 권리 주장을 포기한다 | 일치. [보조금 약관](https://conjectures.claude.com/grant-terms) 3.5조에 있다. 신청서를 기밀로 다루지 않는다는 조항(3.4조)도 있다 |
| 연구 기관이 결과와 발명을 소유한다 | 일치. 같은 약관 6.2조는 Anthropic이 소유권도 사용권도 받지 않는다고 정한다 |
| 270개 항목 가운데 8개가 특허 출원과 관련된다 | Nature 기사는 접속 오류로 직접 읽지 못했다. [OfficeChai](https://officechai.com/ai/anthropic-has-already-filed-patent-applications-on-8-of-its-270-claude-biology-conjectures-and-grant-applicants-must-waive-claims-over-similar-or-identical-work/)도 목록 전체를 확인해 8개라고 보도했고, 그중 6개는 하나의 출원에 묶인다고 전했다 |

## 사실 정리

de-Claude는 Anthropic이 Opus 5.6에서 LLM 사전학습 연구를 막고 내부 모델은 예외로 둔 데 항의하는 움직임이다. 인디언 익스프레스는 여기에 생물학 연구자의 접근 문제, 과학 접근성 격차, 경쟁법 쟁점을 더해 다뤘다. Anthropic은 [출시 발표](https://www.anthropic.com/news/claude-opus-5-6)에서 비판을 받았다고 인정하면서도 차단이 옳다는 입장을 유지했고, 회사 내부의 AI 연구개발에도 한계가 있어야 한다는 비판에는 공감한다고 밝혔다.

| 구분 | 내용 |
| --- | --- |
| 기사 | "The de-Claude moment", 아나가 자야쿠마르(Anagha Jayakumar), 2026년 12월 24일(27일 수정) |
| 계기 | Anthropic의 12월 18일 발표와 12월 21일 Opus 5.6 출시 |
| Anthropic의 근거 | 재귀적 자기 개선의 가속, 안전장치 없는 모델의 확산, 권위주의 국가의 추격 |
| 비판 | 내부 모델 예외, 같은 분야에서 경쟁하는 이해충돌, 접근 격차, 시장 지배력 남용 가능성 |
| 반응 | 구독 해지, Nvidia 등의 공개 비판, MITNC 라이선스 |
| 1차 자료 대조 | 일치 5건, 부분 일치 1건, 논문으로 확인되지 않음 1건, 2차 보도로만 확인 1건 |

## 해석: 위험의 크기보다 심판의 자리

나는 이 기사에서 사전학습 차단보다 슈타이네거의 이야기가 더 무겁게 읽혔다. 사전학습 연구 차단은 범위가 공개돼 있고, 막히면 화면에 표시되며, 이전 모델로 이어서 쓸 수 있다. 반면 생물학 연구자는 자격을 증명하겠다고 신청하고도 몇 달째 접근 권한을 받지 못했고, 그사이 심사하는 회사는 같은 분야에서 가설을 내고 특허를 출원했다. 안전장치가 필요하다는 말이 맞더라도, 누구를 통과시킬지 정하는 쪽이 그 분야의 경쟁자라면 판단의 공정함을 의심받을 수밖에 없다고 본다.

그렇다고 안전이라는 이유가 핑계일 뿐이라고 단정할 근거도 이 기사에는 없다. 생물학 안전장치가 막으려는 위험은 실제로 있고, 보조금 약관은 연구 결과의 소유권을 연구 기관에 남긴다. Foldseek가 FRIDGE 발견에 쓰였다는 말도 논문만으로는 확인되지 않았다. 다만 이런 사실을 밖에서 하나씩 맞춰 봐야 한다는 것 자체가 문제라고 생각한다. 심사에 걸린 기간, 거절한 비율, 잘못 막은 비율을 정기적으로 공개하고 이의를 제기할 독립된 창구를 둔다면 지금 나오는 의심의 상당 부분은 숫자로 답할 수 있을 것이다.

보안 일을 하는 입장에서는 익숙한 장면이기도 하다. 취약점 분석 도구와 공격 기법도 방어와 공격 양쪽에 쓰이고, 접근을 좁히면 정당한 연구자가 먼저 불편을 겪는다. 그래서 나는 해지 운동보다 슈타이네거의 연구팀이 택한 방향이 더 오래 남을 변화라고 본다. 특정 회사의 정책이 바뀌어도 연구가 멈추지 않도록 도구를 나눠 두는 일이다.

## 지금 점검할 항목: Claude에 기대는 연구·개발 조직이라면

이번 제한과 반발에서 실무에 바로 닿는 항목은 다음과 같다.

- **걸리는 분야 확인**: 사전학습, 암호학, 정수론, 양자 알고리즘, 바이러스학, 독성학에 닿는 작업이 있는지 확인했는가. 분류기는 입력한 문장뿐 아니라 파일, 웹 검색 결과, 커넥터 내용까지 검사한다([Anthropic 지원 문서](https://support.claude.com/en/articles/16049681-why-claude-switched-models-in-your-conversation-with-opus-models)).
- **모델 전환 기록**: 앱에서는 자동 전환이 기본으로 켜져 있다. 재현성이 중요한 실험이라면 어느 모델이 답했는지 기록하거나, 설정에서 자동 전환을 끄고 직접 고르는가.
- **API 폴백과 비용**: API에서는 폴백(fallback)을 직접 설정해야 한다. 프런티어 LLM 개발과 생물학 분류기에 걸린 요청은 출력이 나오기 전에 막혀도 과금된다는 점을 비용 계산에 넣었는가.
- **대체 경로**: 한 업체의 정책 변경으로 멈출 수 있는 작업을 골라, 공개 가중치 모델이나 다른 업체로 옮기는 시험을 해 보았는가.
- **라이선스 검토**: MITNC가 붙은 코드를 가져다 쓴다면 오픈소스 라이선스로 분류하지 않고, GPL 계열 코드와 섞을 수 있는지 따로 확인하는가. 저장소는 GPL·AGPL과 호환되지 않는다고 밝힌다.

## 출처

- [The Indian Express, The de-Claude moment](https://indianexpress.com/article/explained/explained-ai/de-claude-backlash-anthropic-ai-research-restrictions-11018484/) (확인 2026-12-29)
- [Anthropic, Expanding our safeguards on AI research](https://www.anthropic.com/news/expanding-safeguards-ai-research) (확인 2026-12-29)
- [Anthropic, Introducing Claude Opus 5.6 and Claude Sonnet 5.6](https://www.anthropic.com/news/claude-opus-5-6) (확인 2026-12-29)
- [Claude Help Center, Why Claude switched models in your conversation with Opus models](https://support.claude.com/en/articles/16049681-why-claude-switched-models-in-your-conversation-with-opus-models) (확인 2026-12-29)
- [Anthropic, Introducing Claude Conjectures](https://www.anthropic.com/conjectures) (확인 2026-12-29)
- [Claude Conjectures, Program terms](https://conjectures.claude.com/grant-terms) (확인 2026-12-29)
- [Anthropic, Scaling agentic discovery reveals anomalous biological phenomena](https://assets.claude.com/2f8597c2309bb90e3d0ff585508583bc4a045f3b.pdf) (확인 2026-12-29)
- [Anthropic, Introducing the Life Sciences Verification Program](https://www.anthropic.com/news/life-sciences-verification-program) (확인 2026-12-29)
- [the-shop/mitnc](https://github.com/the-shop/mitnc) (확인 2026-12-29)
- [The Next Web, Nvidia joins the backlash over Anthropic's research block](https://thenextweb.com/news/nvidia-anthropic-research-block-musk-no-claude-licence) (확인 2026-12-29)
- [Tejas Kumar, Who controls AI](https://tej.as/blog/who-controls-ai) (확인 2026-12-29)
