-- Q3 (최종, 2026-11-27): 흑으로 1.e4를 만났을 때 쓴 방어와 방어별 결과
-- 기준 (학생이 정함)
--   - 주 표: 내 첫 응수(first_moves의 두 번째 수)로 묶는다. 예: '1.e4 c5' = 시실리안
--   - 보조 표: 1...e5로 받은 판이 많아서(544판 중 511판), 그 뒤 어떤 계열이 나왔는지 나눠 본다
--   - 점수율 = (승 + 0.5 x 무) / 판 수, 레이팅 반영 판만, 블리츠·래피드 합침 (Q1·Q2와 같음)
-- 첫 버전(sql/drafts/q3_v1.sql)은 응수별 판 수만 셌다. 여기에 results를 붙여 승·무·패와 점수율을 더했다.
USE chess_project;

-- 1) 주 표: 내 첫 응수별 결과
--    share_pct (2026-12-04 추가): 진단 리포트의 "1...e5 비율"을 페이지에서 계산하지 않고 SQL에서 내려고 더했다.
--    분모는 괄호 안 SELECT(서브쿼리)로 센 '흑으로 1.e4를 만난 판 전체'다 (3)의 확인 쿼리와 같은 조건).
SELECT g.first_moves,                                                -- '1.e4 e5' 같은 첫 수 한 쌍
       COUNT(*) AS games,                                            -- 판 수
       ROUND(100 * COUNT(*) / (SELECT COUNT(*)
                                 FROM games g2
                                WHERE g2.rated = 1
                                  AND g2.my_color = 'black'
                                  AND g2.first_moves LIKE '1.e4 %'), 1) AS share_pct,  -- 이 응수의 비율(%)
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct  -- 점수율(%)
FROM games g
INNER JOIN results r ON g.result_code = r.result_code                -- 결과 코드 -> 승/무/패
WHERE g.rated = 1
  AND g.my_color = 'black'                                           -- 내가 흑
  AND g.first_moves LIKE '1.e4 %'                                    -- 상대 첫 수 1.e4 + 내 응수가 있는 판
GROUP BY g.first_moves
ORDER BY games DESC;

-- 2) 보조 표: 1...e5로 받은 판은 그 뒤 어떤 계열이 됐나 (계열은 상대가 2수째부터 고른 것이 많다)
SELECT f.family_name,
       COUNT(*) AS games,
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct
FROM games g
INNER JOIN openings o ON g.opening_id  = o.opening_id                -- 대국 -> 세부 오프닝
INNER JOIN families f ON o.family_id   = f.family_id                 -- 세부 오프닝 -> 계열
INNER JOIN results  r ON g.result_code = r.result_code
WHERE g.rated = 1
  AND g.my_color = 'black'
  AND g.first_moves = '1.e4 e5'                                      -- 1.e4 e5로 시작한 판만
GROUP BY f.family_name
ORDER BY games DESC, f.family_name;

-- 3) 확인: 1)의 판 수 합계 = 흑으로 1.e4를 만난 레이팅 반영 판 수
SELECT COUNT(*) AS black_vs_e4_games
FROM games g
WHERE g.rated = 1
  AND g.my_color = 'black'
  AND g.first_moves LIKE '1.e4 %';
