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
UNION ALL SELECT 'repertoire', COUNT(*) FROM repertoire
UNION ALL SELECT 'variations', COUNT(*) FROM variations    -- 2026-12-06 추가 (Q7)
-- ORDER BY 추가 (2026-12-06): UNION ALL은 행 순서를 정해 주지 않는다.
-- 로컬 MySQL은 쓴 순서대로 나왔지만 TiDB에서는 순서가 바뀌어 나왔다. 그래서 테이블 이름 순으로 고정한다.
-- (UNION 전체에 붙는 ORDER BY는 맨 마지막에 한 번만 쓰고, 첫 SELECT의 별칭 table_name을 쓴다)
ORDER BY table_name;

-- 4) (2026-12-04 추가) 시간 제한별 가장 최근 레이팅: 레이팅 반영 판 중 가장 늦게 끝난 판의 my_rating
--    my_rating은 그 판이 끝난 뒤의 내 레이팅이다.
--    괄호 안 SELECT(서브쿼리)가 '같은 시간 제한에서 가장 늦은 종료 시각'을 찾고, 바깥 WHERE가 그 판을 고른다.
SELECT g.time_class,
       g.played_at  AS last_played,       -- 마지막 판이 끝난 시각 (한국 시간)
       g.my_rating  AS latest_rating      -- 그 판이 끝난 뒤 레이팅
FROM games g
WHERE g.rated = 1
  AND g.played_at = (SELECT MAX(g2.played_at)
                       FROM games g2
                      WHERE g2.rated = 1
                        AND g2.time_class = g.time_class)   -- 바깥 행과 같은 시간 제한
ORDER BY g.time_class;

-- 5) (2026-12-04 추가) 전체 승·무·패와 점수율: 레이팅 반영 판 (다른 분석과 같은 기준)
SELECT COUNT(*) AS games,
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct
FROM games g
INNER JOIN results r ON g.result_code = r.result_code
WHERE g.rated = 1;
