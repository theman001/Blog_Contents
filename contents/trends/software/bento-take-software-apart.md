---
title: "Bento: 실행되는 레슨과 저장소 분해로 소프트웨어를 배우는 앱"
description: "Bento는 질문을 실행 가능한 코드 레슨으로 만들고 공개 GitHub 저장소를 구조도로 분해해 보여 주는 MIT 라이선스 학습 앱이다. 구독 중인 AI CLI를 쓰는 방식과 안전장치, 규칙 기반 분해의 한계, 설치 방법을 0.3.9 기준으로 정리한다."
date: "2026-12-08"
tags: ["bento", "learning", "code-reading", "ai-cli", "electron", "open-source", "macos"]
author_type: "admin"
---

## 개요

Bento는 질문 하나를 실행해 볼 수 있는 코드 레슨(lesson)으로 만들어 주고, 공개 GitHub 저장소를 한 장의 구조도로 분해해 보여 주는 오픈소스 학습 앱이다. "Uber는 어떻게 기사를 찾나" 같은 질문에는 직접 돌려 볼 수 있는 코드와 움직이는 그림, 줄마다 붙은 쉬운 설명이 나오고, 저장소 주소를 붙여 넣으면 그 프로젝트의 계층, 쓰는 도구, 파일 역할, 손볼 곳이 한 화면에 정리된다.

Bento는 macOS용 데스크톱 앱(Mac 앱)과 설치 없이 쓰는 브라우저 버전(takeitapart.app/try)으로 나뉜다. Mac 앱은 별도 API 키 대신 사용자가 이미 로그인해 둔 Claude Code, Codex, Gemini CLI, Copilot CLI 같은 AI 명령줄 도구(CLI, command-line interface)를 불러 레슨을 쓰게 한다. 만든 사람은 Lin Zaw(GitHub lhz56)이고, 저장소는 2026년 11월에 만들어졌으며, 2026년 12월 8일 기준 최신 버전은 같은 날 나온 0.3.9다.

```link
url: https://takeitapart.app/
```

> **핵심 요약**
> - Bento는 질문을 실행 가능한 코드 레슨으로 만들고 공개 GitHub 저장소를 구조도로 분해해 보여 주는 MIT 라이선스 학습 앱이다.
> - Mac 앱은 사용자가 로그인해 둔 AI CLI를 도구를 모두 끈 채 텍스트만 쓰게 실행하고, 레슨 코드는 앱 안의 샌드박스에서 돌린다.
> - 저장소 분해의 첫 단계는 AI 없이 파일 이름·크기·import를 읽는 정적 분석이며, 2026년 12월 8일 나온 0.3.9에서 근거 없는 계층을 그리지 않도록 규칙이 바뀌었다.
> - Mac 앱은 macOS 13 이상(Apple Silicon·Intel)을 지원하고, 다른 운영체제와 휴대 기기에서는 브라우저 버전을 쓴다.

## 질문을 실행되는 레슨으로 바꾸는 기능

Bento의 레슨은 설명과 앱 안에서 실행되는 코드로 이루어진다. 질문을 받으면 AI가 레슨을 한 줄에 JSON 객체 하나씩 쓰는 형식(NDJSON, newline-delimited JSON)으로 스트리밍하고, Bento는 그 블록을 받는 대로 왼쪽 설명과 오른쪽 코드 편집기로 그린다. 코드는 앱 안에서 바로 돈다. Python은 WebAssembly로 옮긴 CPython인 Pyodide로, JavaScript와 TypeScript는 Web Worker에서 실행하고, TypeScript는 실제 컴파일러로 타입 오류를 검사한다.

![Bento 브라우저 버전에서 Diffie-Hellman 키 교환 레슨을 연 화면. 왼쪽은 단계별 설명, 오른쪽은 Python 코드와 실행 결과다](./assets/bento-take-software-apart-lesson.png)
*그림 1. 내장 레슨 "How WhatsApp agrees on a secret in public": 키를 그대로 보내는 방식과 Diffie-Hellman 방식을 같은 코드에서 비교한다 (출처: [Bento](https://takeitapart.app/try/?idea=dh))*

그림 1처럼 한 레슨 안에서 코드를 실행하고 결과를 보며 설명을 따라갈 수 있다. 레슨 화면이 제공하는 기능은 다음과 같다.

- **세 가지 보기**: 코드만 보는 Code, 각 줄 옆에 쉬운 설명을 붙인 Side by side, 의사코드를 먼저 보여 주는 Plain words를 오간다.
- **단계 실행과 증가율**: 한 줄씩 실행하며 변수와 호출 스택을 보고(Steps), 입력 크기에 따라 실행 단계 수가 어떻게 늘어나는지를 빅오(Big-O) 그래프로 본다(Growth).
- **결과 확인(Checked lessons)**: 새 레슨의 코드가 돌고 나면, 줄 번호 링크처럼 모델 호출 없이 확인할 수 있는 항목은 바로 고치고, 퀴즈 정답과 설명 속 주장은 빠른 모델 호출 한 번으로 실제 실행 결과와 대조한다. 고친 수는 레슨에 "✓ Checked · N fixes"로 표시되고, 설정에서 끌 수 있다.

AI를 연결하지 않아도 쓸 수 있는 내장 콘텐츠도 있다(미리 써 둔 레슨은 설명 언어가 영어일 때만 쓰인다). 0.3.9 기준으로 Uber의 육각형 격자, Chrome의 블룸 필터, Discord의 해시 링, WhatsApp의 키 교환 같은 공학 기법 레슨 32개, 웹 동작·데이터와 SQL·대규모 서비스·AI 기초 같은 주제를 순서대로 따라가는 학습 경로 7개, 13개 유형으로 묶은 면접 퍼즐 34개가 들어 있다. 퍼즐은 작성한 코드를 입력 131,072개까지 실제 Python으로 시간을 재고, 측정한 곡선을 100만 개와 10억 개로 늘려 예상 실행 시간을 보여 준다. SQLite로 도는 SQL 연습장, 가짜 파일 시스템 위의 터미널·Git 연습장, 트래픽을 늘려 가며 서버와 캐시를 붙여 보는 시스템 설계 연습장도 있다.

## GitHub 저장소를 분해하는 Atlas

Atlas는 공개 GitHub 저장소 주소를 받아 프로젝트 전체를 계층 그림, 도구 목록, 파일 지도로 나눠 보여 주는 Bento의 저장소 분해 화면이다. Mac 앱에서는 저장소를 얕게 clone한 뒤 두 단계로 처리한다.

1. **AI 없는 정적 분석**: 파일마다 언어와 크기를 재고, 파일을 화면(ui)·서버(server)·로직(logic)·데이터(data)·보조(support) 계층으로 나누며, JavaScript·TypeScript·Python·Go의 import를 실제 파일로 따라간다. 외부 패키지, 매니페스트, 환경변수 키, Docker 이미지, 진입점도 모아 190개가 넘는 도구 목록과 대조해 기술 스택을 찾는다. 큰 저장소는 파일 이름을 모두 훑은 뒤 최대 3,000개 파일을 골라 읽는다.
2. **AI 설명**: 모은 사실을 AI CLI에 보내 전체 흐름, 요청이 지나가는 경로, 파일별 역할, 손볼 곳(Hot spots)에 대한 설명을 받는다.

![Bento 브라우저 버전이 lhz56/bento 저장소를 AI 없이 파일 이름·크기·import로 분해해 보여 준 개요 화면](./assets/bento-take-software-apart-atlas.png)
*그림 2. 브라우저 버전에서 Bento 자신의 저장소를 연 Atlas 개요. 상단에 "A quick map, no AI"가 표시된다 (출처: [Bento](https://takeitapart.app/try/?repo=lhz56/bento))*

그림 2는 AI 설명 없이 1단계 결과만 보여 주는 브라우저 버전의 화면이다. Atlas는 다음 화면으로 나뉜다.

- **The big picture**: 계층을 상자로 이어 그린 전체 구조. 상자를 누르면 그 부분의 파일로 들어간다.
- **Anatomy(코드 도시)**: 계층을 구역, 파일을 건물로 그린다. 건물 높이는 코드 양이고, 지붕 색은 언어다.
- **Toolbelt**: 프로젝트가 쓰는 도구와 대안 도구.
- **Hot spots**: 아주 긴 파일, 다른 파일이 많이 의존하는 파일, 순환 import처럼 측정한 값으로 찾은 손볼 곳.
- **Files**: 모든 파일을 코드 양에 비례한 사각형(treemap)으로 그린 지도와 목록.

## 규칙 기반 분해의 한계와 0.3.9 변경

브라우저 버전의 Atlas는 AI 없이 파일 이름, import, 줄 수에 대한 고정 규칙으로 계층을 추정하기 때문에, 규칙이 모르는 언어나 구조에서는 틀린 그림을 그릴 수 있다. Bento가 2026년 12월 7일(UTC) Hacker News에 올라온 뒤, 브라우저 버전으로 공개 저장소를 분해한 결과가 실제와 다르다는 보고가 여러 건 나왔다.

- 명령줄 도구 저장소에 있지도 않은 화면·서버 계층이 그려졌다.
- Nim 언어 컴파일러 저장소(nim-lang/nim)에서 .nim 파일을 모두 건너뛰고, 남은 문서·C·Python 파일만으로 프로젝트를 설명했다.
- Objective-C 프로젝트에서 Objective-C 소스 파일이 빠졌다.

Mac 앱의 1단계 정적 분석도 같은 코드(`atlas-core.cjs`)를 쓴다. 당시 규칙이 아는 언어는 15개 정도였고, 450줄이 넘는 파일은 다른 곳에서 복사해 온 라이브러리인지 가리지 않고 모두 손볼 곳으로 표시했다(개발자의 Hacker News 답변 기준). 다음 날인 2026년 12월 8일 나온 0.3.9는 이 부분을 다음과 같이 바꿨다(CHANGELOG 기준).

| 항목 | 0.3.9의 변경 |
| --- | --- |
| 언어 인식 | Objective-C, Nim, Haskell, OCaml, Erlang 등 약 40개 언어를 더 인식하고 프로젝트의 실제 주 언어를 표시한다. import를 따라갈 수 없는 언어는 그렇다고 밝히고 폴더 기준으로 그린다. |
| 계층 표시 | 프로젝트에 실제 근거가 있을 때만 계층을 그린다. 명령줄 도구에 화면과 서버를 그리지 않는다. |
| 복사해 온 코드 | 프로젝트 안에 복사해 둔 라이브러리와 생성된 파일은 손볼 곳과 도구 목록에서 뺀다. |
| 설명 문구 | 아무것도 알 수 없는 파일에는 설명을 붙이지 않고, 손볼 곳에는 측정한 값(가장 긴 파일, 가장 많이 import되는 파일)만 쓴다. |
| AI 없이 쓰기 | Mac 앱 설정 과정에서 찾은 AI를 쓰지 않고 시작할 수 있다. |

## 구조: 구독 중인 AI CLI를 텍스트 작성기로 쓰는 방식

Bento Mac 앱은 AI 모델 API를 직접 부르지 않고, 사용자의 컴퓨터에 설치되어 로그인된 AI CLI를 하위 프로세스로 실행해 그 출력을 레슨으로 받는다. 그래서 앱에는 API 키가 필요 없고, 사용량은 사용자가 가입한 각 서비스의 요금제에서 차감된다. Mac 앱은 Electron으로 만들어졌고, 화면을 그리는 렌더러(React)와 바깥 세계를 맡는 메인 프로세스가 작은 IPC(inter-process communication) 통로로만 이야기한다. 그림 3은 이 구조와 각 지점의 안전장치를 나타낸다.

![사용자 요청이 렌더러와 IPC를 거쳐 메인 프로세스로 가고, 메인 프로세스가 도구를 끈 AI CLI·저장소 정적 분석·웹 요청 중계를 맡으며 레슨 코드는 샌드박스에서 도는 Bento 구조도](./assets/bento-take-software-apart-structure.svg)
*그림 3. Bento Mac 앱의 구조와 안전장치(저장소의 ARCHITECTURE.md를 바탕으로 다시 그림)*

Claude Code나 Codex 같은 CLI는 원래 파일을 읽고 명령을 실행하는 도구를 호출하며 일하는 에이전트 하네스(agent harness)다([에이전트 하네스가 도구 실행과 권한을 다루는 방식](/posts/tech/ai/agent-harness-anatomy)). Bento는 이 CLI들을 도구를 모두 끈 상태로 실행해 텍스트만 쓰게 한다. 지시문은 다른 프로그램이 읽을 수 있는 명령줄 대신 비공개 임시 파일로, 요청은 표준 입력으로 넘긴다. CLI별 연결 방식은 다음과 같다(README·ARCHITECTURE.md 기준).

| AI | 실행하는 CLI | 필요한 요금제 | 도구를 끄는 방식 |
| --- | --- | --- | --- |
| Claude | `claude` | Pro 또는 Max | `--tools ""`, `--strict-mcp-config`, `--setting-sources ""` 등으로 도구·MCP 서버·개인 설정을 끔 |
| ChatGPT | `codex` | Plus, Pro 또는 Business | 읽기 전용 샌드박스(`-s read-only`)에 셸·플러그인·브라우저 등 도구 기능을 하나씩 끔 |
| Gemini | `gemini` 또는 `agy`(Antigravity) | AI Pro 또는 API 키 | `gemini`는 모든 도구를 거부하는 정책을 주고, 실행 단위로 도구를 끌 수 없는 `agy`는 도구 종류를 모두 거부한 뒤 모델이 도구를 부르는 순간 실행을 멈춤 |
| Copilot | `copilot` | GitHub 무료 요금제 | 사용 가능한 도구를 비우고 기본 MCP 서버와 사용자 지시문을 끔 |

ARCHITECTURE.md의 Safety 절에 적힌 그 밖의 안전장치는 다음과 같다.

- **저장소 코드는 실행하지 않는다**: clone한 코드는 정규식과 파일 읽기로 파싱만 하고, 의존성을 설치하거나 저장소 안의 무엇도 실행하지 않는다.
- **레슨 코드는 샌드박스에서 돈다**: Python과 JavaScript는 단계·시간 제한이 있는 Web Worker에서 돌고, HTML 레슨은 별도 출처(play://)의 샌드박스 iframe에서 열려 앱이나 IPC 통로에 닿지 못한다.
- **레슨 코드의 네트워크 요청은 공개 인터넷으로만 간다**: 요청은 메인 프로세스가 대신 보내며, http(s)만 허용하고 사설·루프백·링크 로컬 주소를 막는다. 연결하는 순간 주소를 다시 검사해, 검사 뒤 도메인이 내부 주소로 바뀌는 DNS 리바인딩(DNS rebinding)도 막는다. 리디렉션도 같은 검사를 거치고, 응답은 15초·5MB로 제한하며 쿠키를 보내지 않는다.
- **열 수 있는 폴더를 제한한다**: 끌어다 놓거나 재시작 후 다시 여는 폴더가 디스크 전체, 홈 폴더, 시스템 폴더, `~/.ssh`·`~/.aws`처럼 비밀 정보가 있는 곳이면 자동으로 열지 않는다. 열린 폴더 안의 `../`나 심볼릭 링크로 바깥 파일을 읽지 못하게 실제 경로를 확인한다.
- **배포본을 잠근다**: 하드닝된 런타임으로 서명하고, 코드를 무결성 검사를 거치는 asar 묶음에 넣으며, Electron의 `RunAsNode`·`NODE_OPTIONS`·`--inspect` 스위치를 끈다. 렌더러는 `contextIsolation`과 `sandbox`가 켜져 있어 Node.js 기능에 직접 접근하지 못한다.

Mac 앱이 밖으로 보내는 데이터는 사용자의 질문(사용자가 쓰는 AI 서비스로), 사용자가 요청한 웹 페이지, GitHub와의 통신, 레슨 코드가 numpy 같은 패키지를 불러올 때의 Pyodide CDN 요청이다. 앱에는 사용 통계 수집(telemetry)이나 계정이 없고, 레슨과 프로젝트는 컴퓨터 안에 저장된다. 웹사이트와 브라우저 버전은 쿠키·IP·식별자 없이 방문 이벤트만 센다. 질문과 저장소에서 모은 사실이 AI 서비스 쪽에서 어떻게 다뤄지는지는 각 서비스의 데이터 정책을 따른다.

Mac 앱은 반대 방향 연결도 제공한다. `Bento --mcp`로 실행하면 사용자의 코딩 에이전트가 MCP(Model Context Protocol)로 Bento에 레슨을 띄우고(`show_lesson`), 편집기의 코드를 읽고(`get_learner_view`), 특정 줄을 강조하고(`highlight_code`), 코드를 실행한다(`run_code`). 이렇게 들어온 레슨에는 Bento가 자기 AI 호출을 붙이지 않는다.

## 설치와 사용법

Bento는 설치 없이 쓰는 브라우저 버전과, 직접 질문하거나 비공개 저장소·로컬 폴더를 다룰 수 있는 Mac 앱으로 나뉜다. 두 버전의 차이는 다음과 같다(2026년 12월 8일, 0.3.9 기준).

| 항목 | 브라우저 버전 | Mac 앱 |
| --- | --- | --- |
| 지원 환경 | 컴퓨터, 휴대폰, 태블릿의 브라우저 | macOS 13 이상(Apple Silicon, Intel) |
| 내장 레슨·퍼즐·학습 경로 | 사용 가능 | 사용 가능 |
| 공개 저장소 분해 | 규칙 기반 정적 분석(AI 없음) | 정적 분석 뒤 AI 설명 |
| 직접 질문 | OpenRouter를 연결했을 때(키는 그 브라우저에만 저장) | 로그인된 AI CLI로 |
| 비공개 저장소·로컬 폴더 | 불가 | 가능 |

### 브라우저 버전

takeitapart.app/try에서 공개 GitHub 저장소 주소를 붙여 넣으면 Atlas가 열린다. 주소에 `repo` 매개변수를 붙여 바로 열 수도 있고, 내장 레슨은 `idea` 매개변수로 연다. GitHub의 시간당 요청 한도에 걸리면 같은 저장소를 jsDelivr에서 읽는다.

```text
https://takeitapart.app/try/?repo=lhz56/bento
https://takeitapart.app/try/?idea=dh
```

### Mac 앱

Mac 앱은 lhz56/bento-releases 저장소의 GitHub Releases에서 내려받는다. 0.3.9 릴리스에는 SHA-256 체크섬 파일(`SHA256SUMS.txt`)이 함께 올라오므로, 내려받은 뒤 확인하고 설치한다. 앱은 Apple의 공증(notarization)을 받았고, 설치한 뒤에는 GitHub Releases를 확인해 스스로 업데이트한다.

```bash
# Apple Silicon 기준. Intel Mac은 Bento-x64.dmg를 받는다.
curl -LO https://github.com/lhz56/bento-releases/releases/latest/download/Bento-arm64.dmg
curl -LO https://github.com/lhz56/bento-releases/releases/latest/download/SHA256SUMS.txt
grep ' Bento-arm64.dmg$' SHA256SUMS.txt | shasum -a 256 -c
```

마지막 줄이 `Bento-arm64.dmg: OK`를 출력하면 DMG를 열어 설치한다. 처음 실행하면 Bento가 로그인된 AI CLI를 찾고, 코드를 얼마나 읽어 봤는지 물은 뒤 시작할 곳을 고르게 한다. 원하는 CLI가 없으면 Bento가 터미널을 열어 설치 명령을 실행하며, 이 과정은 터미널에서 그대로 보인다. 0.3.9부터는 찾은 AI를 쓰지 않고 시작할 수도 있다.

### 소스에서 실행

소스 코드로 직접 실행하려면 Node.js 20 이상과 로그인된 AI CLI 하나가 필요하다.

```bash
git clone https://github.com/lhz56/bento && cd bento
npm install
npm run dev
```

## 정리

Bento는 AI가 쓴 레슨을 앱 안에서 실행해 결과로 확인하게 하고, 공개 저장소를 정적 분석과 AI 설명으로 나눠 구조도로 보여 주는 학습 앱이다. AI 호출은 사용자가 이미 쓰는 CLI를 도구 없이 실행하는 방식이고, 브라우저 버전의 저장소 분해는 AI 없는 규칙 기반이라 0.3.9 전에는 규칙이 모르는 언어와 구조에서 틀린 계층을 그렸다.

| 항목 | 내용 |
| --- | --- |
| 저장소 | [github.com/lhz56/bento](https://github.com/lhz56/bento)(배포본은 lhz56/bento-releases) |
| 웹사이트 | takeitapart.app(브라우저 버전은 /try) |
| 만든 사람 | Lin Zaw(GitHub lhz56) |
| 공개 | 2026년 11월 9일(UTC, 저장소 생성) |
| 최신 버전 | 0.3.9(2026년 12월 8일) |
| 라이선스 | MIT |
| 언어·구성 | JavaScript 중심, Electron·React |
| 플랫폼 | macOS 13 이상(Apple Silicon, Intel), 그 밖의 환경은 브라우저 버전 |
| 연결하는 AI | Claude Code, Codex, Gemini CLI·Antigravity, Copilot CLI, 브라우저 버전은 OpenRouter |
| GitHub 반응 | 스타 200개 |
| 확인 날짜 | 2026년 12월 8일 |

## 출처

- [Bento: take software apart](https://takeitapart.app/) (확인 2026-12-08)
- [lhz56/bento](https://github.com/lhz56/bento) (확인 2026-12-08)
- [lhz56/bento docs/ARCHITECTURE.md](https://github.com/lhz56/bento/blob/main/docs/ARCHITECTURE.md) (확인 2026-12-08)
- [lhz56/bento CHANGELOG.md](https://github.com/lhz56/bento/blob/main/CHANGELOG.md) (확인 2026-12-08)
- [Bento: Take Software Apart, Hacker News](https://news.ycombinator.com/item?id=50796407) (확인 2026-12-08)
- [Bento - 소프트웨어를 분해하며 배우는 앱, GeekNews](https://news.hada.io/topic?id=38567) (확인 2026-12-08)
