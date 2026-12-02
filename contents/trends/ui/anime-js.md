---
title: "Anime.js: CSS·SVG·자바스크립트 객체를 한 API로 움직이는 웹 애니메이션 엔진"
description: "MIT 라이선스 자바스크립트 애니메이션 라이브러리 Anime.js v4의 주요 기능, 모듈 구성과 번들 크기, JS 엔진과 WAAPI의 쓰임, 설치와 기본 사용법을 정리한다."
date: 2026-12-01
tags: ["ui", "animation", "javascript", "web-animation", "svg", "frontend", "open-source"]
author_type: "admin"
---
## 개요

**Anime.js**는 웹 페이지 요소를 움직이는 자바스크립트 애니메이션 라이브러리다. CSS 속성과 transform, CSS 변수, SVG 속성, HTML 속성, 일반 자바스크립트 객체의 값을 모두 같은 `animate()` 호출로 다룬다. 여기에 타임라인, 스크롤 연동, 드래그, SVG 모핑, 텍스트 분할, 레이아웃 전환 기능이 함께 들어 있다. Julian Garnier가 2016년부터 GitHub에서 MIT 라이선스로 개발하고 있다. 2025년 4월 공개된 v4에서 ES 모듈 중심 구조로 전부 다시 작성됐고, 2026년 12월 1일 기준 최신 버전은 2026년 6월 22일 공개된 v4.5.0이다.

```link
url: https://animejs.com/
```

CSS 트랜지션과 `@keyframes`는 정해진 상태 사이의 전환을 선언하는 방식이다. 그래서 여러 요소의 순서를 코드로 맞추거나, 스크롤 위치나 드래그 입력에 따라 재생 위치를 바꾸거나, 애니메이션 도중에 값을 다시 계산하려면 별도의 스크립트가 필요하다. Anime.js는 이런 동작을 재생·일시정지·역재생·특정 시점 이동(seek)이 가능한 애니메이션 객체와 콜백으로 다룬다. 그림 1은 공식 사이트를 맨 위에서부터 스크롤해 내려가는 모습이다. 스크롤을 내리면 첫 화면의 원형 그래픽이 3D 물체로 바뀌며 회전한다.

![Anime.js 공식 사이트 첫 화면에서 스크롤을 내리는 약 3초 길이의 움직이는 이미지. 처음에는 왼쪽에 All-in-one animation engine 제목과 설명, npm i animejs 설치 버튼이 있고 가운데에 색색의 원형 링과 빨간 가로줄 무늬가 움직인다. 스크롤을 내리면 제목이 위로 사라지고 원형 그래픽이 기계 부품처럼 생긴 3D 물체로 바뀌며 회전한다](./assets/anime-js-home-scroll.gif)
*그림 1. animejs.com 스크롤 동작 화면*

> **핵심 요약**
> - Anime.js는 CSS 속성·transform, CSS 변수, SVG 속성, HTML 속성, 자바스크립트 객체의 값을 같은 `animate()` 호출로 움직이는 MIT 라이선스 애니메이션 라이브러리다.
> - 타임라인, 스크롤 연동, 드래그, SVG 모핑·선 그리기, 텍스트 분할, 레이아웃 전환 기능을 기능별 하위 경로로 골라 가져올 수 있다.
> - 매 프레임 값을 직접 계산하는 JS 엔진(`animate()`)과 브라우저에 실행을 맡기는 WAAPI 버전(`waapi.animate()`) 중 상황에 맞는 쪽을 고른다.
> - `npm install animejs`로 설치하며, 2026년 12월 1일 기준 최신 버전은 v4.5.0이다.

## 주요 기능

Anime.js v4.5.0 문서 기준 기능과 각 기능을 만드는 함수는 다음과 같다.

| 기능       | 함수                                                        | 하는 일                                                                                                                   |
| ---------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 애니메이션 | `animate()`                                               | 대상의 속성 값을 시간에 따라 바꾼다. 속성별 duration·delay·ease, 키프레임, x·y·rotate·scale 같은 개별 transform 지원 |
| 타이머     | `createTimer()`                                           | `setTimeout()`·`setInterval()` 대신 쓰는 시간 기반 콜백. Animation과 Timeline이 이 클래스를 상속한다                 |
| 타임라인   | `createTimeline()`                                        | 애니메이션·타이머·함수 호출을 시간 위치를 지정해 배치하고 하나처럼 재생·탐색                                           |
| Animatable | `createAnimatable()`                                      | 커서 추적처럼 값이 자주 바뀌는 경우에 `animate()`보다 가볍게 값을 갱신                                                  |
| 드래그     | `createDraggable()`                                       | 요소 드래그, 스냅, 놓은 뒤 관성·스프링 이동                                                                              |
| 레이아웃   | `createLayout()`                                          | 목록↔그리드 전환, DOM 순서 변경, 요소 추가·제거처럼 두 레이아웃 상태 사이를 애니메이션으로 연결(v4.3.0~)                |
| 스코프     | `createScope()`                                           | 미디어 쿼리 분기, 루트 요소 지정, 기본값 공유, 범위 안 애니메이션 일괄 정리                                               |
| 스크롤     | `onScroll()`                                              | 스크롤 위치에 따라 애니메이션을 시작하거나 스크롤 진행도에 재생 위치를 맞춤                                               |
| SVG        | `morphTo()`, `createDrawable()`, `createMotionPath()` | 도형 모핑, 선 그리기, 경로를 따라 이동                                                                                    |
| 텍스트     | `splitText()`, `scrambleText()`                         | 줄·단어·글자 단위 분할(v4.1.0~), 글자가 뒤섞이다 드러나는 효과(v4.4.0~)                                                 |
| 시차 분배  | `stagger()`                                               | 여러 대상에 지연 시간, 값, 타임라인 위치를 나눠 준다. 2D·3D 그리드 기준 분배 지원                                        |
| 이징       | `ease` 파라미터, `spring()`                             | 내장 이징, 3차 베지에, 선형, steps, 불규칙(irregular), 스프링                                                             |
| WAAPI      | `waapi.animate()`                                         | 브라우저의 Web Animations API로 동작하는 경량 버전                                                                        |
| 어댑터     | `registerAdapter()`                                       | DOM이 아닌 대상(Three.js 객체 등)을 `animate()`로 다루기 위한 확장(v4.5.0~)                                             |

Timer, Animation, Timeline은 같은 기반 클래스를 공유하므로 `play()`, `pause()`, `reverse()`, `seek()`, `stretch()`, `revert()` 같은 재생 제어 메서드와 `onBegin`, `onUpdate`, `onComplete` 같은 콜백을 같은 이름으로 쓴다. 타임라인은 이 객체들을 시간 축에 배치하고, 스크롤 옵저버(`onScroll()`)는 이 객체들의 `autoplay` 자리에 넣어 재생 시점을 스크롤에 맡긴다.

`stagger()`는 여러 요소에 같은 애니메이션을 걸 때 요소마다 지연 시간이나 값을 조금씩 다르게 나눠 주는 함수다. `from: 'center'`처럼 기준점을 정하면 가운데 요소부터 바깥으로 퍼지는 순서가 되고, `grid` 옵션을 주면 격자 위의 거리로 순서를 계산한다. v4.5.0에서는 3D 격자, 값에 무작위 오차를 주는 `jitter`, 무작위 결과를 고정하는 `seed`가 추가됐다.

`spring()`은 물리 기반 이징을 만든다. `bounce`와 `duration`처럼 체감 기준 값을 주면 SwiftUI의 스프링 모델로 물리 값을 계산하고, `stiffness`·`damping`·`mass`를 직접 줄 수도 있다. 스프링을 쓰면 애니메이션 길이는 스프링이 멈추는 데 걸리는 시간으로 정해진다.

`createScope()`의 `mediaQueries`에는 `(prefers-reduced-motion)` 같은 조건을 넣을 수 있다. 공식 Scope 예제는 이 값으로 사용자가 동작 줄이기를 설정한 경우 duration을 0으로 바꾼다. `splitText()`는 기본값으로 `accessible: true`가 켜져 있어, 글자를 잘게 나눈 뒤에도 원래 문장 구조를 유지한 복제 요소를 함께 만든다.

## 모듈 구성과 번들 크기

Anime.js v4는 모든 기능을 `'animejs'` 한 곳에서 가져올 수도 있고, `animejs/animation`, `animejs/timeline`, `animejs/svg`, `animejs/text`처럼 기능별 하위 경로에서 필요한 것만 가져올 수도 있다. 하위 경로로 가져오면 번들러가 없는 개발 단계에서도 그 기능에 필요한 코드만 불러온다. 번들러 없이 쓸 때는 `<script type="importmap">`으로 같은 하위 경로를 연결할 수 있다.

공식 사이트 첫 화면의 번들 크기 표는 모듈별 크기를 보여 준다. 기본 재생 단위인 Timer가 5.60KB이고, 그 위에 Animation이 5.20KB, Timeline이 0.55KB를 더한다. Draggable(+6.41KB)과 스크롤 옵저버(+4.30KB)가 상대적으로 크고, 표에 있는 모듈을 모두 합치면 27.13KB다(2026년 12월 1일 확인). 그림 2는 모듈을 역할별로 묶고 하위 경로와 표의 크기를 함께 적은 것이다.

![Anime.js v4 모듈 구성도. 재생 단위(Timer 5.60KB, Animation +5.20KB, Timeline +0.55KB, Animatable +0.40KB), 상호작용(Draggable +6.41KB, onScroll +4.30KB), 반응형·레이아웃(Scope +0.22KB, Layout), 도우미(SVG 0.35KB, Text, stagger +0.48KB, spring 0.52KB), 엔진·확장(WAAPI 3.50KB, Engine, Adapters) 다섯 묶음과 각 모듈의 animejs 하위 경로, 그리고 애니메이션 대상인 CSS 속성·transform, CSS 변수, SVG 속성, HTML 속성, JS 객체 속성, Three.js 객체가 정리되어 있다](./assets/anime-js-modules.svg)
*그림 2. 역할별 모듈 구성과 하위 경로, 홈페이지 표 기준 크기*

## JS 엔진과 WAAPI

Anime.js에는 애니메이션을 돌리는 방식이 두 가지 있다. `animate()`는 `requestAnimationFrame`으로 매 프레임 값을 직접 계산해 적용하는 자바스크립트 엔진을 쓰고, `waapi.animate()`는 브라우저의 `Element.animate()`(Web Animations API)에 실행을 맡긴다. 두 함수는 사용법이 거의 같고, WAAPI 버전은 약 3KB로 JS 버전(약 10KB)보다 작다.

WAAPI의 장점은 일부 속성의 애니메이션을 메인 스레드 밖에서 실행할 수 있다는 점이다. 그래서 CPU가 바쁠 때도 끊기지 않고 전력 소모도 적다. 모든 주요 브라우저에서 이렇게 하드웨어 가속되는 속성은 `opacity`, `transform`, `translate`, `scale`, `rotate`이고, `clip-path`와 `filter`는 일부 브라우저에서만 가속된다. Safari에서는 `'out(3)'` 같은 거듭제곱 이징이나 자바스크립트 이징을 쓰면 가속이 적용되지 않는다. 공식 문서에 정리된 선택 기준은 다음과 같다.

| `waapi.animate()`를 쓰는 경우                           | `animate()`를 쓰는 경우                                        |
| --------------------------------------------------------- | ---------------------------------------------------------------- |
| CPU나 네트워크 부하가 큰 중에 애니메이션을 돌릴 때        | 대상이 500개를 넘을 때                                           |
| 초기 로딩 크기를 1KB라도 줄여야 할 때                     | JS 객체, canvas, WebGL, WebGPU 값을 움직일 때                    |
| CSS transform 행렬이나 CSS 색 함수처럼 복잡한 CSS 값일 때 | WAAPI가 다루지 못하는 SVG·DOM 속성이나 CSS 속성을 움직일 때     |
|                                                           | 복잡한 타임라인·키프레임, 더 많은 제어 메서드·콜백이 필요할 때 |

전역 설정은 `engine` 객체로 바꾼다. 최대 프레임 수(`fps`, v4.3.0부터 최대 240), 전체 재생 속도(`speed`), 시간 단위(밀리초 또는 초), 탭이 숨겨졌을 때 일시정지 여부(`pauseOnDocumentHidden`)를 정할 수 있다.

## 사용법

Anime.js는 npm으로 설치한다. 아래 내용은 v4.5.0 공식 문서와 README 기준이다.

```bash
npm install animejs
```

Vite나 esbuild 같은 번들러를 쓰면 ES 모듈(`import { animate } from 'animejs'`)이나 CommonJS(`require('animejs')`)로 불러온다. 번들러 없이 쓸 때는 CDN의 ES 모듈 주소(`https://esm.sh/animejs`)에서 import하거나, jsDelivr의 UMD 파일을 `<script>`로 넣고 전역 객체 `anime`에서 함수를 꺼낸다.

첫 번째 예시는 README의 기본 예제다. `.square` 요소들을 오른쪽으로 320px 옮기면서 -180도에서 0도로 회전시키고, 가운데 요소부터 65ms씩 늦게 시작하게 한 뒤 왕복을 반복한다.

```javascript
import { animate, stagger } from 'animejs';

animate('.square', {
  x: 320,
  rotate: { from: -180 },
  duration: 1250,
  delay: stagger(65, { from: 'center' }),
  ease: 'inOutQuint',
  loop: true,
  alternate: true
});
```

두 번째 예시는 SVG 선 그리기를 스크롤에 맞추는 조합이다. `createDrawable()`로 감싼 `path`의 `draw` 값을 `'0 0'`(선 없음)에서 `'0 1'`(선 전체)로 바꾸고, `autoplay` 자리에 `onScroll({ sync: true })`를 넣어 재생 위치를 스크롤 진행도에 맞춘다.

```javascript
import { animate, stagger, onScroll, createDrawable } from 'animejs';

animate(createDrawable('.line'), {
  draw: { from: '0 0', to: '0 1' },
  delay: stagger(100),
  ease: 'inOutQuad',
  autoplay: onScroll({ sync: true })
});
```

React에서는 `useEffect()` 안에서 `createScope({ root })`로 컴포넌트 루트에 스코프를 만들고, 그 안에서 애니메이션을 선언한 뒤 정리 함수에서 `scope.revert()`를 호출한다. 스코프에 `self.add('이름', 함수)`로 등록한 메서드는 `scope.methods`로 이벤트 핸들러에서 호출할 수 있다.

아래 영상은 v4 공개 나흘 뒤에 올라온 2분 남짓한 소개 영상이다. 0:21~0:39에서 공식 사이트 첫 화면의 스크롤 애니메이션을 보여 준 뒤, React 앱에서 `createScope()`, 스프링 이징, `createDraggable()`로 위와 같은 흐름의 데모를 만드는 과정을 따라간다.

```youtube
url: https://www.youtube.com/watch?v=6rtmPpw1x3g
title: Anime.js Explained... (SwanEnd)
```

공식 문서는 왼쪽에 모듈별 목차, 가운데에 실행 중인 데모 목록, 오른쪽에 파라미터 설명과 버전 정보를 두는 3단 구성이다(그림 3). 각 데모는 CodePen에서 열어 코드를 고쳐 볼 수 있고, 상단에서 4.x 외에 3.2.2, 2.1.0 문서로 전환할 수 있다. 사이트에는 이징 곡선과 스프링을 미리 보고 코드로 내보내는 이징 편집기(Easings)도 있다. v3에서 옮겨 오는 경우에는 GitHub 위키의 v3→v4 이전 가이드를 따른다.

![Anime.js 공식 문서의 stagger grid 페이지 캡처. 왼쪽에 GETTING STARTED부터 UTILITIES까지 모듈별 목차와 stagger() 하위 항목, 가운데에 파란 사각형 격자가 움직이는 STAGGER GRID 데모와 다른 stagger 데모들, 오른쪽에 Stagger grid 설명과 허용 값 표, 4.4.0·4.5.0 변경 사항 안내가 보인다](./assets/anime-js-docs.png)
*그림 3. 공식 문서의 stagger grid 페이지*

## 정리

Anime.js의 기본 정보는 다음과 같다.

| 항목       | 내용                                                                      |
| ---------- | ------------------------------------------------------------------------- |
| 이름       | Anime.js (npm 패키지 `animejs`)                                         |
| 제작       | Julian Garnier                                                            |
| 저장소     | github.com/juliangarnier/anime (2016년 생성, 스타 75,307개)               |
| 라이선스   | MIT                                                                       |
| 언어·형식 | JavaScript, ES 모듈·CommonJS·UMD 배포, TypeScript 타입 선언 포함        |
| 확인 버전  | v4.5.0 (2026년 6월 22일 공개), 2026년 12월 1일 확인                       |
| 대상       | CSS 속성·transform·변수, SVG 속성, HTML 속성, JS 객체, Three.js(어댑터) |
| 실행 방식  | `requestAnimationFrame` 기반 JS 엔진, 또는 WAAPI(`Element.animate()`) |
| 설치       | `npm install animejs` 또는 CDN(esm.sh, jsDelivr)                        |

Anime.js는 값 보간, 시간 관리, 순서 배치, 입력 연동을 하나의 API로 묶은 라이브러리다. `animate()` 하나로 CSS부터 자바스크립트 객체까지 같은 문법으로 움직이고, 필요에 따라 타임라인·스크롤·드래그·SVG·텍스트 기능을 하위 경로로 골라 붙인다. 브라우저에 실행을 맡기는 WAAPI 버전과 매 프레임 직접 계산하는 JS 엔진 버전 중 상황에 맞는 쪽을 고를 수 있다.

```link
url: https://github.com/juliangarnier/anime
```
