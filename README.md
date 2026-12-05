# 내 Chess.com 대국 분석 데이터베이스 (1차 시험판)

eeeuro의 최근 래피드·블리츠 100판(2026-11-15 ~ 11-26)을 MySQL에 넣은 첫 버전이다.

## 실행 순서 (MySQL Workbench)

1. `sql/01_schema.sql` 열기 → 번개 아이콘(전체 실행): DB `chess_project`와 테이블 5개 생성
2. `sql/02_data.sql` 열기 → 전체 실행: 데이터 입력
3. `sql/03_check.sql` 열기 → 전체 실행: 아래 기대값과 비교

| 테이블 | 기대 행 수 |
| --- | --- |
| families | 149 |
| results | 11 |
| openings | 84 |
| games | 100 |
| repertoire | 1 |

`01_schema.sql`은 DB를 지우고 새로 만들기 때문에, 처음부터 다시 하고 싶을 때 1번부터 다시 실행하면 된다.

## 폴더

| 경로 | 내용 |
| --- | --- |
| `data/games_100.json` | Chess.com API에서 받은 원본 (고치지 않음) |
| `data/lichess_families.json` | lichess-org/chess-openings의 오프닝 계열 149개 |
| `tools/build_sql.py` | 원본을 읽어 `02_data.sql`을 만드는 스크립트 (Claude 작성) |
| `sql/` | 실행할 SQL 파일 |
| `CLAUDE.md` | Claude Code가 시작할 때 읽는 프로젝트 안내 |
| `docs/process-log.md` | 작업 과정 기록 (생각·오류·해결) |
| `logs/run-log.md` | 명령 실행 자동 기록 (hook) |
| `screenshots/` | Workbench 실행 화면 캡처 |

## 출처

- 대국: Chess.com Published-Data API, 2026-11-26 조회
- 오프닝 계열: https://github.com/lichess-org/chess-openings
- 진단 리포트 첫 화면 사진 (`docs/img/knight.jpg`): Photo by Thomas Lai on Unsplash, https://unsplash.com/photos/4uNnbfOwxdU (Unsplash 라이선스)
- 체스 말 그림 (`docs/img/pieces/`): Chess pieces: cburnett, via Lichess. 저작자 Colin M.L. Burnett, 라이선스 GPLv2+ (lila 저장소 COPYING.md 기준). 원본 https://github.com/lichess-org/lila/tree/master/public/piece/cburnett
- 진단 탭 체스판의 대표 국면(`docs/data/positions.js`): 사람이 손으로 정한 것. DB 결과가 아님
