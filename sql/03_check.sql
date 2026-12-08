-- 03_check.sql : 데이터가 제대로 들어갔는지 확인하는 조회
USE chess_project;

-- 1) 테이블별 행 수
--    기대값 (전체 데이터, 2026-12-04 기준): families 149, results 11, openings 620, games 1708, repertoire 3
--    (repertoire는 2026-11-26에는 1행, 2026-12-04에 3행으로 바꿈)
--    variations 17 (2026-12-06 이탈리안 8행으로 시작, 2026-12-08 Ruy Lopez 3·French 3·Pirc 3행 추가)
--    (처음 100판 시험판일 때: families 149, results 11, openings 84, games 100, repertoire 1)
SELECT 'families' AS table_name, COUNT(*) AS row_count FROM families
UNION ALL SELECT 'results',    COUNT(*) FROM results
UNION ALL SELECT 'openings',   COUNT(*) FROM openings
UNION ALL SELECT 'games',      COUNT(*) FROM games
UNION ALL SELECT 'repertoire', COUNT(*) FROM repertoire
UNION ALL SELECT 'variations', COUNT(*) FROM variations
-- ORDER BY 추가 (2026-12-06): UNION ALL은 행 순서를 정해 주지 않아서 TiDB에서는 순서가 바뀌어 나왔다.
ORDER BY table_name;

-- 2) 정확도가 비어 있는 판 수: COUNT(*)는 모든 행, COUNT(my_accuracy)는 NULL이 아닌 행만 센다
SELECT COUNT(*) AS all_games,
       COUNT(my_accuracy) AS with_accuracy,
       COUNT(*) - COUNT(my_accuracy) AS accuracy_null
FROM games;

-- 3) JOIN 맛보기: 색별 승/무/패 (Q1의 첫 버전)
SELECT g.my_color, r.outcome, COUNT(*) AS games
FROM games g
INNER JOIN results r ON g.result_code = r.result_code
GROUP BY g.my_color, r.outcome
ORDER BY g.my_color, r.outcome;

-- 4) 직접 연결한(manual) 오프닝 확인
SELECT o.opening_name, f.family_name
FROM openings o
INNER JOIN families f ON o.family_id = f.family_id
WHERE o.family_match = 'manual';

-- 5) 계열이 NULL인 오프닝과 그 오프닝으로 둔 판 수 (기대값: Undefined 1개, 2판)
--    'family_id = NULL'은 참/거짓이 아니라 '모름'이 되어 아무 행도 안 나온다. 그래서 IS NULL을 쓴다.
--    games 쪽은 LEFT JOIN으로 붙여서, 그 오프닝으로 둔 판이 0판이어도 오프닝이 목록에 남게 한다.
SELECT o.opening_id, o.opening_name, o.family_match, COUNT(g.game_id) AS games
FROM openings o
LEFT JOIN games g ON g.opening_id = o.opening_id
WHERE o.family_id IS NULL
GROUP BY o.opening_id, o.opening_name, o.family_match;
