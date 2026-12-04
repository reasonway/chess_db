-- Q4 첫 버전 (2026-12-04): 시간 제한 x 결과별 평균 정확도
-- 기준: 레이팅 반영 판만, 승·무·패 3행, 블리츠·래피드 나눔
USE chess_project;

SELECT g.time_class,                         -- 블리츠 / 래피드
       r.outcome,                            -- win / draw / loss
       ROUND(AVG(g.my_accuracy), 1) AS avg_accuracy   -- 평균 정확도
FROM games g
INNER JOIN results r ON g.result_code = r.result_code
WHERE g.rated = 1
GROUP BY g.time_class, r.outcome
ORDER BY g.time_class, r.outcome;
