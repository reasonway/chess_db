-- Q5 (최종, 2026-12-04): 레퍼토리 계열이 실전에서 몇 판 나왔나 (0판 포함), 승·무·패, 점수율
-- 기준 (학생이 정함)
--   - 레퍼토리는 계열 단위 3개 (백 Italian Game, 흑 Sicilian Defense, 흑 Nimzo-Indian Defense)
--   - 색(my_side)까지 맞는 판만 센다. 레이팅 반영 판만, 점수율 = (승 + 0.5 x 무) / 판 수 (Q1~Q3와 같음)
--   - 실전에서 0판인 계열도 남도록 LEFT JOIN
-- 첫 버전(sql/drafts/q5_v1_inner.sql)은 INNER JOIN이었다. INNER JOIN은 0판인 레퍼토리 계열을 결과에서 지운다.
-- LEFT JOIN에서 조심한 두 가지:
--   (1) 오른쪽 테이블(games) 조건(rated, 색)은 WHERE가 아니라 ON에 둔다.
--       WHERE에 두면 짝이 없어 NULL로 채워진 행이 'NULL = 1' 비교에서 빠져서 INNER JOIN과 같아진다.
--   (2) 판 수는 COUNT(*)가 아니라 COUNT(g.game_id)로 센다.
--       0판인 계열도 LEFT JOIN 결과에는 NULL로 채운 1행이 남아서 COUNT(*)는 1을 센다.
-- 세는 기준 주의: 계열은 Chess.com 이름 기준으로 연결했다. 그래서 흑 Sicilian 8판 중 3판은 1...e6으로 시작한 판이다
-- (Q3에서 첫 응수 c5로 세면 6판).
USE chess_project;

-- 1) 레퍼토리 계열별 실전 결과 (LEFT JOIN, 0판 포함)
SELECT rp.repertoire_id,
       rp.my_side,                                                   -- 레퍼토리로 두는 색
       f.family_name,                                                -- 레퍼토리 계열
       rp.note,                                                      -- 메모 (세부 라인)
       COUNT(g.game_id) AS games,                                    -- 실전 판 수 (짝 없는 NULL 행은 안 셈 -> 0판이면 0)
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,    -- NULL 행은 ELSE 0
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END)
                 / NULLIF(COUNT(g.game_id), 0), 1) AS score_pct,     -- 0판이면 0으로 나누지 않고 NULL(계산할 수 없음)
       -- share_pct (2026-12-06 추가, 진단 리포트의 '레퍼토리 실전 등장' 막대 길이):
       -- 그 색으로 둔 레이팅 반영 판 전체 중 이 레퍼토리 계열이 나온 판의 비율(%).
       -- 분모는 괄호 안 SELECT(서브쿼리)로 센다. g2.my_color = rp.my_side 로 이 행의 색과 맞춘다.
       ROUND(100 * COUNT(g.game_id) / (SELECT COUNT(*)
                                         FROM games g2
                                        WHERE g2.rated = 1
                                          AND g2.my_color = rp.my_side), 1) AS share_pct
FROM repertoire rp
INNER JOIN families f ON rp.family_id  = f.family_id                 -- 레퍼토리 -> 계열 이름 (항상 짝이 있다)
LEFT  JOIN openings o ON o.family_id   = rp.family_id                -- 그 계열의 세부 오프닝 (없어도 레퍼토리 행은 남김)
LEFT  JOIN games    g ON g.opening_id  = o.opening_id                -- 그 오프닝으로 둔 대국 (없어도 남김)
                     AND g.my_color    = rp.my_side                  --   색이 맞는 판만  <- ON에 둔다
                     AND g.rated       = 1                           --   레이팅 반영 판만 <- ON에 둔다
LEFT  JOIN results  r ON g.result_code = r.result_code
GROUP BY rp.repertoire_id, rp.my_side, f.family_name, rp.note
ORDER BY rp.repertoire_id;
-- 결과 비교 (2026-12-04): 지금 레퍼토리 3개는 모두 실전에 나와서(315, 8, 13판)
-- 첫 버전(INNER JOIN)과 이 최종 버전(LEFT JOIN)의 결과가 같다. 0판인 계열이 생기면 INNER JOIN에서만 사라진다.
