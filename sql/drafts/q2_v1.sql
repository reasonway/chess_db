-- Q2 첫 버전 (2026-11-27): 색별로 가장 자주 둔 오프닝 계열 10개
-- 기준: 레이팅 반영 판만(rated = 1), 점수율 = (승 + 0.5 x 무) / 판 수 (Q1과 같음)
USE chess_project;

SELECT g.my_color,                                   -- 내 색
       f.family_name,                                -- 오프닝 계열 이름
       COUNT(*) AS games                             -- 그 색으로 그 계열을 둔 판 수
FROM games g
INNER JOIN openings o ON g.opening_id = o.opening_id -- 대국 -> 세부 오프닝
INNER JOIN families f ON o.family_id  = f.family_id  -- 세부 오프닝 -> 계열
WHERE g.rated = 1
GROUP BY g.my_color, f.family_name                   -- 색 x 계열 별로 묶는다
ORDER BY games DESC                                  -- 많이 둔 순서
LIMIT 10;                                            -- 위에서 10개
