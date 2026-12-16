---
title: "CSS Wrapped 2026: 올해 Chrome에 들어온 CSS·HTML 기능 33가지"
description: "Chrome DevRel 팀이 정리한 CSS Wrapped 2026의 기능 33개를 다섯 영역별로 소개하고, 기능마다 Chrome 버전과 지원 여부를 확인하는 방법을 정리한다."
date: 2026-12-16
tags: ["css", "chrome", "web-platform", "html", "frontend", "ui"]
author_type: "admin"
---

## 개요

**CSS Wrapped 2026**은 Chrome DevRel 팀이 2026년에 Chrome에 들어온 웹 UI 기능을 모아 소개하는 연말 정리 페이지다. 기능 33개를 다섯 영역으로 나누고, 기능마다 코드 예제와 데모, MDN·명세 링크를 붙였다. 2023년부터 해마다 이어진 시리즈이며, 2026년판 필자는 Bramus, Barry Pollard, Jeremy Wagner로 표기돼 있다.

```link
url: https://chrome.dev/css-wrapped-2026/
```

연말 결산 영상이 한 해의 하이라이트를 묶어 보여 주듯, 이 페이지는 한 해 동안 흩어져 나온 기능을 한 줄로 꿰어 준다. 다만 영상은 지나간 일을 보여 주지만 이 페이지의 기능은 브라우저마다 지원 시점이 달라서, 지금 프로젝트에 넣어도 되는지는 항목별로 따로 확인해야 한다. 그래서 이 글은 33개 기능을 영역별 표로 정리하고, 마지막에 지원 여부를 확인하는 방법을 모았다.

> **핵심 요약**
> - CSS Wrapped 2026은 Chrome DevRel 팀이 2026년에 Chrome에 들어온 CSS·HTML·JavaScript API 기능 33개를 다섯 영역으로 묶어 소개한 페이지다.
> - 기능 대부분은 Chrome 144~158에서 도입됐고, 페이지는 스크롤 방향 감지, 글자 크기 맞춤, 구간 하이라이트처럼 자바스크립트 계산이 필요하던 일을 CSS·HTML 선언으로 옮기는 기능을 여럿 포함한다.
> - `contrast-color()`, 미디어 요소 상태 의사 클래스 등 일부는 다른 브라우저에도 들어와 Baseline에 올랐고, 나머지는 Chrome 중심이라 `@supports`와 폴리필로 지원 여부를 확인해야 한다.
> - 2026년 12월 16일 기준 페이지에 표시된 가장 높은 Chrome 버전은 158(미디어 요소 상태 의사 클래스)이다.

## 구성과 읽는 법

CSS Wrapped 2026은 기능을 다음 다섯 영역으로 나눈다. 아래 절은 같은 순서를 따른다.

| 영역 | 기능 수 | 다루는 범위 |
| --- | --- | --- |
| 기본 UI 부품 | 2 | 폼 컨트롤과 키보드 이동 같은 UI의 기초 부품 |
| 동적 상호작용 | 11 | 스크롤 연동, 뷰 전환, 탐색 상태 선택자 |
| 레이아웃과 타이포그래피 | 11 | 다단, 갭 장식, 글자 맞춤, 색, 박스 모델 |
| CSS 생산성 | 6 | 기능 감지, 캐스케이드 제어, 난수, 입력창 범위 |
| 차세대 API | 3 | HTML 스트리밍·삽입, 캔버스 안의 HTML |

버전 열의 "미표기"는 페이지가 Chrome 버전을 적지 않은 항목이다. 이 중 `border-shape`, `frame-sizing`, `random()`은 MDN 브라우저 호환성 데이터(browser-compat-data)에서 Chrome 버전을 따로 확인해 "MDN 기준"으로 적었다. `contrast-color()`와 `alpha()`의 MDN 데이터는 이번에 읽지 못해 페이지의 표기를 그대로 썼다.

## 기본 UI 부품

기본 UI 부품 영역은 자바스크립트로 직접 짜던 키보드 이동과 폼 컨트롤 꾸미기를 마크업과 CSS로 옮기는 기능 두 개로 이뤄진다.

| 기능 | Chrome 버전 | 하는 일 |
| --- | --- | --- |
| `focusgroup` 속성 | 미표기 | 툴바·탭 목록·메뉴 같은 묶음에서 방향키로 항목 사이를 이동하는 "roving tabindex"를 선언만으로 만든다 |
| 커스터마이징 가능한 select 리스트박스 | 미표기 | `appearance: base-select`가 `<select multiple>`과 `<select size="N">`(N>1)에도 적용된다 |

`focusgroup`은 툴바 전체를 탭 정류장 하나로 만든다. 사용자는 Tab 키로 툴바에 들어간 뒤 방향키로 버튼을 옮기고, 다시 Tab을 누르면 툴바를 벗어난다. 종류는 `toolbar`, `tablist`, `radiogroup`, `listbox`, `menu`, `menubar`이고 `inline`, `block`, `wrap`, `nowrap`, `nomemory` 같은 수식어를 붙일 수 있다.

```html
<div focusgroup="toolbar wrap" aria-label="텍스트 서식">
  <button>굵게</button>
  <button>기울임</button>
  <button>밑줄</button>
</div>
```

기존 방식은 버튼마다 `tabindex`를 바꾸는 스크립트를 직접 써야 했다. `focusgroup`은 이 스크립트를 브라우저가 대신하는 것이고, 접근성 이름(`aria-label`)은 여전히 개발자가 붙여야 한다. 지원하지 않는 브라우저를 위해 Microsoft가 폴리필을 공개했고, 지원 여부는 `'focusGroup' in HTMLElement.prototype`으로 감지한다.

## 동적 상호작용

동적 상호작용 영역의 기능 11개는 스크롤 위치·방향을 CSS가 직접 읽게 하거나, 화면 전환의 범위를 좁히는 쪽이 많다.

| 기능 | Chrome 버전 | 하는 일 |
| --- | --- | --- |
| 스크롤 불가 컨테이너의 `overscroll-behavior` | 144 | 넘치지 않는 컨테이너에서도 스크롤 전파를 막는다. 모달 뒤 페이지가 같이 스크롤되는 문제에 쓴다 |
| 스크롤 트리거 애니메이션 | 미표기 | `timeline-trigger`와 `animation-trigger`로 스크롤 위치에서 시간 기반 애니메이션을 시작한다 |
| `@scroll-state`의 `scrolled` | 144 | 마지막 스크롤 방향을 컨테이너 쿼리로 묻는다 |
| 요소 범위 뷰 전환 | 147 | `element.startViewTransition()`이 전환을 해당 요소의 하위 트리로 한정한다 |
| `CSSPseudoElement` 객체 | 147(152에서 확장) | `element.pseudo("::before")`와 `event.pseudoTarget`으로 의사 요소를 자바스크립트에서 다룬다 |
| 이름 붙은 타임라인 범위 `scroll` | 147 | 스크롤 컨테이너 전체를 0~100%로 보는 범위를 애니메이션 범위에 쓴다 |
| `scroll-axis-lock` | 153 | `none`으로 2차원 패닝 화면의 축 고정을 끈다 |
| `scroll-marker-group` 모드 | 154 | `links`(기본)와 `tabs`(탭 목록 의미)를 고른다 |
| `:navigation-source` | 156 | 내비게이션을 시작한 `a`, `area`, `button`, `form` 요소를 고른다 |
| 미디어 요소 상태 의사 클래스 | 158 | `:playing`, `:paused`, `:seeking`, `:buffering`, `:stalled`, `:muted`, `:volume-locked` |
| 단일 축 스크롤 컨테이너 | 156 | `overflow: scroll clip`이 2차원 스크롤로 바뀌지 않아, 한 축만 `position: sticky`를 쓸 수 있다 |

스크롤 방향 감지는 이 영역의 대표 예제다. 아래 CSS는 아래로 스크롤하면 헤더를 숨기는 "Hidey Bar"로, `scrolled` 쿼리 없이 같은 동작을 만들려면 자바스크립트로 스크롤 위치를 읽어야 한다.

```css
html { container-type: scroll-state; }
header {
  @container scroll-state(scrolled: bottom) {
    translate: 0 -100%;
  }
}
```

스크롤 위치에 맞춰 움직임을 시작하는 일은 자바스크립트 라이브러리도 다룬다. 예를 들어 [Anime.js의 `onScroll()`](/posts/trends/ui/anime-js)은 스크롤 위치에 따라 애니메이션을 시작하거나 재생 위치를 맞춘다. 스크롤 트리거 애니메이션은 같은 역할을 CSS 선언으로 옮긴 것이다.

미디어 요소 상태 의사 클래스는 Safari와 Firefox도 함께 구현한 Interop 2026 항목이라고 페이지가 밝힌다. `video:playing { border-color: var(--green); }`처럼 재생 중인 영상에 스타일을 주는 데 쓴다.

## 레이아웃과 타이포그래피

레이아웃과 타이포그래피 영역의 11개 기능은 글자 크기 맞춤, 색 계산, 갭 장식처럼 "계산을 CSS가 대신하는" 기능이 중심이다.

| 기능 | Chrome 버전 | 하는 일 |
| --- | --- | --- |
| 변형을 따르는 앵커 위치 지정 | 144 | 앵커가 변형(transform)된 실제 화면 위치를 기준으로 계산된다 |
| 다단 줄바꿈 | 145 | `column-height`와 `column-wrap`으로 다단 레이아웃이 여러 줄로 감긴다 |
| `<meta name="text-scale">` | 146 | `content="scale"`로 OS 글자 크기 설정을 따르고 모바일 텍스트 자동 확대를 끈다 |
| `border-shape` | 미표기(MDN 기준 147) | 테두리 기하를 기본 도형이나 `shape()`로 다시 정의한다 |
| `contrast-color()` | 147 | 배경색에 대비되는 검정 또는 흰색을 WCAG 2 알고리즘으로 고른다 |
| 갭 장식(Gap Decorations) | 149 | Grid·Flexbox에서 `column-rule`, `row-rule`, `rule`로 칸 사이 선을 긋는다 |
| `text-fit` | 150 | 줄이 컨테이너 너비를 채우도록 글자 크기를 키우거나(`grow`) 줄인다(`shrink`) |
| `flex-wrap: balance` | 150 | 줄바꿈된 flex 항목을 최소 줄 수에 고르게 나눈다 |
| `alpha()` | 152 | 기준 색의 알파 값만 바꾼다 |
| 반응형 iframe(`frame-sizing`) | 미표기(MDN 기준 154) | iframe 크기를 안쪽 문서의 내용 높이에 맞춘다 |
| `margin-trim` | 155 | 블록·다단 컨테이너 안쪽 끝 요소의 바깥 여백을 잘라 낸다 |

세 가지 예제를 보면 이 영역의 성격이 보인다. 제목 글자를 너비에 맞추는 일은 자바스크립트로 폭을 재고 `font-size`를 반복 조정하던 일인데, `text-fit`은 한 줄이다. 태그 목록을 고르게 나누는 `flex-wrap: balance`는 지원하지 않는 브라우저에서 `wrap`으로 동작하도록 선언을 두 번 쓴다.

```css
h1 { text-fit: grow; }

.tags {
  flex-wrap: wrap;
  flex-wrap: balance;
}

.button {
  background-color: var(--brand-color);
  color: contrast-color(var(--brand-color));
}
```

`contrast-color()`는 Interop 2026 항목으로, 페이지는 Baseline Newly available(최신 브라우저 모두에서 사용 가능)이라고 표기한다. 이 함수가 고르는 색은 검정과 흰색 둘뿐이고 WCAG 2 대비 계산을 따르므로, 브랜드 색에 맞춘 중간 색조가 필요하면 직접 정해야 한다.

`frame-sizing: content-height`는 임베드 쪽과 문서 쪽이 모두 동의해야 동작한다. iframe에 속성을 주는 것으로는 부족하고, 안쪽 문서가 `<meta name="responsive-embedded-sizing" content="allow-origins=…">`로 허용 출처를 밝혀야 한다. 크기는 로드 시 한 번 계산되며, 이후 내용이 바뀌면 `window.requestResize()`를 호출한다.

## CSS 생산성

CSS 생산성 영역의 6개 기능은 스타일 규칙을 쓰고 확인하는 도구에 가깝다.

| 기능 | Chrome 버전 | 하는 일 |
| --- | --- | --- |
| `at-rule()`, `named-feature()` | 미표기 | `@supports`로 at-rule 존재 여부와 동작 기능을 감지한다 |
| 이미지 값의 `light-dark()` | 미표기 | `light-dark()`가 `url()`, 그라디언트 같은 이미지 두 개도 받는다 |
| `AnimationEvent.animation` | 미표기(Baseline Newly available) | 이벤트를 일으킨 `CSSAnimation`/`CSSTransition` 객체를 읽는다 |
| `OpaqueRange` | 152(Chromium) | `<input>`·`<textarea>` 값 안의 글자 구간을 범위 객체로 다룬다 |
| `random()` | 미표기(MDN 기준 156) | 최솟값과 최댓값 사이 난수를 CSS에서 만든다 |
| `revert-rule` | 미표기(Baseline Newly available) | 현재 스타일 규칙이 없었던 것처럼 속성을 되돌린다 |

`revert-rule`은 캐스케이드를 되돌리는 키워드 가운데 범위가 가장 좁다. `revert`는 스타일 출처 전체를, `revert-layer`는 현재 `@layer`를 되돌리고, `revert-rule`은 현재 규칙 하나만 되돌려서 같은 레이어의 다른 규칙은 그대로 둔다. 되돌린 값은 그다음으로 이기는 선언에서 정해진다.

```css
p { color: blue; }
p .special { color: revert-rule; /* p 규칙의 blue로 돌아간다 */ }
```

`OpaqueRange`는 `input.createValueRange(start, end)`로 만들며, CSS Custom Highlight API와 함께 입력창 속 단어를 `::highlight()`로 칠한다. 페이지에 따르면 이전에는 입력창 위에 숨은 "거울 `<div>`"를 겹쳐 두거나 `contenteditable`로 바꿔야 했다. `OpaqueRange`는 일반 텍스트 입력창 그대로여서 선택, 실행 취소, 폼 동작이 남는다.

`random()`은 첫 인자로 캐싱 키를 받는다. `auto`면 속성과 요소마다 다른 값이 나오고, `--box`처럼 이름을 주면 같은 이름이 쓰인 모든 곳이 같은 값을 공유한다. `element-scoped`는 한 요소 안의 속성끼리 같은 값을 쓰되 요소마다 값이 다르고, `property-scoped`는 속성마다 값이 다르되 모든 요소가 그 값을 공유한다.

## 차세대 API

차세대 API 영역의 3개 기능은 HTML이 문서에 들어오는 방식 자체를 바꾼다. Chrome 버전은 HTML-in-Canvas만 표기돼 있고, 앞의 두 기능에는 폴리필이 있다.

| 기능 | Chrome 버전 | 하는 일 |
| --- | --- | --- |
| 순서 무관 스트리밍 | 미표기 | 처리 명령(processing instruction)으로 자리를 비워 두고, 뒤에 오는 `<template for>`가 그 자리를 채운다 |
| HTML 삽입·스트리밍 메서드 | 미표기 | `setHTML()`, `setHTMLUnsafe()`를 확장하고 스트리밍 삽입 메서드를 더한다. 총 24개 메서드다 |
| HTML-in-Canvas | 157 | 실제 DOM 하위 트리를 2D·WebGL·WebGPU 캔버스에 그린다 |

순서 무관 스트리밍은 식당에서 샐러드를 먼저 내고, 오래 걸리는 메인 요리는 다 되는 대로 비워 둔 자리에 올리는 방식과 닮았다. 다만 식당과 달리 브라우저가 나중에 도착한 `<template for>`를 알아서 앞의 자리에 옮겨 넣고 템플릿 자체는 지운다. 서버가 느린 데이터를 기다리느라 첫 화면 HTML을 못 보내는 일을 줄이는 용도다.

```html
<p>아래 위젯을 보세요.</p>
<?start name="my-widget">불러오는 중…<?end>
<!-- 중간 생략 -->
<template for="my-widget">
  <div>나중에 도착한 내용</div>
</template>
```

폴리필은 `template-for-polyfill`(npm)이다. HTML 삽입·스트리밍 메서드는 `html-setters-polyfill`(npm)이 있고, `setHTML()`은 HTML Sanitizer API와 함께 쓰므로 신뢰할 수 없는 입력을 넣을 때 `innerHTML` 대신 쓸 수 있다.

HTML-in-Canvas는 캔버스에 `content="drawable"`을 주고, 그릴 하위 트리에 `drawable` 속성을 붙인다. 그린 뒤에도 클릭, 텍스트 선택, 스크린 리더, 페이지 내 찾기가 어긋나지 않도록 3D 컨텍스트에서는 `canvas.updateElementGeometry()`로 위치를 맞춘다. 지원 감지는 `'content' in HTMLCanvasElement.prototype`이고, 지원하지 않는 브라우저에는 DOM 대체 화면이 필요하다.

## 지원 여부 확인하기

새 기능은 Chrome에 먼저 들어오는 경우가 많으므로, 쓰기 전에 지원 여부를 코드로 감지하는 편이 안전하다. 이 글에서 다른 브라우저의 지원 현황은 확인하지 않았고, 각 기능의 MDN 문서에서 확인한다.

| 대상 | 감지 방법 |
| --- | --- |
| CSS 속성 | `@supports (column-wrap: wrap)`, `@supports (border-shape: circle())` |
| 동작 기능 | `@supports named-feature(single-axis-scroll-container)`, `@supports named-feature(anchor-position-follows-transforms)` |
| at-rule | `@supports at-rule(@function)` |
| 선택자 | `@supports selector(:playing)` |
| JavaScript API | `'startViewTransition' in Element.prototype`, `'CSSPseudoElement' in window`, `'createValueRange' in HTMLInputElement.prototype` |
| 폴리필 | `template-for-polyfill`, `html-setters-polyfill`, Microsoft `focusgroup` 폴리필, 요소 범위 뷰 전환의 `view-transitions-mock` |

`named-feature()`는 속성 이름으로는 잡히지 않는 동작 변화를 감지하는 용도다. 예를 들어 단일 축 스크롤 컨테이너는 `(overflow: scroll clip)` 조건만으로는 감지할 수 없다고 페이지가 안내한다.

`scroll-marker-group`의 `tabs` 모드는 함정이 하나 있다. Chromium 135~153은 `tabs` 키워드를 모르면 선언 전체를 버리므로, 위치만 쓴 줄을 먼저 두고 `tabs`를 넣은 줄을 뒤에 쓴다.

```css
.carousel {
  scroll-marker-group: before;
  scroll-marker-group: before tabs;
}
```

## 정리

CSS Wrapped 2026은 33개 기능을 한 페이지에 모은 목록이고, 기능마다 데모와 MDN 링크가 붙어 있다. 이 글이 확인한 범위는 아래와 같다.

| 항목 | 내용 |
| --- | --- |
| 대상 | CSS Wrapped 2026 (chrome.dev) |
| 만든 곳 | Chrome DevRel 팀 (Bramus, Barry Pollard, Jeremy Wagner) |
| 기능 수 | 33개, 다섯 영역 |
| Chrome 버전 범위 | 페이지에 표기된 것 기준 144~158 |
| 이전 판 | 2025, 2024, 2023 |
| 확인 날짜 | 2026-12-16 |

## 출처

- [CSS Wrapped 2026 (chrome.dev)](https://chrome.dev/css-wrapped-2026/) (확인 2026-12-16)
- [MDN browser-compat-data](https://github.com/mdn/browser-compat-data) (확인 2026-12-16)
- [GeekNews: CSS Wrapped 2026 소개](https://news.hada.io/topic?id=38954) (확인 2026-12-16)
