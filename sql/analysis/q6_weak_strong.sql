-- Q6 (최종, 2026-12-04): 색별 약한 오프닝 Top 3, 강한 오프닝 Top 3, 공부 추천(약한 1위)
-- 기준 (학생이 정함)
--   - 색별, 계열 단위, 레이팅 반영 판만, 점수율 = (승 + 0.5 x 무) / 판 수 (Q1·Q2와 같음)
--   - 최소 20판 이상인 계열만 (HAVING COUNT(*) >= 20)
--   - 약한 오프닝: 점수율 낮은 순 / 강한 오프닝: 점수율 높은 순 / 같으면 판 수가 많은 쪽 먼저
--   - 공부 추천 = 색별 약한 1위
-- 첫 버전(sql/drafts/q6_v1.sql)은 처음 기준대로 '진 판 수가 많은 순'이었다. 많이 둔 계열일수록 진 판도 많아서
-- 백 Italian Game(315판, 112패, 63.3%)이 약한 1위이자 강한 1위가 됐다. 그래서 약한 쪽도 점수율 순으로 바꿨다.
-- 주의: 백일 때의 계열 이름(Pirc, French, Caro-Kann 등)은 상대가 흑으로 고른 방어다.
--       "백 약한 1위 = Pirc"는 "상대가 Pirc로 받았을 때 내 점수가 가장 낮다"는 뜻이다.
USE chess_project;

-- 1) 백 - 약한 오프닝 Top 3
SELECT f.family_name,
       COUNT(*) AS games,                                            -- 판 수
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,  -- 진 판 수
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct  -- 점수율(%)
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id                -- 대국 -> 세부 오프닝
INNER JOIN families f ON o.family_id   = f.family_id                 -- 세부 오프닝 -> 계열
INNER JOIN results  r ON g.result_code = r.result_code               -- 결과 코드 -> 승/무/패
WHERE g.rated = 1
  AND g.my_color = 'white'                                           -- 묶기 전에: 백 판만
GROUP BY f.family_name
HAVING COUNT(*) >= 20                                                -- 묶은 뒤에: 20판 이상인 계열만
ORDER BY score_pct ASC, games DESC                                   -- 점수율 낮은 순, 같으면 판 수 많은 쪽
LIMIT 3;

-- 2) 백 - 강한 오프닝 Top 3 (1)과 같고 정렬만 반대)
SELECT f.family_name,
       COUNT(*) AS games,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id
INNER JOIN families f ON o.family_id   = f.family_id
INNER JOIN results  r ON g.result_code = r.result_code
WHERE g.rated = 1
  AND g.my_color = 'white'
GROUP BY f.family_name
HAVING COUNT(*) >= 20
ORDER BY score_pct DESC, games DESC                                  -- 점수율 높은 순
LIMIT 3;

-- 3) 흑 - 약한 오프닝 Top 3
SELECT f.family_name,
       COUNT(*) AS games,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id
INNER JOIN families f ON o.family_id   = f.family_id
INNER JOIN results  r ON g.result_code = r.result_code
WHERE g.rated = 1
  AND g.my_color = 'black'
GROUP BY f.family_name
HAVING COUNT(*) >= 20
ORDER BY score_pct ASC, games DESC
LIMIT 3;

-- 4) 흑 - 강한 오프닝 Top 3
SELECT f.family_name,
       COUNT(*) AS games,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id
INNER JOIN families f ON o.family_id   = f.family_id
INNER JOIN results  r ON g.result_code = r.result_code
WHERE g.rated = 1
  AND g.my_color = 'black'
GROUP BY f.family_name
HAVING COUNT(*) >= 20
ORDER BY score_pct DESC, games DESC
LIMIT 3;

-- 5) 공부 추천 문장에 들어갈 숫자: 색별 약한 1위 (1), 3)의 첫 행과 같다)
--    문장 예: "{색}으로 {계열}을 만난 {games}판 중 {losses}판을 졌고 점수율은 {score_pct}%다."
SELECT 'white' AS my_color, f.family_name,
       COUNT(*) AS games,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id
INNER JOIN families f ON o.family_id   = f.family_id
INNER JOIN results  r ON g.result_code = r.result_code
WHERE g.rated = 1
  AND g.my_color = 'white'
GROUP BY f.family_name
HAVING COUNT(*) >= 20
ORDER BY score_pct ASC, games DESC
LIMIT 1;                                                             -- 가장 약한 1개

SELECT 'black' AS my_color, f.family_name,
       COUNT(*) AS games,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id
INNER JOIN families f ON o.family_id   = f.family_id
INNER JOIN results  r ON g.result_code = r.result_code
WHERE g.rated = 1
  AND g.my_color = 'black'
GROUP BY f.family_name
HAVING COUNT(*) >= 20
ORDER BY score_pct ASC, games DESC
LIMIT 1;

-- 7) (2026-12-06 추가) 백 - 20판 이상인 계열 전체, 점수율 높은 순
--    진단 리포트의 '오프닝 점수율 막대'와 '강약 전체' 표에 쓴다. 1)~4)는 이 목록의 위·아래 3개다.
--    막대 길이는 score_pct(0~100) 그대로 쓴다.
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
  AND g.my_color = 'white'
GROUP BY f.family_name
HAVING COUNT(*) >= 20
ORDER BY score_pct DESC, games DESC;                                 -- LIMIT 없음: 20판 이상 전부

-- 8) (2026-12-06 추가) 흑 - 20판 이상인 계열 전체 (7)과 같고 색만 다르다)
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
  AND g.my_color = 'black'
GROUP BY f.family_name
HAVING COUNT(*) >= 20
ORDER BY score_pct DESC, games DESC;
