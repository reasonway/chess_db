-- app_variations.sql (2026-12-06): AI Studio 웹앱용 - 이탈리안 게임 바리에이션별 판 수·승무패·점수율 (백·흑, 0판 포함)
-- 원래 쿼리: sql/analysis/q7_italian_variations.sql 1번(백)·2번(흑). 계산은 Q7과 같고 기간 필터만 더했다.
--
-- ? 순서 (웹앱이 이 순서대로 값을 넘긴다). ?는 SQL에 적힌 순서대로 번호가 붙는다:
--          SELECT 안의 괄호(서브쿼리)가 FROM 아래의 LEFT JOIN보다 먼저 나오므로 1·2번이 서브쿼리 쪽이다.
--   1번 ?  기간 시작 (서브쿼리: 이탈리안 전체 점수율을 셀 때)  예: '2026-03-01 00:00:00'
--   2번 ?  기간 끝   (서브쿼리)                               예: '2026-11-27 00:00:00'
--   3번 ?  기간 시작 (LEFT JOIN games: 바리에이션별로 셀 때)    1번과 같은 값
--   4번 ?  기간 끝   (LEFT JOIN games)                         2번과 같은 값
--   같은 기간을 두 군데서 쓰기 때문에 같은 값을 두 번 넘긴다 (?는 이름이 없어서 한 번 넘긴 값을 다시 쓸 수 없다).
--   최소 판 수는 없다. 0판인 바리에이션도 보여야 해서 HAVING으로 거르지 않는다 (Q7과 같음).
--
-- Q7과 다른 점
--   - 기간 필터를 LEFT JOIN games의 ON에 넣었다. WHERE에 넣으면 짝 없는(0판) 바리에이션 행이 사라진다 (Q5·Q7과 같은 이유).
--   - Q7은 백·흑을 SELECT 두 개로 나눴지만, 웹앱이 쿼리 하나로 받을 수 있게 색 목록 c('white', 'black')를
--     괄호 안 SELECT로 만들고 variations와 CROSS JOIN 했다.
--     CROSS JOIN = 연결 조건 없이 모든 짝을 만든다: 색 2개 x 바리에이션 8개 = 16행. 판이 없어도 16행이 모두 남는다.
--   - 결과 순서: 백(white) 먼저, 그 안에서는 Q7과 같은 순서 (부모 바로 다음에 자식).
SELECT c.my_color,                                                   -- 내 색
       v.variation_id,
       v.parent_id,                                                  -- NULL이면 맨 위 항목, 값이 있으면 그 항목의 하위
       v.name_ko,                                                    -- 바리에이션 이름
       COUNT(g.game_id) AS games,                                    -- 판 수 (0판이면 0)
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END)
                 / NULLIF(COUNT(g.game_id), 0), 1) AS score_pct,     -- 0판이면 NULL (계산할 수 없음)
       CASE WHEN COUNT(g.game_id) = 0  THEN 'none'                   -- 화면 표시용 구분 (Q7과 같음)
            WHEN COUNT(g.game_id) < 10 THEN 'small'
            ELSE 'ok' END AS sample_size,
       -- 막대 색 구분 (Q7과 같음): 같은 색·같은 기간의 이탈리안 전체 점수율 이상이면 above, 미만이면 below
       CASE WHEN COUNT(g.game_id) = 0  THEN 'none'
            WHEN COUNT(g.game_id) < 10 THEN 'small'
            WHEN ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                                      WHEN r.outcome = 'draw' THEN 0.5
                                      ELSE 0 END) / COUNT(g.game_id), 1)
                 >= (SELECT ROUND(100 * SUM(CASE WHEN r2.outcome = 'win'  THEN 1
                                                 WHEN r2.outcome = 'draw' THEN 0.5
                                                 ELSE 0 END) / COUNT(*), 1)
                       FROM games g2
                       INNER JOIN openings o2 ON g2.opening_id  = o2.opening_id
                       INNER JOIN results  r2 ON g2.result_code = r2.result_code
                      WHERE o2.family_id  = v.family_id      -- 이 바리에이션의 계열(Italian Game)
                        AND g2.my_color   = c.my_color       -- 이 행의 색
                        AND g2.rated      = 1
                        AND g2.played_at >= ?                -- 1번 ? : 기간 시작
                        AND g2.played_at <  ?)               -- 2번 ? : 기간 끝
            THEN 'above' ELSE 'below' END AS bar_group
FROM (SELECT 'white' AS my_color UNION ALL SELECT 'black') c        -- 색 목록 (2행)
CROSS JOIN variations v                                              -- 색 x 바리에이션 = 16행
LEFT JOIN openings o ON o.family_id = v.family_id                    -- 같은 계열(Italian Game)의 오프닝 중
                    AND o.eco_url REGEXP v.url_pattern               --   주소에 패턴이 들어 있는 것만
LEFT JOIN games    g ON g.opening_id = o.opening_id                  -- 그 오프닝으로 둔 대국
                    AND g.my_color   = c.my_color                    --   이 행의 색으로 둔 판만 <- ON에 둔다
                    AND g.rated      = 1                             --   레이팅 판만           <- ON에 둔다
                    AND g.played_at >= ?                             --   3번 ? : 기간 시작     <- ON에 둔다
                    AND g.played_at <  ?                             --   4번 ? : 기간 끝       <- ON에 둔다
LEFT JOIN results  r ON r.result_code = g.result_code
GROUP BY c.my_color, v.variation_id, v.parent_id, v.name_ko, v.family_id
ORDER BY c.my_color DESC,                                            -- white, black 순
         COALESCE(v.parent_id, v.variation_id),                      -- 자식은 부모 번호로 묶어서
         v.parent_id IS NOT NULL,                                    -- 부모(0)가 자식(1)보다 먼저
         v.variation_id;
