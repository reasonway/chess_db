-- Q7 (2026-12-06): 이탈리안 게임을 바리에이션 단위로 보면 판 수와 결과가 어떤가 (백·흑 따로)
-- 기준 (학생이 정함)
--   - 바리에이션 목록은 variations 테이블 (8개, 직접 작성). Chess.com이 이름을 붙인 바리에이션만 센다.
--     그래서 블랙번 실링처럼 Chess.com 이름에 없는 수순은 빠진다.
--   - 어떤 오프닝이 어느 바리에이션인지: openings.eco_url(Chess.com 오프닝 주소)에 url_pattern을 REGEXP로 맞춘다.
--     REGEXP는 "이 글자 묶음이 주소 안에 들어 있나"를 본다. 'Knight-Attack|Traxler'의 | 는 "또는"이다.
--   - 레이팅 반영 판만, 점수율 = (승 + 0.5 x 무) / 판 수 (Q1~Q6과 같음)
--   - 0판인 바리에이션도 남도록 LEFT JOIN. 게임 조건(색, rated)은 WHERE가 아니라 ON에 둔다 (Q5와 같은 이유).
--     판 수는 COUNT(*)가 아니라 COUNT(g.game_id)로 센다 (짝 없는 NULL 행을 세지 않으려고).
--   - 부모(나이트 어택) 바로 다음에 자식(폴레리오, 프리츠, 울베슈타드, 트랙슬러)이 오게 정렬한다.
--   - 주의: 부모 행은 자식 패턴과 상관없이 따로 센다. 한 오프닝 주소가 두 자식 패턴에 동시에 맞거나
--     어느 자식에도 안 맞을 수 있어서, 자식 판 수의 합은 부모 판 수와 다를 수 있다.
-- 백·흑을 따로 보려고 같은 모양의 SELECT를 두 번 쓴다 (Q2처럼). 결과 표 1번 = 백, 2번 = 흑.
USE chess_project;

-- 1) 백일 때
SELECT 'white' AS my_color,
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
       -- 화면 표시용 구분 (페이지가 숫자를 비교하지 않도록 SQL에서 정함): 0판 / 10판 미만(참고용) / 10판 이상
       CASE WHEN COUNT(g.game_id) = 0  THEN 'none'
            WHEN COUNT(g.game_id) < 10 THEN 'small'
            ELSE 'ok' END AS sample_size,
       -- (2026-12-06 추가) 진단 탭 막대 색 구분. 페이지가 숫자를 비교하지 않도록 SQL에서 정한다.
       --   none = 0판, small = 10판 미만, above = 이탈리안 전체 점수율 이상, below = 미만
       --   이탈리안 전체 점수율은 괄호 안 SELECT(서브쿼리)로 센다: 같은 계열·같은 색·레이팅 판 전체 (Q2의 Italian Game 행과 같은 값)
       --   비교는 화면에 보이는 값끼리 하려고 둘 다 소수 첫째 자리로 반올림한 뒤 한다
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
                      WHERE o2.family_id = v.family_id       -- 이 바리에이션의 계열(Italian Game)
                        AND g2.my_color  = 'white'
                        AND g2.rated     = 1)
            THEN 'above' ELSE 'below' END AS bar_group
FROM variations v
LEFT JOIN openings o ON o.family_id = v.family_id                    -- 같은 계열(Italian Game)의 오프닝 중
                    AND o.eco_url REGEXP v.url_pattern               --   주소에 패턴이 들어 있는 것만
LEFT JOIN games    g ON g.opening_id = o.opening_id                  -- 그 오프닝으로 둔 대국
                    AND g.my_color   = 'white'                       --   백으로 둔 판만  <- ON에 둔다
                    AND g.rated      = 1                             --   레이팅 반영 판만 <- ON에 둔다
LEFT JOIN results  r ON r.result_code = g.result_code
GROUP BY v.variation_id, v.parent_id, v.name_ko, v.family_id   -- family_id: 서브쿼리가 쓰므로 함께 묶는다
ORDER BY COALESCE(v.parent_id, v.variation_id),                      -- 자식은 부모 번호로 묶어서
         v.parent_id IS NOT NULL,                                    -- 부모(0)가 자식(1)보다 먼저
         v.variation_id;

-- 2) 흑일 때 (1)과 같고 색만 다르다
SELECT 'black' AS my_color,
       v.variation_id,
       v.parent_id,
       v.name_ko,
       COUNT(g.game_id) AS games,
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END)
                 / NULLIF(COUNT(g.game_id), 0), 1) AS score_pct,
       CASE WHEN COUNT(g.game_id) = 0  THEN 'none'
            WHEN COUNT(g.game_id) < 10 THEN 'small'
            ELSE 'ok' END AS sample_size,
       -- (2026-12-06 추가) 진단 탭 막대 색 구분. 페이지가 숫자를 비교하지 않도록 SQL에서 정한다.
       --   none = 0판, small = 10판 미만, above = 이탈리안 전체 점수율 이상, below = 미만
       --   이탈리안 전체 점수율은 괄호 안 SELECT(서브쿼리)로 센다: 같은 계열·같은 색·레이팅 판 전체 (Q2의 Italian Game 행과 같은 값)
       --   비교는 화면에 보이는 값끼리 하려고 둘 다 소수 첫째 자리로 반올림한 뒤 한다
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
                      WHERE o2.family_id = v.family_id       -- 이 바리에이션의 계열(Italian Game)
                        AND g2.my_color  = 'black'
                        AND g2.rated     = 1)
            THEN 'above' ELSE 'below' END AS bar_group
FROM variations v
LEFT JOIN openings o ON o.family_id = v.family_id
                    AND o.eco_url REGEXP v.url_pattern
LEFT JOIN games    g ON g.opening_id = o.opening_id
                    AND g.my_color   = 'black'
                    AND g.rated      = 1
LEFT JOIN results  r ON r.result_code = g.result_code
GROUP BY v.variation_id, v.parent_id, v.name_ko, v.family_id   -- family_id: 서브쿼리가 쓰므로 함께 묶는다
ORDER BY COALESCE(v.parent_id, v.variation_id),
         v.parent_id IS NOT NULL,
         v.variation_id;
