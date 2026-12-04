-- Q4 (최종, 2026-12-04): 정확도가 있는 판과 없는 판, 시간 제한 x 결과별 평균 정확도
-- 기준 (학생이 정함): 레이팅 반영 판만, 승·무·패 3행, 블리츠·래피드 나눔
-- 첫 버전(sql/drafts/q4_v1.sql)은 AVG만 구해서, 평균이 몇 판으로 계산됐는지(NULL이 몇 판 빠졌는지) 보이지 않았다.
-- 그래서 COUNT(*)와 COUNT(my_accuracy)를 나란히 두고, NULL을 0처럼 다루면 어떻게 틀어지는지 비교 칸을 더했다.
-- 한계: 정확도는 내가 Chess.com에서 분석을 돌린 판에만 있다. 어떤 판을 분석할지 내가 골랐기 때문에
--       정확도가 있는 판은 전체 판을 대표하지 못하고 치우칠 수 있다.
USE chess_project;

-- 1) 전체: 정확도가 있는 판과 없는 판
SELECT COUNT(*)                        AS all_games,      -- 모든 행을 센다 (NULL 상관없음)
       COUNT(g.my_accuracy)            AS with_accuracy,  -- my_accuracy가 NULL이 아닌 행만 센다
       COUNT(*) - COUNT(g.my_accuracy) AS accuracy_null   -- 둘의 차이 = NULL인 판
FROM games g
WHERE g.rated = 1;

-- 2) 시간 제한 x 결과별: 판 수, 정확도 있는 판, 비율, 평균 두 가지
SELECT g.time_class,
       r.outcome,
       COUNT(*)                                     AS games,           -- 그 묶음의 전체 판
       COUNT(g.my_accuracy)                         AS with_accuracy,   -- 그중 정확도가 있는 판
       ROUND(100 * COUNT(g.my_accuracy) / COUNT(*), 1) AS analyzed_pct, -- 분석을 돌린 비율(%)
       ROUND(AVG(g.my_accuracy), 1)                 AS avg_accuracy,    -- AVG: NULL은 빼고 평균 (분모 = COUNT(my_accuracy))
       ROUND(SUM(g.my_accuracy) / COUNT(*), 1)      AS wrong_avg_if_null_is_0  -- 비교용: 분모에 NULL 판까지 넣으면 (틀린 평균)
FROM games g
INNER JOIN results r ON g.result_code = r.result_code
WHERE g.rated = 1
GROUP BY g.time_class, r.outcome
ORDER BY g.time_class,                       -- 블리츠 먼저, 그다음 래피드 (알파벳 순)
         CASE r.outcome WHEN 'win'  THEN 1    -- 2026-12-04 수정: r.outcome 그대로 정렬하면 알파벳 순(draw, loss, win)이라
                        WHEN 'draw' THEN 2    --   무 -> 패 -> 승으로 나왔다. 승 -> 무 -> 패로 보이도록 순서 번호를 붙여 정렬한다.
                        ELSE 3 END;
