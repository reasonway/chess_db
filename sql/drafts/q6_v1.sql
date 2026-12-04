-- Q6 첫 버전 (2026-12-04): 처음 기준 - 약한 오프닝 = 진 판 수가 많은 순 (백, 20판 이상)
-- 이 버전의 문제: 많이 둔 계열일수록 진 판도 많아서, 점수율이 가장 높은 Italian Game(63.3%)이 '약한 1위'가 된다.
USE chess_project;

SELECT f.family_name,
       COUNT(*) AS games,                                            -- 판 수
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,  -- 진 판 수
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct  -- 점수율(%)
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id
INNER JOIN families f ON o.family_id   = f.family_id
INNER JOIN results  r ON g.result_code = r.result_code
WHERE g.rated = 1
  AND g.my_color = 'white'
GROUP BY f.family_name
HAVING COUNT(*) >= 20             -- 묶은 '뒤에' 판 수로 거른다 (WHERE는 묶기 전 한 판씩 거름)
ORDER BY losses DESC              -- 진 판 수가 많은 순
LIMIT 3;
