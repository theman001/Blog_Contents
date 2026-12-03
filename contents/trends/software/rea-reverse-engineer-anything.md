---
title: "REA: 코딩 에이전트에 리버싱 도구를 연결하는 MCP 서버"
description: "REA는 코딩 에이전트가 MCP로 디컴파일러와 안드로이드·브라우저 분석 도구를 부르게 하는 MIT 라이선스 리버스 엔지니어링 도구다. 분석 대상, 결과마다 붙는 Evidence 기록, 설치와 첫 분석 방법을 v7.0.0 기준으로 정리한다."
date: "2026-12-03"
tags: ["reverse-engineering", "rea", "mcp", "ai-agent", "claude-code", "static-analysis", "android", "security"]
author_type: "admin"
related: "tech/security/reversing/rea-reversing-workflow"
---

## 개요

REA(Reverse Engineer Anything)는 소스 코드가 없는 앱과 바이너리를 코딩 에이전트가 분석할 수 있도록, 디컴파일러·안드로이드 분석기·브라우저 같은 리버스 엔지니어링(reverse engineering) 도구를 MCP(Model Context Protocol) 서버 하나로 묶어 제공하는 오픈소스 도구다. 에이전트는 REA의 도구를 호출해 대상을 열고 관련 코드를 추적하며, 돌려받은 결과를 근거로 동작을 설명하거나 비슷한 기능을 구현하고 테스트한다. 같은 분석 워크플로는 터미널 명령(CLI)으로도 쓸 수 있다.

리버싱 도구는 저마다 사용법과 결과 형식이 달라, 에이전트가 한 도구의 결과를 다음 도구의 입력으로 이어 쓰기 어렵다. REA는 각 도구를 같은 형식의 MCP 도구로 감싸고, 결과마다 근거와 확인 범위, 아직 풀지 못한 질문을 담은 Evidence 기록을 붙인다. 분석 자체는 사용자의 컴퓨터에서 돈다.

GitHub 저장소는 morluto/rea이고 npm 패키지 이름은 rea-agents다. 저장소는 2026년 4월 14일 만들어졌고, 2026년 12월 3일 기준 최신 릴리스는 11월 30일에 나온 v7.0.0이다.

```link
url: https://github.com/morluto/rea
```

> **핵심 요약**
> - REA는 코딩 에이전트가 MCP로 리버스 엔지니어링 도구를 호출하게 하는 MIT 라이선스 도구이고, 같은 기능을 `rea` CLI로도 제공한다.
> - 네이티브 바이너리, 자바스크립트·Electron 앱, 웹사이트, .NET 어셈블리, 안드로이드 앱, 펌웨어, 기록된 런타임·네트워크 활동을 분석한다.
> - 네이티브 디컴파일은 Hopper·Ghidra·IDA·Kuna 중 하나를 쓰고, 자바스크립트와 .NET 정적 분석은 별도 엔진 없이 돈다.
> - 모든 결과에 근거·확인 범위·한계를 담은 Evidence 기록이 붙고, 확인하지 못한 질문은 unknown 항목으로 따로 남는다.
> - `npx rea-agents setup`으로 Claude Code, Codex, Cursor 등 42개 클라이언트에 등록하며, 2026년 12월 3일 기준 최신 버전은 v7.0.0이다.

## 분석할 수 있는 대상

REA는 네이티브 바이너리부터 웹사이트, 안드로이드 기기, 기록된 네트워크 트래픽까지 대상의 종류에 맞는 분석 도구를 골라 쓴다. 주요 대상별로 돌려주는 결과와 필요한 도구는 다음과 같다(v7.0.0 문서의 지원 대상 표에서 일부를 옮김).

| 대상 | REA가 돌려주는 결과 | 필요한 도구 |
| --- | --- | --- |
| 네이티브 바이너리 | 의사코드, 어셈블리, 문자열, 심볼, 호출과 참조 | Hopper, Ghidra, IDA, Kuna 중 하나 |
| 자바스크립트·Electron 앱 | 모듈, import, 소스맵, 라우트, IPC, 네이티브 애드온 | Node.js와 npm |
| 웹사이트 | 페이지 구조, 스크립트, 네트워크 관찰, 요청한 스크린샷 | Chrome 계열 브라우저 |
| .NET 어셈블리 | 메타데이터, CIL 명령어, 네이티브 의존성, 빌드 간 비교 | 없음(정적 분석만) |
| 안드로이드 APK | 매니페스트 선언, 클래스, 디컴파일한 메서드, 참조 | 헤드리스 JADX와 JDK |
| 안드로이드 기기 | 기기, 패키지, 프로세스, 로그, 화면 캡처, 파일 전송 | adb(에뮬레이터나 실기기) |
| 저장된 네트워크 캡처 | 요청, 응답, 노출된 페이로드, 소스 위치 | HAR·Fiddler Everywhere SAZ 파일, mitmproxy 기록은 리눅스의 mitmdump |
| 펌웨어 | 영역, 추출 결과, 네이티브 분석으로 넘길 대상 | 내장 UEFI 파서, 리눅스에서는 Binwalk·Unblob |
| 프로세스 동작 | 터미널 출력, 상호작용, 종료와 파일시스템 관찰 | 리눅스·macOS의 PTY |

Go·Rust 바이너리의 빌드 정보, Unity IL2CPP 메타데이터, Godot PCK 아카이브, 닌텐도 DS·N64와 메가 드라이브 ROM 헤더, PE 인증서, ELF 의존성, SQLite 데이터베이스, PyInstaller 실행 파일 같은 형식은 외부 도구 없이 REA의 내장 파서로 읽는다. 안드로이드 분석에는 리소스 디코딩용 Apktool, 사용자가 띄운 JEB 클라이언트 연동, Flutter 빌드 정보 읽기가 더해지고, 실행 중인 앱에 코드를 주입해 동작을 관찰하는 동적 계측(dynamic instrumentation) 도구 Frida를 쓰는 도구 묶음도 있다. 기록한 웹 세션이나 리눅스 데스크톱 앱으로, 에이전트가 과제를 연습하고 결과를 스스로 확인하는 강화학습(RL, reinforcement learning)용 로컬 환경을 만드는 기능도 있다.

## 동작 구조: 에이전트와 로컬 분석 도구 사이의 REA

REA는 에이전트(또는 터미널)와 실제 분석 도구 사이에 놓여, 요청을 대상에 맞는 도구 호출로 바꾸고 결과를 Evidence 기록으로 정리해 돌려준다. 그림 1은 이 흐름을 나타낸다.

![왼쪽의 코딩 에이전트(MCP로 도구 호출)와 터미널(rea 명령)이 가운데 REA로 이어지고, REA 안에는 정적 분석(의사코드·어셈블리·상호참조, 모듈·클래스·매니페스트)과 런타임 관찰(기기·브라우저·프로세스, 트래픽 캡처·정적·런타임 상관 분석) 두 영역이 있다. REA는 오른쪽 로컬 분석 도구(Hopper·Ghidra·IDA·Kuna, JADX·Apktool·adb·JEB·Frida, Chrome 계열 브라우저·mitmproxy·TShark, 내장 정적 파서)를 호출하고, 결과는 아래 Evidence 기록(코드·참조·관찰값, 커버리지·한계, 미해결 질문)으로 모인다. Evidence는 왼쪽 아래 에이전트로 돌아가 설명·구현·테스트에 쓰이고, 점선 화살표가 다음 질문으로 다시 코딩 에이전트에 이어진다](./assets/rea-reverse-engineer-anything-structure.svg)
*그림 1. REA의 구조: 에이전트·CLI의 요청이 로컬 분석 도구를 거쳐 Evidence 기록으로 돌아온다*

- **MCP와 CLI는 같은 워크플로를 쓴다**: 에이전트는 MCP 연결 하나에서 여러 도구를 이어 부르며 세션 안에 결과를 쌓는다. CLI는 명령 하나가 별도 프로세스로 돌기 때문에, 결과를 파일로 저장해 다음 명령에 넘긴다.
- **분석 엔진은 필요할 때 띄운다**: Hopper는 분석 작업이 필요로 할 때 REA가 실행한다. 큰 바이너리를 열 때는 Ghidra·Hopper의 시작 대기 시간을 환경변수(`REA_GHIDRA_STARTUP_TIMEOUT_MS`, `REA_HOPPER_STARTUP_TIMEOUT_MS`)로 늘린다.
- **Evidence 기록**: 도구 결과에는 분석 결과와 함께 결과의 식별자, 확인한 범위(coverage), 한계가 담긴다. 세션에 쌓인 Evidence는 묶음(bundle)으로 내보내고 다시 불러올 수 있고, 함수 분석 결과 두 개를 그대로 함수 비교 도구에 넘길 수도 있다.
- **unknown 항목**: 분석 중 확인하지 못한 질문은 unknown 항목으로 기록해 두고(`record_unknown`), 나중에 목록으로 보거나 해소되었는지 검증한다.
- **정적·런타임 상관 분석**: `correlate_static_and_runtime` 도구는 정적 분석 결과와 실행 중 관찰을 연결한다. 둘이 어긋나거나 결론이 나지 않으면 그 상태를 그대로 남기고, 상관관계를 인과관계로 확정하지 않는다.

## 설치와 첫 분석

REA는 Node.js와 npm만 있으면 `npx`로 따로 설치하지 않고 실행할 수 있고, 에이전트 연결은 setup 명령 하나로 한다. v7.0.0이 요구하는 Node.js 버전은 22.x(22.23.4 이상), 24.x(24.22.1 이상), 26.12.1 이상이다. 공식 배포처는 GitHub의 morluto/rea, 웹사이트 rea.tools, npm의 rea-agents 패키지이고, 이름이 비슷한 저장소는 공식 배포처가 아니다.

```bash
npx rea-agents setup
```

setup은 연결할 에이전트를 고르게 한 뒤, 바꿀 설정 파일 경로와 변경 내용을 보여 주고 승인을 받아 적용한다. 기존 설정은 백업해 두고, REA의 MCP 연결과 조사용 스킬(investigation skill, 에이전트에게 분석 절차를 알려 주는 지침 파일)을 추가한다. 적용한 뒤 에이전트를 다시 시작한다. 명령은 분석할 프로젝트 밖의 신뢰할 수 있는 폴더에서 실행한다. setup이 직접 설정하는 클라이언트는 Claude Code, Claude Desktop, Codex, Cursor, Gemini CLI, Windsurf, GitHub Copilot, Zed 등 42개(v7.0.0 기준)이고, 그 밖의 클라이언트는 MCP 서버를 수동으로 등록한다.

네이티브 바이너리를 분석하려면 Hopper, Ghidra, IDA, Kuna 중 하나가 있어야 한다. setup은 승인을 받으면 Hopper를 설치하고, Ghidra·IDA·Kuna는 이미 설치된 것을 쓴다.

연결한 뒤에는 분석할 앱과 기능을 에이전트에게 말로 요청한다. 다음은 그 예다.

```text
메모 앱의 검색 기능이 어떻게 동작하는지 파악하고 근거를 보여 준 다음,
내 프로젝트에 비슷한 기능을 만들어 줘.
```

에이전트 없이 터미널에서 쓸 때는 `rea` 명령을 쓴다. 다음은 압축을 푼 Electron 앱 폴더나 ASAR 파일을 분석해, 모듈과 import, Electron 경계와 그 Evidence를 JSON으로 받는 예다. 자주 쓰려면 `npm install --global rea-agents`로 설치하고, 업데이트는 `rea update`로 한다.

```bash
npx -y rea-agents@latest analyze-javascript-application /absolute/path/to/app --json
```

에이전트는 등록된 MCP 도구마다 그 설명을 읽는 데 맥락(context)을 쓰므로, 도구가 많을수록 분석에 쓸 맥락이 줄어든다. REA는 도구를 묶음(tool family) 단위로 나눠 필요한 묶음만 등록할 수 있게 한다. 안드로이드 앱 분석이라면 `android,adb,apktool,session` 묶음을 고르고, 동적 계측이 필요할 때 `frida`를 더한다. 같은 설정은 MCP 서버의 환경변수 `REA_MCP_TOOL_FAMILIES`로도 줄 수 있다.

```bash
rea setup --client claude_code --tool-families android,adb,apktool,session
```

## 공개된 분석 사례

REA 웹사이트의 사례(showcase) 페이지에는 REA로 기능 하나를 추적하거나 다시 구현한 결과가 공개되어 있다.

- **DX-Ball**: 위치 값을 소리의 좌우 배치(pan)로 바꾸는 보조 함수를 x86 명령어에서 복원해 C로 다시 쓰고, 원래 x86 코드로 실행한 테스트 3,205건, 컴파일된 함수 63바이트 전체와 대조해 검증했다.
- **Notion**: Electron 앱의 렌더러가 부르는 클립보드 API를 preload 스크립트와 IPC를 거쳐 메인 프로세스까지 따라가, 서식 있는 클립보드 데이터를 처리하는 방식을 추적했다.
- **TH04**: PC-98용 게임의 16비트 명령어에서 탄환 고리의 고정 각도·조준 각도 계산을 복원하고, C++로 다시 쓴 코드를 당시 컴파일러의 출력과 비교했다.

REA를 Claude Code에 연결해 안드로이드 앱의 코드를 읽고 실행 중 동작을 관찰하며 둘을 교차검증한 과정은 [REA로 카카오톡 안드로이드 앱을 정적·동적으로 분석한 워크플로를 설명한 글](/posts/tech/security/reversing/rea-reversing-workflow)에서 다룬다.

## 사용 범위와 상용 도구 라이선스

REA의 사용 범위는 보안 연구, 악성코드·사고 분석, 취약점 연구와 조율된 공개, CTF와 교육, 상호운용성, 소프트웨어 보존, 소유하거나 허가받은 소프트웨어의 디버깅·감사 같은 합법적 분석이다(저장소의 DISCLAIMER.md 기준). DRM·라이선스 검사·안티치트 같은 기술적 보호 조치 우회, 게임 치트 개발, 허가받지 않은 시스템의 인증이나 봇 차단 우회, 독점 소프트웨어의 코드·자산 복제는 지원 범위 밖이다. 앱 실행, 트래픽 가로채기, 기기 조작처럼 대상 바깥에 영향을 줄 수 있는 작업에는 파일을 분석할 권한과 별도로 그 작업에 대한 권한이 필요하다.

분석은 로컬에서 돌지만 도구 결과는 에이전트에게 전달되므로, 그 결과가 모델 제공자 쪽에서 어떻게 다뤄지는지는 각 제공자의 데이터 정책을 따른다. REA 자체 코드는 MIT 라이선스이고, IDA Pro·Hex-Rays 디컴파일러, Hopper, JEB 같은 상용 도구의 라이선스는 포함하지 않는다. 상용 도구는 각 제조사의 조건에 따라 정식으로 구해 써야 하며, 체험판과 데모에도 자동화나 결과 공유를 제한하는 제조사 조건이 그대로 적용된다.

## 정리

REA는 디컴파일러, 안드로이드 분석기, 브라우저, 패킷 분석 도구를 MCP 도구로 묶어 코딩 에이전트가 소스 없는 앱과 바이너리를 분석하게 하고, 결과마다 근거와 한계를 Evidence 기록으로 남기는 MIT 라이선스 도구다.

| 항목 | 내용 |
| --- | --- |
| 저장소 | [github.com/morluto/rea](https://github.com/morluto/rea) |
| 웹사이트 | rea.tools |
| npm 패키지 | rea-agents(명령 이름 `rea`) |
| 공개 | 2026년 4월 14일(저장소 생성) |
| 최신 버전 | v7.0.0(2026년 11월 30일) |
| 라이선스 | MIT(서드파티 구성 요소와 상용 분석 도구는 각자의 라이선스) |
| 언어 | TypeScript 중심, Python·Java·C++ 등 포함 |
| 실행 환경 | Node.js 22.x(22.23.4 이상), 24.x(24.22.1 이상), 26.12.1 이상 |
| 연결 방식 | MCP 서버(setup이 42개 클라이언트 설정), CLI |
| 네이티브 분석 엔진 | Hopper, Ghidra, IDA, Kuna(오프라인 분석용 GNU objdump·Rizin도 지원) |
| GitHub 반응 | 스타 488,016개, 포크 118,072개 |
| 확인 날짜 | 2026년 12월 3일 |
