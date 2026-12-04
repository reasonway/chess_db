-- Q5 첫 버전 (2026-12-04): 레퍼토리 계열별 실전 판 수 - INNER JOIN으로 쓴 것
-- INNER JOIN은 양쪽에 짝이 있는 행만 남긴다. 실전에서 0판인 레퍼토리 계열은 결과에서 사라진다.
USE chess_project;

SELECT rp.my_side,                                     -- 레퍼토리로 두는 색
       f.family_name,                                  -- 레퍼토리 계열
       COUNT(*) AS games,                              -- 실전 판 수
       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,
       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,
       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,
       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1
                            WHEN r.outcome = 'draw' THEN 0.5
                            ELSE 0 END) / COUNT(*), 1) AS score_pct
FROM repertoire rp
INNER JOIN families f ON rp.family_id  = f.family_id    -- 레퍼토리 -> 계열 이름
INNER JOIN openings o ON o.family_id   = rp.family_id   -- 그 계열에 속한 세부 오프닝들
INNER JOIN games    g ON g.opening_id  = o.opening_id   -- 그 오프닝으로 둔 대국들
                     AND g.my_color    = rp.my_side     --   색까지 맞는 판만
INNER JOIN results  r ON g.result_code = r.result_code
WHERE g.rated = 1
GROUP BY rp.repertoire_id, rp.my_side, f.family_name
ORDER BY rp.repertoire_id;
