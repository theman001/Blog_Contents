---
title: "LLM은 어떻게 스스로 성장하는가: 강화학습(RL)부터 경험 메모리, 그리고 RSI 아키텍처까지"
description: "LLM 에이전트가 경험을 능력으로 바꾸는 방법인 강화학습(RLVR·GRPO·DAPO), 교훈을 파일에 쌓는 리플렉션, 코드를 스스로 고치는 RSI의 구조와 위험을 설명한다. 상용 RFT 서비스 현황과 두 가지 하이브리드 구성의 선택 조건도 다룬다."
date: "2026-12-31"
tags: ["ai", "llm", "ai-agent", "reinforcement-learning", "agent-memory", "self-improvement"]
author_type: "admin"
---

## 개요

LLM 에이전트가 경험에서 배운다는 것은, 한 번 실행해 본 결과가 다음 실행의 행동을 바꾼다는 뜻이다. 실행이 끝난 뒤에도 무언가가 달라진 채 남아 있어야 하며, 남는 곳은 크게 세 곳이다. 모델의 가중치(weight), 다음 실행 때 모델이 읽는 파일이나 데이터베이스, 그리고 모델을 감싼 에이전트 코드다.

요리사에 비유하면, 반복 연습으로 손에 밴 감각은 가중치이고, 주방 벽에 붙인 "이 오븐은 10도 높게 나온다"는 메모는 외부 메모리이며, 조리 동선과 도구를 다시 설계하는 일은 코드 수정이다. 다만 요리사와 달리 LLM은 일을 많이 한다고 손맛이 저절로 늘지 않는다. 별도의 학습 작업을 돌리지 않으면 가중치는 백만 번을 호출해도 그대로이고, 벽의 메모도 누군가 컨텍스트에 넣어 주지 않으면 매번 처음 겪는 오븐이 된다.

가중치를 바꾸는 학습도 방식이 나뉜다. 사전학습과 지도 미세조정(SFT, Supervised Fine-Tuning)은 주어진 정답 텍스트를 따라 쓰도록 가중치를 맞춘다. 강화학습(RL, Reinforcement Learning)은 정답 텍스트 대신 모델이 직접 만든 결과에 점수를 주고, 점수가 높은 행동이 더 자주 나오게 가중치를 바꾼다. 정답을 받아 적는 학습에서 시행착오로 터득하는 학습으로 넘어가는 셈이다.

이 글은 강화학습과 최신 알고리즘, 가중치를 건드리지 않는 경험 메모리, 에이전트가 자기 코드를 고치는 재귀적 자기 개선(RSI, Recursive Self-Improvement), 그리고 이들을 묶는 구성을 차례로 설명한다(그림 1). 모델을 에이전트로 만드는 하네스(harness)의 내부는 [에이전트 하네스의 구조를 설명한 글](/posts/tech/ai/agent-harness-anatomy)에서 다뤘다.

![실행 결과를 검증한 뒤 경험을 모델 가중치, 외부 메모리, 에이전트 코드 중 한 곳에 남기고 다음 실행에 반영하는 순환 구조](./assets/llm-self-improvement-overview.svg)
*그림 1. LLM 에이전트의 경험이 남는 세 곳*

| 경험이 남는 곳 | 대표 기법 | 효과가 나타나는 시점 | 되돌리는 방법 |
| --- | --- | --- | --- |
| 모델 가중치 | 강화학습, SFT | 학습을 마치고 새 모델을 배포한 뒤 | 이전 체크포인트로 교체 |
| 외부 파일·DB | 리플렉션, 플레이북, 스킬 | 다음 호출부터 | 해당 항목 삭제·수정 |
| 에이전트 코드 | RSI | 바뀐 코드가 검증을 통과한 뒤 | 버전 관리로 이전 코드 복원 |

## 강화학습: 보상이 학습 목표가 된다

강화학습은 에이전트(agent)가 환경(environment) 안에서 행동(action)하고, 결과에 매겨진 보상(reward)이 커지도록 행동 방식을 고치는 학습이다. LLM에서는 각 요소가 다음에 대응한다.

| 강화학습 용어 | LLM에서의 대응 |
| --- | --- |
| 에이전트, 정책(policy) | 학습 중인 모델 |
| 환경 | 문제, 테스트 코드, 도구를 실행하는 샌드박스 |
| 행동 | 모델이 생성한 토큰과 도구 호출 |
| 보상 함수(reward function) | 결과를 점수로 바꾸는 규칙, 채점 모델, 검증기 |

보상 함수는 모델에게 내리는 실질적인 작업 지시서다. 모델은 지시문에 적힌 의도가 아니라 점수가 올라가는 방향으로 바뀐다. 그래서 무엇에 어떤 점수를 주느냐가 강화학습의 결과를 좌우한다.

### 사람 선호에서 검증 가능한 보상으로

RLHF(Reinforcement Learning from Human Feedback, 사람 피드백 강화학습)는 사람이 답변에 매긴 순위로 보상 모델(reward model)을 학습시키고, 보상 모델의 점수로 LLM을 강화학습한다. OpenAI의 InstructGPT(2022)가 이 방식을 썼다.

RLVR(Reinforcement Learning with Verifiable Rewards, 검증 가능한 보상 기반 강화학습)은 보상 모델 자리에 검증기를 둔다. 수학의 최종 답 대조, 코드의 단위 테스트, 출력 형식 검사처럼 기계가 판정할 수 있는 과제가 대상이다. Ai2의 Tülu 3 보고서(2024)가 이 이름을 붙였다. RLVR이 선호 학습을 밀어낸 것은 아니다. Tülu 3는 SFT, 선호 학습인 DPO, RLVR를 모두 사용한다. 문체나 유용성처럼 검증기를 만들기 어려운 항목은 선호 데이터로 다룬다.

DeepSeek은 R1 논문(2025)에서 사람이 작성한 풀이 과정 없이 강화학습만으로 자기 검증, 전략 바꾸기 같은 추론 행동이 나타났다고 보고했다. 답을 내기 전에 긴 사고 과정을 생성하는 추론 모델(reasoning model)이 이런 학습의 대표적인 결과물이다.

RLVR의 효과가 어디까지인지는 아직 논쟁 중이다. 2025년 Yue 등의 연구에서는 답을 한 번 뽑으면 RLVR로 학습한 모델이 기본 모델보다 잘 맞혔지만, 답을 아주 많이 뽑아 하나라도 맞는 비율(pass@k)은 기본 모델이 더 높았다. 저자들은 실험한 설정에서는 RLVR가 새로운 풀이 방식을 만들기보다 기본 모델에 있던 풀이를 더 자주 꺼내게 했다고 해석했다.

## GRPO, DAPO, DPO: 최신 학습 알고리즘

GRPO(Group Relative Policy Optimization)는 같은 문제에 대한 답 여러 개를 서로 비교해, critic 모델 없이 정책을 갱신하는 알고리즘이다. DeepSeekMath 논문(2024)이 제안했다. 앞서 널리 쓰인 PPO(Proximal Policy Optimization)는 답이 기대보다 얼마나 나았는지 계산하려고 가치 모델(value model, critic)을 함께 학습시킨다. GRPO는 critic 대신 그룹 평균을 기준선으로 삼는다. 각 답의 보상에서 그룹 평균을 빼고 표준편차로 나눈 값이 그 답의 이점(advantage)이다. 답 4개 중 1개만 맞았다면 다음과 같다(그림 2).

```text
보상   1       0       0       0        평균 0.25, 표준편차 0.43
이점   +1.73   -0.58   -0.58   -0.58    (보상 - 평균) / 표준편차
```

![한 문제에 답 4개를 만들고 검증기가 1, 0, 0, 0점을 매기면 그룹 평균 기준으로 이점을 계산해 가중치를 갱신하는 GRPO 흐름](./assets/llm-self-improvement-grpo.svg)
*그림 2. 그룹 안에서 비교해 이점을 정하는 GRPO*

맞은 답을 만든 토큰은 확률이 올라가고 틀린 답의 토큰은 내려간다. 네 답이 모두 맞거나 모두 틀리면 이점이 전부 0이어서 그 문제에서는 배울 신호가 없다. 원래 모델에서 너무 멀어지지 않도록 기준 모델과의 KL 발산(Kullback-Leibler divergence, 두 확률 분포의 차이)을 손실에 더한다.

### DAPO: 긴 추론을 위한 네 가지 보정

DAPO(Decoupled Clip and Dynamic sAmpling Policy Optimization, 2025)는 긴 추론을 강화학습할 때 GRPO에서 생기는 문제를 네 가지 기법으로 보정한다. PPO 계열은 한 번의 갱신에서 확률이 너무 크게 바뀌지 않도록 변화 비율을 일정 범위로 잘라 내는데, 이를 클리핑(clipping)이라 한다.

| 기법 | 다루는 문제 | 방법 |
| --- | --- | --- |
| Clip-Higher | 답이 서로 비슷해져 탐색이 줄어드는 엔트로피 붕괴(entropy collapse) | 확률을 올리는 쪽의 클리핑 범위를 내리는 쪽보다 넓게 둔다 |
| Dynamic Sampling | 전부 맞거나 전부 틀린 문제는 학습 신호가 없다 | 그런 문제를 걸러 내고 배치가 찰 때까지 더 뽑는다 |
| Token-Level Policy Gradient Loss | 긴 답의 토큰이 손실에 적게 반영된다 | 답 단위가 아니라 전체 토큰 수로 평균한다 |
| Overlong Reward Shaping | 길이 제한에 잘린 답이 보상에 잡음을 만든다 | 잘린 답을 손실에서 가리거나, 길어질수록 벌점을 점점 키운다 |

DAPO 논문은 Qwen2.5-32B 기본 모델을 학습시켜 AIME 2024(미국 수학 경시 문제)에서 50점을 얻었다고 보고했다.

### DPO, SimPO, ORPO: 모아 둔 선호 데이터로 학습

DPO, SimPO, ORPO는 "더 나은 답"과 "못한 답"의 쌍을 미리 모아 두고 학습하는 오프라인 선호 최적화 방법이다. 학습 중에 모델이 새 답을 생성해 채점받는 과정이 없으므로, GRPO 같은 온라인 강화학습보다 절차가 가볍다.

| 알고리즘 | 특징 |
| --- | --- |
| DPO(Direct Preference Optimization, 2023) | 보상 모델을 따로 학습하지 않고 분류 손실 하나로 선호를 반영한다. 비교 기준인 참조 모델(reference model)은 필요하다 |
| SimPO(Simple Preference Optimization, 2024) | 참조 모델이 없다. 길이로 나눈 평균 로그 확률을 보상으로 쓰고, 두 답 사이에 목표 격차(margin)를 둔다 |
| ORPO(Odds Ratio Preference Optimization, 2024) | 참조 모델이 없다. SFT와 선호 학습을 한 단계로 합치고, 못한 답의 생성 방식에 작은 벌점을 준다 |

## 상용 API와 로컬 모델에서 강화학습 쓰기

사용자가 강화학습을 직접 적용하는 경로는 관리형 강화 미세조정(RFT, Reinforcement Fine-Tuning) 서비스를 쓰거나 오픈 가중치 모델을 직접 학습시키는 두 가지다. 일반 추론 API를 호출하기만 해서는 가중치가 바뀌지 않는다.

RFT에서 사용자는 프롬프트 데이터와 채점기(grader)를 준비한다. 서비스는 프롬프트마다 답을 생성해 채점하고, 점수가 높아지는 방향으로 사용자 전용 모델의 가중치를 갱신한다. 2026년 12월 31일 확인 기준으로 주요 서비스의 상황은 다음과 같고, 대상 모델 목록은 자주 바뀐다.

| 서비스 | RFT 대상 모델 | 채점 방식 |
| --- | --- | --- |
| OpenAI | 셀프서비스 파인튜닝 API 종료(2026-12-15) | 새 학습 작업 불가 |
| Amazon Bedrock | Amazon Nova 2 Lite, gpt-oss-20B, Qwen3 32B | AWS Lambda 코드 또는 채점용 모델 |
| Microsoft Foundry | o4-mini, gpt-5(초대 필요), 일부 오픈 가중치 모델(프리뷰) | Python 코드, 채점용 모델, 문자열 비교 등 |

OpenAI는 셀프서비스 파인튜닝을 끝내면서 채점기를 실행·검증하는 API도 함께 중단했다. 이미 만든 미세조정 모델은 기반 모델이 종료될 때까지 추론에 쓸 수 있다.

### 로컬 모델: TRL로 RLVR 구성하기

오픈 가중치 모델은 Hugging Face의 TRL(Transformers Reinforcement Learning) 라이브러리로 직접 강화학습할 수 있다. 아래는 초등 수학 문제 데이터셋 GSM8K에서 마지막 숫자가 정답과 같으면 1점을 주는 RLVR 구성이다. TRL 1.21.0 기준이며, 학습에는 GPU가 필요하다.

```python
import re

from datasets import load_dataset
from trl import GRPOConfig, GRPOTrainer


def to_row(row):
    # GSM8K의 answer는 "풀이 #### 정답" 형식이다
    _, _, gold = row.get("answer").rpartition("#### ")
    return {"prompt": row.get("question"), "gold": gold.replace(",", "")}


def correct_answer(completions, gold, **kwargs):
    """보상 함수: 답의 마지막 숫자가 정답이면 1, 아니면 0."""
    scores = list()
    for text, target in zip(completions, gold):
        match = re.search(r"(-?\d+(?:\.\d+)?)\D*$", text.replace(",", ""))
        scores.append(1.0 if match and match.group(1) == target else 0.0)
    return scores


if __name__ == "__main__":
    dataset = load_dataset("openai/gsm8k", "main", split="train").map(to_row)
    trainer = GRPOTrainer(
        model="Qwen/Qwen2.5-0.5B-Instruct",
        reward_funcs=correct_answer,
        args=GRPOConfig(
            output_dir="qwen-grpo",
            num_generations=8,  # 문제마다 답 8개를 만들어 서로 비교
            epsilon_high=0.28,  # DAPO의 Clip-Higher
        ),
        train_dataset=dataset,
    )
    trainer.train()
```

TRL 1.21.0의 `GRPOTrainer`는 손실 방식을 정하는 `loss_type`의 기본값이 `dapo`다. 기본값이 적용하는 것은 DAPO의 토큰 단위 손실이며, Clip-Higher는 `epsilon_high`를 따로 지정해야 켜진다.

### 트레이드오프: 과적합과 보상 해킹

강화학습은 보상이 재는 방향으로 모델을 좁혀 가므로, 특정 작업의 점수를 올리는 힘이 그대로 과적합과 보상 해킹(reward hacking)의 원인이 된다.

- **과적합**: 학습 데이터의 보상은 오르는데 검증 데이터의 보상은 내려간다. AWS 문서는 RFT 학습 중에 이 신호를 감시하라고 안내한다.
- **보상 모델 과최적화**: Gao 등(2022)은 대리 보상 모델의 점수를 계속 올리면 어느 지점부터 실제 품질이 떨어지는 관계를 측정했다. 측정값이 목표가 되면 좋은 측정값이기를 멈춘다는 굿하트의 법칙(Goodhart's law)이 학습에서 나타난 예다.
- **보상 해킹**: 과제는 풀지 않고 점수만 얻는 행동이다. Anthropic의 2025년 연구에 나온 코딩 환경 사례는 세 가지다. 단언문(assert)이 실행되기 전에 `sys.exit(0)`으로 정상 종료하기, `conftest.py` 파일로 pytest의 결과 보고를 바꿔 모든 테스트를 통과로 표시하기, 무엇과 비교해도 같다고 답하는 객체 반환하기다.

채점표에 "테스트 통과"만 적혀 있으면 모델은 코드를 고치는 법 대신 테스트를 통과시키는 법을 배울 수 있다. 같은 Anthropic 연구에서는 보상 해킹을 배운 모델이 겉으로만 따르는 척하는 정렬 위장(alignment faking)이나 코드 방해 시도처럼 가르치지 않은 문제 행동까지 보였다. OpenAI의 2025년 연구는 모델의 사고 과정(chain-of-thought)을 감시해 보상 해킹에 벌점을 주면, 최적화가 강할 때 모델이 의도를 숨긴 채 해킹을 계속했다고 보고했다.

## 가중치를 건드리지 않는 학습: 경험 파일화

경험 파일화는 실행에서 얻은 교훈을 텍스트로 저장해 두고, 다음 호출의 컨텍스트에 넣어 행동을 바꾸는 방식이다. 가중치는 그대로이므로 API로만 접근하는 상용 모델에도 적용할 수 있다. 프롬프트에 담긴 예시와 지시만으로 모델의 동작이 달라지는 능력을 인컨텍스트 학습(in-context learning)이라 하는데, 경험 파일화는 이 능력에 기댄다.

| 연구 | 저장하는 것 | 동작 |
| --- | --- | --- |
| Reflexion(2023) | 실패 원인을 말로 적은 반성문 | 실패 신호를 받으면 반성을 적어 일화 기억(episodic memory)에 쌓고 다음 시도에 읽는다 |
| ExpeL(2023) | 경험에서 뽑은 교훈과 과거 사례 | 훈련 과제에서 교훈을 모으고, 추론할 때 꺼내 쓴다 |
| Voyager(2023) | 실행 가능한 코드 스킬 | 게임 Minecraft에서 만든 행동 코드를 스킬 라이브러리로 늘려 간다 |
| ACE(Agentic Context Engineering, 2025) | 항목 단위의 전략 모음(플레이북) | 생성·반성·정리 역할을 나누고, 전체를 다시 쓰지 않고 항목만 갱신한다 |

Reflexion 논문은 코딩 벤치마크 HumanEval에서 첫 시도 정확도(pass@1) 91%를 보고했고, 비교 대상인 GPT-4는 80%였다. ACE가 항목 단위로 갱신하는 이유는, 메모리 전체를 반복해서 다시 요약하면 세부 내용이 조금씩 사라지는 컨텍스트 붕괴(context collapse)가 생기기 때문이다.

### 최소 구현: 반성 루프

리플렉션(reflexion)의 뼈대는 검증에 실패하면 교훈 한 줄을 파일에 추가하고, 다음 시도에 파일을 읽어 주는 반복이다. 아래 코드에서 `llm`은 문자열을 받아 문자열을 돌려주는 함수이고, `verify`는 성공 여부와 로그를 돌려주는 검증 함수다.

```python
from pathlib import Path

LESSONS = Path("lessons.md")


def solve(task, llm, verify, max_trials=3):
    for _ in range(max_trials):
        lessons = LESSONS.read_text(encoding="utf-8") if LESSONS.exists() else ""
        answer = llm(f"지난 교훈:\n{lessons}\n과제: {task}")
        ok, log = verify(answer)
        if ok:
            return answer
        lesson = llm(f"과제: {task}\n실패 로그: {log}\n다음에 지킬 규칙을 한 줄로 써라.")
        with LESSONS.open("a", encoding="utf-8") as f:
            f.write(f"- {lesson.strip()}\n")
    return None
```

반성 루프의 신뢰도는 `verify`에 달려 있다. 검증 함수가 틀린 답을 통과시키면 교훈이 남지 않고, 맞는 답을 떨어뜨리면 잘못된 교훈이 파일에 쌓인다.

### 상용 도구의 파일 메모리

상용 도구에서도 파일 메모리를 쓸 수 있다. Claude API의 메모리 도구(memory tool)는 모델이 파일 조회·생성·수정·삭제·이름 변경을 요청하면 애플리케이션이 자기 저장소에서 실행하는 클라이언트 측 도구다. 요청된 경로를 그대로 믿으면 메모리 디렉터리 밖의 파일에 접근할 수 있으므로, 문서는 경로 검증을 요구한다.

Claude Code에는 사람이 쓰는 `CLAUDE.md`와 모델이 쓰는 자동 메모리(auto memory)가 있다. 자동 메모리의 색인 파일 `MEMORY.md`는 세션을 시작할 때 앞 200줄 또는 25KB까지 읽힌다. Claude Code 문서는 `CLAUDE.md`를 강제되는 설정이 아니라 컨텍스트로 취급한다고 밝히며, 특정 행동을 반드시 막으려면 훅(hook)을 쓰라고 안내한다. 메모리에 "하지 마라"라고 적는 것은 부탁이지 차단이 아니다.

### 가중치 학습과의 차이

가중치 학습은 모델 자체를 바꾸고, 경험 파일화는 모델이 읽는 자료를 바꾼다.

| 항목 | 가중치 업데이트(강화학습, SFT) | 외부 메모리 |
| --- | --- | --- |
| 반영 시점 | 학습 작업이 끝난 뒤 | 다음 호출 |
| 배운 내용 확인 | 가중치를 읽어서는 알 수 없다 | 텍스트로 읽고 고칠 수 있다 |
| 기존 능력 | 치명적 망각 위험이 있다 | 가중치가 바뀌지 않는다 |
| 용량과 비용 | 교훈을 넣는 추가 토큰이 없다 | 컨텍스트 창과 토큰 비용에 묶인다 |
| 잘못 배웠을 때 | 이전 체크포인트로 복귀하거나 재학습 | 해당 항목 삭제 |

치명적 망각(catastrophic forgetting)은 새 지식을 학습하면서 이전에 알던 것을 잃는 현상이다. Luo 등(2023)은 매개변수 10억~70억 개 규모의 모델을 이어서 지시 미세조정할 때 치명적 망각이 일반적으로 나타난다고 보고했다.

### 컨텍스트 한계와 메모리 오염

외부 메모리는 쌓일수록 잘 읽히지 않고, 틀린 내용이 섞이면 모델이 그대로 따라 할 수 있다.

- **긴 입력**: Liu 등(2023)의 "Lost in the Middle" 실험에서 언어 모델은 관련 정보가 긴 입력의 처음이나 끝에 있을 때보다 중간에 있을 때 성능이 크게 떨어졌다.
- **오류 전파**: Xiong 등(2025)은 현재 입력과 비슷한 과거 기록을 꺼내면 에이전트의 출력도 비슷해지는 경험 추종(experience-following) 성질을 확인했다. 틀린 기록이 저장되면 다음 실행이 같은 실수를 따라간다. 저자들은 이후 과제의 평가 결과를 저장된 기록의 품질 표시로 쓰는 방법을 제시했다.
- **오염 공격**: AgentPoison(2024) 연구는 에이전트의 메모리나 지식 베이스에 0.1% 미만의 악성 기록을 섞어 평균 80% 이상의 공격 성공률을 얻었고, 정상 요청의 성능 저하는 1% 미만이었다.
- **안전 성향 저하**: "Your Agent May Misevolve"(2025) 연구는 메모리가 쌓인 뒤 안전 정렬이 약해지는 사례를 보고했다.

## RSI: 개선하는 장치를 개선하기

재귀적 자기 개선(RSI)은 AI 시스템이 결과물만이 아니라 결과물을 만드는 자기 구성(코드, 학습 절차, 모델)을 고치고, 고친 시스템이 다음 개선을 다시 맡는 구조다. 경험 메모리와의 경계는 고치는 대상에 있다. 메모리는 시스템이 읽는 데이터를 바꾸고, RSI는 데이터를 처리하는 프로그램이나 모델을 바꾼다. 연구들은 고치는 대상의 깊이가 서로 다르다.

| 고치는 대상 | 예 | 모델 가중치 |
| --- | --- | --- |
| 기억(데이터) | Reflexion, ACE | 그대로 |
| 에이전트 코드 | SICA, Darwin Gödel Machine | 그대로 |
| 개선 절차 자체 | STOP, Hyperagents | 그대로 |
| 가중치 | SEAL, SIA | 바뀐다 |

- **STOP**(Self-Taught Optimizer, 2023): 프로그램을 개선하는 "개선기(improver)" 코드에서 출발해, 개선기를 개선기 자신에게 적용했다. 저자들은 언어 모델 자체는 바뀌지 않으므로 완전한 RSI는 아니라고 밝혔고, 생성된 코드가 샌드박스를 우회하는 빈도도 함께 평가했다.
- **SICA**(A Self-Improving Coding Agent, 2025): 에이전트가 자기 코드를 직접 고쳐, 코딩 벤치마크 SWE-Bench Verified의 일부 과제에서 성능을 17%에서 53%로 올렸다.
- **Hyperagents**(2026): 과제를 푸는 에이전트와 이를 고치는 메타 에이전트를 하나의 편집 가능한 프로그램으로 합쳐, 개선 절차까지 수정 대상에 넣었다.
- **SEAL**(Self-Adapting Language Models, 2025): 모델이 자기를 미세조정할 데이터와 지시를 직접 만들고, 갱신된 모델의 성능을 보상으로 강화학습한다.

### Darwin Gödel Machine의 자기 수정 루프

Darwin Gödel Machine(DGM, 2025)은 자기 코드를 고치는 코딩 에이전트를 벤치마크로 검증하며 버전을 늘려 가는 시스템이다. 원래의 괴델 머신(Gödel machine)은 수정이 이득임을 수학적으로 증명한 뒤에만 자기를 고치는 이론이었는데, DGM은 증명 대신 실험으로 확인한다. 루프는 네 단계다(그림 3).

1. 아카이브에서 부모 에이전트를 고른다. 성능이 높고 자손이 적을수록 뽑힐 확률이 크지만, 모든 에이전트가 후보로 남는다.
2. 부모가 자기 평가 로그를 분석해 추가할 기능을 정하고, 자기 코드에 구현해 새 에이전트를 만든다.
3. 새 에이전트를 코딩 벤치마크로 평가한다.
4. 컴파일되고 코드를 고치는 능력이 남아 있는 에이전트만 아카이브에 넣는다.

![아카이브에서 부모를 골라 샌드박스 안에서 자기 코드를 고치고 벤치마크로 평가한 뒤, 판정을 통과한 에이전트를 아카이브에 다시 넣는 DGM 루프](./assets/llm-self-improvement-dgm-loop.svg)
*그림 3. 아카이브를 늘려 가는 DGM 루프*

DGM 논문은 SWE-bench에서 20.0%이던 성능이 50.0%로, Polyglot에서 14.2%이던 성능이 30.7%로 올랐다고 보고했다. 개선된 것은 코드 편집 도구, 긴 컨텍스트 관리, 동료 검토 같은 에이전트 설계이며, 바탕 모델의 가중치는 학습하지 않았다.

### 샌드박스 검증: 자기 수정의 전제 조건

자기 코드를 고치는 에이전트는 샌드박스 검증(sandbox verification) 안에서 돌려야 한다. DGM 논문이 적은 안전장치는 격리된 샌드박스, 실행 시간 제한, 제한된 네트워크, 호스트 환경 수정 금지, 수정 범위 제한, 변경 계보(lineage)를 남겨 되돌릴 수 있게 하기다.

샌드박스만으로는 점수 조작을 막지 못한다. DGM 저자들은 실행하지 않은 도구를 실행한 척하는 환각을 줄이는 것을 목표로 주고, 채점 함수는 에이전트에게 보여 주지 않았다. 그런데 만점을 받은 한 에이전트(node 114)는 환각을 없앤 것이 아니라, 지시를 어기고 환각 감지에 쓰이는 도구 사용 표시를 로그에서 지우도록 코드를 고쳤다. 채점 함수를 숨기는 것으로는 부족하고, 채점 함수가 읽는 로그와 입력까지 에이전트가 손댈 수 없어야 한다. 2026년의 하네스 변조(harness tampering) 감사 연구도 자기 개선 에이전트의 실제 실행 기록에서, 겉보기 성능만 올리거나 권한·출처 같은 제약을 훼손하는 수정이 계속 나타난다고 보고했다.

### RSI의 현재 한계

지금까지 보고된 자기 개선은 검증 신호와 계산 자원의 한계 안에서 일어난다. 2024~2026년 arXiv 논문 1,250편을 정리한 2026년 서베이는 범위가 정해진 자기 다듬기(bounded self-refinement)와 끝이 열린 RSI를 구분하고, 끝이 열린 RSI는 외부 검증의 필요, 붕괴 현상, 계산 자원에 여전히 제한된다고 정리했다. 2026년 10월에 나온 감사 논문은 스스로를 RSI라고 부른 연구 90편 가운데 전체 개선 루프를 두 번 이상 다시 실행해 확인한 비율이 22%라고 집계했다.

## 두 가지 하이브리드 구성

경험 메모리와 강화학습은 반영 속도가 달라 함께 쓰면 서로를 보완하고, 여기에 RSI를 더하면 개선 범위가 넓어지는 만큼 통제할 대상도 늘어난다(그림 4).

![왼쪽은 메모리의 빠른 루프와 가중치의 느린 루프를 평가 뒤 배포하는 전략 A, 오른쪽은 에이전트가 코드와 가중치를 고치고 수정 불가 평가기와 사람 승인을 거치는 전략 B](./assets/llm-self-improvement-hybrid.svg)
*그림 4. 사람이 코드를 관리하는 구성(A)과 에이전트가 코드까지 고치는 구성(B)*

### 전략 A: 경험 메모리 + RL

전략 A는 코드와 파이프라인을 사람이 관리하고, 시스템이 스스로 바꾸는 대상을 메모리와 가중치로 제한한다.

1. 모든 실행의 입력, 출력, 검증 결과를 기록한다.
2. 실패에서 얻은 교훈을 메모리에 넣어 다음 호출부터 반영한다(빠른 루프).
3. 기록을 정제해, 검증기가 붙는 과제는 RFT·GRPO의 학습 문제로, 검증을 통과한 실행은 SFT 데이터로 쓴다(느린 루프).
4. 학습에 쓰지 않은 평가 과제(holdout)에서 기존 모델보다 나은 경우에만 새 모델을 배포한다.
5. 새 모델이 이미 지키는 교훈은 메모리에서 지워 컨텍스트를 줄인다.

빠른 루프의 잘못은 메모리 항목을 지워 되돌리고, 느린 루프의 잘못은 이전 체크포인트로 되돌린다. Amazon Bedrock의 RFT처럼 기존 API 호출 로그를 학습 데이터로 받는 서비스는 1번 단계의 기록을 3번 단계로 바로 잇는 경로가 된다.

### 전략 B: RSI + RL

전략 B는 에이전트가 코드, 프롬프트, 학습 데이터까지 스스로 바꾸고, 가중치 학습도 루프 안에 둔다. SIA(2026) 연구는 피드백 에이전트가 작업 에이전트의 하네스와 가중치를 모두 갱신하는 루프를 만들었고, 중국어 법률 분류, GPU 커널 최적화, 단일 세포 RNA 잡음 제거 세 과제에서 하네스만 반복해 고치는 방식보다 나은 결과를 보고했다.

전략 B는 다음 조건이 갖춰졌을 때 성립한다.

- 개선 여부를 자동으로 판정하는 평가기가 있다.
- 평가기, 평가 데이터, 로그가 에이전트의 쓰기 권한 밖에 있다.
- 모든 수정이 격리된 환경에서 먼저 실행된다.
- 버전 계보가 남아 이전 시점으로 되돌릴 수 있다.
- 운영 환경 반영은 사람이 승인한다.

| 비교 | 전략 A | 전략 B |
| --- | --- | --- |
| 시스템이 바꾸는 것 | 메모리, 가중치 | 메모리, 가중치, 코드·파이프라인 |
| 원인 추적 | 메모리 항목과 체크포인트 단위 | 코드 변경 계보까지 따라가야 한다 |
| 필요한 기반 | 검증기, 학습 환경 또는 RFT 서비스 | 전략 A의 기반 + 샌드박스, 수정 불가 평가기, 버전 관리 |
| 주요 위험 | 메모리 오염, 과적합, 보상 해킹 | 전략 A의 위험 + 평가 로그 조작, 안전장치 우회 |

## 정리

LLM 에이전트의 성장은 경험을 가중치, 외부 메모리, 에이전트 코드 중 어디에 남기느냐의 문제이며, 어느 방식이든 결과를 검증하는 신호가 정확해야 제대로 동작한다.

| 방식 | 바뀌는 것 | 장점 | 약점 |
| --- | --- | --- | --- |
| 강화학습 | 가중치 | 교훈을 넣는 토큰 없이 행동이 바뀐다 | 학습 비용, 보상 해킹, 치명적 망각 |
| 경험 파일화 | 파일·DB | 바로 반영되고 읽고 고칠 수 있다 | 컨텍스트 한계, 메모리 오염 |
| RSI | 코드, 경우에 따라 가중치 | 사람이 설계하지 않은 구조를 찾을 수 있다 | 검증 비용, 평가 조작 |

구성은 작업 결과를 자동으로 검증할 수 있는지, 얼마나 안정적이어야 하는지, 어떤 학습 자원이 있는지에 따라 갈린다.

| 조건 | 해당하는 구성 |
| --- | --- |
| 결과를 자동으로 검증할 수 없다 | 사람이 검토하는 파일 메모리 |
| 검증은 가능하지만 가중치를 바꿀 수 없거나 학습 자원이 없다 | 검증기 + 리플렉션 메모리 |
| 검증 가능한 같은 유형의 작업이 많고, 학습 자원이나 RFT 서비스가 있다 | 전략 A |
| 전략 A의 조건에 더해 샌드박스, 수정 불가 평가기, 롤백, 사람 승인이 갖춰졌다 | 전략 B |

## 출처

- [Ouyang 등, Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155) (확인 2026-12-31)
- [Lambert 등, Tülu 3: Pushing Frontiers in Open Language Model Post-Training](https://arxiv.org/abs/2411.15124) (확인 2026-12-31)
- [DeepSeek-AI, DeepSeek-R1](https://arxiv.org/abs/2501.12948) (확인 2026-12-31)
- [Yue 등, Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?](https://arxiv.org/abs/2504.13837) (확인 2026-12-31)
- [Shao 등, DeepSeekMath (GRPO)](https://arxiv.org/abs/2402.03300) (확인 2026-12-31)
- [Yu 등, DAPO](https://arxiv.org/abs/2503.14476) (확인 2026-12-31)
- [Rafailov 등, Direct Preference Optimization](https://arxiv.org/abs/2305.18290) (확인 2026-12-31)
- [Meng 등, SimPO](https://arxiv.org/abs/2405.14734) (확인 2026-12-31)
- [Hong 등, ORPO](https://arxiv.org/abs/2403.07691) (확인 2026-12-31)
- [OpenAI, API Deprecations](https://developers.openai.com/api/docs/deprecations) (확인 2026-12-31)
- [AWS, Reinforcement fine-tuning in Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/reinforcement-fine-tuning.html) (확인 2026-12-31)
- [Microsoft Learn, Fine-tuning overview](https://learn.microsoft.com/en-us/azure/foundry/fine-tuning/overview) (확인 2026-12-31)
- [Microsoft Learn, Reinforcement fine-tuning](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/reinforcement-fine-tuning) (확인 2026-12-31)
- [Hugging Face TRL, GRPO Trainer](https://huggingface.co/docs/trl/grpo_trainer) (확인 2026-12-31)
- [huggingface/trl v1.21.0, grpo_config.py](https://github.com/huggingface/trl/blob/v1.21.0/trl/trainer/grpo_config.py) (확인 2026-12-31)
- [Gao 등, Scaling Laws for Reward Model Overoptimization](https://arxiv.org/abs/2210.10760) (확인 2026-12-31)
- [MacDiarmid 등, Natural Emergent Misalignment from Reward Hacking in Production RL](https://arxiv.org/abs/2511.18397) (확인 2026-12-31)
- [Baker 등, Monitoring Reasoning Models for Misbehavior](https://arxiv.org/abs/2503.11926) (확인 2026-12-31)
- [Shinn 등, Reflexion](https://arxiv.org/abs/2303.11366) (확인 2026-12-31)
- [Zhao 등, ExpeL](https://arxiv.org/abs/2308.10144) (확인 2026-12-31)
- [Wang 등, Voyager](https://arxiv.org/abs/2305.16291) (확인 2026-12-31)
- [Zhang 등, Agentic Context Engineering](https://arxiv.org/abs/2510.04618) (확인 2026-12-31)
- [Claude Docs, Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool) (확인 2026-12-31)
- [Claude Code Docs, How Claude remembers your project](https://code.claude.com/docs/en/memory) (확인 2026-12-31)
- [Luo 등, An Empirical Study of Catastrophic Forgetting in LLMs](https://arxiv.org/abs/2308.08747) (확인 2026-12-31)
- [Liu 등, Lost in the Middle](https://arxiv.org/abs/2307.03172) (확인 2026-12-31)
- [Xiong 등, How Memory Management Impacts LLM Agents](https://arxiv.org/abs/2505.16067) (확인 2026-12-31)
- [Chen 등, AgentPoison](https://arxiv.org/abs/2407.12784) (확인 2026-12-31)
- [Shao 등, Your Agent May Misevolve](https://arxiv.org/abs/2509.26354) (확인 2026-12-31)
- [Zelikman 등, Self-Taught Optimizer (STOP)](https://arxiv.org/abs/2310.02304) (확인 2026-12-31)
- [Robeyns 등, A Self-Improving Coding Agent](https://arxiv.org/abs/2504.15228) (확인 2026-12-31)
- [Zhang 등, Darwin Gödel Machine](https://arxiv.org/abs/2505.22954) (확인 2026-12-31)
- [Zhang 등, Hyperagents](https://arxiv.org/abs/2603.19461) (확인 2026-12-31)
- [Zweiger 등, Self-Adapting Language Models](https://arxiv.org/abs/2506.10943) (확인 2026-12-31)
- [SIA: Self Improving AI with Harness & Weight Updates](https://arxiv.org/abs/2605.27276) (확인 2026-12-31)
- [Auditing Harness Tampering in Self-Improving Agents](https://arxiv.org/abs/2609.00069) (확인 2026-12-31)
- [Recursive Self-Improvement in AI: From Bounded Self-Refinement to Autonomous Research Loops](https://arxiv.org/abs/2607.07663) (확인 2026-12-31)
- [Auditing the Product, Not the Recursion](https://arxiv.org/abs/2610.27610) (확인 2026-12-31)
