---
title: "Zig, C, Rust, Go 중 무엇을 쓸까: 미할리스 추칼로스의 언어 선택 기준"
description: "Go·Zig 시스템 프로그래밍 책을 쓴 미할리스 추칼로스가 네 언어를 작업별로 고르는 기준과 일곱 가지 질문을 정리하고, Go 1 호환성 약속, Zig 0.17 변경, CISA 메모리 안전 언어 권고, Lobsters 반응과 대조한다."
date: "2026-12-10"
tags: ["zig", "c", "rust", "go", "programming-language", "memory-safety", "mihalis-tsoukalos"]
author_type: "admin"
---

## 개요

2026년 12월 5일, 『Mastering Go』와 『Systems Programming with Zig』를 쓴 미할리스 추칼로스(Mihalis Tsoukalos)는 자신의 블로그에 "Zig, C, Rust and Go: Which One for Which Job(Zig, C, Rust, Go: 어떤 일에 어떤 언어를)"이라는 글을 올렸다. 추칼로스는 같은 해에 Zig를 Rust, Go, C와 하나씩 비교하는 글을 세 편 썼고, 대부분의 비교에서 Zig가 앞섰다. 이번 글은 네 언어를 나란히 놓고 각 언어를 어떤 작업에 고르는지를 밝힌 것이다.

글에는 12월 9일에 덧붙인 메모가 있다. 비슷한 글에 방문자가 많이 몰리자, 글의 내용은 모두 추칼로스 개인의 작업 기준이고 다른 사람이 따라야 할 규칙이 아니라는 점을 밝혀 둔 것이다.

```link
url: https://www.mtsoukalos.eu/2026/12/zig-c-rust-and-go-which-one-for-which-job/
```

이 글에서는 추칼로스가 언어별로 고르는 경우와 선택 순서, 그 근거를 각 언어의 공식 문서와 대조한 결과, 메모리 안전 언어에 관한 보안 기관의 권고, 프로그래밍 커뮤니티 Lobsters의 반응을 차례로 정리한다.

> **핵심 요약**
> - "Zig, C, Rust and Go: Which One for Which Job"은 Go·Zig 시스템 프로그래밍 책의 저자 미할리스 추칼로스가 2026년 12월 5일 블로그에 올린 언어 선택 기준 글이다.
> - 추칼로스는 기존 C 코드와 C 컴파일러만 있는 하드웨어에는 C, 신뢰할 수 없는 입력을 다루는 보안 민감 코드에는 Rust, 네트워크 서비스와 하위 명령이 있는 명령줄 도구에는 Go, 작은 도구와 C 라이브러리 연동에는 Zig를 고른다.
> - 선택은 "기존 프로젝트에 들어갈 코드인가"로 시작하는 일곱 가지 질문을 순서대로 묻고, 처음 "예"가 나온 질문에서 정해진다.
> - Zig는 2026년 12월 기준 최신 릴리스가 0.17.1인 1.0 이전 언어이고 0.17.0에서 `@cImport`가 제거되었으며, 추칼로스는 오래 손대지 않을 프로그램에는 Zig를 쓰지 않는다.
> - Lobsters 토론에서는 Rust의 하위 호환성, 보안 기준과 네트워크 서비스 기준이 겹치는 문제, 암호 라이브러리에 Rust가 필요한지를 두고 반론이 나왔다.

## 추칼로스가 각 언어를 고르는 경우

추칼로스의 기준은 언어의 장단점 목록이 아니라 "이런 작업이면 이 언어를 고른다"는 조건의 모음이다. 언어마다 고르는 경우와 그 이유, 고르지 않는 경우를 함께 적었다.

### C: 기존 C 코드, 제조사 컴파일러, 긴 수명

추칼로스는 이미 C로 쓰인 프로그램 안에 들어갈 코드에 C를 고른다. UNIX 도구의 패치, 커널 모듈, 기존 C 라이브러리에 넣을 함수가 그 예이고, 파일 하나 때문에 프로젝트에 두 번째 언어와 두 번째 컴파일러를 들이지 않으려는 것이 이유다. 제조사가 C 컴파일러만 제공하는 마이크로컨트롤러처럼 하드웨어가 언어를 정하는 경우에도 C를 쓴다.

마지막 이유는 시간이다. 추칼로스는 1990년대에 쓴 C 프로그램도 몇 군데만 고치거나 컴파일러 옵션을 주면 지금 빌드된다며, 20년 동안 아무도 손대지 않을 프로그램이라면 C로 쓸 수도 있다고 썼다.

### Rust: 메모리 버그가 보안 문제가 되는 코드

추칼로스는 메모리 버그가 곧 보안 문제가 되는 프로그램에 Rust를 고른다. 근거는 네 언어 가운데 가비지 컬렉터(garbage collector, GC) 없이 해제한 메모리를 다시 쓰는 오류, 즉 해제 후 사용(use-after-free)을 컴파일 시점에 막는 언어가 Rust뿐이라는 것이다. 파일 형식 파서, 네트워크 프로토콜, 암호 라이브러리처럼 믿을 수 없는 사람이 보낸 데이터를 읽는 프로그램이라면 빌림 검사기(borrow checker)가 요구하는 추가 작업을 감수할 만하다고 본다. 구성원 모두가 얼마나 신중한지 확인할 수 없는 큰 팀도 같은 경우로 든다.

추칼로스는 Rust가 네 언어 중 가장 덜 좋아하는 언어이고 평소에 쓰지 않는다고 밝히면서도, 이런 프로그램에 Rust를 쓰는 것에는 반대하지 않는다고 썼다.

### Go: 네트워크 서비스와 하위 명령이 있는 명령줄 도구

추칼로스는 네트워크 서비스, 그리고 데이터베이스·메시지 큐·HTTP API와 통신하는 프로그램에 Go를 고른다. 이런 프로그램에 필요한 기능이 Go 표준 라이브러리에 대부분 있고, 고루틴(goroutine)으로 동시 처리 부분을 쉽게 쓸 수 있다는 이유다. docker나 hugo처럼 명령과 하위 명령을 갖춘 복잡한 명령줄 도구도 Go로 쓴다. 두 프로그램이 쓰는 cobra 패키지가 명령·하위 명령·플래그를 처리하고, viper 패키지가 파일과 환경 변수에서 설정을 읽는다.

다른 사람이 여러 해 유지보수할 프로그램에도 Go를 고른다. Go 1용으로 쓴 코드가 계속 컴파일된다는 약속을 Go가 지켜 왔다는 것이 이유다. 추칼로스는 이런 작업에서 GC는 문제가 되지 않고, 동작하는 버전을 빨리 만드는 데도 Go가 가장 빠르다고 썼다.

명령줄 도구는 다른 사람의 컴퓨터에서 돌아야 한다. 추칼로스는 macOS에서 다른 도구를 설치하지 않고 ARM 리눅스용 정적 링크 실행 파일을 만드는 명령을 예로 들었다.

```bash
GOOS=linux GOARCH=arm64 go build -o hello-linux-arm64 hello.go
```

### Zig: 작은 도구, 메모리 제어, C 라이브러리 연동

추칼로스는 작은 UNIX 도구, 메모리를 어디서 얼마나 받아 올지 바이트 단위로 정하고 싶은 코드, 신뢰할 수 있는 바이너리 데이터를 읽고 쓰는 프로그램에 Zig를 고른다. C 라이브러리를 호출해야 할 때도 Zig를 쓴다. Zig는 C ABI(Application Binary Interface, 컴파일된 함수끼리 호출하는 규약)를 그대로 쓰고, C 코드를 Zig 코드와 같은 명령으로 빌드하기 때문이다.

운영체제가 하는 일을 이해하고 싶을 때도 Zig를 고른다. Zig는 시스템 호출을 감추지 않는다는 이유다. 프로그램의 요청이 시스템 호출을 거쳐 커널에 닿는 흐름은 [리눅스의 구조와 시스템 호출을 설명한 글](/posts/tech/linux/linux-overview-architecture-distributions)에 정리했다.

반대로 Zig는 아직 1.0이 아니고, 지금까지 나온 릴리스마다 추칼로스의 코드 일부가 깨졌다. 그래서 여러 해 손대지 않고 둘 프로그램에는 Zig를 고르지 않는다.

## 네 언어를 함께 쓰는 경우

추칼로스는 네 언어가 서로를 배제하지 않는다고 본다. Zig는 C 파일을 컴파일하고 C 함수를 호출하므로, C 프로젝트에 Zig 코드를 파일 하나씩 들일 수 있다. Rust와 Go도 C를 호출할 수 있지만, Go에서 C를 호출하는 cgo를 쓰면 Go 프로그램의 빌드와 교차 컴파일(cross compile, 다른 운영체제·CPU용 실행 파일을 만드는 것)이 어려워진다.

Zig를 쓰지 않는 사람에게도 `zig cc` 명령은 쓸모가 있다. `zig cc`는 추가 설정 없이 C 코드를 교차 컴파일하는 명령이고, 추칼로스는 macOS에서 x86-64 리눅스용 C 실행 파일을 만드는 예를 들었다.

```bash
zig cc -target x86_64-linux-musl -o hello-linux-x86_64 hello.c
```

## 일곱 가지 질문으로 고르는 순서

추칼로스는 언어를 고를 때 스스로에게 묻는 질문을 일곱 개로 정리하고 순서를 정해 두었다. 위에서부터 차례로 묻고, 처음 "예"가 나온 질문에서 언어가 정해진다. 그림 1은 그 순서를 흐름으로 그린 것이다.

![일곱 개의 질문 상자가 위에서 아래로 이어지고, 각 질문에 '예'이면 오른쪽의 언어(기존 언어, C, Rust, Go, Go, Zig, Zig)로 정해지는 흐름도](./assets/zig-c-rust-go-language-choice-questions.svg)
*그림 1. 추칼로스의 언어 선택 순서*

순서를 그대로 따르면 같은 프로그램도 앞선 질문에서 먼저 정해진다. 예를 들어 신뢰할 수 없는 입력을 받고 메모리 버그가 보안 문제가 되는 네트워크 서비스는 4번 질문(여러 해 유지보수할 네트워크 서비스면 Go)보다 앞선 3번 질문(신뢰할 수 없는 입력을 읽고 메모리 버그가 보안 문제가 되면 Rust)에서 Rust로 정해진다. Lobsters에서는 이 부분이 모호하다는 지적이 나왔다(아래 Lobsters 절).

추칼로스는 요즘 새로 쓰는 코드가 대부분 Zig나 Go인 이유를 작업의 종류로 설명한다. 주로 도구, 서비스, 컴파일러, 인터프리터, 책의 예제를 쓰기 때문이라는 것이다. 추칼로스는 이것이 언어보다 자신의 작업에 관한 이야기라며, 펌웨어를 만들었다면 C를, 브라우저를 만들었다면 Rust를 더 썼을 것이라고 덧붙였다.

## 추칼로스의 글과 1차 자료 대조

추칼로스가 근거로 든 언어의 성질은 각 언어의 공식 문서와 일치하며, 문서에는 그 성질이 적용되는 범위가 함께 적혀 있다. Rust의 보장은 unsafe 밖의 코드에, Go의 호환성 약속은 명시된 예외 밖의 코드에 적용된다. 2026년 12월 10일에 확인한 결과는 다음과 같다.

| 추칼로스의 근거 | 1차 자료 | 확인 결과 |
| --- | --- | --- |
| Rust만 GC 없이 해제 후 사용을 컴파일 시점에 막는다 | Rust 공식 책 [References and Borrowing](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html), [Unsafe Rust](https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html) | 컴파일러는 참조가 이미 해제된 메모리를 가리키는 댕글링 참조(dangling reference)가 되지 않게 보장한다. 이 보장은 unsafe Rust에서는 강제되지 않는다 |
| Zig는 해제 후 사용을 막지 못한다 | 추칼로스의 실험 글 [Which Memory Bugs Does Zig Catch?](https://www.mtsoukalos.eu/2026/11/which-memory-bugs-does-zig-catch/)(Zig 0.17.1) | 디버그 모드에서 해제한 작은 메모리를 읽어도 아무 보고 없이 종료 코드 0으로 끝났다. 이중 해제(double free)는 디버그·안전 모드에서 실행 중 중단되었고, 지역 변수의 주소를 바로 반환하는 가장 단순한 경우만 컴파일 오류가 났다 |
| Go 1용 코드는 계속 컴파일된다 | [Go 1 and the Future of Go Programs](https://go.dev/doc/go1compat) | Go 1 명세로 쓴 프로그램이 명세가 유지되는 동안 수정 없이 컴파일·실행되는 것이 목표다. 보안 문제, 명세에 정해지지 않은 동작, 명세 오류, 버그, unsafe 패키지 사용 등은 예외로 명시한다 |
| cgo를 쓰면 교차 컴파일이 어려워진다 | [cmd/cgo 문서](https://pkg.go.dev/cmd/cgo) | cgo는 교차 컴파일할 때 기본으로 꺼진다. cgo를 켠 채 교차 컴파일하려면 대상용 C 교차 컴파일러를 따로 지정해야 한다 |
| docker와 hugo는 cobra를 쓴다 | [docker/cli `vendor.mod`](https://github.com/docker/cli/blob/master/vendor.mod), [hugo `go.mod`](https://github.com/gohugoio/hugo/blob/master/go.mod), [cobra README](https://github.com/spf13/cobra) | 두 저장소 모두 `github.com/spf13/cobra` v1.10.2에 의존한다. cobra README는 사용 예로 Kubernetes, Hugo, GitHub CLI를 든다 |
| Zig는 1.0 이전이고 릴리스마다 코드가 깨진다 | [Zig 다운로드 목록](https://ziglang.org/download/), [Zig 0.17.0 릴리스 노트](https://ziglang.org/download/0.17.0/release-notes.html) | 최신 릴리스는 0.17.1(2026년 11월 2일)이다. C 헤더를 가져오는 `@cImport`는 0.16.0에서 폐기 예정이 되었고 0.17.0에서 제거되었다. 빌드 단계의 C 코드 변환도 별도 translate-c 패키지를 의존성으로 받아 쓰는 방식으로 바뀌었다 |
| `zig cc`는 추가 설정 없이 C를 교차 컴파일한다 | [Zig 공식 개요](https://ziglang.org/learn/overview/) | Zig는 교차 컴파일을 주요 사용 사례로 두고, 여러 대상용 libc(C 표준 라이브러리)를 Zig와 함께 배포한다 |
| 커널 모듈은 C로 쓴다 | [리눅스 커널 문서 Rust 항목](https://docs.kernel.org/rust/index.html) | 커널 문서는 Rust 지원 설정(`CONFIG_RUST`)과 Rust로 쓴 예제 코드(`samples/rust`)를 다룬다 |

Rust의 빌림 검사기는 도서관의 대출 장부와 비슷하게 동작한다. 누군가 빌려 간 책(참조가 남아 있는 데이터)은 반납되기 전까지 폐기(해제)할 수 없게 장부가 막는 식이다. 다만 도서관 장부와 달리 빌림 검사기는 프로그램을 실행하기 전 컴파일 단계에서 코드만 보고 판단하고, 안전한지 증명하지 못하는 코드는 실제로는 안전해도 거부한다. Rust 공식 책은 이를 정적 분석이 보수적이기 때문이라고 설명하며, 이런 코드를 위해 unsafe Rust가 있다고 쓴다.

## 메모리 안전 언어에 관한 보안 기관의 권고

미국 CISA(Cybersecurity and Infrastructure Security Agency, 사이버보안·인프라보안국)를 비롯한 기관들의 2023년 권고는 Go와 Rust를 메모리 안전 언어로 분류하고, C는 그 목록에 넣지 않았다. 2023년 12월 6일 CISA, NSA, FBI와 호주·캐나다·영국·뉴질랜드의 사이버 보안 기관이 함께 낸 ["The Case for Memory Safe Roadmaps"](https://www.cisa.gov/resources-tools/resources/case-memory-safe-roadmaps)는 소프트웨어 제조사가 메모리 안전 언어로 옮겨 가는 계획(로드맵)을 세우고 공개하라고 권한다.

이 권고는 근거로 업계 보고를 인용한다. 2006~2018년 마이크로소프트 CVE(Common Vulnerabilities and Exposures, 공개 취약점 식별 번호)의 약 70%, 구글 Chromium 프로젝트 취약점의 약 70%가 메모리 안전 취약점이었다는 것이다. 부록의 메모리 안전 언어 목록에는 C#, Go, Java, Python, Rust, Swift가 있다. 부록은 Rust의 빌림 검사기가 완벽하지는 않지만 메모리 안전 문제의 상당 부분을 컴파일 시점에 해결한다고 설명하고, Go는 C와 문법이 비슷하면서 메모리 안전성과 GC를 갖춘 언어로 설명한다. C와 Zig는 목록에 없다.

![C, Zig, Go, Rust 네 열을 메모리 해제 주체, 가비지 컬렉터 유무, 해제 후 사용 오류를 잡는 방식, 메모리 안전 언어 목록 포함 여부로 비교한 표](./assets/zig-c-rust-go-language-choice-memory.svg)
*그림 2. 네 언어의 메모리 해제 방식과 메모리 안전 언어 분류*

그림 2처럼 권고의 분류에서는 Go와 Rust가 모두 메모리 안전 언어다. 추칼로스가 보안 민감 코드에 Rust만 꼽은 근거는 메모리 안전 자체가 아니라 "GC 없이" 컴파일 시점에 막는다는 조건이다.

## Lobsters 토론 참여자들의 반응

추칼로스의 글은 2026년 12월 8일 프로그래밍 링크 공유 커뮤니티 [Lobsters](https://lobste.rs/s/3z3qdb/zig_c_rust_go_which_one_for_which_job)에 올라와 토론으로 이어졌다. Hacker News에도 두 차례 올라왔지만 댓글은 달리지 않았다. Lobsters에 달린 댓글을 쟁점별로 묶으면 다음과 같다.

| 쟁점 | 주요 의견 |
| --- | --- |
| Rust의 하위 호환성 | 한 참여자는 Rust 1.0 직후, 약 11년 반 전 커밋의 regex 크레이트를 2026년 12월 nightly 컴파일러로 경고를 끄는 옵션만 주고 빌드해 보였다. 20년 손대지 않을 프로그램이면 C라는 기준에 Rust도 절반 넘게 다가와 있으며, 기능은 빠르게 늘어도 하위 호환성은 뛰어나다는 반박이다 |
| 보안 기준과 네트워크 서비스 기준 | "메모리 버그가 보안 문제면 Rust"와 "네트워크 서비스면 Go"가 겹쳐 모호하다는 지적이 나왔고, 규칙의 순서를 다시 정해야 한다는 의견과 '믿을 수 있는 데이터'라는 개념 자체가 현실과 동떨어졌다는 의견이 붙었다. 커널 모듈도 이제 Rust로 쓸 수 있다는 지적도 있었다 |
| 암호 라이브러리 | C로 암호 라이브러리를 만들어 온 참여자는 현대 암호 기본 연산의 메모리 관리는 쉽고, 메모리 문제는 오히려 라이브러리를 쓰는 쪽에서 생기며, C의 이식성이 더 중요하다고 했다. 상수 시간 구현이나 CPU 내장 함수(intrinsics)가 Rust에서 더 어렵지 않다는 반론과, 이식성 논거는 암호 분야에 한정되지 않는다는 반론이 이어졌다 |
| 언어의 복잡성 | Rust를 큰 언어로, Zig·Odin·C3를 단순함을 원하는 사람을 위한 C 대체 언어로 나누는 의견에, 소유권·빌림으로 안전을 증명하는 복잡성은 피할 수 없는 대가이고 GC 언어와 Rust가 나머지 영역을 나눠 가져 C 후속 언어가 자랄 자리가 좁다는 반론이 나왔다 |
| 표준 라이브러리와 의존성 | Rust를 더 선호하는 참여자도 Go는 표준 라이브러리에 필요한 것이 대부분 있지만 Rust는 표준 라이브러리가 가벼워 서드파티 의존성을 많이 받아야 한다고 인정했다. Rust의 패키지 생태계(cargo)가 npm을 되풀이한다는 비판도 있었다 |
| 개인 취향 | Odin, Hare, Nim 같은 다른 언어를 권하는 의견과 함께 "쓰는 게 즐거워서 Zig를 고른다", "모든 일에 Zig" 같은 짧은 반응도 달렸다 |

## 사실 정리

추칼로스의 글은 어느 언어가 가장 좋은지가 아니라, 어떤 작업 조건에서 어떤 언어를 고르는지를 다룬다. 기존 코드와 하드웨어가 C를, 신뢰할 수 없는 입력과 GC 없는 환경이 Rust를, 네트워크 서비스·명령줄 도구·장기 유지보수가 Go를, 작은 도구·메모리 제어·C 연동이 Zig를 고르게 하고, 이 조건들을 일곱 가지 질문의 순서로 묶었다. 근거로 든 언어의 성질은 공식 문서와 일치했고, Rust의 보장은 unsafe 밖, Go의 약속은 명시된 예외 밖이라는 범위가 붙는다. Lobsters 참여자들은 Rust의 하위 호환성과 질문 순서의 모호함을 짚었고, 언어 취향에 따라 반응이 갈렸다.

| 구분 | 내용 |
| --- | --- |
| 글 | "Zig, C, Rust and Go: Which One for Which Job", 2026년 12월 5일(12월 9일 메모 추가) |
| 저자 | 미할리스 추칼로스(『Mastering Go』, 『Practical Systems Programming in Go』, 『Systems Programming with Zig』 저자) |
| 핵심 주장 | 네 언어는 서로를 배제하지 않으며, 작업 조건에 따라 고른다. 모든 내용은 개인 기준이다 |
| C | 기존 C 프로젝트, C 컴파일러만 있는 하드웨어, 20년 손대지 않을 프로그램 |
| Rust | 신뢰할 수 없는 입력을 읽고 메모리 버그가 보안 문제가 되는 코드, 큰 팀 |
| Go | 네트워크 서비스, 하위 명령이 있는 명령줄 도구, 여러 해 유지보수할 프로그램 |
| Zig | 작은 UNIX 도구, 메모리 제어, 신뢰할 수 있는 바이너리 데이터, C 라이브러리 연동, 운영체제 학습. 1.0 이전이라 장기 보존 코드에는 쓰지 않음 |
| 1차 자료 대조 | Rust 공식 책, Go 1 호환성 문서, cmd/cgo 문서, Zig 0.17.0 릴리스 노트, CISA 등의 메모리 안전 로드맵 권고 |
| 반응 | Rust의 하위 호환성 반박, 보안 기준과 네트워크 서비스 기준의 중복 지적, 암호 라이브러리와 C 이식성 논쟁, 언어 취향별 반응 |

## 해석: 언어보다 질문의 순서

추칼로스의 글에서 내가 가져갈 것은 어느 언어가 낫다는 결론이 아니라 질문의 순서라고 본다. 기존 코드의 언어, 대상 하드웨어, 입력을 믿을 수 있는지, 누가 얼마나 오래 유지보수하는지를 먼저 묻고 언어 취향은 그 뒤에 둔다. 가장 덜 좋아하는 Rust를 보안 민감 코드에 고르고, 가장 많이 쓰는 Zig를 오래 둘 코드에서 빼는 판단이 모두 이 순서에서 나온다.

나는 "신뢰할 수 없는 입력을 읽고, 메모리 버그가 보안 문제가 되는가"라는 질문에 먼저 눈이 갔다. 다만 CISA 등의 권고에서 Go도 메모리 안전 언어로 분류되므로, 나는 이 질문을 "Rust를 쓸 것인가"보다 "메모리 안전 언어를 쓸 수 있는가"로 읽는다. 신뢰할 수 없는 입력을 받는 네트워크 서비스라도 Go로 쓰면 unsafe 패키지나 cgo를 쓰지 않는 한 해제 후 사용 같은 오류는 언어 차원에서 피할 수 있고, Rust가 꼭 필요한 자리는 GC를 쓸 수 없거나 쓰기 어려운 경우로 좁혀진다고 생각한다. Lobsters에서 이 보안 질문과 "여러 해 유지보수할 네트워크 서비스인가"라는 질문이 겹친다는 지적이 나온 것도 같은 지점이다.

Zig를 오래 둘 코드에서 빼는 판단은 언어를 고를 때 기능만큼 호환성 정책을 봐야 한다는 점을 보여 준다고 본다. Go 1 호환성 문서처럼 약속과 예외를 문서로 밝힌 언어와, 릴리스마다 `@cImport` 같은 기능이 바뀌는 1.0 이전 언어는 몇 년 뒤의 유지보수 비용이 다르다.

## 지금 점검할 항목: 새 코드의 언어를 고를 때

추칼로스의 질문과 1차 자료에서 확인한 범위를 바탕으로, 새 코드의 언어를 고를 때 확인할 항목을 정리하면 다음과 같다.

- **들어갈 프로젝트의 언어와 빌드 도구**: 기존 코드베이스가 있으면 그 언어와 빌드 체계를 먼저 확인한다. 언어를 하나 더 들이면 컴파일러와 빌드 설정도 함께 늘어난다.
- **입력의 출처**: 파서, 프로토콜 처리기처럼 외부 입력을 읽는 코드는 CISA 등의 목록에 있는 메모리 안전 언어로 쓸 수 있는지 확인한다. GC를 쓸 수 없는 환경이면 Rust를 검토한다.
- **언어 보장 밖으로 나가는 코드**: Rust의 unsafe 블록, Go의 cgo와 unsafe 패키지처럼 언어의 안전 보장이나 호환성 약속이 적용되지 않는 코드를 따로 목록으로 관리하고 리뷰한다.
- **유지보수 기간과 호환성 정책**: 여러 해 유지보수할 코드라면 Go 1 호환성 문서처럼 약속과 예외가 문서로 있는 언어인지, Zig처럼 1.0 이전이라 릴리스마다 변경이 있는 언어인지 확인한다.
- **배포 대상과 교차 컴파일**: 여러 운영체제·CPU용으로 배포해야 하면 Go에서는 cgo를 쓰는지, C 코드라면 `zig cc`로 교차 컴파일할 수 있는지 확인한다.

## 출처

- [Mihalis Tsoukalos, Zig, C, Rust and Go: Which One for Which Job](https://www.mtsoukalos.eu/2026/12/zig-c-rust-and-go-which-one-for-which-job/) (확인 2026-12-10)
- [Mihalis Tsoukalos, Which Memory Bugs Does Zig Catch?](https://www.mtsoukalos.eu/2026/11/which-memory-bugs-does-zig-catch/) (확인 2026-12-10)
- [The Go Programming Language, Go 1 and the Future of Go Programs](https://go.dev/doc/go1compat) (확인 2026-12-10)
- [Go Packages, cmd/cgo](https://pkg.go.dev/cmd/cgo) (확인 2026-12-10)
- [The Rust Programming Language, References and Borrowing](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html) (확인 2026-12-10)
- [The Rust Programming Language, Unsafe Rust](https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html) (확인 2026-12-10)
- [Zig, 0.17.0 Release Notes](https://ziglang.org/download/0.17.0/release-notes.html) (확인 2026-12-10)
- [Zig, Overview](https://ziglang.org/learn/overview/) (확인 2026-12-10)
- [CISA 외, The Case for Memory Safe Roadmaps](https://www.cisa.gov/resources-tools/resources/case-memory-safe-roadmaps) (확인 2026-12-10)
- [spf13/cobra](https://github.com/spf13/cobra) (확인 2026-12-10)
- [The Linux Kernel documentation, Rust](https://docs.kernel.org/rust/index.html) (확인 2026-12-10)
- [Lobsters, Zig, C, Rust and Go: Which One for Which Job](https://lobste.rs/s/3z3qdb/zig_c_rust_go_which_one_for_which_job) (확인 2026-12-10)
