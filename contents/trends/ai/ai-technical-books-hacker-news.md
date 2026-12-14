---
title: "AI 공부용 기술 서적: Hacker News 추천 목록"
description: "Hacker News 스레드에서 AI 공부용으로 추천된 기술 서적을 LLM 구현, 딥러닝 기초, 수학과 이론, AI 개관과 실무로 나눠 각 책이 다루는 내용과 무료 공개 여부, 읽는 순서를 정리한다."
date: "2026-12-14"
tags: ["ai", "machine-learning", "deep-learning", "llm", "books", "learning-resources", "hacker-news"]
author_type: "admin"
---

## 개요

2026년 12월 11일 Hacker News에 올라온 Ask HN 글 "Technical books for learning AI?"에는 AI를 공부할 때 읽을 기술 서적 추천이 모였다. 글쓴이는 수학적 세부까지 다루는 책이나 논문을 찾았고, 댓글에서 범위를 "수학이 코드로 어떻게 구현되는지"로 좁혔다. 다음 날 GeekNews에도 소개되었다.

```link
url: https://news.ycombinator.com/item?id=50854831
```

```link
url: https://news.hada.io/topic?id=38849
```

이 글은 스레드에서 여러 번 이름이 나온 책을 학습 목표에 따라 대규모 언어 모델(LLM) 구현, 딥러닝 기초, 수학과 이론, AI 개관과 실무의 네 묶음으로 나누고, 책마다 다루는 내용과 공개 형태를 각 책의 공식 페이지에서 확인해 적는다. 마지막 절에는 스레드에 나온 두 가지 읽는 순서를 정리한다. 출간 정보와 무료 공개 여부는 2026년 12월 14일 기준이다.

> **핵심 요약**
> - LLM 입문서로 가장 자주 꼽힌 책은 Sebastian Raschka의 Build a Large Language Model (From Scratch)로, GPT 형태의 모델을 Python과 PyTorch로 처음부터 구현한다.
> - 딥러닝 기초 교재로는 Understanding Deep Learning, Deep Learning with Python 3판, Dive into Deep Learning이 꼽혔고, 세 권 모두 웹에서 무료로 읽을 수 있다.
> - 수학과 이론은 Goodfellow·Bengio·Courville의 Deep Learning과 ISL·ESL, 강화학습은 Sutton과 Barto의 교과서, AI 분야 전체는 Russell과 Norvig의 AIMA가 꼽혔다.
> - 읽는 순서는 수학에서 고전 머신러닝, 딥러닝, LLM으로 올라가는 경로와, LLM을 먼저 만들어 본 뒤 기초로 돌아가는 경로 두 가지가 나왔다.

## LLM을 직접 만들어 보는 책

Sebastian Raschka의 [Build a Large Language Model (From Scratch)](https://www.manning.com/books/build-a-large-language-model-from-scratch)는 스레드에서 LLM 입문서로 가장 자주 꼽힌 책이다. 텍스트 데이터를 임베딩으로 바꾸는 단계부터 어텐션(attention), GPT 형태 모델의 구성 요소, 사전학습(pretraining), 미세조정(finetuning)까지를 Python과 PyTorch로 직접 구현한다. Manning에서 2024년 9월에 368쪽으로 나왔고 한국어판을 포함한 여러 번역본이 있으며, 장별 코드는 [GitHub 저장소](https://github.com/rasbt/LLMs-from-scratch)에 공개되어 있다. PyTorch를 처음 다루는 독자에게는 1장 다음에 부록 A(PyTorch 입문)를 먼저 읽는 순서가 권해졌다. 같은 저자의 후속작 Build a Reasoning Model (From Scratch)는 2026년 6월에 440쪽으로 나왔다.

Raschka의 책과 함께 읽을 자료로는 다음 세 가지가 거론됐다.

| 자료 | 저자 | 다루는 내용 | 공개 형태 |
| --- | --- | --- | --- |
| [Speech and Language Processing 3판 초안](https://web.stanford.edu/~jurafsky/slp3/)(SLP3) | Dan Jurafsky, James H. Martin | 언어 모델, 트랜스포머, 사전학습과 디코딩을 개념과 수식으로 설명한다. 2026년 8월 19일 판에서 1장을 새로 쓰고 트랜스포머·사전학습·디코딩을 한 장으로 합쳤다 | 초안을 웹에 무료 공개 |
| [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (논문) | Ashish Vaswani 외 7명 | 2017년 6월 arXiv에 올라온, 트랜스포머 구조를 제안한 논문 | arXiv 무료 |
| [How To Scale Your Model](https://jax-ml.github.io/scaling-book/) | Jacob Austin 등 Google DeepMind 연구진 | TPU와 GPU 위에서 LLM을 학습·추론할 때 성능을 계산하고 모델을 병렬화하는 방법. 루프라인(roofline) 분석, 샤딩(sharding), JAX를 다룬다 | 웹 무료, 2025년 2월 공개 |

Attention Is All You Need를 두고는 지금의 LLM도 큰 틀에서 같은 구조라 첫 논문으로 읽을 만하다는 의견과, 그 뒤로 구조와 학습 기법이 많이 바뀌었다는 의견이 함께 나왔다. How To Scale Your Model은 입문서가 아니라, LLM 구현을 익힌 뒤 하드웨어와 확장성 관점으로 넘어갈 때 읽는 자료다.

## 딥러닝 기초를 다지는 교재

LLM도 신경망의 한 종류라서, 스레드에는 LLM에 들어가기 전에 딥러닝 전반을 다지는 교재도 많이 올라왔다. 아래 다섯 권은 모두 웹에서 무료로 읽을 수 있다.

| 책 | 저자·출판 | 특징 | 공개 형태 |
| --- | --- | --- | --- |
| [Understanding Deep Learning](https://udlbook.github.io/udlbook/)(UDL) | Simon J.D. Prince (MIT Press, 2023) | 딥러닝의 이론을 차근차근 설명하는 교과서. 장마다 Python 노트북이 있다 | 전체 PDF 무료(2025년 5월 29일 판) |
| [Deep Learning with Python 3판](https://deeplearningwithpython.io/) | François Chollet, Matthew Watson (Manning, 2025년 9월) | Keras를 만든 Chollet의 실습 중심 입문서. 3판은 전면 개정판으로 트랜스포머, GPT 형태 LLM 만들기, 확산 모델 장을 새로 넣었고 예제를 Keras·PyTorch·TensorFlow·JAX로 싣는다 | 웹 무료 |
| [Dive into Deep Learning](https://d2l.ai/) | Aston Zhang, Zachary C. Lipton, Mu Li, Alexander J. Smola (1판 Cambridge University Press, 2023) | 절마다 실행할 수 있는 노트북이 붙은 교재. PyTorch·JAX·TensorFlow·MXNet 판을 골라 볼 수 있다 | 웹·PDF 무료, 한국어판 페이지 있음 |
| [Deep Learning for Coders with fastai and PyTorch](https://github.com/fastai/fastbook) | Jeremy Howard, Sylvain Gugger | 코딩 경험이 있는 사람을 위한 무료 강좌 [Practical Deep Learning](https://course.fast.ai/)의 바탕이 된 책 | 책 전체를 Jupyter 노트북으로 GitHub에 공개 |
| [Deep Learning: Foundations and Concepts](https://www.bishopbook.com/) | Christopher M. Bishop, Hugh Bishop (Springer, 2023년 11월) | 현대 딥러닝의 주요 개념을 짧은 장으로 나눠 차례로 쌓는 교과서. 확률론 입문을 책 안에 담았다 | 무료 온라인판 |

Deep Learning with Python은 이론과 실습의 균형이 좋다는 추천을 여러 번 받았지만, Keras를 쓰는 책이라 2026년에는 권하지 않는다는 의견도 있었다. 그 의견에는 3판이 전면 개정되어 무료로 공개됐다는 답이 달렸다. PyTorch만 쓰려는 독자를 위한 대안으로는 PyTorch로 다시 쓴 Aurélien Géron의 Hands-On Machine Learning with Scikit-Learn and PyTorch가 언급됐다.

더 짧은 책도 있다. François Fleuret의 [The Little Book of Deep Learning](https://fleuret.org/francois/lbdl.html)은 이공계 배경 독자를 위한 딥러닝 입문서로, 휴대폰 화면에서 읽도록 만든 PDF를 크리에이티브 커먼즈 비상업 라이선스로 공개한다(2026년 5월 12일 v1.3 기준). Simone Scardapane의 [Alice's Adventures in a Differentiable Wonderland](https://arxiv.org/abs/2404.17625)는 신경망 이론과 PyTorch·JAX 코드를 이어 설명하는 책으로, arXiv에서 PDF로 읽을 수 있다. Daniel P. Friedman과 Anurag Mendhekar의 [The Little Learner](https://www.thelittlelearner.com/)는 MIT Press에서 나온 책으로, 텐서와 경사 하강법에서 심층 신경망까지를 Racket 패키지 malt의 코드로 따라가며 익힌다.

## 수학과 이론을 깊게 다루는 책

수학과 이론 쪽에서는 딥러닝 교과서, 통계적 학습 교재, 강화학습 교과서가 꼽혔다. Ian Goodfellow, Yoshua Bengio, Aaron Courville의 [Deep Learning](https://www.deeplearningbook.org/)(MIT Press, 2016)은 1부에서 선형대수, 확률과 정보 이론, 수치 계산, 머신러닝 기초를 다룬 뒤 2부에서 심층 신경망, 3부에서 연구 주제로 넘어가는 교과서다. 웹에서 전문을 무료로 읽을 수 있다. 미적분·확률·선형대수에 익숙해야 따라갈 수 있어 첫 책으로는 어렵다는 지적이 있었고, 2016년에 나온 책이라 2017년에 제안된 트랜스포머는 다루지 않는다.

통계 쪽 기초로는 [An Introduction to Statistical Learning](https://www.statlearning.com/)(ISL)과 [The Elements of Statistical Learning](https://hastie.su.domains/ElemStatLearn/)(ESL)이 함께 꼽혔다. ISL은 Gareth James, Daniela Witten, Trevor Hastie, Rob Tibshirani가 쓴 통계적 학습 입문서로, R판과 2023년에 나온 Python판(ISLP, Jonathan Taylor 합류)이 있고 공식 사이트에서 PDF를 받을 수 있다. ESL은 Hastie, Tibshirani, Jerome Friedman이 같은 분야를 더 수학적으로 다룬 책으로(2판, 2009), 역시 저자 사이트에서 PDF를 받을 수 있다. 스레드에는 ISL로 모델링의 기본을 익히고, L1·L2 정규화의 직관까지 이해하려면 ESL로 올라가라는 조언이 있었다.

강화학습(reinforcement learning)은 Richard S. Sutton과 Andrew G. Barto의 [Reinforcement Learning: An Introduction](http://incompleteideas.net/book/the-book-2nd.html)(MIT Press, 2판 2018)이 꼽혔다. 저자 사이트에서 PDF 전문을 받을 수 있다. 딥러닝 책으로는 진도가 나가지 않다가 이 책으로 시작한 뒤 다른 머신러닝 책도 읽기 쉬워졌다는 경험담이 함께 올라왔다. LLM 학습의 뒷단계인 사후학습(post-training)은 Nathan Lambert의 [Reinforcement Learning from Human Feedback](https://rlhfbook.com/)이 다룬다. 웹에서 읽을 수 있고, 종이책은 2026년 7월 Manning에서 나왔다.

수학 배경을 이야기로 풀어 쓴 책으로는 Anil Ananthaswamy의 [Why Machines Learn: The Elegant Math Behind Modern AI](https://anilananthaswamy.com/)(2024년 7월)가 꼽혔다. 교과서가 아니라 과학 저술가가 쓴 교양서다.

## AI 전체를 훑는 교과서와 실무서

AI 분야 전체를 훑는 교과서와, 모델을 서비스에 붙이는 실무서도 꼽혔다. Stuart Russell과 Peter Norvig의 [Artificial Intelligence: A Modern Approach](https://aima.cs.berkeley.edu/) 4판(AIMA)은 AI 분야 전체를 다루는 교과서다. 탐색, 논리와 지식 표현, 계획, 확률 추론, 의사결정을 먼저 다루고, 머신러닝은 19~22장(딥러닝은 21장, 강화학습은 22장), 자연어 처리는 23~24장에서 다룬다. 공식 사이트 기준 1,500곳이 넘는 학교가 교재로 쓴다.

AIMA는 스레드에서 의견이 가장 크게 갈린 책이다. LLM을 배우려는 사람에게는 대부분 우회로라는 의견과, 분야의 전체 지도를 알아야 유행만 좇지 않는다는 의견이 맞섰다. 토론은 AIMA를 권할 때 그 책이 AI 전체에서 맡는 역할을 함께 밝혀야 한다는 데서 정리됐다.

모델을 직접 만들기보다 서비스에 붙이는 쪽이라면 Chip Huyen의 [AI Engineering](https://github.com/chiphuyen/aie-book)(O'Reilly, 2025)이 꼽혔다. 파운데이션 모델(foundation model)을 실제 문제에 맞게 적용하는 전 과정을 다루며, 같은 저자의 Designing Machine Learning Systems도 함께 언급됐다.

## 읽는 순서: 기초부터, 또는 LLM부터

스레드에 나온 읽는 순서는 크게 두 갈래다. 첫째는 수학과 프로그래밍에서 시작해 고전 머신러닝, 딥러닝, LLM 순으로 분야가 발전해 온 길을 따라 올라가는 경로다. 필요한 수학으로는 도함수로 기울기를 구하는 정도의 미적분과 행렬 곱셈 정도의 선형대수면 출발할 수 있다는 조언이 있었다. 둘째는 Raschka의 책을 처음부터 끝까지 읽고, 공개 가중치(open weight) LLM을 PyTorch로 직접 구현하며 막히는 곳은 최신 모델에게 묻고, 그다음에 신경망·역전파·경사 하강법 같은 기초를 고전 교재로 다시 읽는 경로다. 학습 순서가 분야의 역사를 따를 필요는 없다는 생각에서 나온 순서로, LLM 밖의 AI는 원할 때만 마지막에 넓힌다(그림 1).

![AI 기술 서적을 읽는 두 경로. 위 줄은 수학, 고전 머신러닝, 딥러닝, LLM으로 올라가고, 아래 줄은 LLM 구현서, 직접 구현, 기초 교재 순으로 돌아간다](./assets/ai-technical-books-hacker-news-paths.svg)
*그림 1. 스레드에 나온 두 가지 읽는 순서와 단계별로 자주 나온 책*

두 경로의 차이는 지도를 먼저 익히고 여행을 떠나는 방식과, 목적지에 먼저 가 본 뒤 지도를 펼쳐 지나온 길을 확인하는 방식의 차이와 비슷하다. 다만 여행과 달리 두 경로는 결국 같은 기초를 모두 거치고, 거치는 순서만 다르다.

어느 경로든 출발 전에 무엇을 배울지 정하라는 조언이 여러 번 나왔다. AI는 신경망 밖에도 기호 AI, 진화 계산, 강화학습, 로보틱스를 포함하는 넓은 분야라서, 배우려는 층위에 따라 첫 책이 달라진다.

| 배우려는 층위 | 내용 | 맞는 책 |
| --- | --- | --- |
| 모델 바깥의 엔지니어링 | 모델을 블랙박스로 두고 API 호출, [에이전트 하네스](/posts/tech/ai/agent-harness-anatomy) 같은 주변 시스템을 만든다 | AI Engineering |
| 모델 코드 | 수식이 PyTorch·JAX 코드로 어떻게 구현되는지 익힌다 | Build a Large Language Model (From Scratch), Deep Learning with Python, Dive into Deep Learning |
| 수학 | 다변수 미적분, 선형대수, 최적화를 익힌다 | Deep Learning(Goodfellow 외), ESL |

스레드를 연 글쓴이는 이 가운데 모델 코드 층위를 골랐다.

책이 쓰이는 동안 분야가 바뀌어 책은 금방 낡는다는 의견에는, 지금도 모델은 확률적 경사 하강법(SGD, stochastic gradient descent) 계열로 학습하고 평가 방법도 크게 바뀌지 않아 기초는 그대로라는 반론이 달렸다. 책 대신 AI 챗봇에게 바로 배우자는 의견에는, AI가 한 분야를 공부하는 경로를 짜는 데 서툴러 중요한 개념과 사소한 세부를 같은 무게로 다룬다는 반론이 나왔다. 그 대안으로 사람이 쓴 교재를 AI에게 함께 주고, 막히는 곳을 설명하거나 연습 문제를 만들어 주는 조교로 쓰는 방법이 제시됐다.

책이 아닌 자료로는 3Blue1Brown의 신경망 영상 시리즈와 Andrej Karpathy의 LLM 강의 영상, 그리고 Karpathy가 공개한 [minGPT](https://github.com/karpathy/mingpt)와 nanochat 같은 작은 구현 저장소가 함께 거론됐다.

## 정리

스레드에서 꼽힌 책을 배우려는 것에 따라 다시 묶으면 다음과 같다. "무료 공개"는 공식 사이트에서 전문이나 전체 코드를 무료로 볼 수 있는지를 뜻한다.

| 배우려는 것 | 먼저 읽을 책 | 이어서 읽을 자료 | 무료 공개 |
| --- | --- | --- | --- |
| LLM 내부를 코드로 | Build a Large Language Model (From Scratch) | Speech and Language Processing 3판 초안, Attention Is All You Need, How To Scale Your Model | 책은 유료, 코드와 이어서 읽을 자료는 무료 |
| 딥러닝 전반 | Understanding Deep Learning 또는 Deep Learning with Python 3판 | Dive into Deep Learning, Deep Learning: Foundations and Concepts | 모두 무료 |
| 수학과 통계 이론 | An Introduction to Statistical Learning | Deep Learning(Goodfellow 외), The Elements of Statistical Learning | 모두 무료 |
| 강화학습과 사후학습 | Reinforcement Learning: An Introduction | Reinforcement Learning from Human Feedback | 모두 무료(RLHF 책은 웹판) |
| AI 분야 전체 | Artificial Intelligence: A Modern Approach 4판 | (없음) | 유료 |
| 모델을 서비스에 붙이는 엔지니어링 | AI Engineering | Designing Machine Learning Systems | 유료 |

## 출처

- [Hacker News, Ask HN: Technical books for learning AI?](https://news.ycombinator.com/item?id=50854831) (확인 2026-12-14)
- [GeekNews, Ask HN: AI를 공부하기 좋은 기술 서적은 무엇인가요?](https://news.hada.io/topic?id=38849) (확인 2026-12-14)
- [Manning, Build a Large Language Model (From Scratch)](https://www.manning.com/books/build-a-large-language-model-from-scratch) (확인 2026-12-14)
- [Manning, Build a Reasoning Model (From Scratch)](https://www.manning.com/books/build-a-reasoning-model-from-scratch) (확인 2026-12-14)
- [Simon J.D. Prince, Understanding Deep Learning](https://udlbook.github.io/udlbook/) (확인 2026-12-14)
- [François Chollet·Matthew Watson, Deep Learning with Python, Third Edition](https://deeplearningwithpython.io/) (확인 2026-12-14)
- [Dive into Deep Learning](https://d2l.ai/) (확인 2026-12-14)
- [Christopher M. Bishop·Hugh Bishop, Deep Learning: Foundations and Concepts](https://www.bishopbook.com/) (확인 2026-12-14)
- [Goodfellow·Bengio·Courville, Deep Learning](https://www.deeplearningbook.org/) (확인 2026-12-14)
- [Jurafsky·Martin, Speech and Language Processing (3rd ed. draft)](https://web.stanford.edu/~jurafsky/slp3/) (확인 2026-12-14)
- [Russell·Norvig, Artificial Intelligence: A Modern Approach, 4th US ed.](https://aima.cs.berkeley.edu/) (확인 2026-12-14)
