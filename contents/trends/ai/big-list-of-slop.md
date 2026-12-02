---
title: "오하드 라비드의 'The Big List of Slop': 코드에 나타나는 슬롭 패턴 10가지"
description: "통계적으로 그럴듯하지만 아무 가치도 없는 코드, 즉 슬롭을 열 가지 패턴으로 모으고 슬롭 정도와 위험도로 등급을 매긴 오하드 라비드의 목록을 예시 코드와 처방과 함께 정리한다."
date: "2026-12-02"
tags: ["ai", "llm", "slop", "code-review", "code-quality", "testing", "ohad-ravid"]
author_type: "admin"
related: "tech/ai/ai-slop-prevention-skills"
---

## 개요

슬롭(slop)은 통계적으로 그럴듯하지만(statistically likely) 아무 가치도 주지 않는 코드, 넓게는 그런 글 전체를 가리킨다. LLM은 구조상 사람보다 슬롭을 더 많이 만들고, 그래서 요즘 코드에는 슬롭이 훨씬 많아졌다.

"The Big List of Slop(슬롭 대목록)"은 개발자 오하드 라비드(Ohad Ravid)가 2026년 11월 30일 자신의 블로그 Tea and Bits에 올린 목록이다. LLM이 쓴 코드도 여전히 직접 읽는 라비드가 실제 코드에서 마주친 슬롭 패턴 열 가지와, 각 패턴에 효과가 있었던 처방을 함께 모았다. 목록에 실린 예시 코드는 LLM이 쓰는 코드에서 착안했지만, 코드와 문장 모두 LLM 없이 작성되었다.

```link
url: https://ohadravid.github.io/posts/2026-11-list-of-slop/
```

> **핵심 요약**
> - "The Big List of Slop"은 오하드 라비드가 2026년 11월 30일 공개한, 코드에 나타나는 슬롭 패턴 열 가지와 처방을 모은 목록이다.
> - 슬롭은 통계적으로 그럴듯하지만 아무 가치도 주지 않는 코드이고, 목록은 각 패턴에 슬롭 정도(🤖 1~3단계)와 위험도(😐·☣️·💥) 두 등급을 붙인다.
> - 열 가지 중 일곱 가지가 슬롭 정도 2단계에 모여 있고, 가장 위험한 시한폭탄(💥) 등급은 MacGyver Class와 Sneaky Dict Side Dish 두 가지다.
> - 처방은 대부분 가치 없는 코드와 테스트를 지우거나, 지킬 성질을 타입으로 표현하거나, 증상 밑의 설계 문제를 고치는 것으로 모인다.

## 등급을 매기는 두 축

라비드의 목록은 각 패턴에 두 가지 등급을 붙인다.

| 축 | 표기 | 단계 |
| --- | --- | --- |
| 슬롭 정도 | 🤖 개수 | 🤖⚪⚪ 사람이 썼을 수도 있음 → 🤖🤖⚪ → 🤖🤖🤖 순수한 슬롭 |
| 위험도 | 😐 / ☣️ / 💥 | 😐 사소함(거의 지적 수준) · ☣️ 위험 · 💥 시한폭탄 |

슬롭 정도는 LLM이 쓴 티가 얼마나 나는지, 위험도는 그 코드가 남았을 때 얼마나 해로운지를 나타낸다. 두 축은 서로 독립적이어서, LLM다운 정도는 낮아도 위험도가 가장 높은 패턴이 있고 그 반대도 있다. 그림 1은 열 가지 패턴을 두 축 위에 배치한 것이다. 번호는 목록에 실린 순서다.

![가로축은 슬롭 정도 1~3단계, 세로축은 위험도 사소함·위험·시한폭탄인 3×3 격자다. 시한폭탄 행에는 1단계에 6번 Sneaky Dict Side Dish, 2단계에 1번 MacGyver Class가 있다. 위험 행에는 2단계에 4번 Paranoia-Driven Tests, 7번 Thesaurus-Oriented Naming, 9번 Parsing XML with Regexes, 10번 Disposable Reusable이 모여 있고 3단계에 5번 Insanity-Driven Tests가 있다. 사소함 행에는 1단계에 8번 Pinching Keystrokes, 2단계에 2번 Validate, Don't Parse와 3번 Load-bearing Façade가 있다. 나머지 칸은 비어 있다](./assets/big-list-of-slop-map.svg)
*그림 1. 슬롭 정도와 위험도로 배치한 10가지 패턴*

열 개 중 일곱 개가 가운데 열(🤖🤖⚪)에 모여 있다. 순수한 슬롭(🤖🤖🤖)은 5번 하나뿐이고, 시한폭탄(💥) 두 개는 모두 1~2단계에 있다.

## 10가지 패턴

라비드가 모은 슬롭 패턴 열 가지를 목록 순서대로 예시 코드, 등급, 처방과 함께 정리하면 다음과 같다.

### 1. MacGyver Class (맥가이버 클래스) — 🤖🤖⚪ 💥

NIH(Not Invented Here, 남이 만든 것을 쓰지 않고 직접 만드는 습관)와 갓 클래스(god class)가 합쳐진 현대판 패턴이다. 흔한 구성 요소를 엮어, 목적이 분명하지 않고 제대로 만들거나 재사용할 수 있는 형태로 다듬기가 사실상 불가능한 저수준 프리미티브 비슷한 것을 만든다.

```python
class LockableSocket:
    socket: socket.Socket
    lock: threading.Lock
```

락 하나와 소켓 하나만으로 재사용할 만한 무언가가 필요하고, 그것을 제대로 만들 확률은 거의 0이다.

- **슬롭 정도**: 슬롭이지만 일부러 찾지 않으면 진짜 코드로 통과할 만큼 잘 위장되어 있다.
- **위험도**: 잡기 어려운 버그를 만들고, 다른 사람이 쓰기 시작하면 코드베이스에 영원히 자리 잡는다.
- **처방**: 정말로 "락 걸린 소켓" 같은 것을 만드는 일을 하는 경우가 아니라면, 함께 일하는 누군가가 이미 만들어 두었을 가능성이 크다. 없다면 적어도 별도 PR로 분리한다. 대개는 설계 버그의 증상이므로 설계를 고친다. 문서를 붙여 정당화하지 않는다.

### 2. Validate, Don't Parse (검증만 하고 파싱하지 않기) — 🤖🤖⚪ 😐

"Parse, don't validate"를 뒤집은 패턴이다. 이 원칙은 알렉시스 킹(Alexis King)이 2019년 글로 널리 알린 것으로, 입력을 검사만 하고 결과를 버리지 말고 더 정확한 타입으로 바꿔 그 보장을 타입 시스템에 남기라는 내용이다. 슬롭은 그 반대로, 정확성에 필요한 준비 작업은 하면서 결과를 타입에 담지 않는다.

예를 들어 정렬된 리스트를 만들어 이진 탐색(`bisect`)에 넘기는 코드에, 리스트가 실제로 정렬되어 있는지 확인하는 함수를 덧붙인다.

```python
def make_sorted_list(): ...

def validate_list_is_sorted(input):
    assert sorted(input) == input

data = make_sorted_list()
validate_list_is_sorted(data)
bisect(data, 3)
```

- **슬롭 정도**: 전형적인 슬롭이다. 가치는 없지만 틀린 코드는 아니고, 잘못 구현된 `make_sorted_list`를 잡아낼 수도 있다. 일부 TDD 코드가 이런 모양인 이유이기도 하다.
- **위험도**: 읽을 줄과 돌릴 테스트가 늘어난다. 엣지 케이스는 여전히 빠져나갈 수 있는데, 빠져나갈 수 없는 것처럼 보일 뿐이다.
- **처방**: 언어의 표현력에 따라 검사를 지우거나, 정렬을 보장하는 타입을 쓴다.

```rust
struct SortedVec<T>(Vec<T>);
fn make_sorted_list(...) -> SortedVec<u8> { ... }
fn bisect(data: SortedVec<u8>, needle: u8) -> usize { ... }
```

딕셔너리에 항목을 넣은 직후 그 항목이 있는지 확인하기, 리스트에 항목을 추가한 뒤 비어 있지 않은지 확인하기, `trim` 같은 문자열 처리 뒤 길이를 다시 검증하기도 같은 패턴이다.

### 3. Load-bearing Façade (하중을 받는 퍼사드) — 🤖🤖⚪ 😐

퍼사드(facade) 패턴은 여러 단계로 이뤄진 동작을 함수 하나로 감싼다.

```python
def get_foo() -> Foo:
    bar = make_bar()
    bar = bar.with_timeout(1)
    foo = make_foo(bar)
    foo.start()
    return foo
```

리팩터링 후 `Foo`가 더 이상 `Bar`를 필요로 하지 않게 되어도 `make_bar`는 사라지지 않는다. 테스트에서 쓰이고, 여전히 `get_foo` 안에 있고, `with_timeout`에 예상치 못한 부작용이 있을 수도 있기 때문이다. 결국 "남겨 두는 게 낫다"는 판단으로, 실제로는 아무것도 떠받치지 않는 코드가 건물을 받치는 벽(load-bearing)처럼 취급된다.

```python
def test_make_foo():
    bar = make_bar()
    assert make_foo(bar) is not None
```

- **슬롭 정도**: 퍼사드는 원래부터 슬롭에 가까웠는데, 최근 코드 생성 도구가 이를 한층 더 밀어붙였다.
- **위험도**: 군더더기 코드가 누군가를 해친 적은 (아마) 없다.
- **처방**: 각질을 벗겨 내듯 걷어 낸다. 무언가가 아직 필요하다고 주장하는 코드가 있으면, 그 코드 자체가 아직 필요한지부터 확인한다.

### 4. Paranoia-Driven Tests (편집증 주도 테스트) — 🤖🤖⚪ ☣️

일어나지 않는 일을 확인하는 테스트다. 테스트는 얼마든지 더 추가할 수 있지만, 그 테스트가 가치를 더하는지는 별개 문제다.

```python
def sum(a, b): ...

def test_sum():
    with pytest.raises(ValueError, match="must be a number"):
        sum("1", None)
    assert sum(1, 2) != 5
```

더 극단적으로는 검증 함수가 일어나지도 않는 일을 막는지까지 테스트한다.

```python
def validate_stuff() -> str: ...

def test_validate_stuff():
    assert "boogieman" not in validate_stuff()
```

- **슬롭 정도**: LLM이 이 장르를 대중화했지만, 파이썬 3.5에 이미 `Mock.assert_not_called`가 들어 있었으니 누가 원조인지는 말하기 어렵다.
- **위험도**: 구글 테스팅 블로그의 "Change-Detector Tests Considered Harmful"이 다룬 변경 감지 테스트, 즉 코드가 바뀔 때마다 깨지기만 하고 실제 버그는 잡지 못하는 테스트와 같은 문제를 낳는다.
- **처방**: 모든 테스트는 주주 가치(shareholder value)를 만들어야 하고, 그 주주는 코드를 다루는 개발자 자신이다. 가치를 만들지 않는 테스트는 지운다.

### 5. Insanity-Driven Tests (광기 주도 테스트) — 🤖🤖🤖 ☣️

편집증을 끝까지 밀어붙여 함수의 모든 줄을 테스트한다.

```python
def do_request():
    ...
    request_took_metric.observe(took_ms)
    logger.info("Request done.")

def test_request():
    do_request()
    assert request_took_metric.get_value() > 0
    assert logger.called_with(level=INFO, message="Request done.")
```

정상적인 사람이나 봇이라면 이런 코드를 쓰지 않을 것 같지만, 이 패턴은 학습 데이터에 있었고, 오래된 코드에서도 볼 수 있으며, `unittest`에는 로그를 검사하는 `assertLogs`가 아예 내장되어 있다. 변경 감지 테스트의 최종 단계로, TDD를 하면서 냉전 시대처럼 누군가 코드베이스를 몰래 망가뜨리고 있다고 가정하는 모양새다.

- **처방**: 4번과 같다. 지우고 넘어간다.

### 6. Sneaky Dict Side Dish (몰래 곁들인 딕셔너리) — 🤖⚪⚪ 💥

함수가 구조 없는 딕셔너리를 주고받는 Dict Soup의 미묘하고 음험한 변형이다. 예전 형태는 다음과 같다.

```python
# Party like it's 2005.
def foo(): return {"foo": 1}
def foo_with_db(): return {"foo": 1, "db": ...}
```

이 방식은 몇 년 전에 유행이 지났지만, "진짜" API에 추가하기 번거로운 값을 위한 옆 통로(side channel)로 돌아왔다.

```python
# Party like it's 2025.
def foo_with_extra_stuff(idx: int, stuff: dict):
    return Foo(idx, db, stuff=stuff)

def process_bar(bar: Bar) -> (int, dict):
    ...
    return 1, {"task_took_ms": now() - t0, "missed": ...}
```

- **위험도**: 유행이 지난 데는 이유가 있다. 무슨 일이 있어도 피해야 하며, 프로덕션에 올리면 후회한다.
- **처방**: 하든지 말든지 둘 중 하나다. 중요한 값이면 타입과 문서를 갖추고 제대로 다루고, 중요하지 않으면 지운다.

### 7. Thesaurus-Oriented Naming (유의어 사전 지향 작명) — 🤖🤖⚪ ☣️

가운데에서 이어진 두 가지를 부를 이름이 필요하면 유의어 사전은 Coupler, Junction, Nexus, Conduit 같은 단어를 내놓는다. 하지만 정답은 대개 이것 하나다.

```python
def connect(source, dest) -> Connection: ...
```

"가운데"라는 뜻이 정말 꼭 필요하다면 `connect_mid`와 `MiddleConnection`을 쓸 수 있다. 그래도 가운데가 아닌 연결이 따로 없다면 그냥 `Connection`이면 된다.

- **위험도**: 코드를 읽는 사람에게 가장 해롭다. 코드를 이해하지 못하게 만들고, 그 결과 LLM만 그 코드를 고치는 상황을 굳힌다.

### 8. Pinching Keystrokes (키 입력 아끼기) — 🤖⚪⚪ 😐

옛 C 개발자들처럼, 최근 세대의 LLM은 토큰을 덜 쓰도록 강화 학습(RL)되었다.

```c
// Ahh, the good old days (?).
int *x, *p, *q, **dd;
```

긴 패키지 이름을 줄인다는 명분도 있다. 같은 별칭이라도 두 경우는 다르다.

```python
import numpy as np  # 널리 쓰이는 관례

import json as j    # 아무도 모르는 약어
```

- **처방**: 널리 쓰이고 문서화된 약어가 아니라면 항상 전체 이름을 쓴다.

### 9. Parsing XML with Regexes (정규식으로 XML 파싱하기) — 🤖🤖⚪ ☣️

XML은 정규식으로 파싱할 수 없다. 그래도 여러 세대의 초보자와 LLM이 계속 시도해 왔다. JSON 문자열에서 특정 키의 값을 정규식으로 뽑아내기도 하고, 아래처럼 `replace`를 겹쳐 즉석에서 문자열을 이스케이프하는 더 은밀한 형태도 있다.

```hcl
replace(
    var.some_url,
    var.some_str_template,
    urlencode(
        replace(replace(replace(var.some_value, "\\", "\\\\"), "\"", "\\\""), "\n", "\\n")
    )
)
```

- **위험도**: 특정 상황의 경우는 전부 덮을 수도 있지만, 언젠가 터질 버그다.
- **처방**: 피한다. 다만 1번처럼 대개 다른 곳에서 무언가 잘못되었다는 신호이므로, 알맞은 라이브러리를 가져다 쓰는 것보다 근본 원인을 고치는 편이 더 도움이 된다.

### 10. Disposable Reusable {Closure,Struct,Interface} (일회용 재사용 구성 요소) — 🤖🤖⚪ ☣️

버리지 못한 케이블 상자처럼, LLM은 클로저든 구조체든 인터페이스든 온갖 구성 요소에 이름을 붙이고, 문서를 달고, 테스트까지 하지만 딱 한 번만 쓴다.

```rust
let make_i32 = |v| { v as i32 };
return optional_string.map(|s| make_i32(&s))
```

```go
process := func(x int) {
    s.actuallyDoSomething(x)
}

for _, item := range items {
    process(item)
}
```

- **슬롭 정도**: 좋은 코드도 맥락상 맞으면 이렇게 쓰지만, 드물게 써야 한다.
- **위험도**: 코드를 스파게티처럼 엉키게 하고 이해하기 어렵게 만든다.
- 같은 부류로, 필드 두 개짜리에 한 곳에서만 쓰는 일회용 클래스와, 한 모듈에서만 쓰는 함수 하나짜리 인터페이스가 있다.

## 정리

라비드 목록의 처방은 대부분 세 가지 중 하나로 모인다. 가치 없는 코드와 테스트는 지우고, 지킬 성질은 타입으로 표현하고, 증상 밑에 있는 설계 문제를 고친다. 목록은 새로운 형태의 슬롭이 발견되는 대로 갱신될 예정이다. 이 처방을 작성 지침, 편집 직후 검사, 커밋 전 리뷰로 나눠 Claude Code 스킬과 훅으로 구현한 예시는 [AI 슬롭을 막는 방법을 설명한 글](/posts/tech/ai/ai-slop-prevention-skills)에서 다룬다.

| 번호 | 패턴 | 슬롭 정도 | 위험도 | 처방 요약 |
| --- | --- | --- | --- | --- |
| 1 | MacGyver Class | 🤖🤖⚪ | 💥 | 기존 구현을 찾거나 별도 PR로 분리, 설계를 고친다 |
| 2 | Validate, Don't Parse | 🤖🤖⚪ | 😐 | 검사를 지우거나 보장을 타입으로 표현한다 |
| 3 | Load-bearing Façade | 🤖🤖⚪ | 😐 | 필요하다고 주장하는 코드부터 아직 필요한지 확인하고 걷어 낸다 |
| 4 | Paranoia-Driven Tests | 🤖🤖⚪ | ☣️ | 가치를 만들지 않는 테스트를 지운다 |
| 5 | Insanity-Driven Tests | 🤖🤖🤖 | ☣️ | 지우고 넘어간다 |
| 6 | Sneaky Dict Side Dish | 🤖⚪⚪ | 💥 | 중요하면 타입과 문서를 갖추고, 아니면 지운다 |
| 7 | Thesaurus-Oriented Naming | 🤖🤖⚪ | ☣️ | 가장 평범하고 정확한 이름을 쓴다 |
| 8 | Pinching Keystrokes | 🤖⚪⚪ | 😐 | 관례로 굳은 약어가 아니면 전체 이름을 쓴다 |
| 9 | Parsing XML with Regexes | 🤖🤖⚪ | ☣️ | 피하고, 그렇게 된 근본 원인을 고친다 |
| 10 | Disposable Reusable {Closure,Struct,Interface} | 🤖🤖⚪ | ☣️ | 맥락상 필요할 때만 드물게 쓴다 |

| 구분 | 내용 |
| --- | --- |
| 글 | "The Big List of Slop", 2026년 11월 30일 |
| 저자 | 오하드 라비드 (블로그 Tea and Bits) |
| 슬롭의 정의 | 통계적으로 그럴듯하지만 아무 가치도 주지 않는 코드(또는 글) |
| 구성 | 패턴 10가지, 각각 예시 코드·슬롭 정도(🤖 1~3)·위험도(😐/☣️/💥)·처방 |
| 예시 언어 | Python, Rust, Go, C, Terraform(HCL) |
| 확인 날짜 | 2026년 12월 2일 |
