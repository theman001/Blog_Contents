---
title: "AI 슬롭을 막는 방법: 세 단계 방어와 Claude Code 스킬 적용 예시"
description: "오하드 라비드가 정리한 슬롭 패턴 10가지의 처방에서 네 가지 원칙을 뽑고, 작성 지침·편집 직후 검사·커밋 전 리뷰의 세 단계로 AI 슬롭을 막는 방법을 Claude Code 스킬과 훅으로 구현한 예시와 함께 설명한다."
date: "2026-12-02"
tags: ["ai", "llm", "slop", "claude-code", "agent-skills", "hooks", "code-review", "code-quality"]
author_type: "admin"
related: "trends/ai/big-list-of-slop"
---

## 개요

슬롭(slop)은 통계적으로 그럴듯하지만 아무 가치도 주지 않는 코드다. 개발자 오하드 라비드(Ohad Ravid)는 실제 코드에서 마주친 슬롭을 MacGyver Class, Validate Don't Parse, Load-bearing Façade, Paranoia-Driven Tests, Insanity-Driven Tests, Sneaky Dict Side Dish, Thesaurus-Oriented Naming, Pinching Keystrokes, Parsing XML with Regexes, Disposable Reusable의 열 가지 패턴으로 정리하고, 패턴마다 처방을 붙였다. 패턴별 예시 코드와 등급은 [라비드의 슬롭 패턴 목록을 소개한 글](/posts/trends/ai/big-list-of-slop)에 정리되어 있다.

이 글은 그 처방을 코딩 에이전트에 적용하는 방법을 다룬다. 먼저 처방에서 공통 원칙을 뽑고, 패턴마다 잡히는 시점이 다르다는 점을 이용해 방어를 세 단계로 나눈 뒤, 각 단계를 Claude Code의 스킬(skill)과 훅(hook)으로 구현한 예시를 보인다.

- 스킬과 훅의 동작은 Claude Code 공식 문서(2026년 12월 2일 확인) 기준이다.
- 예시 스킬 두 개는 Claude Code 2.1.332의 `claude plugin validate`로 형식 검증을 통과했고, 훅 스크립트는 예제 파일로 실행해 출력을 확인했다.

## 처방에서 뽑은 네 가지 원칙

라비드의 처방은 대부분 "지운다", "타입으로 표현한다", "설계를 고친다" 중 하나이고, 이름에 관한 처방이 따로 있다. 이를 코드를 쓸 때 던질 질문으로 바꾸면 다음 네 가지 원칙이 된다.

| 원칙 | 코드를 쓸 때 던지는 질문 | 해당 패턴 |
| --- | --- | --- |
| 존재 이유를 증명한다 | 이 코드나 테스트가 없으면 무엇이 깨지는가? | Load-bearing Façade, Paranoia-Driven Tests, Insanity-Driven Tests, Disposable Reusable |
| 보장은 타입에 담는다 | 이 검사의 결과가 타입에 남는가? | Validate, Don't Parse, Sneaky Dict Side Dish |
| 증상 대신 설계를 고친다 | 이 코드가 필요해진 원인은 무엇인가? | MacGyver Class, Parsing XML with Regexes |
| 이름은 읽는 사람 기준으로 짓는다 | 처음 보는 사람이 이름만 보고 뜻을 알 수 있는가? | Thesaurus-Oriented Naming, Pinching Keystrokes |

이 원칙을 따로 적어 두는 이유는 슬롭이 생기는 원인에 있다. LLM은 학습 데이터에서 그럴듯한 코드를 생성하므로, 데이터에 흔한 패턴은 가치와 상관없이 다시 나온다. 라비드의 목록에서도 Insanity-Driven Tests는 학습 데이터에 있던 패턴이고, Pinching Keystrokes는 토큰을 덜 쓰도록 한 강화 학습의 결과다. 모델의 기본 경향과 반대 방향으로 판단해야 하는 지점이므로, 그 판단 기준을 컨텍스트에 명시적으로 넣어야 한다.

## 세 단계 방어

라비드의 슬롭 패턴 열 가지는 잡아내는 방법이 서로 다르다.

- **판단이 필요한 패턴**: 테스트가 가치 있는지, 이름이 적절한지는 규칙만으로 판별되지 않는다. 코드를 쓰는 시점에 기준을 컨텍스트에 넣어 두어야 한다.
- **기계로 판별되는 패턴**: 관례가 아닌 import 별칭이나 타입 없는 `dict` 주석은 구문 트리만 보면 찾을 수 있다. 모델의 판단에 맡길 필요가 없다.
- **여러 파일을 봐야 하는 패턴**: Load-bearing Façade와 Disposable Reusable은 그 함수를 부르는 곳이 몇 군데인지 세어 봐야 판별된다. 코드를 다 쓴 뒤 변경 전체를 놓고 확인해야 한다.

그래서 방어를 작업 순서에 맞춰 세 단계로 나눈다. 그림 1은 각 단계가 언제 동작하고 무엇을 막는지 정리한 것이다.

![세 개의 카드가 화살표로 이어져 있다. 첫 번째 파란 카드는 작성 지침 단계로, slop-guard 스킬 본문이 코드 작성·수정 요청이 description과 맞으면 자동 로드되어 대화에 남는 상시 지침으로 동작하며 MacGyver Class, Validate Don't Parse, Paranoia·Insanity Tests, Thesaurus-Oriented Naming, Parsing XML with Regexes를 주로 막고, 한계는 규칙을 건너뛸 수 있다는 점이다. 두 번째 노란 카드는 편집 직후 검사 단계로, PostToolUse 훅의 check_slop.py가 Edit·Write 도구가 끝날 때마다 결정적 검사를 하고 지적 사항을 exit 2로 Claude에게 전달하며 Sneaky Dict Side Dish와 Pinching Keystrokes를 막고, 기계로 판별되는 신호만 잡는다. 세 번째 초록 카드는 커밋 전 리뷰 단계로, slop-review 스킬이 사용자가 /slop-review를 입력할 때만 Explore 서브에이전트에서 대화 기록 없이 diff를 보고 호출부까지 검색해 Load-bearing Façade와 Disposable Reusable을 포함한 패턴을 확인하며, 보고만 하고 고치지 않는다](./assets/ai-slop-prevention-skills-layers.svg)
*그림 1. 작성 지침, 편집 직후 검사, 커밋 전 리뷰의 세 단계*

1. **작성 지침**: 코드를 쓰기 전과 쓰는 동안 따를 규칙을 컨텍스트에 넣어 생성 단계에서 경향을 바로잡는다. 다만 지침이므로 모델이 따르지 않을 수 있다.
2. **편집 직후 검사**: 파일을 고칠 때마다 스크립트가 기계적 신호를 검사한다. 훅은 이벤트가 일어나면 모델이 지침을 따르는지와 상관없이 실행된다.
3. **커밋 전 리뷰**: 별도의 컨텍스트에서 변경 결과만 보고 패턴을 확인한다. 리뷰어는 작성 과정의 대화를 보지 않으므로, "남겨 두는 편이 안전하다" 같은 작성 중의 판단을 이어받지 않고 코드만으로 판단한다.

패턴별로 어느 단계가 주로 막는지 나누면 다음과 같다. 리뷰 단계는 모든 패턴을 다시 확인하므로, 표에는 리뷰에서만 확실히 잡히는 패턴을 따로 표시했다.

| 패턴 | 원칙 | 작성 지침 | 편집 직후 검사 | 커밋 전 리뷰 |
| --- | --- | --- | --- | --- |
| MacGyver Class | 설계 | 만들기 전에 사용자에게 확인 | | 재확인 |
| Validate, Don't Parse | 타입 | 재확인 assert 금지 | | 재확인 |
| Load-bearing Façade | 존재 이유 | 리팩터링 후 함께 삭제 | | 호출부 검색으로 확인 |
| Paranoia-Driven Tests | 존재 이유 | 잡는 버그를 말할 수 있는 테스트만 | | 재확인 |
| Insanity-Driven Tests | 존재 이유 | 구현을 따라 하는 검사 금지 | | 재확인 |
| Sneaky Dict Side Dish | 타입 | dict 옆 통로 금지 | 타입 없는 `dict` 주석 검출 | 재확인 |
| Thesaurus-Oriented Naming | 이름 | 평범하고 정확한 이름 | | 재확인 |
| Pinching Keystrokes | 이름 | 관례 외 약어 금지 | 관례 외 import 별칭 검출 | 재확인 |
| Parsing XML with Regexes | 설계 | 파서와 표준 인코더 사용 | | 재확인 |
| Disposable Reusable | 존재 이유 | 한 번 쓰는 구성 요소 금지 | | 호출 수 검색으로 확인 |

## 스킬이 로드되고 유지되는 방식

Claude Code의 스킬은 `SKILL.md` 파일 하나로 이루어진 폴더다. 파일 맨 위의 YAML frontmatter가 스킬의 이름과 호출 조건을 정하고, 그 아래 마크다운 본문이 Claude가 따를 지침이 된다. 저장소의 `.claude/skills/<스킬 이름>/SKILL.md`에 두면 그 저장소의 세션에서 로드되고, 커밋하면 팀 전체가 같은 스킬을 쓴다. 개인용은 `~/.claude/skills/`에 둔다.

스킬로 슬롭 방지 규칙을 만들 때는 다음 동작을 알아야 한다.

| 동작 | 설계에 주는 영향 |
| --- | --- |
| 세션에는 스킬의 이름과 `description`만 들어가고, 본문은 호출될 때 로드된다 | Claude가 스스로 호출하게 하려면 `description`에 사용자가 실제로 쓰는 표현(작성, 수정, 리팩터링, 테스트)을 넣는다 |
| `disable-model-invocation: true`를 붙이면 Claude가 스스로 호출하지 못하고 `description`도 컨텍스트에 들어가지 않는다 | 사용자가 시점을 정해야 하는 리뷰 같은 작업에 쓴다 |
| 호출된 본문은 하나의 메시지로 대화에 들어가 이후 턴에도 남고, Claude Code는 파일을 다시 읽지 않는다 | 규칙을 한 번 하고 끝나는 단계가 아니라 "이 작업이 끝날 때까지" 적용되는 상시 지침으로 쓴다 |
| 대화가 압축되면 각 스킬의 가장 최근 호출에서 앞 5,000토큰만 다시 붙는다(전체 합계 25,000토큰) | 가장 중요한 규칙을 본문 앞쪽에 둔다 |
| 로드된 본문의 모든 줄은 매 턴 반복되는 토큰 비용이다 | 본문은 짧게 쓰고, 긴 참고 자료는 필요할 때만 읽는 보조 파일로 뺀다(`SKILL.md`는 500줄 이하 권장) |
| 반드시 지켜야 하는 규칙을 Claude가 건너뛰면, 공식 문서는 그 규칙을 훅으로 옮기라고 안내한다 | 기계로 판별되는 규칙은 지침이 아니라 훅 스크립트로 구현한다 |

아래 세 예시는 이 동작에 맞춰 만든 것이다. 파일 배치는 다음과 같다.

```text
.claude/skills/
├── slop-guard/
│   ├── SKILL.md
│   └── scripts/
│       └── check_slop.py
└── slop-review/
    ├── SKILL.md
    └── patterns.md
```

## 예시 1: 작성 지침 스킬 slop-guard

`slop-guard`는 코드를 작성하거나 고칠 때 Claude가 스스로 불러오는 지침 스킬이다. 본문의 열 가지 규칙은 각각 막으려는 패턴 이름을 괄호로 달아, 리뷰 스킬과 같은 용어를 쓴다.

```markdown
---
name: slop-guard
description: AI 슬롭 없이 코드를 쓰기 위한 규칙. 이 저장소에서 코드를 작성, 수정, 리팩터링하거나 테스트를 추가할 때마다 사용한다.
hooks:
  PostToolUse:
    - matcher: "Edit|Write"
      hooks:
        - type: command
          command: 'python3 "${CLAUDE_PROJECT_DIR}"/.claude/skills/slop-guard/scripts/check_slop.py'
---

# 슬롭 방지 규칙

이 작업이 끝날 때까지 모든 코드 변경에 아래 규칙을 적용한다. 괄호 안은 막으려는 패턴 이름이다.

## 쓰기 전에

1. 같은 일을 하는 함수, 클래스, 라이브러리가 저장소에 있으면 그것을 쓴다. 소켓과 락처럼 범용 부품을 묶은 새 클래스가 필요해 보이면, 만들기 전에 설계 문제가 아닌지 사용자에게 묻는다. (MacGyver Class)
2. 한 번만 쓰는 클로저, 클래스, 인터페이스는 만들지 않고 호출하는 곳에 직접 쓴다. (Disposable Reusable)
3. 정렬, 검증 같은 준비 작업의 결과를 assert로 다시 확인하지 않는다. 보장이 필요하면 타입으로 표현하고, 표현할 수 없으면 검사를 지운다. (Validate, Don't Parse)

## 쓰는 동안

4. 함수 사이에 dict로 값을 몰래 넘기지 않는다. 중요한 값이면 타입을 만들고, 아니면 넘기지 않는다. (Sneaky Dict Side Dish)
5. JSON, XML, URL, 셸 인자는 정규식이나 replace로 다루지 않고 파서와 표준 인코더를 쓴다. 그런 코드가 필요해 보이면 데이터가 왜 그 형태로 오는지부터 확인한다. (Parsing XML with Regexes)
6. 이름은 가장 평범하고 정확한 단어로 짓는다. Nexus, Conduit 대신 Connection을 쓴다. np, pd처럼 관례로 굳은 약어 외에는 줄이지 않는다. (Thesaurus-Oriented Naming, Pinching Keystrokes)

## 테스트

7. 테스트마다 그 테스트가 잡는 실제 버그를 한 문장으로 말할 수 있어야 한다. 말할 수 없으면 쓰지 않는다. (Paranoia-Driven Tests)
8. 로그 문구, 메트릭 호출, 일어날 수 없는 입력처럼 구현을 그대로 따라 하는 검사는 쓰지 않는다. (Insanity-Driven Tests)

## 지우기

9. 리팩터링 뒤에는 더 이상 필요 없어진 함수, 인자, 테스트를 함께 지운다. 남겨 두는 편이 안전해 보인다는 이유로 남기지 않는다. (Load-bearing Façade)
10. 훅이 보고한 항목은 다음 편집 전에 고친다.
```

설계상 중요한 점은 다음과 같다.

- **`description`**: 호출 조건을 사용자가 쓰는 동사로 적었다. Claude는 요청이 이 설명과 맞으면 본문을 불러온다.
- **"이 작업이 끝날 때까지"**: 본문은 한 번 대화에 들어간 뒤 다시 읽히지 않으므로, 첫 응답에만 적용되는 절차가 아니라 작업 내내 유효한 규칙으로 썼다.
- **규칙 순서**: 압축 뒤에도 앞부분이 남도록, 설계 판단에 해당하는 "쓰기 전에" 규칙을 맨 앞에 두었다.
- **`hooks`**: frontmatter에 적은 훅은 스킬이 호출될 때 등록되어, `/clear`나 `/resume`으로 대화를 떠날 때까지 유지된다. 지침 스킬이 자신의 기계적 검사를 함께 가져오는 구조다.

## 예시 2: 편집 직후 검사 훅 check_slop.py

`slop-guard`가 등록하는 PostToolUse 훅은 Claude가 `Edit`나 `Write` 도구로 파일을 고친 직후 실행된다. Claude Code는 도구 이름과 인자를 JSON으로 표준 입력에 넘기고, 스크립트는 그중 `tool_input.file_path`를 읽어 파이썬 파일만 검사한다.

```python
#!/usr/bin/env python3
"""PostToolUse 훅: 기계적으로 잡을 수 있는 슬롭 패턴을 검사한다."""
import ast
import json
import sys

CONVENTIONAL = {"np", "pd", "plt", "sns", "tf", "nx", "pl"}


def short_aliases(tree):
    for node in ast.walk(tree):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                name = alias.asname
                if name and len(name) <= 2 and name not in CONVENTIONAL:
                    yield node.lineno, f"import 별칭 '{name}': 관례로 굳은 약어가 아니면 전체 이름을 쓴다 (Pinching Keystrokes)"


def annotations(func):
    for arg in ast.walk(func.args):
        if isinstance(arg, ast.arg) and arg.annotation is not None:
            yield arg.annotation
    if func.returns is not None:
        yield func.returns


def bare_dicts(tree):
    for func in ast.walk(tree):
        if not isinstance(func, (ast.FunctionDef, ast.AsyncFunctionDef)):
            continue
        for ann in annotations(func):
            typed = {id(n.value) for n in ast.walk(ann) if isinstance(n, ast.Subscript)}
            for n in ast.walk(ann):
                if isinstance(n, ast.Name) and n.id in ("dict", "Dict") and id(n) not in typed:
                    yield n.lineno, "타입 없는 dict: 중요한 값이면 타입을 만들고 아니면 넘기지 않는다 (Sneaky Dict Side Dish)"


def main():
    event = json.load(sys.stdin)
    path = event.get("tool_input", {}).get("file_path", "")
    if not path.endswith(".py"):
        return 0
    try:
        with open(path, encoding="utf-8") as f:
            tree = ast.parse(f.read(), filename=path)
    except SyntaxError:
        return 0  # 문법 오류는 다른 도구에 맡긴다
    findings = sorted(set((*short_aliases(tree), *bare_dicts(tree))))
    for line, message in findings:
        print(f"{path}:{line}: {message}", file=sys.stderr)
    return 2 if findings else 0


if __name__ == "__main__":
    sys.exit(main())
```

스크립트는 파이썬 표준 라이브러리 `ast`로 파일의 구문 트리를 만들고 두 가지를 찾는다.

- **관례가 아닌 짧은 import 별칭**: 두 글자 이하이면서 `np`, `pd` 같은 관례 목록에 없는 별칭(Pinching Keystrokes)
- **타입 인자 없는 `dict` 주석**: 함수 인자나 반환값 주석에 키와 값의 타입을 지정하지 않은 `dict`가 들어 있는 경우(Sneaky Dict Side Dish)

찾은 항목이 있으면 표준 에러에 출력하고 종료 코드 2로 끝난다. PostToolUse 단계에서는 도구가 이미 실행되었으므로 편집을 되돌리지는 못하지만, 종료 코드 2의 표준 에러는 Claude에게 전달된다. 종료 코드 0으로 끝나면 표준 에러는 Claude에게 보이지 않는다. 다음은 `import json as j`와 `options: dict` 인자, `-> (bool, dict)` 반환 주석이 들어간 `retry.py`를 검사한 실제 출력이다.

```text
retry.py:1: import 별칭 'j': 관례로 굳은 약어가 아니면 전체 이름을 쓴다 (Pinching Keystrokes)
retry.py:4: 타입 없는 dict: 중요한 값이면 타입을 만들고 아니면 넘기지 않는다 (Sneaky Dict Side Dish)
```

이 훅에는 다음 범위의 한계가 있다.

- **등록 시점**: 스킬 frontmatter의 훅은 `slop-guard`가 호출된 뒤에만 동작한다. 스킬 호출과 상관없이 항상 돌려야 하면 같은 훅을 `.claude/settings.json`의 `hooks.PostToolUse`에 등록한다.
- **검사 대상**: `Edit|Write` 매처는 Claude의 파일 편집 도구에만 반응한다. `Bash` 명령이나 다른 프로세스가 파일을 바꾼 경우는 검사하지 않는다.
- **검출 범위**: 파이썬 파일의 두 가지 신호만 본다. 문자열로 쓴 타입 주석이나 다른 언어는 검사하지 않으며, 범위를 넓히려면 mypy의 `disallow_any_generics`처럼 같은 신호를 잡는 타입 검사기나 린터를 훅에서 호출하는 방식으로 확장한다.

## 예시 3: 커밋 전 리뷰 스킬 slop-review

`slop-review`는 사용자가 `/slop-review`를 입력했을 때만 실행되는 리뷰 스킬이다. 변경 사항을 별도의 서브에이전트에서 검토하고 보고서만 돌려준다.

```markdown
---
name: slop-review
description: 현재 변경 사항에서 AI 슬롭 패턴을 찾아 확인된 항목만 처방과 함께 보고한다.
disable-model-invocation: true
context: fork
agent: Explore
background: false
allowed-tools: Bash(git diff *) Bash(git status *)
---

## 변경 사항

- diff: !`git diff HEAD`
- 새 파일 포함 상태: !`git status --porcelain`

## 할 일

위 변경에서 추가되거나 바뀐 코드만 검토한다. 판단 기준은 이 스킬 폴더의 patterns.md에 있는 10가지 패턴의 신호와 처방이다. 상태 목록에서 ??로 표시된 새 파일은 직접 읽는다.

1. 신호가 보이면 주변 코드와 호출부를 읽어 실제로 해당하는지 확인한다. 예를 들어 Load-bearing Façade와 Disposable Reusable은 그 함수나 클래스를 부르는 곳을 검색해 호출 수를 센다.
2. 확인된 것만 보고한다. 한 줄에 하나씩 다음 형식으로 쓴다.
   파일:줄 | 패턴 이름 | 근거 한 문장 | 처방 한 문장
3. 위험도 순서(시한폭탄, 위험, 사소함)로 정렬한다.
4. 해당 사항이 없으면 "슬롭 없음"이라고만 쓴다.
```

frontmatter의 각 필드는 다음 역할을 한다.

| 필드 | 역할 |
| --- | --- |
| `disable-model-invocation: true` | Claude가 스스로 리뷰를 시작하지 않게 하고, 평소에는 `description`도 컨텍스트에 넣지 않는다 |
| `context: fork` | 스킬 본문을 프롬프트로 삼는 새 서브에이전트에서 실행한다. 서브에이전트는 메인 대화의 기록을 보지 않는다 |
| `agent: Explore` | 편집 도구가 없는 읽기 전용 Explore 에이전트를 쓴다. CLAUDE.md 없이 시작하므로 필요한 내용은 모두 본문에 넣는다 |
| `background: false` | 리뷰 결과를 호출한 턴 안에서 기다려 받는다 |
| `allowed-tools` | 본문의 `git diff`, `git status` 명령을 미리 허용한다. 자동 모드가 아닐 때 허용되지 않은 주입 명령이 있으면 스킬 호출이 중단된다 |

본문의 `` !`git diff HEAD` ``는 동적 컨텍스트 주입 문법이다. Claude Code가 스킬을 보내기 전에 명령을 실행하고, 그 자리를 출력으로 바꾼다. 서브에이전트는 명령이 아니라 실제 diff를 받는다. `git diff`는 아직 추적하지 않는 새 파일을 보여 주지 않으므로, `git status --porcelain`으로 새 파일 목록도 함께 넣었다.

판단 기준은 같은 폴더의 `patterns.md`에 둔다. 본문에서는 파일 이름만 언급하고, 서브에이전트가 리뷰할 때 그 파일을 읽는다.

```markdown
# 슬롭 패턴: 신호와 처방

| 패턴 | 위험도 | 신호 | 처방 |
| --- | --- | --- | --- |
| MacGyver Class | 시한폭탄 | 소켓, 락, 큐 같은 범용 부품 두세 개를 필드로 묶었을 뿐 고유한 책임이 없는 새 클래스 | 기존 구현을 쓰거나 설계를 고친다. 꼭 필요하면 별도 PR로 분리한다 |
| Sneaky Dict Side Dish | 시한폭탄 | 타입 없는 dict 인자나 반환값, 튜플 끝에 붙은 dict | 중요한 값이면 타입을 만들고, 아니면 지운다 |
| Paranoia-Driven Tests | 위험 | 일어날 수 없는 결과를 확인하는 assert, 무관한 문자열의 not in 검사 | 잡는 버그가 없으면 지운다 |
| Insanity-Driven Tests | 위험 | 로그 문구, 메트릭 값처럼 구현을 한 줄씩 따라 하는 assert | 지운다 |
| Thesaurus-Oriented Naming | 위험 | Coupler, Junction, Nexus, Conduit 같은 유의어, 대비되는 짝이 없는 수식어 | 가장 평범하고 정확한 이름으로 바꾼다 |
| Parsing XML with Regexes | 위험 | 정규식으로 JSON, XML, HTML에서 값을 뽑는 코드, replace를 겹친 이스케이프 | 파서와 표준 인코더를 쓰고, 그런 코드가 필요해진 원인을 고친다 |
| Disposable Reusable | 위험 | 한 곳에서만 쓰는 클로저, 클래스, 메서드 하나짜리 인터페이스 | 호출하는 곳에 직접 쓴다 |
| Validate, Don't Parse | 사소함 | 값을 만들거나 바꾼 직후 같은 성질을 다시 확인하는 assert나 검증 함수 | 검사를 지우거나 보장을 타입으로 표현한다 |
| Load-bearing Façade | 사소함 | 리팩터링 뒤에도 남은 단계나 헬퍼, 호출부가 테스트와 퍼사드뿐인 함수 | 호출부를 확인하고 함께 지운다 |
| Pinching Keystrokes | 사소함 | 관례가 아닌 import 별칭, 한두 글자 변수명 | 전체 이름을 쓴다 |
```

보고서는 본문에 정한 대로 한 줄에 하나씩, 위험도 순서로 나온다. 출력 형식의 예는 다음과 같다.

```text
src/net/lockable_socket.py:3 | MacGyver Class | 소켓과 락만 필드로 묶은 클래스이고 호출부는 client.py 한 곳이다 | 기존 연결 풀을 쓰고 클래스를 지운다
tests/test_request.py:12 | Insanity-Driven Tests | 로그 문구와 메트릭 값을 그대로 확인하는 assert다 | 두 assert를 지운다
src/retry.py:20 | Disposable Reusable | 한 곳에서만 호출되는 클로저 make_delay다 | 호출하는 곳에 직접 쓴다
```

## 적용 흐름

한 세션 안에서 `slop-guard` 스킬, `check_slop.py` 훅, `slop-review` 스킬은 작성 지침 호출, 편집 직후 검사, 커밋 전 리뷰 순서로 동작한다. 그림 2는 그 순서를 나타낸 것이다.

![사용자, Claude 메인 대화, 훅 check_slop.py, Explore 서브에이전트의 네 개 세로줄로 된 시퀀스 다이어그램이다. 세션 시작 시 스킬 목록에 name과 description만 들어간다. 사용자가 재시도 기능 추가를 요청하면 Claude가 slop-guard를 호출해 본문이 대화에 들어가고 PostToolUse 훅이 등록된다. Claude가 retry.py를 Write하면 훅이 exit 2와 import 별칭 j에 대한 stderr를 돌려주고, Claude는 지적 사항을 고쳐 다시 Write한다. 사용자가 /slop-review를 입력하면 Claude가 git diff 결과가 채워진 스킬 본문을 대화 기록 없이 Explore 서브에이전트에 넘기고, 서브에이전트는 patterns.md를 읽고 호출부를 검색해 확인한 뒤 파일:줄, 패턴, 근거, 처방 형식의 결과를 돌려준다. Claude는 리뷰 결과를 사용자에게 전달한다](./assets/ai-slop-prevention-skills-flow.svg)
*그림 2. 한 세션에서 slop-guard, check_slop.py, slop-review가 동작하는 순서*

1. **세션 시작**: 두 스킬 중 `slop-guard`의 이름과 `description`만 스킬 목록에 들어간다. `slop-review`는 `disable-model-invocation: true`이므로 설명도 들어가지 않는다.
2. **코드 작성 요청**: 사용자가 기능 추가를 요청하면 Claude가 요청이 `slop-guard`의 설명과 맞는다고 판단해 스킬을 호출한다. 본문의 규칙이 대화에 들어가고, frontmatter의 PostToolUse 훅이 등록된다.
3. **편집과 검사**: Claude가 파일을 쓸 때마다 `check_slop.py`가 실행된다. 지적 사항이 있으면 종료 코드 2와 함께 표준 에러가 Claude에게 전달되고, Claude는 규칙 10에 따라 다음 편집 전에 이를 고친다.
4. **커밋 전 리뷰**: 사용자가 `/slop-review`를 입력하면 `git diff`와 `git status` 결과가 본문에 채워지고, Explore 서브에이전트가 그 본문만 받아 리뷰한다. 서브에이전트는 `patterns.md`를 읽고 호출부를 검색해 확인된 항목만 보고한다.
5. **반영**: 리뷰 결과는 메인 대화로 돌아온다. 무엇을 고칠지는 사용자가 결과를 보고 정한다.

## 정리

라비드의 처방은 "존재 이유를 증명한다", "보장은 타입에 담는다", "증상 대신 설계를 고친다", "이름은 읽는 사람 기준으로 짓는다"의 네 원칙으로 모인다. 판단이 필요한 원칙은 작성 지침으로, 기계로 판별되는 신호는 훅으로, 여러 파일을 봐야 하는 패턴은 별도 컨텍스트의 리뷰로 나누어 막는다.

| 구성 요소 | 파일 | 동작 시점 | 주로 막는 패턴 | 한계 |
| --- | --- | --- | --- | --- |
| 작성 지침 | `slop-guard/SKILL.md` | 코드 작성·수정 요청 시 Claude가 호출 | MacGyver Class, Validate Don't Parse, 테스트 패턴, 이름 패턴, Parsing XML with Regexes | 지침이므로 건너뛸 수 있음 |
| 편집 직후 검사 | `slop-guard/scripts/check_slop.py` | `slop-guard` 호출 뒤 `Edit`·`Write`마다 | Sneaky Dict Side Dish, Pinching Keystrokes | 파이썬의 기계적 신호 두 가지만 검사 |
| 커밋 전 리뷰 | `slop-review/SKILL.md`, `patterns.md` | 사용자가 `/slop-review` 입력 시 | Load-bearing Façade, Disposable Reusable, 전체 재확인 | 보고만 하고 고치지 않음 |

Claude Code의 스킬은 여러 AI 도구가 함께 쓰는 Agent Skills 공개 표준을 따른다. 다만 claude.ai 업로드나 Skills API처럼 Claude Code 밖에서는 frontmatter에 `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`만 쓸 수 있다. 이 글의 `hooks`, `disable-model-invocation`, `context`, `agent`, `background`와 `` !`명령` `` 주입은 Claude Code 확장 기능이므로, 다른 도구로 옮길 때는 `slop-guard`의 규칙 본문과 `patterns.md`만 그대로 쓸 수 있다.
