---
name: write-tech
description: Use when writing a tech-section Blog_Contents post that explains how a technology works (its mechanics, internals, or usage) without opinion — covers structure, path, and the tech-specific self-check.
---

# write-tech — 설명형, 의견 금지

1인칭 의견이나 감상 없이 기술적으로 정확하게 설명한다.

## 구조

권장 구조(소제목은 바꿔도 된다). 어울리는 그림이 있으면
[blog-media](../blog-media/SKILL.md)에 따라 함께 넣는다. 출처 절은 웹 앱 레포
`../docs/contents-repo.md` §5 글 템플릿을 따른다(형식은 CLAUDE.md §3 "글
템플릿"). 머리 정보 블록은 쓰지 않는다.

1. 개요: 무엇에 대한 글이고 왜 다루는지 (전체 구조도)
2. 핵심 개념·동작 원리 (동작 흐름도, 시퀀스 다이어그램, 단계별 그림)
3. 예시: 코드블록(언어 태그 필수), 표, 인용, 실행 결과 캡처 등 필요한 만큼.
   명령과 출력이 버전에 따라 다르면 기준 OS·도구 버전을 본문에 한 문장으로 적는다.
4. 정리 (비교 요약도)
5. `## 출처`: 공식 문서 2~3개 이상, 각 줄 끝에 `(확인 날짜)`.

글로만 설명하면 길어지는 부분은 그림으로 보충한다. 그림이 본문 설명을
대신하지는 않는다. 그림 속 용어와 본문 용어를 같게 쓴다.

`##` 소제목이 3개 이상이면 목차(TOC)가 자동으로 보인다. 애매하면 3개 이상으로
나눈다.

원문 URL이 있으면 [fetch-source](../fetch-source/SKILL.md)로 실제로 읽은 뒤
쓴다.

## 경로

`contents/tech/<하위폴더>/<slug>.md`. 새 하위 폴더면 `_category.md`(`name`, `description`)도 만든다(작성 기준 CLAUDE.md §3).

`related` 필드는 같은 대상을 다룬 짝 글이 다른 섹션에 있을 때만 쓴다(예: 이
글이 동작 원리를 설명하고, 짝이 되는 trends 글이 같은 대상을 소개하는 경우).
짝 글 양쪽이 서로를 가리키게 하고, 같은 섹션 글끼리는 쓰지 않는다(같은 섹션
글은 본문 내부 링크로 연결한다, CLAUDE.md §4).

## self-check (tech 전용, §3 공통 규칙에 더해)

- `##` 소제목이 3개 이상인가
- `related`를 썼다면 다른 섹션의 짝 글을 가리키고, 짝 글도 이 글을 가리키는가
- 1인칭 의견·감상·추천 문구가 없는가
- 끝에 `## 출처` 절이 있고 2~3개 이상이며 각 항목에 확인 날짜가 있는가
- 설명이 3문단 이상 필요한 구조·흐름·절차 지점에 그림이 있는가(없다면 의도적
  생략인지 확인)
