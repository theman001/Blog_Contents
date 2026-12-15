---
title: "Tear: 동시성 버그를 찾아 그대로 재현하는 테스트 도구"
description: "Tear는 실제 앱에 동작을 여러 순서로 보내 경쟁 상태와 상태 버그를 찾고, 실패를 최소 단계로 줄여 재생 토큰으로 똑같이 재현하는 MIT 라이선스 테스트 도구다. 테스트 구조, 결정적 실행, 설치와 첫 테스트를 v0.3.1 기준으로 정리한다."
date: "2026-12-15"
tags: ["testing", "tear", "concurrency", "race-condition", "model-based-testing", "property-based-testing", "deterministic-simulation", "ai-agent"]
author_type: "admin"
---

## 개요

Tear는 사용자나 클라이언트가 할 수 있는 동작을 실제 앱에 여러 순서로 보내고 단계마다 앱의 상태를 확인해 동시성·상태·프로토콜 버그를 찾는 오픈소스 테스트 도구다. 한 프로세스의 앱, 서로 통신하는 여러 앱, 브라우저 컴포넌트, 휴대폰·시뮬레이터 속 앱에 모델 기반 테스트(model-based testing)를 돌리고, TypeScript·Rust·Swift 함수에는 속성 기반 테스트(property-based testing)를 돌린다.

단위 테스트는 작성자가 떠올린 예시 하나를 확인한다. 두 요청이 같은 순간에 도착해 결과가 실행 순서에 따라 달라지는 경쟁 상태(race condition), 스트리밍 응답이 중간에 끊기는 경우, 특정 순서로 동작한 뒤에만 어긋나는 상태는 작성자가 떠올리지 못한 경우에서 생긴다. 이런 버그는 CI나 운영 환경에서 한 번 실패해도 같은 실패를 다시 일으키기 어렵다. Tear는 두 문제를 나눠 다룬다. 동작 순서, 동시 실행, 가상 시간, 끊긴 연결, 외부 서비스의 응답을 만들어 버그를 찾고, 찾은 실패를 가장 짧은 재현 절차로 줄인 뒤 재생 토큰(replay token)으로 언제든 똑같이 다시 실행하게 한다.

Tear는 오픈소스 코딩 에이전트 OpenCode를 만드는 Anomaly가 GitHub의 anomalyco 조직에서 공개했다. OpenCode가 다른 에이전트 하네스와 어떻게 다른지는 [오픈소스 에이전트 하네스 네 가지를 비교한 글](/posts/trends/ai/open-source-agent-harnesses)에서 다룬다. 저장소는 2026년 12월 10일 만들어졌고 같은 날 v0.3.1이 릴리스되었다. 국내에는 12월 15일 GeekNews에 소개되었다.

```link
url: https://github.com/anomalyco/tear
```

> **핵심 요약**
> - Tear는 실제 앱에 동작을 여러 순서로 보내며 단계마다 불변식을 확인해 경쟁 상태, 갱신 손실 같은 동시성·상태 버그를 찾는 MIT 라이선스 테스트 도구다.
> - 클라이언트와 서버, 브라우저와 백엔드를 함께 돌리면서 그 사이의 네트워크·시계·작업 순서를 Tear가 정하고, LLM·결제 API 같은 외부 서비스의 응답도 테스트가 정한다.
> - 실패를 찾으면 같은 실패가 나는 가장 짧은 단계로 줄이고, 다른 컴퓨터에서도 같은 실패를 다시 내는 재생 토큰을 함께 출력한다.
> - TypeScript·Rust·Swift 속성 기반 테스트를 Bun, Vitest, Jest, `cargo test` 같은 기존 테스트 러너 안에서 돌리고, 코딩 에이전트용 스킬도 제공한다.
> - TypeScript 프로젝트에서는 `npm install --save-dev @anomaly/tear`로 설치하며, 2026년 12월 15일 기준 최신 버전은 v0.3.1이다.

## 테스트 하나의 구조: 호스트, 선택지, 불변식 확인

Tear의 모델 기반 테스트는 실제 앱을 열고, 지금 할 수 있는 동작 가운데 하나를 골라 보내고, 앱이 실제로 한 일을 확인하는 과정을 되풀이하는 객체 하나다. 테스트를 이루는 부분은 다음과 같다(TypeScript `@anomaly/tear/mbt` 기준).

- **호스트(host)**: 실제 앱 하나를 띄우고(`open`), 동작을 실행하고(`act`), 사용자에게 보이는 상태를 스냅숏으로 보고한다(`observe`). 앱을 테스트와 같은 프로세스에서 돌리는 로컬 호스트와, 별도 프로세스로 돌리는 프로세스 호스트가 있다.
- **선택지(`choices`)**: 다음 단계에 호출자가 할 수 있는 동작 목록이다. 실제 앱의 상태를 읽어 만들기 때문에, 예컨대 비어 있는 스택에는 꺼내기(`pop`) 동작을 내놓지 않는다.
- **동작과 응답(`act`, `reply`)**: `act`는 고른 동작을 호스트에 보내고 바로 돌아온다. 응답은 처리가 끝난 순서대로 `reply`에 하나씩 도착하고, 테스트는 거기서 응답 내용을 확인한다.
- **선택적 상태(`state`)**: 테스트가 직접 갱신하며 앱과 비교하는 작은 기대값, 즉 오라클(oracle)이다. 앱을 다시 구현한 사본이 아니며, 앱의 스냅숏만으로 확인할 수 있으면 두지 않아도 된다.
- **불변식 확인(`check`)**: 앱을 연 직후와 매 단계 뒤, 앱이 하던 일을 모두 마친 시점(quiet)에 돌며 어떤 동작을 골랐든 지켜야 하는 규칙인 불변식(invariant)을 확인한다.

`tear test`는 기본으로 시행(trial) 50개를 돌린다. 시행 하나는 앱을 연 뒤 실패하거나 최대 단계 수(`maxSteps`)에 이를 때까지의 실행이고, 어떤 동작을 고를지는 시행마다 다른 64비트 시드(seed)가 정한다. Tear는 가게에 손님을 들여보내는 점검원과 비슷하다. 손님이 할 수 있는 행동 목록을 받아 손님들을 무작위로 움직이고, 행동이 끝날 때마다 장부와 진열대가 맞는지 확인한다. 다만 실제 손님과 달리 Tear의 무작위는 시드로 정해져 있어, 같은 시드를 주면 같은 손님이 같은 순서로 다시 들어온다. 그림 1은 시행 하나가 도는 순서와 실패했을 때 이어지는 흐름이다.

![앱 열기, 동작 고르기, 동작 보내기, 응답 확인, 불변식 확인이 반복되고, 실패하면 축소를 거쳐 재생 토큰이 나와 재현·수정 확인·회귀 테스트·기록 보기로 이어지는 흐름도](./assets/tear-deterministic-testing-loop.svg)
*그림 1. Tear 시행 하나의 흐름: 통과하면 다음 동작을 고르고, 실패하면 줄여서 재생 토큰으로 남긴다*

시행은 시드에서 뽑은 표본이고 가능한 순서를 모두 시험한 것이 아니어서, 모든 시행이 통과한 결과는 버그가 없다는 증명이 아니라 강한 근거다(Tear 문서의 한계 항목 기준). Tear는 확인 코드가 실제로 실패할 수 있는지도 먼저 보게 한다. 테스트에 심어 둘 버그의 이름(`bug`)을 선언하고 `--plant-bug`로 실행하면 앱이 그 버그를 켠 채로 열리고, 이 실행에서 테스트가 실패해야 그 확인이 무언가를 잡는다고 믿을 수 있다. 저장소의 `examples/` 아래 예제는 모두 이렇게 켤 수 있는 버그를 하나씩 심어 두었다.

## 동시 실행과 결정적 시스템

Tear는 동작 여러 개를 한 단계에 함께 보내고, 그 안에서 작업이 실행되는 순서까지 정해 경쟁 상태를 테스트 안에서 드러낸다. 테스트에 `concurrency: 2`처럼 동시 실행 폭을 선언하면 한 단계에 동작을 최대 그 수만큼 뽑아 같은 틱(tick)에 실행하고, 모두 끝난 뒤 `check`를 한 번 돈다. 확인한 뒤 실행하는 사이에 상태가 바뀌는 경쟁(check-then-act), 갱신 손실(lost update), 중복 ID, 반쯤 쓰인 값 읽기(torn read), 이중 지불 같은 버그가 대상이다.

동작이 겹치는 것만으로는 드러나지 않는 경쟁도 있다. 저장소의 `fiber-race` 예제에서 지갑 앱은 결제 금액 차감과 캐시백 적립을 서로 다른 Effect 파이버(fiber, 가벼운 비동기 작업 단위)에서 처리한다. 두 파이버 모두 잔액을 읽고 실행을 양보(yield)한 뒤 읽은 값에 변화량을 더해 쓰는데, Effect의 기본 스케줄러는 늘 차감 쪽의 쓰기를 캐시백 쪽의 읽기보다 먼저 실행해 갱신이 사라지지 않는다. 버그는 파이버 실행 순서가 바뀔 때만 드러난다. 앱이 Tear의 스케줄러(TypeScript `EffectHostScheduler`, Rust `tear_host::StepScheduler`)에서 작업을 돌리면, `--schedule` 옵션으로 Tear가 그 순서를 바꿔 본다.

| 전략 | 동작 | 맞는 경우 |
| --- | --- | --- |
| `pct` | 기본 순서를 따르다 한 지점에서만 순서를 바꾼다 | 순서가 한 번만 바뀌어도 나타나는 버그 |
| `pct:<depth>` | 순서를 바꾸는 지점을 depth−1개까지 허용한다 | 순서가 두어 번 바뀌어야 나타나는 버그 |
| `random` | 선택 지점마다 1/2 확률로 순서를 바꾼다 | 단계 후반에 여러 번 어긋나야 나타나는 버그. 모든 순서에 닿지만 각각의 확률은 낮다 |

PCT(Probabilistic Concurrency Testing, 확률적 동시성 테스트)는 순서를 바꾸는 지점의 수(깊이)를 정해 두고 그 위치를 무작위로 고르는 동시성 테스트 기법으로, 2010년 ASPLOS 학회 논문에서 제안되었다. Tear의 `pct`도 깊이로 순서를 바꾸는 지점의 수를 정한다. 보통 `pct`로 시작하고, 단계 후반에 순서가 여러 번 어긋나야 나타나는 버그면 `random` 실행을 더한다. 어느 전략으로 찾든 축소 과정에서 실패에 필요한 순서 결정만 남는다.

경쟁이 앱 하나 안이 아니라 클라이언트와 서버처럼 서로 통신하는 앱 사이에서 생기면 결정적 시스템(deterministic system)으로 테스트한다. 앱마다 프로세스 호스트를 하나씩 띄우고(`*.system.ts` 파일), Tear가 그 앱들의 유일한 네트워크·시계·스케줄러가 된다. 어떤 메시지를 언제 배달할지, 가상 시간이 얼마나 흐를지를 Tear가 정하므로 같은 시드와 같은 테스트는 같은 실행을 만든다. 클라이언트와 서버, 브라우저와 백엔드, Cloudflare Workers와 Durable Objects를 이렇게 묶을 수 있고, 실제 MySQL 서버에 들어가는 SQL 문의 순서를 Tear가 정하게 할 수도 있다. 그림 2는 결정적 시스템의 구조다.

![테스트가 Tear에 동작을 보내고, Tear가 네트워크·시계·스케줄러로서 클라이언트 앱, 서버 앱, 외부 서비스 대역 사이에 서며, Tear를 거치지 않은 접근은 실패로 보고되는 구조도](./assets/tear-deterministic-testing-system.svg)
*그림 2. 결정적 시스템: 앱 사이의 메시지, 시간, 작업 순서가 모두 Tear를 거친다*

결정적 시스템 안의 앱은 영화 트루먼 쇼의 주인공처럼 Tear가 만든 세계에서 산다. 다만 영화 속 제작진이 트루먼의 탈출을 몰래 막는 것과 달리, 앱이 Tear를 거치지 않고 실제 네트워크·시계·난수에 닿으면 Tear는 그 시도를 `unhooked-traffic`이나 `unhooked-time` 실패로 드러내 호출 위치와 함께 보고한다. 저장소의 WebSocket 채팅방 예제(`examples/ws-race`)는 이 구조로 클라이언트의 참가 응답보다 채팅방의 참가자 갱신 메시지가 먼저 도착하는 순서를 만들어, 더 오래된 참가 응답을 마지막에 반영한 클라이언트의 참가자 목록이 서버와 달라지는 버그를 찾는다. `--schedule pct` 없이 기본 순서로만 돌리면 이 경쟁은 일어나지 않는다.

앱이 부르는 외부 HTTP 서비스는 대역(stand-in)으로 바꾼다. 테스트에 `services`로 LLM API, 결제, OAuth 같은 서비스를 선언하면 Tear가 로컬 대역을 띄우고, 앱이 보낸 요청마다 테스트가 응답을 직접 정한다. 응답 전체, SSE(Server-Sent Events) 청크 하나, 정상 종료, 연결 끊기(`reply.cut()`)를 골라 보낼 수 있어서 "스트리밍 응답이 첫 청크 뒤에 끊긴" 상황도 Tear가 고르고 줄이고 재생하는 평범한 단계가 된다. 대역을 쓰는 곳은 시스템 바깥 경계뿐이고, 앱의 코드와 데이터 저장소, 파서는 실제 것을 그대로 쓴다.

시계와 난수는 프로세스 바깥이나 아래에서 맞춘다. 리눅스에서는 네임스페이스로 앱을 격리하고 `LD_PRELOAD`로 주입한 공유 라이브러리가 시계·엔트로피 관련 시스템 호출을 가로채며, macOS는 Seatbelt 샌드박스와 `DYLD_INSERT_LIBRARIES`, 윈도우는 Detours 인라인 후킹을 쓴다. Node.js의 `--predictable`, `--random-seed` 같은 런타임 자체의 결정성 플래그도 함께 쓴다. 작업 순서 바꾸기나 장애 주입처럼 Tear가 능동적으로 개입해야 하는 일만 앱과 같은 언어로 된 호스트 안에서 처리한다(저장소의 DETERMINISM.md 기준).

Tear가 순서를 정하는 대상은 호스트가 Tear의 스케줄러로 돌리는 작업과 시스템 속 앱 사이의 메시지다. 네이티브 호스트 안의 실제 OS 스레드나 Tear가 띄우지 않은 프로세스 사이의 경쟁은 동시 실행으로 찾을 수는 있어도, 재생했을 때 우연히 통과할 수 있다.

## 실패 축소와 재생 토큰

Tear는 실패를 찾으면 같은 실패가 나는 가장 짧은 실행으로 줄이고(shrinking, 축소), 그 실행을 다시 내는 재생 토큰을 출력한다. 다음은 카운터 예제에 심어 둔 버그를 찾은 결과다. 테스트의 오라클은 `Reset`이 카운터를 늘 0으로 돌린다고 기대하는데, 앱은 카운트가 2에 이르면 `Reset`을 무시한다. Tear는 무작위 12단계 실행에서 이 버그를 처음 만났고, 시행 16번으로 3단계까지 줄였다(Tear 문서의 실행 결과에서 일부 줄을 뺌).

```text
FAIL test counter (examples/counter/Cargo.toml) — 0/1 passed, 1 failed (12 steps)
  failed: assert:reply (assert)
    act assertion reply failed at step 3: 2 != 0
    expected: 0
    observed: 2
    shrunk from 12 to 3 steps in 16 trials
  replay: tear test examples/counter/Cargo.toml --test counter --plant-bug --replay tpbt1_VFBCVAEBsxiADk5zZUMDAAACAAAAAAAAAwAAAAAAAQMAAAAArQxPXg
```

- **실패 정체성(failure identity)**: `assert:reply`처럼 실패마다 붙는 이름이다. 축소는 같은 정체성으로 실패하는 실행만 받아들이므로 줄이는 도중에 다른 버그로 바뀌지 않고, 도중에 만난 다른 실패는 따로 줄여 따로 보고한다. 정체성은 원인이 아니라 증상의 이름이어서, 같은 단언을 깨는 버그 두 개는 한 정체성으로 묶인다.
- **달라진 필드 표시**: 응답이 구조화된 데이터면 기대와 다른 필드를 JSON Pointer(`/complete` 같은 경로)로 가리킨다.
- **재생 토큰**: 모델 테스트는 `tpbt1_…`, 속성 테스트는 `tpbt2_…` 형식이다. 토큰을 `--replay`로 넘기면 같은 실패가 어느 컴퓨터에서든 다시 난다. `--twice`는 토큰을 두 번 재생해 두 실행이 같은지 비교하고, `--fixed`는 심어 둔 버그를 끈 앱으로 실행해, 같은 토큰이 통과하는지로 수정을 확인한다.

재생 토큰은 체스 기보처럼 시행이 둔 모든 수를 적어 둔 문자열이다. 동작 선택, 생성한 값, 작업 순서 결정이 모두 들어 있어서 기보로 같은 대국을 다시 두듯 토큰으로 같은 실행을 다시 돌린다. 다만 기보와 달리 토큰은 테스트가 내놓은 선택지 가운데 몇 번째를 골랐는지를 적은 기록이라, 테스트가 선택지의 종류나 순서를 바꾸면 더는 맞지 않는다. 테스트가 바뀌어도 남아야 하는 회귀 테스트는 `tear pin`으로 토큰을 `tear.pins.json`에 기록하고 `tear export --pins`로 Vitest·Jest·Bun용 독립 테스트 파일로 바꾼다. 생성된 테스트는 Tear를 띄우지 않고 기록된 동작을 실행한 뒤 같은 확인 코드를 돌린다. 두 명령은 TypeScript 테스트만 만들며, Rust·Swift 호스트의 실패는 `tear test --replay`로 남긴다.

실패한 실행은 기록해 단계별로 볼 수 있다. `tear test`에 `--record <폴더>`를 주면 마지막 시행(실패했다면 줄인 실행)을 다시 돌리며 각 단계의 동작, 응답, 스냅숏, 테스트의 상태를 기록하고, `tear view <폴더>`가 이를 한 타임라인으로 재생한다. 기록 폴더에는 오프라인에서 열리는 플레이어 `index.html`이 함께 생기고, `--video`로 MP4 영상도 만든다(ffmpeg 필요). `tear view --explore`는 테스트를 실시간으로 돌리며 지금 상태에서 갈 수 있는 상태를 나무 구조로 보여 주고, 어느 경로를 시도했고 어느 경로가 남았는지 표시한다.

모든 명령은 터미널에서는 사람이 읽는 출력을, `--json`을 주면 구조화된 결과를 낸다. 종료 코드는 통과 0, 실패 1, 판정 불가(시행이 하나도 돌지 않은 경우 등) 2, 사용법·빌드·인프라 오류 3으로 정해져 있어 CI에서 결과를 그대로 구분할 수 있다.

## 세 가지 테스트 층

Tear는 테스트를 세 층으로 나누고 층마다 맡는 일을 하나로 정한다.

| 층 | 대상 | 쓰는 도구 |
| --- | --- | --- |
| 1. 모델 기반 테스트 | 동작 순서에 따라 상태가 바뀌는 앱, 여러 앱으로 된 시스템, 브라우저 컴포넌트, 모바일 앱 | `@anomaly/tear/mbt`(TypeScript), `tear-host`(Rust), `TearHost`(Swift), Kotlin `tear-host`. `tear test`로 실행 |
| 2. 속성 기반 테스트 | 파서, 인코더, 자료구조, 순수 함수 | `@anomaly/tear/pbt`, `tear-pbt`, `TearPBT`. 기존 테스트 러너에서 실행 |
| 3. 단위 테스트 | 순차적인 CRUD, 입력 검증, 예시 하나짜리 회귀 테스트 | 프로젝트의 기존 프레임워크. Tear는 관여하지 않는다 |

속성 기반 테스트는 입력을 자동으로 생성해 "어떤 입력이든 이 규칙은 지켜진다"는 속성을 확인하고, 실패한 입력을 가장 작은 것으로 줄인다. 세 언어 라이브러리는 Rust로 만든 엔진 `tear-pbt-core` 하나를 공유한다. Rust는 엔진을 바로 쓰고, TypeScript는 패키지에 내장한 WebAssembly 모듈로, Swift는 C ABI로 링크한 정적 라이브러리로 같은 엔진을 부른다. 그래서 축소 방식과 재생 토큰 형식이 세 언어에서 같다. 테스트는 Bun, Vitest, Jest, Node.js의 `node:test`, `cargo test`, Swift Testing, XCTest 안에서 돈다.

모델 기반 테스트의 테스트 코드는 TypeScript, Rust, Swift, Kotlin으로 쓰지만, 테스트 대상 앱의 언어에는 제한이 없다. 호스트 프로세스가 Tear와 JSON Lines 형식의 프로토콜로 통신하며 앱을 구동하기 때문이다.

## 설치와 첫 테스트

TypeScript 프로젝트는 npm 패키지 하나로 시작한다(v0.3.1 기준, Linux·macOS·Windows 지원).

```bash
npm install --save-dev @anomaly/tear
```

`@anomaly/tear`는 운영체제와 CPU에 맞는 `tear` CLI 바이너리와 테스트에서 import하는 패키지를 함께 설치한다. CLI 실행기는 Node.js 스크립트여서 Node.js 18 이상이 필요하고, `*.tear.ts` 모델 테스트는 Bun에서 돌기 때문에 Node.js 프로젝트에도 Bun이 있어야 한다. 속성 테스트는 프로젝트의 테스트 러너에서 돌아 Bun이 없어도 된다.

설치한 뒤에는 버그를 심어 둔 예제 테스트를 만들어, 버그를 찾고 재현하고 수정을 확인하는 흐름을 그대로 돌려 볼 수 있다.

```bash
npx tear init shop && (cd shop && npm install)    # 버그를 심어 둔 예제 테스트 생성
npx tear test shop/shop.tear.ts --plant-bug       # 버그 찾기: 줄인 실패와 재생 명령 출력
npx tear test shop/shop.tear.ts --replay <token>  # 출력된 토큰으로 같은 실패 재현
npx tear test shop/shop.tear.ts --fixed --runs 200                 # 심은 버그를 끈 앱으로 시행 200회
npx tear test shop/shop.tear.ts --record rec && npx tear view rec  # 기록해 단계별로 보기
```

다른 언어의 설치 방법은 다음과 같다.

- **Rust**: `cargo install --locked --git https://github.com/anomalyco/tear tear-cli`로 CLI를 설치하고, 테스트 크레이트는 `tear-host`에 의존한다. `tear init my-test --kind host --lang rust`가 뼈대를 만든다.
- **Swift**: Swift Package Manager에 `.package(url: "https://github.com/anomalyco/tear", from: "0.3.1")`을 더하고 `TearHost`(속성 테스트는 `TearPBT`)를 쓴다. CLI는 npm이나 cargo로 설치한다. Swift 6.0 이상이 필요하다.
- **Kotlin**: 패키지로 배포되지 않아 Tear 소스 체크아웃의 `hosts/kotlin`을 `includeBuild`로 포함한다. JDK 17 이상과 Gradle 8.11 이상이 필요하다.
- **iOS·Android 앱**: Tear가 시뮬레이터나 기기 속 앱을 직접 띄울 수 없어서, `tear test --listen 127.0.0.1:9000`으로 Tear가 기다리고 앱의 호스트가 그 포트로 접속한다. iOS는 시뮬레이터를, Android는 에뮬레이터나 USB로 연결한 기기를 쓰며, iOS 실기기는 저장소에 검증된 연결 방법이 아직 없다(v0.3.1 기준).

리눅스 컨테이너에서 seccomp 프로필이 `unshare()`를 막거나 user namespace가 꺼져 있으면, Tear의 네임스페이스 격리가 `EPERM`으로 실패해 `tear test`가 첫 단계 전에 멈춘다. Kubernetes와 containerd의 기본 seccomp 프로필(`RuntimeDefault`)이 그런 예다. 이때는 `tear test --no-namespaces`나 환경 변수 `TEAR_NO_NAMESPACES=1`로 네임스페이스 격리만 끄고 나머지 결정성 장치는 유지한다.

Tear는 코딩 에이전트(OpenCode, Claude Code, Codex, Cursor 등)에게 Tear 테스트를 쓰고 실행하고 실패를 읽고 재생하는 법을 알려 주는 스킬 파일 `skills/tear/SKILL.md`도 제공한다. 에이전트는 이 스킬로 프로젝트에 첫 테스트를 더하고, 심어 둔 버그를 그 테스트가 잡는지 확인한 뒤 재생 명령을 건넨다. npm 패키지의 `skill` 명령은 스킬 내용을 출력하므로, 파일로 저장하면 에이전트가 따를 지침을 먼저 읽어 볼 수 있다. 저장 위치는 에이전트마다 다르다(`.agents/skills/`, `.claude/skills/`, `.opencode/skills/` 등).

```bash
mkdir -p .claude/skills/tear
npx -y @anomaly/tear skill > .claude/skills/tear/SKILL.md
```

## 정리

Tear는 실제 앱에 동작을 여러 순서로 보내며 불변식을 확인하는 모델 기반 테스트와, 기존 테스트 러너 안에서 도는 속성 기반 테스트를 한 도구로 묶는다. 앱 사이의 네트워크·시계·작업 순서와 외부 서비스의 응답을 Tear가 정하기 때문에 동시성 버그가 테스트 안에서 드러나고, 찾은 실패는 가장 짧은 실행으로 줄어 재생 토큰과 회귀 테스트로 남는다.

| 항목 | 내용 |
| --- | --- |
| 저장소 | [github.com/anomalyco/tear](https://github.com/anomalyco/tear) |
| 개발 | Anomaly(OpenCode 개발 팀) |
| 공개 | 2026년 12월 10일(저장소 생성) |
| 최신 버전 | v0.3.1(2026년 12월 10일) |
| 라이선스 | MIT |
| npm 패키지 | `@anomaly/tear`(명령 이름 `tear`), 선택 어댑터 `@anomaly/tear-browser`, `@anomaly/tear-cloudflare` |
| 테스트 작성 언어 | TypeScript, Rust, Swift, Kotlin(속성 기반 테스트는 TypeScript, Rust, Swift) |
| 실행 환경 | Linux, macOS, Windows(Swift는 Linux, macOS, iOS), iOS 시뮬레이터, Android 7.0 이상 |
| 저장소 구성 언어 | TypeScript·Rust 중심, C·C++·Swift·Kotlin 등 포함 |
| GitHub 반응 | 스타 약 1,800개 |
| 확인 날짜 | 2026년 12월 15일 |

## 출처

- [anomalyco/tear](https://github.com/anomalyco/tear) (확인 2026-12-15)
- [Tear 문서: Introduction](https://github.com/anomalyco/tear/blob/dev/web/book/src/content/docs/start/introduction.mdx) (확인 2026-12-15)
- [Tear 문서: Concurrency](https://github.com/anomalyco/tear/blob/dev/web/book/src/content/docs/mbt/concurrency.mdx) (확인 2026-12-15)
- [Burckhardt 외, PCT 논문(ASPLOS 2010)](https://people.cs.rutgers.edu/~sn349/papers/asplos2010.pdf) (확인 2026-12-15)
- [Tear DETERMINISM.md](https://github.com/anomalyco/tear/blob/dev/DETERMINISM.md) (확인 2026-12-15)
- [@anomaly/tear(npm)](https://www.npmjs.com/package/@anomaly/tear) (확인 2026-12-15)
- [GeekNews: Tear 소개](https://news.hada.io/topic?id=39012) (확인 2026-12-15)
