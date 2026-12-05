-- app_family.sql (2026-12-06): AI Studio 웹앱용 - 색별 오프닝 계열 점수율 (최소 판 수 이상만)
-- 원래 쿼리: sql/analysis/q6_weak_strong.sql 7번(백)·8번(흑) = 20판 이상 계열 전체, 점수율 높은 순
--            (계산은 Q2·Q6과 같다: 레이팅 판만, 점수율 = (승 + 0.5 x 무) / 판 수)
--
-- ? 순서 (웹앱이 이 순서대로 값을 넘긴다)
--   1번 ?  기간 시작  played_at >= ?        예: '2026-03-01 00:00:00'
--   2번 ?  기간 끝    played_at <  ?        예: '2026-11-27 00:00:00'
--   3번 ?  최소 판 수 HAVING COUNT(*) >= ?   예: 20 (Q6과 같은 기준)
--
-- Q6과 다른 점: Q6은 백·흑을 SELECT 두 개로 나눴지만, 웹앱이 쿼리 하나로 받을 수 있게
--              my_color도 GROUP BY에 넣어 한 번에 묶었다. 결과는 백(white) 먼저, 그 안에서 점수율 높은 순.
--              약한 Top 3·강한 Top 3는 이 목록의 아래·위 3개다 (Q6 1~4번과 같은 관계).
-- 계열이 NULL인 판(Undefined)은 Q2·Q6처럼 INNER JOIN에서 빠진다.
SELECT g.my_color,                                                   -- 내 색
       f.family_name,                                                -- 오프닝 계열
       COUNT(*) AS games,                                            -- 판 수
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,    -- 승
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,   -- 무
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,  -- 패
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct  -- 점수율(%)
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id                -- 대국 -> 세부 오프닝
INNER JOIN families f ON o.family_id   = f.family_id                 -- 세부 오프닝 -> 계열
INNER JOIN results  r ON g.result_code = r.result_code               -- 결과 코드 -> 승/무/패
WHERE g.rated = 1                                                    -- 레이팅 판만
  AND g.played_at >= ?                                               -- 1번 ? : 기간 시작
  AND g.played_at <  ?                                               -- 2번 ? : 기간 끝
GROUP BY g.my_color, f.family_name                                   -- 색 x 계열로 묶는다
HAVING COUNT(*) >= ?                                                 -- 3번 ? : 묶은 뒤에 최소 판 수 이상만
ORDER BY g.my_color DESC,                                            -- white, black 순
         score_pct DESC, games DESC;                                 -- 점수율 높은 순, 같으면 판 수 많은 쪽
