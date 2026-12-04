-- Q0 (2026-12-04): 진단 리포트 「데이터와 방법」에 쓰는 숫자
-- 진단 리포트의 숫자는 모두 sql/analysis/의 SQL 결과에서만 나온다는 규칙 때문에 만들었다.
USE chess_project;

-- 1) 대국 수와 기간: 전체, 블리츠, 래피드, 레이팅 반영, 첫 판과 마지막 판 (한국 시간)
SELECT COUNT(*)                                              AS all_games,
       SUM(CASE WHEN time_class = 'blitz' THEN 1 ELSE 0 END) AS blitz_games,
       SUM(CASE WHEN time_class = 'rapid' THEN 1 ELSE 0 END) AS rapid_games,
       SUM(CASE WHEN rated = 1 THEN 1 ELSE 0 END)            AS rated_games,
       DATE(MIN(played_at))                                  AS first_day,
       DATE(MAX(played_at))                                  AS last_day
FROM games;

-- 2) 테이블 수: 이 DB(chess_project)에 있는 테이블 개수 (information_schema는 MySQL이 DB 정보를 담아 두는 곳)
SELECT COUNT(*) AS table_count
FROM information_schema.tables
WHERE table_schema = 'chess_project';

-- 3) 테이블별 행 수 (03_check.sql 1번과 같은 쿼리)
SELECT 'families' AS table_name, COUNT(*) AS row_count FROM families
UNION ALL SELECT 'openings',   COUNT(*) FROM openings
UNION ALL SELECT 'results',    COUNT(*) FROM results
UNION ALL SELECT 'games',      COUNT(*) FROM games
UNION ALL SELECT 'repertoire', COUNT(*) FROM repertoire;
