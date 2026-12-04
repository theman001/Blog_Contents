---
title: "오픈소스 AI 에이전트 하네스 4종 비교"
description: "같은 LLM을 서로 다른 에이전트로 만드는 오픈소스 하네스 Pi, OpenCode, Hermes Agent, OpenClaw가 각각 무엇이고 무엇을 할 수 있는지, 규모와 주요 기능, 설치 방법을 비교해 정리한다."
date: "2026-12-01"
updated: "2026-12-04"
tags: ["ai", "ai-agent", "agent-harness", "pi", "opencode", "hermes-agent", "openclaw"]
author_type: "admin"
related: "tech/ai/agent-harness-anatomy"
---

> **확인 기준** 2026-12-01 · **작성 방식** 공개 자료를 읽고 AI로 초안 작성, 사실 확인과 최종 판단은 운영자

## 개요

에이전트 하네스(agent harness)는 LLM에 도구, 메모리, 세션 저장을 붙여 에이전트로 동작하게 하는 소프트웨어다. 모델은 하네스에 꽂아 쓰는 부품이라서, 같은 모델이라도 어떤 하네스에 넣느냐에 따라 쓸 수 있는 도구와 기억하는 범위, 실행되는 환경이 달라진다.

Pi, OpenCode, Hermes Agent, OpenClaw는 모두 MIT 라이선스의 오픈소스 하네스다. 네 프로젝트는 코드를 읽고 고치고 실행하는 코딩 코어를 공유한다. 그중 Hermes Agent와 OpenClaw는 채팅 앱 연결, 개인 메모리, 예약 실행으로 이루어진 개인 비서 계층을 더 갖췄다. 그림 1은 네 하네스의 성격과 규모를 한 장에 모은 것이다.

![Pi, OpenCode, Hermes Agent, OpenClaw 네 카드에 개발 주체, 성격, 주요 기능, 코드 규모, 첫 턴 토큰 수를 적고, 공통 코딩 코어와 개인 비서 계층을 구분한 그림](./assets/open-source-agent-harnesses-map.svg)
*그림 1. 오픈소스 에이전트 하네스 4종의 성격과 규모 (Grootendorst가 분석한 스냅샷 기준)*

네 하네스의 소스 코드는 Maarten Grootendorst의 "A Visual Guide to Agent Harnesses"(2026년 11월 30일)가 특정 스냅샷(Pi v1.2.0, OpenCode v2.0.29, Hermes 0e427d7, OpenClaw v2026.10.3)을 고정해 30여 장의 그림으로 비교했다. 국내에는 12월 1일 GeekNews에 소개되었다. 이 글의 규모·토큰·압축 수치는 그 스냅샷 기준이고, 설치 방법과 현재 기능은 2026년 12월 1일 각 공식 저장소의 README 기준이다. 압축, 세션 저장, 메모리 검색이 내부에서 어떻게 동작하는지는 [에이전트 하네스의 구조를 설명한 글](/posts/tech/ai/agent-harness-anatomy)에서 다룬다.

```link
url: https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-agent-harnesses
```

```link
url: https://news.hada.io/topic?id=38162
```

> **핵심 요약**
> - Pi, OpenCode, Hermes Agent, OpenClaw는 LLM에 도구, 메모리, 세션 저장을 붙여 에이전트로 동작하게 하는 MIT 라이선스 오픈소스 에이전트 하네스다.
> - Pi는 최소 구성을 사용자가 확장하는 터미널 코딩 하네스이고, OpenCode는 HTTP 서버와 SQLite로 터미널·데스크톱·웹이 같은 세션을 공유하는 코딩 에이전트다.
> - Hermes Agent와 OpenClaw는 코딩 코어에 채팅 앱 연결, 개인 메모리, 예약 실행으로 이루어진 개인 비서 계층을 더했다.
> - 네 하네스 모두 공식 설치 스크립트로 설치하며, 2026년 12월 1일 기준 확인한 버전은 Pi v1.7.0, OpenCode v2.4.3, Hermes Agent v0.23.5, OpenClaw v2026.11.13이다.

## Pi

Pi는 최소 기능으로 시작해 사용자가 필요한 기능을 붙여 쓰는 터미널 코딩 하네스다. 서버 없이 터미널에서 실행되고, 기본 도구는 `read`, `write`, `edit`, `bash` 네 개뿐이다. 네 하네스 중 첫 턴에 쓰는 컨텍스트가 가장 작다(약 1.4k 토큰).

주요 기능은 다음과 같다.

- **컨텍스트 압축**: 200k 창 기준으로 184k에 이르면 오래된 턴을 요약하고 최근 20k 토큰은 요약하지 않고 그대로 남긴다.
- **분기되는 세션**: 각 턴을 `session.jsonl`에 `id`와 `parent`로 기록한다. 이전 턴으로 돌아가 다른 방향으로 대화를 이어 가면 git 브랜치처럼 갈래가 생긴다.
- **부분 편집과 출력 잘라내기**: `edit` 도구는 바꿀 줄만 고친다. 긴 명령 출력은 디스크에 저장하고 마지막 2,000줄과 파일 경로만 모델에 넘긴다.
- **실행 중 지시**: 에이전트가 일하는 동안 메시지를 보낼 수 있다. `steer` 메시지는 다음 LLM 호출에 바로 반영되고, `follow-up` 메시지는 작업이 끝난 뒤 새 턴으로 처리된다.
- **확장**: 확장(extensions), 스킬, 프롬프트 템플릿, 테마로 기능을 더하고, 이를 Pi 패키지로 묶어 npm이나 git으로 공유한다. 서브에이전트와 Plan 모드는 기본으로 들어 있지 않고 패키지로 추가한다.
- **다양한 실행 방식**: 대화형 CLI 외에 print·JSON 모드, RPC, TypeScript SDK를 제공한다. OpenClaw도 Pi를 통합해 쓴다.

Pi에는 파일 시스템, 프로세스, 네트워크 접근을 제한하는 내장 권한 시스템이 없어 실행한 사용자의 권한으로 동작한다. 공식 문서는 격리가 필요할 때를 위해 Gondolin 마이크로 VM, Docker, OpenShell 샌드박스 세 가지 구성을 제공한다.

설치는 공식 설치 스크립트로 한다(v1.7.0 README 기준, Node.js 22.19 이상 필요). 설치 스크립트는 내려받은 내용을 그대로 셸에서 실행하므로, 이 글의 설치 명령은 모두 `curl … | sh`처럼 셸에 바로 넘기지 않고 내려받기 → 내용 확인 → 실행의 세 단계로 적었다.

```bash
curl -fsSLO https://pi.dev/install.sh
less install.sh   # 무엇을 내려받아 어디에 설치하는지 확인
sh install.sh
cd /path/to/project
pi
```

npm으로 설치하려면 `npm install -g --ignore-scripts @earendil-works/pi-coding-agent`를 쓴다. 실행한 뒤 Pi 안에서 `/login`으로 구독 계정이나 API 키를 연결한다.

## OpenCode

OpenCode는 에이전트 앞에 HTTP 서버를 둔 클라이언트·서버 구조의 코딩 에이전트다. 모든 세션 이벤트를 SQLite 데이터베이스(`opencode.db`)에 기록하므로 터미널, 데스크톱 앱, 웹이 같은 세션을 공유한다. 터미널을 닫아도 작업이 끝나지 않고, 같은 세션을 웹에서 이어 갈 수 있다.

주요 기능은 다음과 같다.

- **build / plan 에이전트**: `Tab` 키로 전환한다. build는 모든 권한을 가진 기본 에이전트다. plan은 파일 편집을 기본으로 막고 bash 명령 전에 허락을 구하는 분석용 에이전트다. 두 모드는 같은 루프를 쓰고 권한 규칙만 다르다.
- **서브에이전트**: 파일 읽기, 검색 같은 탐색 작업을 별도 서브에이전트에 맡기고 요약만 돌려받아 메인 컨텍스트를 아낀다. 복잡한 검색과 여러 단계의 작업을 맡는 `general` 서브에이전트는 메시지에서 `@general`로 부를 수 있다.
- **Code Mode**: 모델이 여러 도구 호출을 엮은 짧은 스크립트를 한 번에 작성하고, 하네스가 이를 실행해 최종 결과만 돌려준다.
- **컨텍스트 압축**: 200k 창 기준으로 180k에 압축하고 최근 15k 토큰을 남긴다.
- **데스크톱 앱(베타)**: macOS, Windows, Linux용 앱을 제공한다.

설치는 설치 스크립트나 패키지 관리자로 한다(README 기준). 설치 스크립트는 `$HOME/.opencode/bin`에 설치한다.

```bash
curl -fsSL -o opencode-install.sh https://opencode.ai/v2/install
less opencode-install.sh
bash opencode-install.sh

# 패키지 관리자를 쓰는 경우
npm i -g @opencode/cli@latest
brew install anomalyco/tap/opencode-v2
```

Arch Linux(`pacman`, AUR), mise, Nix용 패키지도 있다.

## Hermes Agent

Hermes Agent는 Nous Research가 만든 개인 비서형 하네스로, 쓰는 동안 기억과 스킬을 스스로 쌓는다. 50개가 넘는 도구와 50개가 넘는 내장 스킬을 갖췄고, 노트북에 묶이지 않고 원격 서버에서 돌리며 채팅 앱으로 대화할 수 있다.

주요 기능은 다음과 같다.

- **채팅 게이트웨이**: Telegram, Discord, Slack, WhatsApp, Signal, CLI를 게이트웨이 프로세스 하나로 연결한다. 음성 메모도 받아 적는다.
- **에이전트가 쓰는 메모리**: 환경·기술 정보는 `MEMORY.md`에, 사용자의 역할과 선호는 `USER.md`에 에이전트가 직접 기록하고 고친다. 지난 대화는 SQLite FTS5 전문 검색과 LLM 요약으로 다시 찾는다.
- **스킬 학습**: 도구를 10회 넘게 호출한 세션이 끝나면 백그라운드 리뷰 에이전트가 기록을 검토해 재사용할 수 있는 `SKILL.md`를 만들거나 고친다. 스킬 형식은 agentskills.io 공개 표준과 호환된다.
- **내장 스킬**: Obsidian, Notion, Google Workspace 같은 생산성 도구, GitHub PR 작업과 Docker 관리 같은 개발 작업, 1Password 같은 보안 도구, Claude Code·Codex 같은 외부 에이전트 연동을 다룬다. 첫 턴에는 스킬의 이름과 설명만 컨텍스트에 넣고, 본문은 필요할 때 불러온다.
- **예약 작업과 병렬 처리**: 내장 cron 스케줄러로 일일 보고서 같은 작업을 자연어로 등록하고, 결과를 연결된 채팅 플랫폼으로 보낸다. 격리된 서브에이전트를 병렬로 띄워 여러 작업을 나눠 처리한다.
- **실행 환경**: 로컬, Docker, SSH, Modal, Daytona, Vercel Sandbox 여섯 가지 터미널 백엔드를 내장한다. Modal과 Daytona에서는 쉬는 동안 환경이 휴면 상태로 들어간다.
- **모델 선택**: Nous Portal, OpenRouter, OpenAI, 직접 운영하는 엔드포인트 등을 `hermes model` 명령으로 바꿔 쓴다.

기본 도구 21개의 스키마를 첫 턴부터 싣기 때문에 첫 턴 컨텍스트는 약 13.9k 토큰이고, 200k 창 기준으로 150k에서 압축해 네 하네스 중 가장 일찍 압축한다.

Linux, macOS, WSL2에서는 설치 스크립트로 설치한다(v0.23.5 README 기준).

```bash
curl -fsSL -o hermes-install.sh https://hermes-agent.nousresearch.com/install.sh
less hermes-install.sh
bash hermes-install.sh
source ~/.bashrc
hermes
```

Windows에서는 PowerShell에서 `irm https://hermes-agent.nousresearch.com/install.ps1 -OutFile hermes-install.ps1`로 내려받아 내용을 확인한 뒤 `powershell -ExecutionPolicy Bypass -File .\hermes-install.ps1`로 실행하고(실행 정책 예외는 이 프로세스에만 적용된다), Android는 Termux용 APT 저장소를 쓴다. 설치한 뒤 `hermes setup`으로 전체 설정 마법사를, `hermes gateway`로 메시징 게이트웨이를 실행한다.

## OpenClaw

OpenClaw는 사용자의 컴퓨터에서 상시 실행되며 이미 쓰는 채팅 앱으로 대화하는 개인 AI 비서다. 네 하네스 중 가장 크고(코어 1.6M줄, 전체 4.9M줄), 비영리 재단인 OpenClaw Foundation이 관리한다. 유료 요금제, 호스팅 서비스, 토큰이 없고, 상태·메모리·자격 증명은 사용자의 기기에 저장된다.

주요 기능은 다음과 같다.

- **게이트웨이와 채널**: 로컬에서 도는 게이트웨이가 세션, 도구, 이벤트, 채널 연결을 관리한다. Discord, iMessage, Slack, Teams, Telegram, WhatsApp을 비롯해 20개가 넘는 메시징 서비스를 연결하고, macOS·iOS·Android·Windows·Linux용 앱도 제공한다.
- **세션 분리**: 개인 DM은 하나의 메인 세션에 모이고, 그룹 채팅은 각각 별도의 그룹 세션이 되어 개인적인 기억이 그룹 대화로 새지 않는다.
- **하트비트**: 30분마다 에이전트를 깨워 `HEARTBEAT.md`의 규칙에 따라 새 메시지와 할 일을 확인한다. 할 일이 없으면 응답하지 않고, 중요한 일이 있을 때만 채팅으로 알린다. 정해진 시각에 실행하는 cron 작업도 함께 쓴다.
- **장기 메모리**: 압축 직전에 중요한 내용을 날짜별 노트에 기록(메모리 플러시)하고, 임베딩과 BM25를 섞은 하이브리드 검색으로 다시 찾는다. 매일 밤 예약 드리밍이 일일 노트에서 중요한 사실을 골라 `MEMORY.md`로 옮긴다.
- **교체 가능한 구성**: 모델과 에이전트 하네스(Claude, Codex, 로컬 모델 등)를 플러그인으로 바꿔 끼운다. 도구, 스킬, 플러그인으로 기능을 넓히고, 플러그인은 ClawHub로 공유한다.

보안 기본값도 정해져 있다. DM을 받을 수 있는 채널은 처음 연락한 상대를 기본적으로 페어링 대기 상태로 두며, `openclaw pairing approve <channel> <code>`로 승인해야 대화가 시작된다. 메인 세션의 도구는 샌드박스를 설정하지 않으면 호스트에서 바로 실행된다. 업데이트 확인은 기본으로 켜져 있고, `update.checkOnStart: false`로 끌 수 있다.

설치는 공식 설치 스크립트로 한다(v2026.11.13 README 기준). 설치 스크립트가 필요하면 Node.js도 함께 설치하고 온보딩 마법사를 연다.

```bash
curl -fsSL -o openclaw-install.sh https://openclaw.ai/install.sh
less openclaw-install.sh
bash openclaw-install.sh
openclaw gateway status
openclaw dashboard
```

Windows는 PowerShell에서 `iwr -UseBasicParsing https://openclaw.ai/install.ps1 -OutFile openclaw-install.ps1`로 내려받아 내용을 확인한 뒤 `powershell -ExecutionPolicy Bypass -File .\openclaw-install.ps1`로 실행한다. Node.js를 직접 관리한다면 `npm install -g openclaw@latest --allow-scripts=openclaw`(Node.js 24.16.0 이상 또는 26.1.0 이상)로 설치한 뒤 `openclaw onboard --install-daemon`으로 온보딩을 시작한다.

## 한눈에 비교

Pi, OpenCode, Hermes Agent, OpenClaw의 설계 초점, 규모, 컨텍스트 사용, 저장 방식을 표 하나로 비교하면 다음과 같다. 수치는 Grootendorst가 분석한 스냅샷 기준이고, 압축 시점은 200k 컨텍스트 창을 기준으로 한 값이다.

| 항목 | Pi | OpenCode | Hermes Agent | OpenClaw |
| --- | --- | --- | --- | --- |
| 설계 초점 | 최소 구성 터미널 코딩 | 여러 클라이언트에서 쓰는 코딩 | 스스로 학습하는 개인 비서 | 상시 실행 개인 게이트웨이 |
| 코어 / 전체 줄 수 | 116K / 176K | 115K / 385K | 344K / 1.3M | 1.6M / 4.9M |
| 첫 턴 토큰 | 약 1.4k (도구 4개) | 약 5.4k (도구 12개) | 약 13.9k (도구 21개) | 약 14.2k (작업 공간 파일 + 핵심 도구 7개) |
| 압축 시점 | 184k, 최근 20k 유지 | 180k, 최근 15k 유지 | 150k, 최근 10k 유지 | 180k, 최근 20k 유지 + 사전 플러시 |
| 세션 저장 | `session.jsonl` 트리 | SQLite (`opencode.db`) | SQLite (`state.db`) | SQLite + 일일 노트 |
| 영속 메모리 | `AGENTS.md` (사람이 작성) | `AGENTS.md` (사람이 작성) | `MEMORY.md`·`USER.md`·`SKILL.md` (에이전트가 작성) | 일일 노트 → `MEMORY.md` |
| 세션을 넘는 기억 | `/tree`로 수동 재개 | CLI·웹·앱이 세션 공유 | 에이전트가 쓰고 학습한 파일 | 벡터·BM25 검색, 드리밍 |
| 구조적 제약 | 단일 프로세스, 내장 권한 제한과 데몬 없음 | 서버 구성이 필요하고 첫 턴 컨텍스트가 Pi보다 큼 | 첫 턴 도구 스키마가 가장 큼 (약 9.9k) | 저장소가 가장 크고 시작 시 작업 공간 파일을 읽음 |

Grootendorst의 글은 네 하네스의 출발점으로 책 *An Illustrated Guide to AI Agents*의 교육용 하네스 TinyAgent(약 600줄, Python)도 함께 다룬다. TinyAgent는 ReAct 루프를 처음부터 익히기 위한 구현이라 압축, 출력 잘라내기, 세션 저장이 없다.

## 정리

Pi, OpenCode, Hermes Agent, OpenClaw는 같은 ReAct 루프 위에서 출발하지만 겨냥하는 사용 방식이 다르다. Pi는 가장 작은 코어를 사용자가 직접 확장하는 방식이고, OpenCode는 서버와 데이터베이스로 여러 화면에서 같은 코딩 세션을 이어 간다. Hermes Agent는 기억과 스킬을 스스로 쌓는 원격 비서이고, OpenClaw는 여러 채팅 앱에 걸쳐 항상 켜져 있는 개인 게이트웨이다.

| 항목 | Pi | OpenCode | Hermes Agent | OpenClaw |
| --- | --- | --- | --- | --- |
| 저장소 | earendil-works/pi | anomalyco/opencode | NousResearch/hermes-agent | openclaw/openclaw |
| 라이선스 | MIT | MIT | MIT | MIT |
| 주 언어 | TypeScript | TypeScript | Python | TypeScript |
| 플랫폼 | macOS·Linux·Windows (Node.js 22.19 이상) | CLI (설치 스크립트·npm·Homebrew·mise·Nix), 데스크톱 앱 베타 (macOS·Windows·Linux) | Linux·macOS·WSL2·Windows·Android(Termux) | macOS·Linux·WSL2·Windows, 모바일·데스크톱 앱 |
| 확인한 버전 | v1.7.0 (2026-11-27) | v2.4.3 (2026-11-29) | v0.23.5 (2026-11-28) | v2026.11.13 (2026-12-01) |
| 공식 사이트 | pi.dev | opencode.ai | hermes-agent.nousresearch.com | openclaw.ai |

버전은 2026년 12월 1일 각 저장소의 릴리스 목록에서 확인했다. OpenCode 저장소는 v1 계열의 v1.19.6에 "Latest" 표시가 붙어 있고, v2 계열의 최신 릴리스는 v2.4.3이다. Grootendorst의 분석 이후에도 네 프로젝트 모두 릴리스가 이어지고 있어, 기능과 수치는 최신 버전에서 달라졌을 수 있다.

```link
url: https://github.com/earendil-works/pi
```

```link
url: https://github.com/anomalyco/opencode
```

```link
url: https://github.com/NousResearch/hermes-agent
```

```link
url: https://github.com/openclaw/openclaw
```

## 출처

- [Maarten Grootendorst, A Visual Guide to Agent Harnesses](https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-agent-harnesses) (확인 2026-12-04)
- [GeekNews, 에이전트 하네스 비쥬얼 가이드](https://news.hada.io/topic?id=38162) (확인 2026-12-04)
- [earendil-works/pi](https://github.com/earendil-works/pi) (확인 2026-12-04)
- [anomalyco/opencode](https://github.com/anomalyco/opencode) (확인 2026-12-04)
- [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) (확인 2026-12-04)
- [openclaw/openclaw](https://github.com/openclaw/openclaw) (확인 2026-12-04)
