-- Q2 (최종, 2026-11-27): 색별로 가장 자주 둔 오프닝 계열 10개와 계열별 승·무·패, 점수율
-- 기준 (학생이 정함)
--   - 백·흑을 나눠서 각각 Top 10 (계열마다 색이 한쪽으로 쏠려 있어서, 합치면 내가 고른 오프닝과
--     상대가 고른 오프닝이 섞인다. 예: Caro-Kann 59판은 전부 내가 백 = 상대가 고른 방어)
--   - 점수율 = (승 + 0.5 x 무) / 판 수, 레이팅 반영 판만 (Q1과 같음)
--   - 3개 테이블을 INNER JOIN한다. 계열이 NULL인 판(Undefined)은 빠진다 -> 3) 에서 몇 판인지 확인
-- 첫 버전(sql/drafts/q2_v1.sql)은 색 x 계열로 묶고 LIMIT 10을 했더니, LIMIT이 색마다가 아니라
-- 결과 전체에서 10행을 잘라 백·흑이 섞인 10행이 나왔다. 그래서 색마다 쿼리를 나누고 WHERE로 먼저 걸렀다.
USE chess_project;

-- 1) 백일 때 Top 10
SELECT f.family_name,                                                -- 오프닝 계열
       COUNT(*) AS games,                                            -- 판 수
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,    -- 승
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,   -- 무
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,  -- 패
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct  -- 점수율(%)
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id                -- 대국 -> 세부 오프닝
INNER JOIN families f ON o.family_id   = f.family_id                 -- 세부 오프닝 -> 계열 (NULL이면 짝이 없어 빠짐)
INNER JOIN results  r ON g.result_code = r.result_code               -- 결과 코드 -> 승/무/패
WHERE g.rated = 1
  AND g.my_color = 'white'                                           -- 백 판만 먼저 거른다
GROUP BY f.family_name                                               -- 계열별로 묶는다
ORDER BY games DESC, f.family_name                                   -- 많이 둔 순, 판 수가 같으면 이름순
LIMIT 10;                                                            -- 이제 '백 안에서' 10개

-- 2) 흑일 때 Top 10 (1)과 같고 색만 다르다)
SELECT f.family_name,
       COUNT(*) AS games,
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id
INNER JOIN families f ON o.family_id   = f.family_id
INNER JOIN results  r ON g.result_code = r.result_code
WHERE g.rated = 1
  AND g.my_color = 'black'                                           -- 흑 판만
GROUP BY f.family_name
ORDER BY games DESC, f.family_name
LIMIT 10;

-- 3) 확인: INNER JOIN으로 families까지 붙였을 때 빠지는 판 수 (레이팅 반영 판 기준)
--    games와 openings만 붙이면 모든 판이 남고, families까지 붙이면 family_id가 NULL인 판이 빠진다.
SELECT COUNT(*)                                        AS rated_games,     -- 레이팅 반영 판 전체
       COUNT(o.family_id)                              AS with_family,     -- 계열이 있는 판 (NULL은 안 셈)
       COUNT(*) - COUNT(o.family_id)                   AS dropped_by_join  -- INNER JOIN에서 빠지는 판
FROM games g
INNER JOIN openings o ON g.opening_id = o.opening_id
WHERE g.rated = 1;
