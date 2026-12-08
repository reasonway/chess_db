# 프로젝트 안내 (Claude Code가 먼저 읽는 파일)

## 무엇을 하는 프로젝트인가

문헌정보학과 2학년 학생의 「데이터베이스 설계」(2026-2학기) 과제다. 학생 본인의 Chess.com 대국 기록(아이디 eeeuro)을 MySQL에 넣고, SQL로 "다음에 어떤 오프닝을 공부할지"를 판단한다.

- 과제의 핵심은 **관계형 DB 설계와 SQL 분석**이다. 웹페이지(진단 리포트)는 분석이 끝난 뒤 그 결과를 보여 주는 용도로만 만든다(아래 「진단 리포트 웹페이지」).
- 교수님은 결과보다 **생각하는 과정**을 중요하게 본다. SQL을 이해한 과정, 어려웠던 점, 고친 부분을 발표에 넣어야 한다.

### 과제 필수 항목
질문 3개 이상, `CREATE DATABASE`로 직접 생성, 서로 연결되는 테이블 2개 이상(PK·FK), 30행 이상, NULL·정제 고려, SELECT/WHERE/ORDER BY, COUNT·GROUP BY, INNER 또는 LEFT JOIN, 질문에 SQL로 답하며 반복 수정, SQL 결과로 그래프, 인사이트.
최종 제출물: `.sql` 파일, SQL 실행 결과 화면 캡처, 결과 보고서, 발표 자료, GitHub 공유. 데이터 출처와 AI 사용 내역을 공개한다.

### 교수님 요구사항 체크리스트
학생이 새 요구사항을 알려 주면 여기에 추가한다. **단계를 하나 끝낼 때마다 이 목록을 보고 빠진 것이 없는지 확인해서 학생에게 알린다.**

- [ ] 생각하는 과정이 보이게 (결정과 그 이유)
- [ ] SQL을 이해한 과정과 어려웠던 점
- [ ] API 데이터를 정규화한 과정 (원본 → 평평한 한 줄 → 테이블 분리, 일부러 나누지 않은 것 포함)
- [ ] AI 결과에서 내가 수정하거나 거절한 부분
- [ ] 데이터 출처와 AI 사용 내역

체크 표시는 최종 제출물(보고서·발표)에 들어갔을 때 한다. 그 전에는 비워 두고, 어디에 기록되어 있는지만 확인한다.

### 일정
- 12/9 과제 제출, 12/11 발표(1), 12/18 발표(2)
- 계획: ~11/30 데이터 변환 → ~12/2 DB 구축 → ~12/5 질문별 SQL → ~12/7 시각화·보고서
- **작업 순서 (2026-11-27 학생 결정): 분석(Q1~Q6) → 진단 리포트 웹페이지(하루) → 보고서·발표.** 분석이 끝나기 전에는 웹페이지를 시작하지 않는다.

### 진단 리포트 웹페이지 (2026-11-27 학생 결정)
아이디 eeeuro 기준의 "진단 리포트" 한 페이지다.

- 넣을 것:
  - 강한·약한 오프닝 Top 3
  - 공부 추천 카드
  - ~~레퍼토리 실전 등장 경고 (Q5 결과)~~ → 2026-12-06 이탈리안 바리에이션 점수율 그래프(Q7)로 바꿈
  - 블리츠·래피드 선택, 백·흑 선택
  - 카드마다 "사용한 SQL 보기"
- **숫자 규칙:** 화면의 모든 숫자는 `sql/analysis/`의 SQL을 MySQL에서 실행한 결과로만 만든다. JavaScript로 다시 계산하지 않는다(합계·비율·정렬도 SQL에서 끝낸다). 선택 버튼은 미리 계산해 둔 결과 중 무엇을 보여 줄지만 고른다.
- **공개:** 서버 없이 GitHub Pages로 공개한다. 공개(Pages 켜기)는 학생이 직접 하거나, 그때 다시 확인을 받고 한다.
- **하지 않는 것:** 다른 아이디 분석 (향후 계획으로만 보고서에 적는다). 2026-12-06부터 첫 화면에 아이디 입력창이 있지만 데모다: eeeuro(대소문자 무관)만 리포트로 넘어가고, 다른 아이디는 결과를 만들지 않고 "향후 계획" 안내만 보인다. `?id=eeeuro`면 첫 화면을 건너뛴다.
- 2026-12-06 백·흑 범위: 진단 탭(추천·강점·점수율 막대)과 오프닝 탭 Top 3는 백·흑을 항상 나란히. 백·흑 토글은 Q2 Top 10 카드에만 있다("백·흑 전환" 표시).
- 결정됨 (2026-12-04 학생):
  - 결과 파일: `tools/export_results.py`가 `sql/analysis/*.sql`을 실행해 `docs/data/results.js`(`window.RESULTS`)로 저장한다. 더블클릭해도 열리게 JSON이 아니라 .js. **SQL을 고치면 스크립트를 다시 실행한다.**
  - 페이지: `docs/index.html`, GitHub Pages는 `docs/` 폴더로 연다. 선택 버튼은 백·흑만(시간 제한 버튼 없음).
  - 미리보기: `.claude/launch.json`의 `report`(python http.server로 docs/를 띄움). 앱 미리보기 창은 파일을 직접 열면 results.js를 못 읽는다.
- 2026-12-04 추가: 맨 위 요약 카드(q0 4·5번 표), Q2 승·무·패 막대와 평균 대비 ±점(q2 win_pct·draw_pct·loss_pct·vs_avg, 4번 표 = 색별 평균), Q6 초록·빨강 카드, 테이블 연결 그림. 참고한 사이트: ChessStalker(chessstalker.com)의 계열별 표와 강점·약점 카드 — 요소만 참고, 보고서 레퍼런스에 넣는다.
- 2026-12-06 v2 (학생 결정): 탭 4개(진단 / 오프닝 / 레퍼토리 / 데이터·SQL)로 된 웹앱 화면. 이유: "보고서처럼 긴 문서라 웹페이지답지 않았다." 이전 디자인은 `docs/index_v1.html`(발표 전후 비교용). 막대 길이 비율도 SQL에서 계산한다(Q5 share_pct, Q6 7·8번 표 = 20판 이상 전체).
- 2026-12-06 진단 카드 체스판: 국면은 `docs/data/positions.js`(사람이 손으로 정함, DB 결과 아님). 카드의 계열은 results.js가 정하고 그 이름으로 찾는다. 없는 계열이면 판을 그리지 않는다. 말 그림은 Lichess cburnett(Colin M.L. Burnett, GPLv2+), 출처 표기 필수. 색은 검정 배경 + 샴페인 골드(#d4b47a).
- 2026-12-06 웹 구성 (학생 결정): 진단 탭에 Q7 바리에이션 점수율 가로 막대(백·흑 전환, 점선 = Q2 Italian Game 점수율, 색은 Q7의 bar_group 칸). 레퍼토리 탭은 Q7 표만. Q3·Q5는 화면에서 빼고 데이터·SQL 탭에만 SQL과 결과표를 둔다(보고서 근거). q3·q5 SQL과 results.js 결과는 지우지 않는다.
- 2026-12-08 약점 카드 바리에이션 막대 (학생 결정): 공부 추천 카드 아래에 그 계열의 Q7 막대(점선 = family_score_pct, 10판 미만 회색 "참고용"). 계열은 Q6 결과로 찾고 variations에 없으면 그리지 않는다. 백 카드에는 "함께 볼 것" 계열(French) 막대도.
- 아직 정하지 않은 것: 저장소가 Public인지 (무료 GitHub Pages는 Public 저장소가 필요하다)

## 학생에 대해 (작업 방식에 반영할 것)

- SQL 기초(SELECT, WHERE, GROUP BY, 집계함수, INNER/LEFT JOIN, PK/FK)는 수업에서 배웠다. 이 개념은 매번 처음부터 설명하지 않아도 된다.
- 어려워했던 부분: JOIN에서 어떤 컬럼을 연결할지 판단하기, GROUP BY 결과 이해, NULL이 집계에 주는 영향, 외래키와 데이터 입력 순서.
- Python은 초보다. Python 코드를 쓰면 그 코드가 무엇을 하는지, SQL과 어떻게 이어지는지 쉽게 설명한다.
- 정답이 없는 큰 작업에서 부담을 느낀다. 한 번에 작은 단계 하나씩 진행하고, 끝난 것과 남은 것을 구분해서 알려 준다.

## 작업 원칙

1. **학생이 설명할 수 없는 코드는 제출물에 넣지 않는다.** SQL에는 주석을 달고, 새 SQL을 쓰면 한 줄씩 무엇을 하는지 설명한다.
2. **설계 결정(테이블 추가, 컬럼 변경, 데이터 범위)은 임의로 정하지 않고 학생에게 먼저 묻는다.**
3. 코드를 쓰면 **실제로 실행해서 결과를 확인**한 뒤에 끝났다고 말한다.
4. 데이터나 사실을 지어내지 않는다. 모르는 것은 확인하거나 모른다고 말한다.
5. 기능을 늘리지 않는다. 과제 필수 항목을 먼저 채운다.

## 현재 설계 (MySQL, DB 이름 `chess_project`)

| 테이블 | 한 행의 뜻 | 비고 |
| --- | --- | --- |
| families | 오프닝 계열 (Lichess 공개 데이터 기준) | 149행 |
| openings | Chess.com 세부 오프닝, family_id로 계열에 연결 | 620행. family_match: auto/manual/none. family_id는 NULL 가능('Undefined' 1개만 NULL). 연결 규칙: 첫 수가 아니라 Chess.com 이름 기준 |
| results | Chess.com 결과 코드 → win/draw/loss | 11행 |
| games | 대국 1판 | 1,708행. result_code, opening_id 참조. my_accuracy는 NULL 가능(669판) |
| repertoire | 학생이 공부 중인 계열 (직접 작성, `build_sql.py`의 REPERTOIRE) | 3행 (2026-12-04): 백 Italian Game(메모 2026-12-04 변경: 에반스 갬빗, 폴레리오 디펜스 위주로 공부), 흑 Sicilian Defense(엑셀드래곤, 안티 시실리안 대응 포함), 흑 Nimzo-Indian Defense(1.d4 상대). 계열 단위만 분석하고 세부 라인은 향후 계획 |
| variations | 계열별 바리에이션 (직접 작성, `build_sql.py`의 VARIATIONS) | 17행: 2026-12-06 이탈리안 8행, 2026-12-08 약점 계열 Ruy Lopez 3·French 3·Pirc 3행 추가(구조는 그대로). 모피 디펜스 → 익스체인지도 부모·자식. parent_id는 자기 자신 참조(폴레리오·프리츠·울베슈타드·트랙슬러 → 나이트 어택). 오프닝 연결은 eco_url에 url_pattern을 REGEXP로 맞춤(새 칼럼 없음). Chess.com이 이름 붙인 바리에이션만 |

입력 순서: families, results → openings → games → repertoire → variations(부모 행 먼저) (순서가 틀리면 Error 1452).
상대(opponents) 테이블은 만들지 않기로 했다. 상대가 거의 겹치지 않기 때문이다(1,947판에 1,859명).

### 분석 질문
- Q1 백/흑, 시간 제한별 승률 (INNER JOIN, GROUP BY)
- Q2 가장 자주 둔 오프닝 계열 10개와 계열별 승·무·패 (games→openings→families 3개 테이블 JOIN)
- Q3 흑으로 1.e4를 만났을 때 쓴 방어와 방어별 결과
- Q5 레퍼토리 계열이 실전에서 몇 판 나왔나, 0판 포함 (LEFT JOIN)
- Q4(보조) 정확도 NULL과 평균 정확도 (COUNT(*) vs COUNT(컬럼), AVG)
- Q6 약한 오프닝과 강한 오프닝 (판 수 기준 이상, 승률 순) → 진단 리포트의 강한·약한 Top 3와 공부 추천 카드의 근거. 정할 것: 기준 판 수, 계열 단위 vs 세부 오프닝 단위, 승률 정의(Q1처럼 점수율로 할지)
- Q7 (2026-12-06, 2026-12-08 일반화) 계열 → 바리에이션별 판 수·승무패·점수율·계열 점수율(family_score_pct), 백·흑 따로, 0판 포함 (LEFT JOIN, REGEXP, FROM 서브쿼리). 파일 `q7_variations.sql`(첫 버전 `sql/drafts/q7_v1_italian.sql`) → 레퍼토리 탭 표·진단 탭 이탈리안 그래프(이탈리안 행만), 진단 탭 약점 카드 막대(카드 계열 행만)
- 질문별 최종 SQL은 `sql/analysis/`에 둔다(2026-11-27 Q1·Q2 옮김, 학생 결정). 첫 버전은 `sql/drafts/`.

### 데이터 범위
- 래피드·블리츠, 일반 체스만 (불렛·변형 체스 제외)
- **확정(2026-11-26): 래피드·블리츠 전체 1,708판** (블리츠 1,173·래피드 535, 2026-03-08 ~ 11-26). 기준일 고정: 종료 시각 2026-11-26 23:59(한국 시간)까지.
- 원본은 `data/games_all.json`(`tools/fetch_games.py`로 받음). `data/games_100.json`은 처음 만든 100판 시험판 기록으로만 남긴다.
- 계열이 NULL인 2판은 games→openings→families INNER JOIN에서 빠진다. 계열별 질문에서 학생과 함께 다룬다.

## 파일 구조

```
data/        원본 (고치지 않는다)
tools/       fetch_games.py: Chess.com API → data/games_all.json
             build_sql.py: data/ → sql/02_data.sql
sql/         01_schema.sql → 02_data.sql → 03_check.sql 순서로 실행
sql/analysis/  질문별 최종 SQL (진단 리포트의 숫자는 모두 여기서 나온다)
sql/drafts/    고치기 전 SQL 보관
docs/process-log.md   작업 과정 기록 (사람이 읽는 기록)
logs/run-log.md       명령 실행 자동 기록 (hook이 씀)
screenshots/          Workbench 실행 화면 캡처
```

## MySQL 연결

- 학생 컴퓨터는 Windows이고 **MySQL Server 9.7**(9.7.2)과 MySQL Workbench 8.0이 설치되어 있다.
- `mysql.exe`는 PATH에 없다. 경로: `C:\Program Files\MySQL\MySQL Server 9.7\bin` (PowerShell에서는 `& "C:\Program Files\MySQL\MySQL Server 9.7\bin\mysql.exe" --login-path=chess`).
- login-path `chess` 설정 완료(2026-11-26, 학생이 직접 비밀번호 입력). `mysql --login-path=chess`로 접속한다.
- **비밀번호를 채팅에 받거나 파일에 쓰지 않는다.** 다시 설정해야 하면 학생이 터미널에서 `mysql_config_editor set --login-path=chess --host=localhost --user=root --password`를 직접 실행하게 안내한다.
- **TiDB Cloud Starter (2026-12-06):** 같은 `chess_project`를 올려 둠(AI Studio 앱용). login-path `tidb`, 접속 때마다 `--ssl-mode=REQUIRED`. 앱용 계정 `<TIDB_PREFIX>.reader`는 `chess_project` SELECT만. collation은 양쪽 모두 `utf8mb4_0900_ai_ci`(01_schema.sql에 명시, TiDB 기본값은 utf8mb4_bin). SQL을 고치면 TiDB에도 다시 실행해야 같아진다.
- **이 과제에서 다루는 DB는 `chess_project` 하나뿐이다.** 같은 서버의 다른 DB(`chess_archive`, `anki_chess`, `attend_db`, `shop_db`, `users`, `sakila`, `world` 등)는 읽거나 바꾸거나 지우지 않는다.

## 과정 기록 규칙

1. **자동 기록**: `.claude/settings.json`의 hook이 Claude가 실행한 터미널 명령과 결과를 `logs/run-log.md`에 날짜·시간과 함께 남긴다. 따로 할 일은 없다.
2. **과정 기록**: 의미 있는 단계를 하나 끝낼 때마다 `docs/process-log.md`에 짧게 추가한다. 형식: **날짜 / 한 일 / AI 제안 / 내 판단·수정 / 최종 결정과 이유 / 새로 이해한 것**. 학생이 한 생각이나 결정은 학생 말을 그대로 적는다.
   - Claude가 무언가를 제안했는데 학생이 바꾸거나 거절하면, **그때마다** 이 형식으로 기록한다(무엇을 제안했고, 학생이 무엇으로 바꿨고, 왜 그랬는지).
   - 학생이 제안을 그대로 받아들인 경우도 "AI 제안"과 "내 판단"에 그렇게 적는다. 제안이 없던 단계는 "없음"으로 적는다.
   - AI가 무엇을 제안했는지 기록이 없으면 지어내지 말고 "기록 없음"으로 적는다.
3. **화면 캡처**: 질문별 최종 SQL을 실행하면 학생에게 Workbench에서 같은 SQL을 실행해 캡처하도록 알려 준다. 파일명은 `screenshots/YYYYMMDD_Q번호_설명.png` (예: `20261203_Q2_계열별승률.png`).
4. **버전 관리**: 단계마다 git 커밋. 처음 고친 SQL과 고친 뒤 SQL을 둘 다 남겨야 하면 지우지 말고 `sql/drafts/`에 보관한다.

## 다음 할 일

1. [x] MySQL 접속 설정 (login-path) — 2026-11-26 완료
2. [x] `01_schema.sql` → `02_data.sql` → `03_check.sql` 실행, 기대값 확인 (families 149, results 11, openings 84, games 100, repertoire 1) — 2026-11-26 완료, 모두 일치
3. [ ] 학생이 Workbench에서 `03_check.sql`을 직접 실행하고 캡처 (전체 1,708판 기준으로) — 2026-11-27 1~4번 캡처 완료(숫자 확인). **남은 것: 5번(계열 NULL) 캡처, Q1 캡처 다시 찍기**(1번 줄 오류 표시, SQL 본문이 안 보임)
4. [x] git init, 첫 커밋, GitHub 연결 완료 — https://github.com/reasonway/chess_db (2026-11-27). push가 안 되면 학생이 터미널에서 직접 로그인해야 한다
5. [x] 데이터 범위 결정 — 전체 1,708판 (2026-11-26), DB 재구축·기대값 확인 완료
