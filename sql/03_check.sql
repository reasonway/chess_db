-- 03_check.sql : 데이터가 제대로 들어갔는지 확인하는 조회
USE chess_project;

-- 1) 테이블별 행 수 (기대값: families 149, results 11, openings 84, games 100, repertoire 1)
SELECT 'families' AS table_name, COUNT(*) AS row_count FROM families
UNION ALL SELECT 'results',    COUNT(*) FROM results
UNION ALL SELECT 'openings',   COUNT(*) FROM openings
UNION ALL SELECT 'games',      COUNT(*) FROM games
UNION ALL SELECT 'repertoire', COUNT(*) FROM repertoire;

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
