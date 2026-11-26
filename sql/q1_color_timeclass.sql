-- Q1 (최종, 2026-11-27): 백/흑, 시간 제한별 점수율
-- 기준 (학생이 정함)
--   - 점수율 = (승 + 0.5 x 무) / 전체 판 수   (체스에서 흔히 쓰는 방식, 무승부 = 반 승)
--   - 시간 제한은 time_class(blitz/rapid) 단위
--   - 레이팅 반영 판만 (rated = 1)
-- 첫 버전(sql/drafts/q1_v1.sql)은 GROUP BY에 outcome까지 넣어서 한 묶음이 승/무/패 3행으로 나뉘었다.
-- 그래서 점수율을 한 행에서 계산할 수 없었다. outcome을 GROUP BY에서 빼고, CASE로 승/무/패를 세도록 고쳤다.
USE chess_project;

SELECT g.time_class,                                               -- 블리츠 / 래피드
       g.my_color,                                                 -- 내 색
       COUNT(*) AS games,                                          -- 그 묶음의 전체 판 수
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,   -- 이긴 판이면 1, 아니면 0 -> 더하면 승 수
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,  -- 무승부 수
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses, -- 패 수
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1        -- 승 = 1점
                            WHEN r.outcome = 'draw' THEN 0.5      -- 무 = 0.5점
                            ELSE 0 END)                           -- 패 = 0점
                 / COUNT(*), 1) AS score_pct                      -- 점수 합 / 판 수 x 100, 소수 첫째 자리
FROM games g
INNER JOIN results r                                               -- 결과 코드(resigned 등)를 승/무/패로 바꾸려고 연결
        ON g.result_code = r.result_code
WHERE g.rated = 1                                                  -- 레이팅 반영 판만
GROUP BY g.time_class, g.my_color                                  -- 시간 제한 x 색 = 4개 묶음
ORDER BY g.time_class, g.my_color;
