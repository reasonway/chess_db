# 작업 과정 기록

형식: 날짜 / 한 일 / 막힌 점·오류 / 해결 / 새로 이해한 것

## 2026-11-25 · 주제 후보 비교

- 한 일: 11/20 수업 자료로 과제 기준을 확인하고, 후보 4개(체스 실수 복습, 역사적 대국 아카이브, 개인 대국 분석, 책 표지 아카이브)를 비교했다.
- 판단: 실수 복습은 체스 엔진·웹 개발 비중이 커서 제외. 개인 대국 분석과 책 표지 아카이브를 최종 후보로 남겼다.

## 2026-11-26 · 주제 확정과 데이터 확인

- 한 일: 개인 Chess.com 대국 분석으로 정했다. 공개 API로 데이터를 확인해 보니 1,947판(2026-03-08 ~ 11-26)이 있었다.
- 발견: 오프닝 이름이 680가지, 정확도가 빈 판이 888판이었다. 처음 걱정했던 "테이블을 나눌 근거가 약하다", "NULL 문제가 적다"는 약점이 설계 소재로 바뀌었다.
- 질문 수정: 흑으로 시실리안을 둔 판이 13판, 엑셀드래곤 계열은 4판뿐이어서 "레퍼토리 대국 vs 그 외 대국" 비교를 "흑으로 1.e4를 만났을 때 실제로 쓴 방어" 질문으로 바꿨다.

## 2026-11-26 · 레퍼런스 비교 후 설계 보완

- 참고: danlsn/checkm9, lichess-org/chess-openings, Lichess Chess Insights, Chess.com Insights, chess-to-sqlite, chess-db-project
- 바꾼 점: 오프닝을 직접 정한 규칙 대신 Lichess 공개 데이터의 계열 기준으로 묶기로 했다(families 테이블). LEFT JOIN을 쓰려고 억지로 만든 질문(Q5)을 "레퍼토리 계열이 실전에서 몇 판 나왔나(0판 포함)"로 바꿨다.

## 2026-11-26 · 100판 시험판 구축

- 한 일: 래피드·블리츠 최근 100판으로 범위를 좁혀 SQL 파일(01_schema, 02_data, 03_check)을 만들었다.
- 막힌 점: Chess.com과 Lichess의 오프닝 이름 표기가 달라 84개 중 14개가 자동으로 연결되지 않았다(예: Giuoco Piano Game → Italian Game). 직접 연결하고 family_match 컬럼에 'manual'로 표시했다.
- 남은 고민: 100판은 9일치이고 블리츠가 95판이라 래피드 비교와 계열별 비교가 어렵다. 분석용 범위를 전체로 늘릴지 정해야 한다.

## 2026-11-26 · MySQL 접속 설정과 DB 구축

- 한 일: 비밀번호를 파일에 남기지 않으려고 `mysql_config_editor`로 login-path `chess`를 만들었다(비밀번호는 내가 직접 입력). 그다음 01_schema → 02_data → 03_check 순서로 실행했다.
- 막힌 점: 안내 문서에는 MySQL 8.x 경로가 적혀 있었는데, 실제로는 MySQL Server 9.7이 설치되어 있었고 `mysql`이 PATH에 없었다.
- 해결: 9.7 경로(`C:\Program Files\MySQL\MySQL Server 9.7\bin`)를 전체로 써서 실행했다. 같은 서버에 다른 DB(chess_archive, anki_chess 등)가 있어서, 01_schema.sql이 지우는 DB가 chess_project 하나뿐인지 먼저 확인하고 실행했다. 실행 뒤에도 다른 DB는 그대로 남아 있었다.
- 결과: 행 수가 기대값과 모두 같았다(families 149, results 11, openings 84, games 100, repertoire 1). 정확도는 100판 중 38판만 있고 62판이 NULL이었다. 직접 연결(manual)한 오프닝은 14개로 기록과 같았다.
- 새로 이해한 것: COUNT(*)는 100, COUNT(my_accuracy)는 38이 나왔다. 같은 테이블을 세어도 NULL이 있는 컬럼을 세면 결과가 달라진다.

## 2026-11-26 · 데이터 범위를 100판에서 전체로

- 결정: 분석용 데이터를 래피드·블리츠 전체로 정했다. 100판은 9일치(11/15~26)이고 래피드가 5판뿐이라 래피드/블리츠 비교나 계열별 비교가 어렵기 때문이다.
- 한 일: 바꾸기 전에 git을 시작하고 100판 상태를 첫 커밋으로 남겼다. `tools/fetch_games.py`로 Chess.com API에서 다시 받았다. 조건은 일반 체스, 래피드·블리츠, 2026-11-26 23:59(한국 시간)까지이고, 기준일을 고정해서 나중에 다시 실행해도 같은 데이터가 나오게 했다. 원본은 `data/games_all.json`에 저장하고 `games_100.json`은 시험판 기록으로 남겼다.
- 결과: 1,947판 중 변형 체스 7판, 불렛·데일리 232판을 빼고 1,708판(블리츠 1,173, 래피드 535, 2026-03-08 ~ 11-26)이 남았다. 시험판 100판이 새 파일에 모두 있고 13칸이 모두 같아서, 변환 방식이 예전과 같다는 것을 확인했다.
- 막힌 점 1: 오프닝 20개(43판)가 Lichess 계열에 자동으로 연결되지 않았다. 대부분 표기 차이였다(Van-t-Kruijs ↔ Van't Kruijs, Owens ↔ Owen, Birds ↔ Bird, Kings Fianchetto ↔ Hungarian Opening, Anderssen ↔ Anderssen's).
- 해결 1 (연결 규칙): **첫 수가 아니라 Chess.com이 붙인 이름을 기준으로 계열에 연결한다.** 그래서 1.e4 e6으로 시작했지만 Chess.com이 Owen's Defense로 분류한 4판은 Owen Defense로, 1.h3 e5로 시작했지만 Anderssen Opening으로 분류된 1판은 Anderssen's Opening으로 연결했다(첫 수를 기준으로 하면 Clemenz Opening). 규칙을 하나로 지켜야 연결 결과를 설명할 수 있다.
- 막힌 점 2: Chess.com이 이름을 붙이지 못한 'Undefined' 오프닝은 주소 하나를 첫 수가 다른 두 판(1.a4, 1.Nh3)이 같이 쓴다. 오프닝 하나에는 계열을 하나만 정할 수 있어서 어느 계열로도 맞게 연결할 수 없었다.
- 해결 2: families는 Lichess 데이터를 그대로 두는 것이 원칙이라 '미분류' 행을 추가하지 않았다. 대신 `openings.family_id`를 NULL 허용으로 바꾸고, Undefined만 family_id를 NULL, family_match를 'none'으로 두었다. 2판은 지우지 않고 1,708판을 그대로 유지했다.
- 확인: 행 수는 families 149, results 11, openings 620(auto 477, manual 142, none 1), games 1,708, repertoire 1이다. 정확도 NULL은 669판이다. 100판 때 연결한 오프닝 84개는 하나도 바뀌지 않았다. 03_check.sql에 "계열이 NULL인 오프닝과 판 수" 쿼리를 추가했고 결과는 Undefined 1개, 2판이었다.
- 새로 이해한 것: NULL을 찾을 때는 `= NULL`이 아니라 `IS NULL`을 써야 한다. 또 나중에 games → openings → families를 INNER JOIN하면 계열이 NULL인 2판은 결과에서 빠진다. 계열별 질문(Q2)에서는 이 점을 생각해야 한다.

## 2026-11-27 · GitHub 저장소 연결

- 한 일: GitHub에 빈 저장소(reasonway/chess_db)를 만들고 지금까지 커밋 3개를 올렸다.
- 결정: logs/run-log.md는 AI 사용 내역과 작업 과정을 보여 주는 자료라서 그대로 올리기로 했다(컴퓨터 경로가 보이는 것은 확인했다).
- 막힌 점: Claude 쪽 터미널에서는 GitHub 로그인 창을 띄울 수 없어 push가 실패했다.
- 해결: 앱의 터미널 탭에서 push를 실행하고 내가 브라우저로 직접 로그인했다.

## 2026-11-27 · Q1 백/흑, 시간 제한별 승률

- 결정: SQL을 쓰기 전에 세 가지 기준을 정했다. (1) 승률은 점수율로 센다: (승 + 0.5×무) ÷ 전체. (2) 시간 제한은 time_class(블리츠/래피드)로 나눈다. time_control로 나누면 600+5처럼 16판뿐인 칸이 생긴다. (3) 레이팅 반영 판만 쓴다(`WHERE rated = 1`, unrated 42판 제외).
- 첫 버전(`sql/drafts/q1_v1.sql`): games와 results를 INNER JOIN하고 `GROUP BY 색, time_class, outcome`으로 판 수를 셌다. 실행은 됐지만 한 묶음(예: 흑·블리츠)이 승/무/패 3행으로 나뉘어서 점수율을 한 행에서 계산할 수 없었다.
- 고친 점(`sql/q1_color_timeclass.sql`): GROUP BY에서 outcome을 빼서 색 × 시간 제한마다 한 행이 되게 했다. 승·무·패는 `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`로 세고, 점수율은 승 1, 무 0.5, 패 0을 더해 판 수로 나눴다.
- 확인: 판 수 합계가 블리츠 1,168, 래피드 498로 레이팅 반영 판 수와 같았다. 래피드·백 (150 + 0.5×6) ÷ 248 = 61.7%처럼 손으로 계산한 값도 결과와 같았다.
- 결과: 블리츠는 흑 49.9%, 백 51.5%로 거의 같다. 래피드는 흑 51.8%, 백 61.7%로 백이 약 10%p 높다.
- 새로 이해한 것: GROUP BY에 넣은 컬럼마다 결과 행이 나뉜다. 같은 묶음 안에서 비율을 계산하려면 그 컬럼을 GROUP BY에서 빼고 CASE로 세어야 한다.
