---
name: write-trends
description: Use when writing a trends-section Blog_Contents post that introduces a project, tool, service, or development — what it is and what it can do, without opinion or hearsay phrasing — covers structure, fact-checking, path, and the trends-specific self-check.
---

# write-trends — 소개형, 의견 금지

**목적**: 독자가 "이게 무엇이고, 무엇을 할 수 있고, 어떻게 써 보는지"를 바로
알게 한다.

## 금지 사항

- **전달·인용 형식 금지**: "작성자가 ~라고 소개했다", "개발자는 ~라고
  설명한다", "README에 따르면 ~라고 한다"처럼 남의 말을 옮기는 문장을 쓰지
  않는다. 대상을 주어로 사실을 직접 서술한다.
  - 나쁨: "개발자는 이 도구가 빌드 시간을 줄여준다고 소개했다."
  - 좋음: "X는 증분 캐시로 빌드 시간을 줄이는 빌드 도구다."
- 1인칭 의견, 감상, 평가는 쓰지 않는다. "혁신적", "게임 체인저" 같은 홍보
  문구도 옮기지 않는다.
- 예외: 검증되지 않은 성능 수치나 벤치마크는 "공식 벤치마크 기준"처럼 범위를
  짧게 붙인다.

## 구조

권장 구조(소제목은 바꿔도 된다):

1. 개요: 한두 문장 정의, 어떤 문제를 해결하는지
2. 주요 기능·특징
3. 구조·동작 방식 (필요할 때만, 간단히, 구조도 1장 정도 —
   [blog-media](../blog-media/SKILL.md) 참고)
4. 사용법 (필요할 때만, **간단히**): 설치 명령과 최소 예시 1~2개. 공식 문서
   기준으로 쓰고, 기준이 된 버전을 적는다.
5. 정리: 기본 정보 표(저장소, 라이선스, 언어·플랫폼, 확인한 버전과 날짜).
   비슷한 도구와의 비교는 필요할 때만, 사실 위주로 쓴다.

## 사실 확인

- 버전, 라이선스, 지원 플랫폼, 설치 명령은 [fetch-source](../fetch-source/SKILL.md)로
  공식 저장소나 문서에서 직접 확인한다. 확인하지 못한 것은 쓰지 않거나
  물어본다.
- 사용법 명령을 직접 실행해 보는 것은 요청받았을 때만, 레포 밖 임시 폴더에서
  한다.
- 공식 저장소나 사이트는 글 앞부분이나 정리 부분에서 링크 카드로 소개해도
  된다(```link 문법, [blog-media](../blog-media/SKILL.md) 참고).

## 경로

`contents/trends/<하위폴더>/<slug>.md`. 새 하위 폴더면 `_category.md`도
만든다. `related`는 쓰지 않는다.

## self-check (trends 전용, §3 공통 규칙에 더해)

- `##` 소제목이 3개 이상인가
- `related` 필드를 쓰지 않았는가
- "~라고 소개했다/설명한다/한다" 같은 전달·인용 문장이 없는가
- 1인칭 의견, 감상, 홍보 문구가 없는가
- 버전·라이선스·플랫폼·설치 명령을 공식 소스에서 직접 확인했는가
