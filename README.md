# 체스 아카이브 · 내 Chess.com 대국 분석 데이터베이스

2026-2학기 데이터베이스 설계 프로젝트 (문헌정보학과 이유로, 20230423).

내 Chess.com 대국 1,708판을 MySQL로 정규화하고, SQL로 약한 오프닝과 강한 오프닝을 찾았다. Chess.com 통계는 유료 회원 기능이고 오프닝 계열 단위까지만 보여 주기 때문에, 이 프로젝트는 계열 아래 바리에이션 단위까지 본다.

- 웹페이지: https://chess-db.ai.studio/?id=eeeuro (Google AI Studio로 배포)
- 데이터: Chess.com Published-Data API, 아이디 eeeuro, 2026-03-08 ~ 2026-11-26, 래피드·블리츠 1,708판 (레이팅 대국 1,666판)
- 점수율 = (승 + 0.5 × 무) ÷ 판 수. 모든 결과는 레이팅 대국 기준

## 주요 결과

- 흑으로 상대의 Ruy Lopez를 만났을 때 점수율 40.2% (46판)로 가장 낮다. 바리에이션으로 나누면 3...a6(Morphy Defense) 31.6%, 그중 4.Bxc6 Exchange 33.3%.
- 백으로는 Pirc 28.6% (21판, 표본 적음), French 34.1% (44판)가 낮다.
- 공부한 폴레리오 디펜스는 58.1% (43판)로 흑 이탈리안 평균 61.7%보다 낮다.

## 실행 순서 (MySQL Workbench)

1. `sql/01_schema.sql` 전체 실행: DB `chess_project`와 테이블 6개 생성 (기존 DB를 지우고 새로 만든다)
2. `sql/02_data.sql` 전체 실행: 데이터 입력
3. `sql/03_check.sql` 전체 실행: 아래 기대값과 비교
4. `sql/analysis/`의 Q0~Q7 실행

| 테이블 | 행 수 | 출처 |
| --- | --- | --- |
| games | 1,708 | API |
| openings | 620 | API |
| results | 11 | API 결과 코드 |
| families | 149 | Lichess 공개 목록 |
| repertoire | 3 | 직접 작성 |
| variations | 17 | 직접 작성 |

외래키 때문에 families → results → openings → games → repertoire → variations 순서로 만든다.

## 분석 쿼리 (`sql/analysis/`)

| 파일 | 질문 |
| --- | --- |
| `q0_data_summary.sql` | 웹페이지에 쓰는 전체 판 수, 승·무·패 요약 |
| `q1_color_timeclass.sql` | 백·흑, 블리츠·래피드 중 어디서 더 잘 두나? |
| `q2_family_top10.sql` | 색별로 가장 자주 만난 오프닝 계열 10개 |
| `q3_black_vs_e4.sql` | 흑으로 1.e4를 만나면 무엇으로 받나? |
| `q4_accuracy_null.sql` | 정확도로 승패를 설명할 수 있나? (정확도 NULL 확인) |
| `q5_repertoire.sql` | 공부하는 오프닝이 실전에 나오나? (최종 화면에서는 제외) |
| `q6_weak_strong.sql` | 어떤 오프닝에 강하고 약한가? (20판 이상 계열) |
| `q7_variations.sql` | 계열 안에서 어떤 바리에이션이 약한가? (이탈리안, Ruy Lopez, Pirc, French) |

`sql/drafts/`에는 각 쿼리의 첫 버전을, `sql/app/`에는 기간·최소 판 수를 `?` 자리표시자로 받는 웹앱용 쿼리를 두었다.

## 폴더

| 경로 | 내용 |
| --- | --- |
| `data/games_all.json` | API에서 받은 원본 1,708판 (고치지 않음) |
| `data/games_100.json` | 처음 시험한 100판 |
| `data/lichess_families.json` | lichess-org/chess-openings의 오프닝 계열 149개 |
| `tools/fetch_games.py` | API에서 대국을 받는 스크립트 |
| `tools/build_sql.py` | 원본을 읽어 `sql/02_data.sql`을 만드는 스크립트 |
| `tools/export_results.py` | `sql/analysis/`를 실행해 결과를 `docs/data/results.js`로 내보내는 스크립트 |
| `docs/index.html` | 진단 웹페이지. 화면의 숫자와 막대는 모두 `results.js`(SQL 결과)에서 가져온다 |
| `docs/process-log.md` | 작업 과정 기록 (날짜 / 한 일 / AI 제안 / 내 판단·수정 / 최종 결정과 이유 / 새로 이해한 것) |
| `logs/run-log.md` | Claude Code가 실행한 명령 자동 기록 |
| `screenshots/` | Workbench 실행 화면과 웹페이지 캡처 |
| `CLAUDE.md` | Claude Code가 시작할 때 읽는 프로젝트 안내 |

같은 SQL 파일을 MySQL 호환 클라우드 DB인 TiDB Cloud에서도 실행해 결과가 로컬과 같은지 확인했다. 웹앱용 계정에는 SELECT 권한만 주었다.

## AI 사용

Claude(기획·검토·발표 자료와 보고서 초안), Claude Code(수집 스크립트·SQL·웹페이지 코드), Google AI Studio(배포)를 썼다. 주제, 분석 기준(점수율, 20판 이상), 분류 범위, 바리에이션 분석 범위는 직접 정했고, AI 결과를 바꾼 결정은 `docs/process-log.md`에 날짜별로 남겼다.

## 출처

- 대국: Chess.com Published-Data API, 2026-11-26 조회
- 오프닝 계열: https://github.com/lichess-org/chess-openings
- 첫 화면 사진 (`docs/img/knight.jpg`): Photo by Thomas Lai on Unsplash, https://unsplash.com/photos/4uNnbfOwxdU (Unsplash 라이선스)
- 체스 말 그림 (`docs/img/pieces/`): Chess pieces: cburnett, via Lichess. 저작자 Colin M.L. Burnett, 라이선스 GPLv2+ (lila 저장소 COPYING.md 기준). 원본 https://github.com/lichess-org/lila/tree/master/public/piece/cburnett
- 진단 탭 체스판의 대표 국면(`docs/data/positions.js`): 사람이 손으로 정한 것. DB 결과가 아님
