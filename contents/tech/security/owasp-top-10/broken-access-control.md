---
title: "OWASP A01 불충분한 접근 제어: 번호 하나로 남의 데이터가 열리는 이유"
description: "OWASP Top 10:2025 1위 불충분한 접근 제어(Broken Access Control)를 설명한다. 청구서 번호를 바꿔 남의 데이터를 보는 IDOR과 서버가 대신 요청하게 만드는 SSRF를 취약한 코드와 고친 코드로 비교하고, 막는 방법과 점검 방법을 정리한다."
date: "2027-01-01"
tags: ["security", "owasp-top-10", "web-security", "access-control", "ssrf"]
author_type: "admin"
---

## 개요

불충분한 접근 제어(Broken Access Control)는 사용자가 허용된 권한 밖의 데이터를 보거나 기능을 쓸 수 있는 문제다. [OWASP Top 10:2025](/posts/tech/security/owasp-top-10/overview)의 1위 항목이며, 2021년판에서도 1위였다.

접근 제어는 호텔의 객실 카드와 비슷하다. 프런트에서 투숙객임을 확인받았다고 모든 객실이 열리지는 않고, 카드는 배정된 방에서만 동작한다. 접근 제어가 불충분한 호텔은 투숙객이기만 하면 아무 방이나 열어 주는 호텔이다. 다만 호텔 문은 문마다 잠금장치가 달려 있지만, 웹 애플리케이션은 개발자가 검사 코드를 넣은 곳에만 잠금장치가 생긴다. 빠뜨린 곳은 잠기지 않은 문이 아니라 문이 아예 없는 상태가 된다.

이 글은 접근 제어와 인증의 차이에서 시작해, 취약한 코드와 고친 코드를 실행해 비교하고, OWASP가 권하는 예방 방법과 점검 방법을 설명한다.

## 인증과 인가의 차이

접근 제어는 인증이 끝난 뒤에 일어나는 별도의 검사다. 인증(authentication)은 요청한 사람이 누구인지 확인하고, 인가(authorization)는 그 사람이 이 데이터나 기능을 써도 되는지 확인한다. 로그인 기능이 완벽해도 인가 검사가 빠지면, 정상 회원이 다른 회원의 정보를 볼 수 있다.

![요청이 인증, 인가, 데이터 순서로 지나는 흐름을 비교한 그림. 인가 검사가 없으면 로그인한 alice가 bob의 청구서를 받는다](./assets/broken-access-control-flow.svg)
*그림 1. 인가 검사가 있을 때와 없을 때의 요청 흐름*

권한을 넘어서는 방향은 두 가지로 나눠 볼 수 있다. 같은 등급의 다른 사용자 데이터에 접근하는 것이 수평 권한 상승이고, 일반 사용자가 관리자 기능을 쓰는 것이 수직 권한 상승이다. 그림 1의 청구서 예시는 수평 방향이다.

## 불충분한 접근 제어에 들어가는 문제

A01 불충분한 접근 제어에는 공통 약점 목록(CWE, Common Weakness Enumeration) 40개가 묶여 있다. 다음은 그중 대표적인 유형이다.

| 유형 | CWE | 무슨 일이 생기나 |
| --- | --- | --- |
| 안전하지 않은 직접 객체 참조(IDOR, Insecure Direct Object Reference) | CWE-639 | 주소나 요청의 번호를 바꾸면 남의 데이터가 나옴 |
| 강제 탐색(forced browsing) | CWE-425 | 메뉴에 없는 관리자 주소를 직접 입력하면 열림 |
| 인가 누락 | CWE-862 | API의 조회에는 검사가 있지만 수정이나 삭제에는 없음 |
| 경로 조작(path traversal) | CWE-22 | 파일 이름에 `../`를 넣어 지정된 폴더 밖의 파일을 읽음 |
| 사이트 간 요청 위조(CSRF, Cross-Site Request Forgery) | CWE-352 | 로그인한 사용자의 브라우저가 원하지 않은 요청을 보냄 |
| 서버 측 요청 위조(SSRF, Server-Side Request Forgery) | CWE-918 | 서버가 공격자가 정한 주소로 대신 요청을 보냄 |

OWASP가 받은 데이터에서 이 범주의 발견 건수는 1,839,701건으로 10개 항목 가운데 가장 많다. 관련된 공개 취약점(CVE, Common Vulnerabilities and Exposures)은 32,654개로 두 번째다. OWASP는 테스트한 애플리케이션의 100%에서 어떤 형태로든 접근 제어 문제가 발견됐다고 적는다.

## 예시 1: 청구서 번호를 바꾸는 IDOR

IDOR은 요청에 담긴 번호를 그대로 믿고 소유자를 확인하지 않을 때 생긴다. 다음 코드는 청구서 두 장이 든 데이터베이스에서 alice가 1001번(본인)과 1002번(bob)을 차례로 요청하는 상황이다. Python 3.14 표준 라이브러리만으로 실행했다(2026-12-29).

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE invoices (id INTEGER, owner TEXT, amount INTEGER)")
db.executemany(
    "INSERT INTO invoices VALUES (?, ?, ?)",
    ((1001, "alice", 52000), (1002, "bob", 87000)),
)

def get_invoice_vulnerable(user, invoice_id):
    # 로그인만 확인하고, 이 청구서가 누구 것인지는 묻지 않는다
    return db.execute(
        "SELECT id, owner, amount FROM invoices WHERE id = ?", (invoice_id,)
    ).fetchone()

def get_invoice_fixed(user, invoice_id):
    # 소유자 조건을 조회에 넣어, 남의 청구서는 처음부터 나오지 않는다
    row = db.execute(
        "SELECT id, owner, amount FROM invoices WHERE id = ? AND owner = ?",
        (invoice_id, user),
    ).fetchone()
    return row or "404 Not Found"

for name, func in (("vulnerable", get_invoice_vulnerable), ("fixed", get_invoice_fixed)):
    for invoice_id in (1001, 1002):
        print(name, "alice ->", invoice_id, func("alice", invoice_id))
```

```text
vulnerable alice -> 1001 (1001, 'alice', 52000)
vulnerable alice -> 1002 (1002, 'bob', 87000)
fixed alice -> 1001 (1001, 'alice', 52000)
fixed alice -> 1002 404 Not Found
```

취약한 함수는 `user`를 인자로 받고도 쓰지 않는다. 1002번 청구서의 금액이 alice에게 그대로 나온다. 고친 함수는 소유자를 조회 조건에 넣었다. 데이터를 꺼낸 뒤 비교하는 방식보다 검사를 빠뜨릴 여지가 적다.

고친 함수가 "권한 없음" 대신 "없음(404)"을 돌려주는 데에도 이유가 있다. 권한이 없다고 답하면 1002번 청구서가 존재한다는 사실이 새어 나간다. OWASP 치트 시트는 존재 여부 자체가 민감할 때 두 경우에 같은 응답을 주라고 안내한다.

번호를 추측하기 어려운 무작위 값으로 바꾸는 것은 보조 수단이다. 주소는 공유되거나 기록에 남아 노출될 수 있어서, 식별자가 복잡해도 소유자 검사는 필요하다.

## 예시 2: 서버가 대신 요청하는 SSRF

SSRF는 서버가 사용자에게 받은 주소로 요청을 보낼 때, 그 주소를 제한하지 않아서 생긴다. 링크 미리보기나 웹훅처럼 주소를 입력받는 기능이 대상이 된다. 공격자는 밖에서 닿지 않는 내부 주소를 넣고, 내부망에 있는 서버가 그 요청을 대신 보내게 만든다. 2021년판에서는 10위의 독립 항목이었다가 2025년판에서 A01로 통합됐다.

차단할 주소를 문자열로 나열하는 방법은 쉽게 우회된다. 다음 코드는 금지 목록 방식과, 이름을 실제 IP 주소로 바꾼 뒤 공인 주소인지 확인하는 방식을 비교한다.

```python
import ipaddress
import socket
from urllib.parse import urlsplit

BLOCKLIST = ("localhost", "127.0.0.1", "169.254.169.254")

def allowed_vulnerable(url):
    return urlsplit(url).hostname not in BLOCKLIST

def allowed_fixed(url):
    host = urlsplit(url).hostname
    infos = socket.getaddrinfo(host, 80, type=socket.SOCK_STREAM)
    addresses = {ipaddress.ip_address(address) for *_, (address, *_) in infos}
    return all(ip.is_global for ip in addresses)

for url in (
    "http://127.0.0.1/admin",
    "http://127.1/admin",
    "http://2130706433/admin",
    "http://10.0.0.5/admin",
):
    print(f"{url:27} vulnerable={allowed_vulnerable(url)!s:5} fixed={allowed_fixed(url)}")
```

```text
http://127.0.0.1/admin      vulnerable=False fixed=False
http://127.1/admin          vulnerable=True  fixed=False
http://2130706433/admin     vulnerable=True  fixed=False
http://10.0.0.5/admin       vulnerable=True  fixed=False
```

`127.1`과 `2130706433`은 운영체제가 해석하면 모두 `127.0.0.1`이 된다. 같은 주소를 적는 방법이 여러 가지라서 문자열 비교로는 다 막을 수 없다. `10.0.0.5` 같은 사설 주소도 금지 목록에서는 빠졌다.

고친 함수만으로 SSRF가 끝나지는 않는다. OWASP 치트 시트를 기준으로 다음을 더해야 한다.

- 호출할 대상이 정해져 있으면 허용 목록을 먼저 쓴다. 주소 검사는 대상을 미리 알 수 없을 때의 차선책이다.
- 검사한 IP 주소로만 연결한다. 검사와 연결 사이에 이름을 다시 조회하면, 그 사이 응답을 내부 주소로 바꾸는 DNS 리바인딩(DNS rebinding)에 뚫린다.
- 리다이렉트를 따라가지 않는다. 검사를 통과한 주소가 내부 주소로 넘겨 버릴 수 있다.

## 막는 방법

접근 제어는 공격자가 바꿀 수 없는 서버 쪽 코드에서 실행할 때만 효과가 있다. 화면에서 버튼을 숨기거나 자바스크립트로 막는 것은 편의 기능이고, 명령줄에서 요청을 직접 보내면 그대로 지나간다. OWASP가 권하는 방법을 정리하면 다음과 같다.

- **기본은 거부로 둔다.** 공개 자료가 아니면 막아 두고, 허용할 대상만 연다. 새 기능에 규칙을 빠뜨렸을 때 열리는 대신 막힌다.
- **검사를 한 곳에 만들어 다시 쓴다.** 화면마다 따로 짜면 한 곳은 빠진다.
- **기능 단위가 아니라 데이터 단위로 소유자를 확인한다.** "청구서 조회 권한이 있는가"와 "이 청구서의 주인인가"는 다른 질문이다.
- **세션과 토큰을 제때 끊는다.** 서버에 저장하는 세션은 로그아웃할 때 무효로 만들고, 서버에 상태를 두지 않는 JWT(JSON Web Token)는 수명을 짧게 잡는다.
- **요청 횟수를 제한하고 실패를 기록한다.** 번호를 차례로 바꿔 가며 긁어 가는 도구의 피해를 줄이고, 반복되는 실패에는 알림을 보낸다.
- **웹 서버의 디렉터리 목록을 끄고** `.git` 같은 메타데이터와 백업 파일을 공개 폴더에 두지 않는다.

## 점검하는 방법

접근 제어는 계정을 여러 개 만들어 서로의 데이터를 요청해 보면 점검할 수 있다. 권한이 다른 계정 두 개 이상을 준비하고, 한 계정의 요청에 다른 계정의 번호를 넣어 결과를 본다. 다음 표를 자동 테스트로 만들어 두면 기능이 늘어도 같은 검사를 반복할 수 있다.

| 요청하는 사람 | 대상 | 기대 결과 |
| --- | --- | --- |
| 로그인하지 않음 | 회원 전용 데이터 | 거부 |
| alice | alice의 데이터 | 허용 |
| alice | bob의 데이터 조회, 수정, 삭제 | 거부 |
| alice(일반 회원) | 관리자 기능 | 거부 |
| 로그아웃한 alice의 이전 토큰 | alice의 데이터 | 거부 |

조회만 시험하고 끝내지 않는 것이 요령이다. OWASP는 `POST`, `PUT`, `DELETE` 요청에 접근 제어가 빠진 API를 흔한 취약점으로 꼽는다.

## 정리

불충분한 접근 제어는 "누구인가"만 확인하고 "이 데이터를 써도 되는가"를 묻지 않아서 생기며, 서버에서 데이터 단위로 확인해 막는다.

| 항목 | 내용 |
| --- | --- |
| 순위 | OWASP Top 10:2025의 1위(2021년판 1위) |
| 대표 문제 | IDOR, 강제 탐색, 인가 누락, CSRF, SSRF |
| 원인 | 인가 검사 누락, 화면에서만 하는 검사, 금지 목록에 기댄 주소 검사 |
| 예방 | 기본 거부, 공통 검사 모듈, 소유자 조건 조회, 허용 목록 |
| 점검 | 권한이 다른 계정 두 개 이상으로 서로의 데이터 요청 |

다음 글에서는 2위 항목인 A02 보안 설정 오류(Security Misconfiguration)를 살펴본다.

## 출처

- [OWASP Top 10:2025, A01 Broken Access Control](https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/) (확인 2026-12-29)
- [OWASP Cheat Sheet Series, Insecure Direct Object Reference Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) (확인 2026-12-29)
- [OWASP Cheat Sheet Series, Server-Side Request Forgery Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) (확인 2026-12-29)
- [OWASP Cheat Sheet Series, Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) (확인 2026-12-29)
- [Python 문서, ipaddress](https://docs.python.org/3/library/ipaddress.html) (확인 2026-12-29)
