-- Q1 첫 버전 (2026-11-27): 백/흑, 시간 제한별 승·무·패 판 수
-- 기준: 레이팅 반영 판만(rated = 1), 시간 제한은 time_class(blitz/rapid)
USE chess_project;

SELECT g.my_color,                          -- 내 색
       g.time_class,                        -- 블리츠 / 래피드
       r.outcome,                           -- win / draw / loss (results 표에서 가져옴)
       COUNT(*) AS games                    -- 그 묶음에 속한 판 수
FROM games g
INNER JOIN results r                        -- games의 결과 코드(resigned 등)를
        ON g.result_code = r.result_code    --   results에서 찾아 승/무/패로 바꾼다
WHERE g.rated = 1                           -- 레이팅 반영 판만
GROUP BY g.my_color, g.time_class, r.outcome  -- 색 x 시간 제한 x 결과 별로 묶는다
ORDER BY g.time_class, g.my_color, r.outcome;
