---
name: fetch-source
description: Use when writing a Blog_Contents post (tech/trends/essays) that references a source URL — an article, repo, doc, or discussion thread — that must be read in full before writing, including when a first WebFetch comes back empty or JS-only.
---

# fetch-source — 원문 수집

URL을 받으면 아래 순서로 실제 본문을 확보한다. **읽지 못한 내용을 추측으로
채우지 않는다.**

## 순서

1. **WebFetch**로 먼저 읽는다. 다음과 같으면 자바스크립트로 그리는 사이트로
   보고 2단계로 넘어간다.
   - 본문이 비었거나 "Enable JavaScript" 같은 안내만 나온다.
   - 빈 `<div id="root">`나 로딩 문구만 있다.
   - 제목은 있는데 핵심 내용이 빠져 있다.

2. **Playwright**로 렌더링한 뒤 읽는다.
   - `mcp__playwright__*` 도구(브라우저 MCP)가 연결되어 있으면 그것을 쓴다:
     `browser_navigate`로 이동한 뒤 `browser_snapshot`이나 텍스트 추출로 읽는다.
   - MCP가 없으면 Node 스크립트로 직접 실행한다. `npx -y playwright install
     chromium`으로 설치 여부를 확인한다(이미 설치돼 있으면 즉시 끝난다).
     headless chromium, `waitUntil: "networkidle"`, 타임아웃 30~60초. lazy
     load가 있으면 끝까지 스크롤한 뒤 `article`/`main`/`body`의 텍스트와
     제목·메타 정보를 추출한다.
   - Python이 필요하면 `pip install playwright` → PEP 668 오류가 나면 레포
     밖 가상환경에 설치(`--break-system-packages`는 마지막 수단) →
     `python -m playwright install chromium`(리눅스 의존성이 없다고 나오면
     `install-deps`, sudo가 필요하면 멈추고 알린다).
   - 스크립트와 추출 결과는 레포 밖(세션 스크래치패드 또는 `/tmp`)에 둔다.
     레포에 커밋하지 않는다.

3. **우회 경로**로 같은 내용을 구한다.
   - GitHub 프로젝트: `gh repo view`, `gh api repos/<owner>/<repo>/readme`,
     raw README, releases, docs 폴더의 markdown 원본.
   - 문서 사이트: 같은 내용의 GitHub 원본 markdown, sitemap.
   - 댓글·반응: Hacker News는 `hn.algolia.com/api`, Reddit은 URL 끝에 `.json`.

4. 그래도 안 되면(로그인 벽, 봇 차단, 유료 구독벽) **우회하지 않는다.** 무엇을
   시도했고 어디서 막혔는지 보고하고, 본문을 붙여 넣어 달라고 요청한다.

## 규칙

- 로그인, 페이월, 캡차를 우회하지 않는다.
- 수집한 원문은 요약·설명에만 쓴다. 긴 문장을 그대로 옮기지 않고, 인용은
  짧게 하고 출처를 밝힌다.
- 원문을 어떤 방법(WebFetch / Playwright / 우회 경로)으로 읽었는지 한 줄로
  보고한다.
