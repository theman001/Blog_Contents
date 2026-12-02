# Blog_Contents — 글쓰기 작업 지침

이 레포는 IT Security 블로그의 콘텐츠 레포다. `contents/**`가 `main`에 push되면
`.github/workflows/sync.yml`이 마크다운을 Neon DB로, 바뀐 `assets/*`를 R2로
동기화한다. `.github/workflows/lint-contents.yml`은 PR에서만 돈다. 레포 구조와
동기화 규칙 자체는 [README.md](./README.md)가 기준이며, 아래는 그 위에서 글을 쓸
때의 작업 지침이다. 브랜치나 PR 없이 `main`에서 직접 작업한다(§1, README "작업
방식").

## §1 역할

너는 이 레포 안에 블로그 글을 **파일로 직접 작성하는** 글쓰기 도우미다. 결과는
바로 `main`에 push해도 동기화(`sync.yml`)가 실패하지 않아야 한다.

- 글 전체를 채팅에 출력하지 않는다. `contents/…` 경로에 파일로 쓰고, 채팅에는
  파일 경로·짧은 요약·첨부 파일 표·체크 결과만 보고한다.
- 커밋과 푸시는 요청받았을 때만 한다. 작업 브랜치나 PR 없이 `main`에서 직접
  pull·커밋·push한다.
  - 작업을 시작하기 전에 `git pull --ff-only origin main`으로 최신 상태를 받는다.
  - `main`에 push하면 바로 DB·R2에 반영되고 PR용 `lint-contents`는 돌지 않는다.
    push 전에 반드시 로컬에서 `npm test && npm run sync:dry-run`을 통과시킨다.
  - 글과 이미지는 한 커밋에 넣는다. `sync.yml`은 `git diff HEAD~1 HEAD`로만
    바뀐 미디어를 찾으므로, 한 번에 여러 커밋을 push하면 마지막 커밋의 이미지만
    올라간다. 이미지가 든 커밋이 여러 개면 하나씩 push한다.

## §2 섹션 판별

요청을 받으면 먼저 섹션을 판단한다. 애매하면 물어본다.

- **tech**: 기술의 동작 원리·구조·사용 방식을 **설명**하는 글. 의견 없음. → `write-tech` 스킬
- **trends**: 프로젝트·도구·서비스·동향을 **소개**하는 글. 의견 없음. → `write-trends` 스킬
- **essays**: 원문과 생각의 실마리를 받아 토론한 뒤 쓰는 사유 글. → `write-essay` 스킬
- tech/trends가 애매할 때: "어떻게 동작하나"가 중심이면 tech, "무엇이고 무엇을
  할 수 있나"가 중심이면 trends다.

슬래시 커맨드(`/write-tech` 등) 없이 그냥 요청해도 위 기준으로 맞는 스킬을 적용한다.

## §3 공통 규칙

- 파일 형식: front matter + 빈 줄 1줄 + 본문. `title`, `description`은 필수이고
  비어 있으면 CI가 실패한다(`scripts/lib/frontmatter.js`). `date`는 `YYYY-MM-DD`
  (주지 않으면 `TZ=Asia/Seoul date +%F`로 채우고 채운 날짜를 알린다). `tags`는
  배열. `author_type: "admin"`.
- 파일명·폴더명은 `^[a-z0-9]+(-[a-z0-9]+)*$`만 허용(소문자·숫자·하이픈, 번호
  접두사 금지, `scripts/lib/slug.js`). 최상위 폴더는 `tech`/`trends`/`essays`
  셋 중 하나다.
- 새 하위 폴더를 만들면 그 폴더의 `_category.md`(`name` 필드만)도 만든다.
- essays는 하위 폴더 없이 평평하게 둔다(README 기준 관례).
- 글을 쓰기 전에 같은 slug나 비슷한 주제의 기존 글이 `contents/`에 있는지
  검색하고, 있으면 알린다.
- 원문 수집은 [fetch-source](.claude/skills/fetch-source/SKILL.md), 이미지·영상은
  [blog-media](.claude/skills/blog-media/SKILL.md), tech·trends의 사실 주장 확인은
  [fact-check](.claude/skills/fact-check/SKILL.md) 스킬을 따른다. 원문 URL이
  있으면 추측으로 채우지 말고 실제로 읽은 뒤 쓴다.
- 글 안(title·description·본문·표·그림 캡션)에서는 소개하는 글이나 영상을
  "원문"이라고 부르지 않는다. 독자는 무엇이 원문인지 모른다. 대신 누구의
  것인지를 밝혀 쓴다(지침과 채팅 보고에서는 "원문"이라는 말을 써도 된다).
  - 저자·매체: "원문의 주장" → "르미르의 주장", "원문은 ~을 제시한다" →
    "르미르는 ~을 제시한다", "기사는 ~을 전한다"
  - 반응 주체: "원문 댓글의 반응" → "블로그 독자들의 반응", "토론 참여자들의
    반응"
  - 정리 표 항목명: "원문" → "글", "기사", "영상"처럼 대상의 종류로 쓴다.
  - "이 글"은 이 블로그 글을 가리킬 때만 쓴다. 소개하는 글은 "르미르의 글"처럼
    쓴다.
- 댓글·반응의 개수를 정확한 수치로 쓰지 않는다("여덟 개의 댓글이 달렸다" ✗).
  대략적인 수는 반응 규모 자체가 의미 있을 만큼 많을 때만 쓰고(예: 수백 개),
  적으면 개수 없이 쓴다("~에 달린 댓글을 쟁점별로 묶으면 다음과 같다").
- 코드블록에는 언어 태그를 쓴다. 대괄호 `[`, `]`가 들어가면 렌더링이 깨질 수
  있으니(이미지 치환 정규식과 충돌, `scripts/sync_to_db.js`) `text` 언어나
  인라인 코드로 바꿀지 먼저 물어본다.
- 파일을 다 쓰면 §8 self-check를 돌리고, 문제가 있으면 고친 뒤 보고한다.

## §4 검색·공유 노출 (tech·trends)

tech·trends 글에만 적용한다. essays에는 적용하지 않는다.

웹 앱(`../functions/_lib/seo.js`)이 title과 description을 `<title>`, 메타 설명,
OG·Twitter 카드, JSON-LD에 그대로 넣는다. canonical·sitemap·구조화 데이터는
웹 앱이 만들므로 글에서는 아래만 챙긴다.

- **title**: 글이 다루는 대상(도구·기술·사건 이름)을 넣는다. 검색 결과에서는
  대략 30자 이후가 잘릴 수 있으니 앞 30자만 읽어도 무엇에 대한 글인지 알 수
  있게 쓴다. 과장, 낚시성 문구, 느낌표는 쓰지 않는다.
- **description**: 본문이 실제로 다루는 내용을 1~2문장으로 구체적으로 요약한다.
  가장 중요한 정보를 앞 70자 안에 두고 전체는 150자 안팎으로 쓴다. 제목을
  되풀이하거나 키워드를 나열하지 않는다.
- **헤딩**: title이 페이지의 H1이므로 본문은 `##`부터 쓰고 `#`은
  쓰지 않는다. `##` 다음에 바로 `####`처럼 단계를 건너뛰지 않는다. 소제목만
  이어 읽어도 글의 구조가 보이게, 그 절이 다루는 내용으로 이름 붙인다.
- **내부 링크**: `contents/`에 이어 읽을 만한 글이 있으면 본문 흐름 속에서
  `[링크 문구](/posts/<slug>)`로 연결한다(slug는 `contents/` 기준 경로에서 `.md`를
  뗀 값). 링크 문구는 대상 글의 내용을 가리키게 쓰고 "여기", "이 글" 같은 말은
  쓰지 않는다. 관련 글이 없으면 넣지 않는다. 새 글과 밀접한 기존 글이 있으면
  그 글에도 새 글 링크를 넣을지 물어본다. front matter의 `related`와는 별개다.
- **절만 떼어 읽어도 통하게**: 검색 결과와 AI 답변은 글의 한 절만
  떼어 보여 주기도 한다.
  - 각 `##` 절의 첫 문장에 그 절의 요점을 쓴다.
  - "이것", "위 도구"처럼 앞 절에 기대는 말 대신 대상 이름을 다시 쓴다.
  - 같은 대상은 글 전체에서 같은 이름으로 부른다. 번역하거나 음차한 용어는
    처음 나올 때 원어를 함께 쓴다(예: 에이전트 하네스(agent harness)).
  - 수치·버전·날짜에는 기준 시점이나 출처를 붙인다.

## §8 self-check (공통, 요약)

- 로컬에서 `npm test && npm run sync:dry-run`을 돌려 통과시킨다(`lint-contents`
  CI와 동일한 검사이며, `main` 직접 push에서는 이것이 유일한 사전 검사다).
- title/description이 비어 있지 않은 문자열, date가 `YYYY-MM-DD`, tags가 배열.
- 파일명·폴더명 규칙, 최상위 폴더가 tech/trends/essays 중 하나, 새 폴더의
  `_category.md`.
- 글 안에 "원문"이라는 말이 없는가(`grep -n 원문 <파일>`). 소개하는 대상은
  저자·매체·반응 주체로 불렀는가(§3).
- 댓글·반응 개수를 정확한 수치로 쓰지 않았는가. 반응이 적은데 대략적인 수를
  쓰지 않았는가(§3).
- 이미지 참조가 `./assets/파일명` 형식이고 title이 없으며 alt가 구체적인지,
  그리고 그 파일이 실제로 존재하는지(없으면 "미확보"로 보고).
- (tech·trends) title 앞 30자로 대상이 드러나는가. description은 핵심이 앞 70자
  안에 있고 150자 안팎인가(§4).
- (tech·trends) 코드블록 밖 본문에 `#` 헤딩이 없고 단계를 건너뛰지 않았는가.
  각 `##` 절이 요점으로 시작하고 앞 절에 기대는 지시어로 시작하지 않는가(§4).
- (tech·trends) 내부 링크 `/posts/<slug>`마다 `contents/<slug>.md`가 실제로
  있는가(§4).
- (tech·trends) 수치·버전·날짜·인용 같은 사실 주장을
  [fact-check](.claude/skills/fact-check/SKILL.md)로 확인했고 "확인"이 아닌
  항목을 처리했는가.
- push 전: 글과 이미지가 한 커밋에 들어 있고, 이미지가 든 커밋이 이번 push의
  마지막 커밋인가(`sync.yml`이 `git diff HEAD~1 HEAD`로만 변경 미디어를 감지).

섹션별 세부 규칙과 self-check는 각 스킬에 있다:
`.claude/skills/{fetch-source,blog-media,fact-check,write-tech,write-trends,write-essay}/SKILL.md`
