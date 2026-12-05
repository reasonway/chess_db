-- app_summary.sql (2026-12-06): AI Studio 웹앱용 - 고른 기간의 요약 (전체 판 수, 레이팅 판 수, 승·무·패, 점수율)
-- 원래 쿼리: sql/analysis/q0_data_summary.sql 1번(all_games, rated_games)과 5번(승·무·패, 점수율)을 한 줄로 합침
--
-- ? 순서 (웹앱이 이 순서대로 값을 넘긴다)
--   1번 ?  기간 시작  played_at >= ?   예: '2026-03-01 00:00:00'  (이 시각 포함)
--   2번 ?  기간 끝    played_at <  ?   예: '2026-11-27 00:00:00'  (이 시각은 빼고 그 전까지)
--
-- 다른 app 파일과 다른 점 두 가지
--   - rated = 1을 WHERE에 두지 않는다. 전체 판 수(레이팅 아닌 판 포함)도 세야 하기 때문이다.
--     대신 승·무·패와 점수율은 CASE WHEN g.rated = 1 로 레이팅 판만 센다 (q0 5번과 같은 기준).
--   - 최소 판 수(HAVING COUNT(*) >= ?)는 없다. GROUP BY 없이 기간 전체를 한 줄로 묶기 때문에 거를 묶음이 없다.
-- 기간 안에 판이 없으면 all_games = 0, 나머지는 NULL이 나온다 (0으로 나눌 수 없어서 NULLIF로 NULL 처리).
SELECT COUNT(*)                                                          AS all_games,    -- 기간 안 전체 판 수
       SUM(CASE WHEN g.rated = 1 THEN 1 ELSE 0 END)                      AS rated_games,  -- 그중 레이팅 판 수
       SUM(CASE WHEN g.rated = 1 AND r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,       -- 레이팅 판 승
       SUM(CASE WHEN g.rated = 1 AND r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,      -- 레이팅 판 무
       SUM(CASE WHEN g.rated = 1 AND r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,     -- 레이팅 판 패
       ROUND(100 * SUM(CASE WHEN g.rated = 1 AND r.outcome = 'win'  THEN 1
                            WHEN g.rated = 1 AND r.outcome = 'draw' THEN 0.5
                            ELSE 0 END)
                 / NULLIF(SUM(CASE WHEN g.rated = 1 THEN 1 ELSE 0 END), 0), 1) AS score_pct  -- 점수율(%), 레이팅 판 기준
FROM games g
INNER JOIN results r ON g.result_code = r.result_code                   -- 결과 코드 -> 승/무/패
WHERE g.played_at >= ?                                                  -- 1번 ? : 기간 시작
  AND g.played_at <  ?;                                                 -- 2번 ? : 기간 끝
