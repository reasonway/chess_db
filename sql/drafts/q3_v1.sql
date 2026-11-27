-- Q3 첫 버전 (2026-11-27): 흑으로 1.e4를 만났을 때 내 첫 응수별 판 수
-- 판 수만 세었다. 결과(승·무·패)는 아직 없다.
USE chess_project;

SELECT g.first_moves,                 -- 예: '1.e4 e5' = 상대 1.e4, 내 응수 e5
       COUNT(*) AS games
FROM games g
WHERE g.rated = 1
  AND g.my_color = 'black'            -- 내가 흑인 판
  AND g.first_moves LIKE '1.e4%'      -- 상대 첫 수가 1.e4 ('%'는 뒤에 무엇이 와도 된다는 뜻)
GROUP BY g.first_moves
ORDER BY games DESC;
