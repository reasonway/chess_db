// 자동 생성 파일: tools/export_results.py 가 sql/analysis/ 의 SQL을 MySQL에서 실행한 결과다.
// 직접 고치지 말 것. SQL을 고쳤으면 스크립트를 다시 실행한다.
window.RESULTS_GENERATED = "2026-12-08 16:51";   // 생성 시각 (페이지 아래쪽에 표시)
window.RESULTS = {
 "q0": {
  "file": "sql/analysis/q0_data_summary.sql",
  "sql": "-- Q0 (2026-12-04): 진단 리포트 「데이터와 방법」에 쓰는 숫자\n-- 진단 리포트의 숫자는 모두 sql/analysis/의 SQL 결과에서만 나온다는 규칙 때문에 만들었다.\nUSE chess_project;\n\n-- 1) 대국 수와 기간: 전체, 블리츠, 래피드, 레이팅 반영, 첫 판과 마지막 판 (한국 시간)\nSELECT COUNT(*)                                              AS all_games,\n       SUM(CASE WHEN time_class = 'blitz' THEN 1 ELSE 0 END) AS blitz_games,\n       SUM(CASE WHEN time_class = 'rapid' THEN 1 ELSE 0 END) AS rapid_games,\n       SUM(CASE WHEN rated = 1 THEN 1 ELSE 0 END)            AS rated_games,\n       DATE(MIN(played_at))                                  AS first_day,\n       DATE(MAX(played_at))                                  AS last_day\nFROM games;\n\n-- 2) 테이블 수: 이 DB(chess_project)에 있는 테이블 개수 (information_schema는 MySQL이 DB 정보를 담아 두는 곳)\nSELECT COUNT(*) AS table_count\nFROM information_schema.tables\nWHERE table_schema = 'chess_project';\n\n-- 3) 테이블별 행 수 (03_check.sql 1번과 같은 쿼리)\nSELECT 'families' AS table_name, COUNT(*) AS row_count FROM families\nUNION ALL SELECT 'openings',   COUNT(*) FROM openings\nUNION ALL SELECT 'results',    COUNT(*) FROM results\nUNION ALL SELECT 'games',      COUNT(*) FROM games\nUNION ALL SELECT 'repertoire', COUNT(*) FROM repertoire\nUNION ALL SELECT 'variations', COUNT(*) FROM variations    -- 2026-12-06 추가 (Q7)\n-- ORDER BY 추가 (2026-12-06): UNION ALL은 행 순서를 정해 주지 않는다.\n-- 로컬 MySQL은 쓴 순서대로 나왔지만 TiDB에서는 순서가 바뀌어 나왔다. 그래서 테이블 이름 순으로 고정한다.\n-- (UNION 전체에 붙는 ORDER BY는 맨 마지막에 한 번만 쓰고, 첫 SELECT의 별칭 table_name을 쓴다)\nORDER BY table_name;\n\n-- 4) (2026-12-04 추가) 시간 제한별 가장 최근 레이팅: 레이팅 반영 판 중 가장 늦게 끝난 판의 my_rating\n--    my_rating은 그 판이 끝난 뒤의 내 레이팅이다.\n--    괄호 안 SELECT(서브쿼리)가 '같은 시간 제한에서 가장 늦은 종료 시각'을 찾고, 바깥 WHERE가 그 판을 고른다.\nSELECT g.time_class,\n       g.played_at  AS last_played,       -- 마지막 판이 끝난 시각 (한국 시간)\n       g.my_rating  AS latest_rating      -- 그 판이 끝난 뒤 레이팅\nFROM games g\nWHERE g.rated = 1\n  AND g.played_at = (SELECT MAX(g2.played_at)\n                       FROM games g2\n                      WHERE g2.rated = 1\n                        AND g2.time_class = g.time_class)   -- 바깥 행과 같은 시간 제한\nORDER BY g.time_class;\n\n-- 5) (2026-12-04 추가) 전체 승·무·패와 점수율: 레이팅 반영 판 (다른 분석과 같은 기준)\nSELECT COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN results r ON g.result_code = r.result_code\nWHERE g.rated = 1;\n",
  "tables": [
   {
    "columns": [
     "all_games",
     "blitz_games",
     "rapid_games",
     "rated_games",
     "first_day",
     "last_day"
    ],
    "rows": [
     [
      "1708",
      "1173",
      "535",
      "1666",
      "2026-03-08",
      "2026-11-26"
     ]
    ]
   },
   {
    "columns": [
     "table_count"
    ],
    "rows": [
     [
      "6"
     ]
    ]
   },
   {
    "columns": [
     "table_name",
     "row_count"
    ],
    "rows": [
     [
      "families",
      "149"
     ],
     [
      "games",
      "1708"
     ],
     [
      "openings",
      "620"
     ],
     [
      "repertoire",
      "3"
     ],
     [
      "results",
      "11"
     ],
     [
      "variations",
      "17"
     ]
    ]
   },
   {
    "columns": [
     "time_class",
     "last_played",
     "latest_rating"
    ],
    "rows": [
     [
      "blitz",
      "2026-11-26 19:54:57",
      "822"
     ],
     [
      "rapid",
      "2026-11-22 17:01:11",
      "1267"
     ]
    ]
   },
   {
    "columns": [
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "1666",
      "839",
      "72",
      "755",
      "52.5"
     ]
    ]
   }
  ]
 },
 "q1": {
  "file": "sql/analysis/q1_color_timeclass.sql",
  "sql": "-- Q1 (최종, 2026-11-27): 백/흑, 시간 제한별 점수율\n-- 기준 (학생이 정함)\n--   - 점수율 = (승 + 0.5 x 무) / 전체 판 수   (체스에서 흔히 쓰는 방식, 무승부 = 반 승)\n--   - 시간 제한은 time_class(blitz/rapid) 단위\n--   - 레이팅 반영 판만 (rated = 1)\n-- 첫 버전(sql/drafts/q1_v1.sql)은 GROUP BY에 outcome까지 넣어서 한 묶음이 승/무/패 3행으로 나뉘었다.\n-- 그래서 점수율을 한 행에서 계산할 수 없었다. outcome을 GROUP BY에서 빼고, CASE로 승/무/패를 세도록 고쳤다.\nUSE chess_project;\n\nSELECT g.time_class,                                               -- 블리츠 / 래피드\n       g.my_color,                                                 -- 내 색\n       COUNT(*) AS games,                                          -- 그 묶음의 전체 판 수\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,   -- 이긴 판이면 1, 아니면 0 -> 더하면 승 수\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,  -- 무승부 수\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses, -- 패 수\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1        -- 승 = 1점\n                            WHEN r.outcome = 'draw' THEN 0.5      -- 무 = 0.5점\n                            ELSE 0 END)                           -- 패 = 0점\n                 / COUNT(*), 1) AS score_pct                      -- 점수 합 / 판 수 x 100, 소수 첫째 자리\nFROM games g\nINNER JOIN results r                                               -- 결과 코드(resigned 등)를 승/무/패로 바꾸려고 연결\n        ON g.result_code = r.result_code\nWHERE g.rated = 1                                                  -- 레이팅 반영 판만\nGROUP BY g.time_class, g.my_color                                  -- 시간 제한 x 색 = 4개 묶음\nORDER BY g.time_class, g.my_color;\n",
  "tables": [
   {
    "columns": [
     "time_class",
     "my_color",
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "blitz",
      "black",
      "581",
      "277",
      "26",
      "278",
      "49.9"
     ],
     [
      "blitz",
      "white",
      "587",
      "289",
      "27",
      "271",
      "51.5"
     ],
     [
      "rapid",
      "black",
      "250",
      "123",
      "13",
      "114",
      "51.8"
     ],
     [
      "rapid",
      "white",
      "248",
      "150",
      "6",
      "92",
      "61.7"
     ]
    ]
   }
  ]
 },
 "q2": {
  "file": "sql/analysis/q2_family_top10.sql",
  "sql": "-- Q2 (최종, 2026-11-27): 색별로 가장 자주 둔 오프닝 계열 10개와 계열별 승·무·패, 점수율\n-- 기준 (학생이 정함)\n--   - 백·흑을 나눠서 각각 Top 10 (계열마다 색이 한쪽으로 쏠려 있어서, 합치면 내가 고른 오프닝과\n--     상대가 고른 오프닝이 섞인다. 예: Caro-Kann 59판은 전부 내가 백 = 상대가 고른 방어)\n--   - 점수율 = (승 + 0.5 x 무) / 판 수, 레이팅 반영 판만 (Q1과 같음)\n--   - 3개 테이블을 INNER JOIN한다. 계열이 NULL인 판(Undefined)은 빠진다 -> 3) 에서 몇 판인지 확인\n-- 첫 버전(sql/drafts/q2_v1.sql)은 색 x 계열로 묶고 LIMIT 10을 했더니, LIMIT이 색마다가 아니라\n-- 결과 전체에서 10행을 잘라 백·흑이 섞인 10행이 나왔다. 그래서 색마다 쿼리를 나누고 WHERE로 먼저 걸렀다.\n-- 2026-12-04 추가 (진단 리포트의 막대와 ±점): win_pct·draw_pct·loss_pct(승·무·패 비율)와\n-- vs_avg(평균 대비 ±점)를 더했다. 평균 = 같은 색의 레이팅 반영 판 전체 점수율 -> 4) 에서 확인.\n-- vs_avg는 반올림하기 전 값끼리 빼고 마지막에 한 번만 반올림한다 (반올림한 값끼리 빼면 0.1 차이가 날 수 있다).\nUSE chess_project;\n\n-- 1) 백일 때 Top 10\nSELECT f.family_name,                                                -- 오프닝 계열\n       COUNT(*) AS games,                                            -- 판 수\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,    -- 승\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,   -- 무\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,  -- 패\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct, -- 점수율(%)\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) / COUNT(*), 1) AS win_pct,   -- 승 비율(%) = 막대의 초록 길이\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) / COUNT(*), 1) AS draw_pct,  -- 무 비율(%)\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) / COUNT(*), 1) AS loss_pct,  -- 패 비율(%)\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*)\n             - (SELECT 100 * SUM(CASE WHEN r2.outcome = 'win'  THEN 1        -- 괄호 안: 백 전체 점수율(평균)\n                                      WHEN r2.outcome = 'draw' THEN 0.5\n                                      ELSE 0 END) / COUNT(*)\n                  FROM games g2\n                  INNER JOIN results r2 ON g2.result_code = r2.result_code\n                 WHERE g2.rated = 1\n                   AND g2.my_color = 'white'), 1) AS vs_avg          -- 이 계열 점수율 - 평균 (+면 평균보다 잘함)\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id                -- 대국 -> 세부 오프닝\nINNER JOIN families f ON o.family_id   = f.family_id                 -- 세부 오프닝 -> 계열 (NULL이면 짝이 없어 빠짐)\nINNER JOIN results  r ON g.result_code = r.result_code               -- 결과 코드 -> 승/무/패\nWHERE g.rated = 1\n  AND g.my_color = 'white'                                           -- 백 판만 먼저 거른다\nGROUP BY f.family_name                                               -- 계열별로 묶는다\nORDER BY games DESC, f.family_name                                   -- 많이 둔 순, 판 수가 같으면 이름순\nLIMIT 10;                                                            -- 이제 '백 안에서' 10개\n\n-- 2) 흑일 때 Top 10 (1)과 같고 색만 다르다)\nSELECT f.family_name,\n       COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) / COUNT(*), 1) AS win_pct,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) / COUNT(*), 1) AS draw_pct,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) / COUNT(*), 1) AS loss_pct,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*)\n             - (SELECT 100 * SUM(CASE WHEN r2.outcome = 'win'  THEN 1        -- 괄호 안: 흑 전체 점수율(평균)\n                                      WHEN r2.outcome = 'draw' THEN 0.5\n                                      ELSE 0 END) / COUNT(*)\n                  FROM games g2\n                  INNER JOIN results r2 ON g2.result_code = r2.result_code\n                 WHERE g2.rated = 1\n                   AND g2.my_color = 'black'), 1) AS vs_avg\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id\nINNER JOIN families f ON o.family_id   = f.family_id\nINNER JOIN results  r ON g.result_code = r.result_code\nWHERE g.rated = 1\n  AND g.my_color = 'black'                                           -- 흑 판만\nGROUP BY f.family_name\nORDER BY games DESC, f.family_name\nLIMIT 10;\n\n-- 3) 확인: INNER JOIN으로 families까지 붙였을 때 빠지는 판 수 (레이팅 반영 판 기준)\n--    games와 openings만 붙이면 모든 판이 남고, families까지 붙이면 family_id가 NULL인 판이 빠진다.\nSELECT COUNT(*)                                        AS rated_games,     -- 레이팅 반영 판 전체\n       COUNT(o.family_id)                              AS with_family,     -- 계열이 있는 판 (NULL은 안 셈)\n       COUNT(*) - COUNT(o.family_id)                   AS dropped_by_join  -- INNER JOIN에서 빠지는 판\nFROM games g\nINNER JOIN openings o ON g.opening_id = o.opening_id\nWHERE g.rated = 1;\n\n-- 4) (2026-12-04 추가) 평균: 색별 레이팅 반영 판 전체 점수율 (1), 2)의 vs_avg 기준)\n--    계열이 NULL인 판도 들어간다 (families를 붙이지 않았으므로)\nSELECT g.my_color,\n       COUNT(*) AS games,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN results r ON g.result_code = r.result_code\nWHERE g.rated = 1\nGROUP BY g.my_color\nORDER BY g.my_color DESC;                                            -- white, black 순\n",
  "tables": [
   {
    "columns": [
     "family_name",
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct",
     "win_pct",
     "draw_pct",
     "loss_pct",
     "vs_avg"
    ],
    "rows": [
     [
      "Italian Game",
      "315",
      "196",
      "7",
      "112",
      "63.3",
      "62.2",
      "2.2",
      "35.6",
      "8.8"
     ],
     [
      "Scandinavian Defense",
      "99",
      "51",
      "10",
      "38",
      "56.6",
      "51.5",
      "10.1",
      "38.4",
      "2.0"
     ],
     [
      "King's Pawn Opening",
      "76",
      "37",
      "3",
      "36",
      "50.7",
      "48.7",
      "3.9",
      "47.4",
      "-3.9"
     ],
     [
      "Caro-Kann Defense",
      "59",
      "26",
      "1",
      "32",
      "44.9",
      "44.1",
      "1.7",
      "54.2",
      "-9.6"
     ],
     [
      "Philidor Defense",
      "56",
      "28",
      "0",
      "28",
      "50.0",
      "50.0",
      "0.0",
      "50.0",
      "-4.6"
     ],
     [
      "Sicilian Defense",
      "56",
      "29",
      "2",
      "25",
      "53.6",
      "51.8",
      "3.6",
      "44.6",
      "-1.0"
     ],
     [
      "French Defense",
      "44",
      "14",
      "2",
      "28",
      "34.1",
      "31.8",
      "4.5",
      "63.6",
      "-20.5"
     ],
     [
      "Petrov's Defense",
      "31",
      "14",
      "0",
      "17",
      "45.2",
      "45.2",
      "0.0",
      "54.8",
      "-9.4"
     ],
     [
      "Modern Defense",
      "24",
      "13",
      "2",
      "9",
      "58.3",
      "54.2",
      "8.3",
      "37.5",
      "3.8"
     ],
     [
      "Pirc Defense",
      "21",
      "6",
      "0",
      "15",
      "28.6",
      "28.6",
      "0.0",
      "71.4",
      "-26.0"
     ]
    ]
   },
   {
    "columns": [
     "family_name",
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct",
     "win_pct",
     "draw_pct",
     "loss_pct",
     "vs_avg"
    ],
    "rows": [
     [
      "Italian Game",
      "107",
      "63",
      "6",
      "38",
      "61.7",
      "58.9",
      "5.6",
      "35.5",
      "11.2"
     ],
     [
      "Four Knights Game",
      "95",
      "41",
      "5",
      "49",
      "45.8",
      "43.2",
      "5.3",
      "51.6",
      "-4.7"
     ],
     [
      "King's Pawn Opening",
      "77",
      "41",
      "3",
      "33",
      "55.2",
      "53.2",
      "3.9",
      "42.9",
      "4.7"
     ],
     [
      "Indian Defense",
      "63",
      "34",
      "1",
      "28",
      "54.8",
      "54.0",
      "1.6",
      "44.4",
      "4.3"
     ],
     [
      "Queen's Pawn Game",
      "63",
      "29",
      "3",
      "31",
      "48.4",
      "46.0",
      "4.8",
      "49.2",
      "-2.1"
     ],
     [
      "Scotch Game",
      "47",
      "21",
      "8",
      "18",
      "53.2",
      "44.7",
      "17.0",
      "38.3",
      "2.7"
     ],
     [
      "Ruy Lopez",
      "46",
      "18",
      "1",
      "27",
      "40.2",
      "39.1",
      "2.2",
      "58.7",
      "-10.3"
     ],
     [
      "Bishop's Opening",
      "37",
      "16",
      "0",
      "21",
      "43.2",
      "43.2",
      "0.0",
      "56.8",
      "-7.2"
     ],
     [
      "Vienna Game",
      "24",
      "11",
      "1",
      "12",
      "47.9",
      "45.8",
      "4.2",
      "50.0",
      "-2.6"
     ],
     [
      "Center Game Accepted",
      "21",
      "11",
      "1",
      "9",
      "54.8",
      "52.4",
      "4.8",
      "42.9",
      "4.3"
     ]
    ]
   },
   {
    "columns": [
     "rated_games",
     "with_family",
     "dropped_by_join"
    ],
    "rows": [
     [
      "1666",
      "1664",
      "2"
     ]
    ]
   },
   {
    "columns": [
     "my_color",
     "games",
     "score_pct"
    ],
    "rows": [
     [
      "white",
      "835",
      "54.6"
     ],
     [
      "black",
      "831",
      "50.5"
     ]
    ]
   }
  ]
 },
 "q3": {
  "file": "sql/analysis/q3_black_vs_e4.sql",
  "sql": "-- Q3 (최종, 2026-11-27): 흑으로 1.e4를 만났을 때 쓴 방어와 방어별 결과\n-- 기준 (학생이 정함)\n--   - 주 표: 내 첫 응수(first_moves의 두 번째 수)로 묶는다. 예: '1.e4 c5' = 시실리안\n--   - 보조 표: 1...e5로 받은 판이 많아서(544판 중 511판), 그 뒤 어떤 계열이 나왔는지 나눠 본다\n--   - 점수율 = (승 + 0.5 x 무) / 판 수, 레이팅 반영 판만, 블리츠·래피드 합침 (Q1·Q2와 같음)\n-- 첫 버전(sql/drafts/q3_v1.sql)은 응수별 판 수만 셌다. 여기에 results를 붙여 승·무·패와 점수율을 더했다.\nUSE chess_project;\n\n-- 1) 주 표: 내 첫 응수별 결과\n--    share_pct (2026-12-04 추가): 진단 리포트의 \"1...e5 비율\"을 페이지에서 계산하지 않고 SQL에서 내려고 더했다.\n--    분모는 괄호 안 SELECT(서브쿼리)로 센 '흑으로 1.e4를 만난 판 전체'다 (3)의 확인 쿼리와 같은 조건).\nSELECT g.first_moves,                                                -- '1.e4 e5' 같은 첫 수 한 쌍\n       COUNT(*) AS games,                                            -- 판 수\n       ROUND(100 * COUNT(*) / (SELECT COUNT(*)\n                                 FROM games g2\n                                WHERE g2.rated = 1\n                                  AND g2.my_color = 'black'\n                                  AND g2.first_moves LIKE '1.e4 %'), 1) AS share_pct,  -- 이 응수의 비율(%)\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct  -- 점수율(%)\nFROM games g\nINNER JOIN results r ON g.result_code = r.result_code                -- 결과 코드 -> 승/무/패\nWHERE g.rated = 1\n  AND g.my_color = 'black'                                           -- 내가 흑\n  AND g.first_moves LIKE '1.e4 %'                                    -- 상대 첫 수 1.e4 + 내 응수가 있는 판\nGROUP BY g.first_moves\nORDER BY games DESC;\n\n-- 2) 보조 표: 1...e5로 받은 판은 그 뒤 어떤 계열이 됐나 (계열은 상대가 2수째부터 고른 것이 많다)\nSELECT f.family_name,\n       COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id                -- 대국 -> 세부 오프닝\nINNER JOIN families f ON o.family_id   = f.family_id                 -- 세부 오프닝 -> 계열\nINNER JOIN results  r ON g.result_code = r.result_code\nWHERE g.rated = 1\n  AND g.my_color = 'black'\n  AND g.first_moves = '1.e4 e5'                                      -- 1.e4 e5로 시작한 판만\nGROUP BY f.family_name\nORDER BY games DESC, f.family_name;\n\n-- 3) 확인: 1)의 판 수 합계 = 흑으로 1.e4를 만난 레이팅 반영 판 수\nSELECT COUNT(*) AS black_vs_e4_games\nFROM games g\nWHERE g.rated = 1\n  AND g.my_color = 'black'\n  AND g.first_moves LIKE '1.e4 %';\n",
  "tables": [
   {
    "columns": [
     "first_moves",
     "games",
     "share_pct",
     "wins",
     "draws",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "1.e4 e5",
      "511",
      "93.9",
      "248",
      "27",
      "236",
      "51.2"
     ],
     [
      "1.e4 d5",
      "14",
      "2.6",
      "7",
      "1",
      "6",
      "53.6"
     ],
     [
      "1.e4 e6",
      "13",
      "2.4",
      "4",
      "1",
      "8",
      "34.6"
     ],
     [
      "1.e4 c5",
      "6",
      "1.1",
      "2",
      "0",
      "4",
      "33.3"
     ]
    ]
   },
   {
    "columns": [
     "family_name",
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "Italian Game",
      "107",
      "63",
      "6",
      "38",
      "61.7"
     ],
     [
      "Four Knights Game",
      "95",
      "41",
      "5",
      "49",
      "45.8"
     ],
     [
      "King's Pawn Opening",
      "76",
      "41",
      "3",
      "32",
      "55.9"
     ],
     [
      "Scotch Game",
      "47",
      "21",
      "8",
      "18",
      "53.2"
     ],
     [
      "Ruy Lopez",
      "46",
      "18",
      "1",
      "27",
      "40.2"
     ],
     [
      "Bishop's Opening",
      "37",
      "16",
      "0",
      "21",
      "43.2"
     ],
     [
      "Vienna Game",
      "24",
      "11",
      "1",
      "12",
      "47.9"
     ],
     [
      "Center Game Accepted",
      "21",
      "11",
      "1",
      "9",
      "54.8"
     ],
     [
      "Petrov's Defense",
      "17",
      "6",
      "0",
      "11",
      "35.3"
     ],
     [
      "Ponziani Opening",
      "14",
      "9",
      "1",
      "4",
      "67.9"
     ],
     [
      "King's Gambit Declined",
      "9",
      "4",
      "0",
      "5",
      "44.4"
     ],
     [
      "Danish Gambit Declined",
      "5",
      "1",
      "0",
      "4",
      "20.0"
     ],
     [
      "Danish Gambit",
      "4",
      "2",
      "1",
      "1",
      "62.5"
     ],
     [
      "Three Knights Opening",
      "4",
      "2",
      "0",
      "2",
      "50.0"
     ],
     [
      "King's Gambit",
      "2",
      "1",
      "0",
      "1",
      "50.0"
     ],
     [
      "Pirc Defense",
      "2",
      "0",
      "0",
      "2",
      "0.0"
     ],
     [
      "King's Gambit Accepted",
      "1",
      "1",
      "0",
      "0",
      "100.0"
     ]
    ]
   },
   {
    "columns": [
     "black_vs_e4_games"
    ],
    "rows": [
     [
      "544"
     ]
    ]
   }
  ]
 },
 "q4": {
  "file": "sql/analysis/q4_accuracy_null.sql",
  "sql": "-- Q4 (최종, 2026-12-04): 정확도가 있는 판과 없는 판, 시간 제한 x 결과별 평균 정확도\n-- 기준 (학생이 정함): 레이팅 반영 판만, 승·무·패 3행, 블리츠·래피드 나눔\n-- 첫 버전(sql/drafts/q4_v1.sql)은 AVG만 구해서, 평균이 몇 판으로 계산됐는지(NULL이 몇 판 빠졌는지) 보이지 않았다.\n-- 그래서 COUNT(*)와 COUNT(my_accuracy)를 나란히 두고, NULL을 0처럼 다루면 어떻게 틀어지는지 비교 칸을 더했다.\n-- 한계: 정확도는 내가 Chess.com에서 분석을 돌린 판에만 있다. 어떤 판을 분석할지 내가 골랐기 때문에\n--       정확도가 있는 판은 전체 판을 대표하지 못하고 치우칠 수 있다.\nUSE chess_project;\n\n-- 1) 전체: 정확도가 있는 판과 없는 판\nSELECT COUNT(*)                        AS all_games,      -- 모든 행을 센다 (NULL 상관없음)\n       COUNT(g.my_accuracy)            AS with_accuracy,  -- my_accuracy가 NULL이 아닌 행만 센다\n       COUNT(*) - COUNT(g.my_accuracy) AS accuracy_null   -- 둘의 차이 = NULL인 판\nFROM games g\nWHERE g.rated = 1;\n\n-- 2) 시간 제한 x 결과별: 판 수, 정확도 있는 판, 비율, 평균 두 가지\nSELECT g.time_class,\n       r.outcome,\n       COUNT(*)                                     AS games,           -- 그 묶음의 전체 판\n       COUNT(g.my_accuracy)                         AS with_accuracy,   -- 그중 정확도가 있는 판\n       ROUND(100 * COUNT(g.my_accuracy) / COUNT(*), 1) AS analyzed_pct, -- 분석을 돌린 비율(%)\n       ROUND(AVG(g.my_accuracy), 1)                 AS avg_accuracy,    -- AVG: NULL은 빼고 평균 (분모 = COUNT(my_accuracy))\n       ROUND(SUM(g.my_accuracy) / COUNT(*), 1)      AS wrong_avg_if_null_is_0  -- 비교용: 분모에 NULL 판까지 넣으면 (틀린 평균)\nFROM games g\nINNER JOIN results r ON g.result_code = r.result_code\nWHERE g.rated = 1\nGROUP BY g.time_class, r.outcome\nORDER BY g.time_class,                       -- 블리츠 먼저, 그다음 래피드 (알파벳 순)\n         CASE r.outcome WHEN 'win'  THEN 1    -- 2026-12-04 수정: r.outcome 그대로 정렬하면 알파벳 순(draw, loss, win)이라\n                        WHEN 'draw' THEN 2    --   무 -> 패 -> 승으로 나왔다. 승 -> 무 -> 패로 보이도록 순서 번호를 붙여 정렬한다.\n                        ELSE 3 END;\n",
  "tables": [
   {
    "columns": [
     "all_games",
     "with_accuracy",
     "accuracy_null"
    ],
    "rows": [
     [
      "1666",
      "1013",
      "653"
     ]
    ]
   },
   {
    "columns": [
     "time_class",
     "outcome",
     "games",
     "with_accuracy",
     "analyzed_pct",
     "avg_accuracy",
     "wrong_avg_if_null_is_0"
    ],
    "rows": [
     [
      "blitz",
      "win",
      "566",
      "346",
      "61.1",
      "77.2",
      "47.2"
     ],
     [
      "blitz",
      "draw",
      "53",
      "16",
      "30.2",
      "69.6",
      "21.0"
     ],
     [
      "blitz",
      "loss",
      "549",
      "175",
      "31.9",
      "64.7",
      "20.6"
     ],
     [
      "rapid",
      "win",
      "273",
      "264",
      "96.7",
      "80.1",
      "77.4"
     ],
     [
      "rapid",
      "draw",
      "19",
      "18",
      "94.7",
      "74.9",
      "70.9"
     ],
     [
      "rapid",
      "loss",
      "206",
      "194",
      "94.2",
      "66.1",
      "62.3"
     ]
    ]
   }
  ]
 },
 "q5": {
  "file": "sql/analysis/q5_repertoire.sql",
  "sql": "-- Q5 (최종, 2026-12-04): 레퍼토리 계열이 실전에서 몇 판 나왔나 (0판 포함), 승·무·패, 점수율\n-- 기준 (학생이 정함)\n--   - 레퍼토리는 계열 단위 3개 (백 Italian Game, 흑 Sicilian Defense, 흑 Nimzo-Indian Defense)\n--   - 색(my_side)까지 맞는 판만 센다. 레이팅 반영 판만, 점수율 = (승 + 0.5 x 무) / 판 수 (Q1~Q3와 같음)\n--   - 실전에서 0판인 계열도 남도록 LEFT JOIN\n-- 첫 버전(sql/drafts/q5_v1_inner.sql)은 INNER JOIN이었다. INNER JOIN은 0판인 레퍼토리 계열을 결과에서 지운다.\n-- LEFT JOIN에서 조심한 두 가지:\n--   (1) 오른쪽 테이블(games) 조건(rated, 색)은 WHERE가 아니라 ON에 둔다.\n--       WHERE에 두면 짝이 없어 NULL로 채워진 행이 'NULL = 1' 비교에서 빠져서 INNER JOIN과 같아진다.\n--   (2) 판 수는 COUNT(*)가 아니라 COUNT(g.game_id)로 센다.\n--       0판인 계열도 LEFT JOIN 결과에는 NULL로 채운 1행이 남아서 COUNT(*)는 1을 센다.\n-- 세는 기준 주의: 계열은 Chess.com 이름 기준으로 연결했다. 그래서 흑 Sicilian 8판 중 3판은 1...e6으로 시작한 판이다\n-- (Q3에서 첫 응수 c5로 세면 6판).\nUSE chess_project;\n\n-- 1) 레퍼토리 계열별 실전 결과 (LEFT JOIN, 0판 포함)\nSELECT rp.repertoire_id,\n       rp.my_side,                                                   -- 레퍼토리로 두는 색\n       f.family_name,                                                -- 레퍼토리 계열\n       rp.note,                                                      -- 메모 (세부 라인)\n       COUNT(g.game_id) AS games,                                    -- 실전 판 수 (짝 없는 NULL 행은 안 셈 -> 0판이면 0)\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,    -- NULL 행은 ELSE 0\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END)\n                 / NULLIF(COUNT(g.game_id), 0), 1) AS score_pct,     -- 0판이면 0으로 나누지 않고 NULL(계산할 수 없음)\n       -- share_pct (2026-12-06 추가, 진단 리포트의 '레퍼토리 실전 등장' 막대 길이):\n       -- 그 색으로 둔 레이팅 반영 판 전체 중 이 레퍼토리 계열이 나온 판의 비율(%).\n       -- 분모는 괄호 안 SELECT(서브쿼리)로 센다. g2.my_color = rp.my_side 로 이 행의 색과 맞춘다.\n       ROUND(100 * COUNT(g.game_id) / (SELECT COUNT(*)\n                                         FROM games g2\n                                        WHERE g2.rated = 1\n                                          AND g2.my_color = rp.my_side), 1) AS share_pct\nFROM repertoire rp\nINNER JOIN families f ON rp.family_id  = f.family_id                 -- 레퍼토리 -> 계열 이름 (항상 짝이 있다)\nLEFT  JOIN openings o ON o.family_id   = rp.family_id                -- 그 계열의 세부 오프닝 (없어도 레퍼토리 행은 남김)\nLEFT  JOIN games    g ON g.opening_id  = o.opening_id                -- 그 오프닝으로 둔 대국 (없어도 남김)\n                     AND g.my_color    = rp.my_side                  --   색이 맞는 판만  <- ON에 둔다\n                     AND g.rated       = 1                           --   레이팅 반영 판만 <- ON에 둔다\nLEFT  JOIN results  r ON g.result_code = r.result_code\nGROUP BY rp.repertoire_id, rp.my_side, f.family_name, rp.note\nORDER BY rp.repertoire_id;\n-- 결과 비교 (2026-12-04): 지금 레퍼토리 3개는 모두 실전에 나와서(315, 8, 13판)\n-- 첫 버전(INNER JOIN)과 이 최종 버전(LEFT JOIN)의 결과가 같다. 0판인 계열이 생기면 INNER JOIN에서만 사라진다.\n",
  "tables": [
   {
    "columns": [
     "repertoire_id",
     "my_side",
     "family_name",
     "note",
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct",
     "share_pct"
    ],
    "rows": [
     [
      "1",
      "white",
      "Italian Game",
      "에반스 갬빗, 폴레리오 디펜스 위주로 공부",
      "315",
      "196",
      "7",
      "112",
      "63.3",
      "37.7"
     ],
     [
      "2",
      "black",
      "Sicilian Defense",
      "엑셀드래곤, 안티 시실리안 대응 포함",
      "8",
      "3",
      "0",
      "5",
      "37.5",
      "1.0"
     ],
     [
      "3",
      "black",
      "Nimzo-Indian Defense",
      "1.d4 상대",
      "13",
      "7",
      "0",
      "6",
      "53.8",
      "1.6"
     ]
    ]
   }
  ]
 },
 "q6": {
  "file": "sql/analysis/q6_weak_strong.sql",
  "sql": "-- Q6 (최종, 2026-12-04): 색별 약한 오프닝 Top 3, 강한 오프닝 Top 3, 공부 추천(약한 1위)\n-- 기준 (학생이 정함)\n--   - 색별, 계열 단위, 레이팅 반영 판만, 점수율 = (승 + 0.5 x 무) / 판 수 (Q1·Q2와 같음)\n--   - 최소 20판 이상인 계열만 (HAVING COUNT(*) >= 20)\n--   - 약한 오프닝: 점수율 낮은 순 / 강한 오프닝: 점수율 높은 순 / 같으면 판 수가 많은 쪽 먼저\n--   - 공부 추천 = 색별 약한 1위\n-- 첫 버전(sql/drafts/q6_v1.sql)은 처음 기준대로 '진 판 수가 많은 순'이었다. 많이 둔 계열일수록 진 판도 많아서\n-- 백 Italian Game(315판, 112패, 63.3%)이 약한 1위이자 강한 1위가 됐다. 그래서 약한 쪽도 점수율 순으로 바꿨다.\n-- 주의: 백일 때의 계열 이름(Pirc, French, Caro-Kann 등)은 상대가 흑으로 고른 방어다.\n--       \"백 약한 1위 = Pirc\"는 \"상대가 Pirc로 받았을 때 내 점수가 가장 낮다\"는 뜻이다.\nUSE chess_project;\n\n-- 1) 백 - 약한 오프닝 Top 3\nSELECT f.family_name,\n       COUNT(*) AS games,                                            -- 판 수\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,  -- 진 판 수\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct  -- 점수율(%)\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id                -- 대국 -> 세부 오프닝\nINNER JOIN families f ON o.family_id   = f.family_id                 -- 세부 오프닝 -> 계열\nINNER JOIN results  r ON g.result_code = r.result_code               -- 결과 코드 -> 승/무/패\nWHERE g.rated = 1\n  AND g.my_color = 'white'                                           -- 묶기 전에: 백 판만\nGROUP BY f.family_name\nHAVING COUNT(*) >= 20                                                -- 묶은 뒤에: 20판 이상인 계열만\nORDER BY score_pct ASC, games DESC                                   -- 점수율 낮은 순, 같으면 판 수 많은 쪽\nLIMIT 3;\n\n-- 2) 백 - 강한 오프닝 Top 3 (1)과 같고 정렬만 반대)\nSELECT f.family_name,\n       COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id\nINNER JOIN families f ON o.family_id   = f.family_id\nINNER JOIN results  r ON g.result_code = r.result_code\nWHERE g.rated = 1\n  AND g.my_color = 'white'\nGROUP BY f.family_name\nHAVING COUNT(*) >= 20\nORDER BY score_pct DESC, games DESC                                  -- 점수율 높은 순\nLIMIT 3;\n\n-- 3) 흑 - 약한 오프닝 Top 3\nSELECT f.family_name,\n       COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id\nINNER JOIN families f ON o.family_id   = f.family_id\nINNER JOIN results  r ON g.result_code = r.result_code\nWHERE g.rated = 1\n  AND g.my_color = 'black'\nGROUP BY f.family_name\nHAVING COUNT(*) >= 20\nORDER BY score_pct ASC, games DESC\nLIMIT 3;\n\n-- 4) 흑 - 강한 오프닝 Top 3\nSELECT f.family_name,\n       COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id\nINNER JOIN families f ON o.family_id   = f.family_id\nINNER JOIN results  r ON g.result_code = r.result_code\nWHERE g.rated = 1\n  AND g.my_color = 'black'\nGROUP BY f.family_name\nHAVING COUNT(*) >= 20\nORDER BY score_pct DESC, games DESC\nLIMIT 3;\n\n-- 5) 공부 추천 문장에 들어갈 숫자: 색별 약한 1위 (1), 3)의 첫 행과 같다)\n--    문장 예: \"{색}으로 {계열}을 만난 {games}판 중 {losses}판을 졌고 점수율은 {score_pct}%다.\"\nSELECT 'white' AS my_color, f.family_name,\n       COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id\nINNER JOIN families f ON o.family_id   = f.family_id\nINNER JOIN results  r ON g.result_code = r.result_code\nWHERE g.rated = 1\n  AND g.my_color = 'white'\nGROUP BY f.family_name\nHAVING COUNT(*) >= 20\nORDER BY score_pct ASC, games DESC\nLIMIT 1;                                                             -- 가장 약한 1개\n\nSELECT 'black' AS my_color, f.family_name,\n       COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id\nINNER JOIN families f ON o.family_id   = f.family_id\nINNER JOIN results  r ON g.result_code = r.result_code\nWHERE g.rated = 1\n  AND g.my_color = 'black'\nGROUP BY f.family_name\nHAVING COUNT(*) >= 20\nORDER BY score_pct ASC, games DESC\nLIMIT 1;\n\n-- 7) (2026-12-06 추가) 백 - 20판 이상인 계열 전체, 점수율 높은 순\n--    진단 리포트의 '오프닝 점수율 막대'와 '강약 전체' 표에 쓴다. 1)~4)는 이 목록의 위·아래 3개다.\n--    막대 길이는 score_pct(0~100) 그대로 쓴다.\nSELECT f.family_name,\n       COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id\nINNER JOIN families f ON o.family_id   = f.family_id\nINNER JOIN results  r ON g.result_code = r.result_code\nWHERE g.rated = 1\n  AND g.my_color = 'white'\nGROUP BY f.family_name\nHAVING COUNT(*) >= 20\nORDER BY score_pct DESC, games DESC;                                 -- LIMIT 없음: 20판 이상 전부\n\n-- 8) (2026-12-06 추가) 흑 - 20판 이상인 계열 전체 (7)과 같고 색만 다르다)\nSELECT f.family_name,\n       COUNT(*) AS games,\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END) / COUNT(*), 1) AS score_pct\nFROM games g\nINNER JOIN openings o ON g.opening_id  = o.opening_id\nINNER JOIN families f ON o.family_id   = f.family_id\nINNER JOIN results  r ON g.result_code = r.result_code\nWHERE g.rated = 1\n  AND g.my_color = 'black'\nGROUP BY f.family_name\nHAVING COUNT(*) >= 20\nORDER BY score_pct DESC, games DESC;\n",
  "tables": [
   {
    "columns": [
     "family_name",
     "games",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "Pirc Defense",
      "21",
      "15",
      "28.6"
     ],
     [
      "French Defense",
      "44",
      "28",
      "34.1"
     ],
     [
      "Caro-Kann Defense",
      "59",
      "32",
      "44.9"
     ]
    ]
   },
   {
    "columns": [
     "family_name",
     "games",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "Italian Game",
      "315",
      "112",
      "63.3"
     ],
     [
      "Modern Defense",
      "24",
      "9",
      "58.3"
     ],
     [
      "Scandinavian Defense",
      "99",
      "38",
      "56.6"
     ]
    ]
   },
   {
    "columns": [
     "family_name",
     "games",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "Ruy Lopez",
      "46",
      "27",
      "40.2"
     ],
     [
      "Bishop's Opening",
      "37",
      "21",
      "43.2"
     ],
     [
      "Four Knights Game",
      "95",
      "49",
      "45.8"
     ]
    ]
   },
   {
    "columns": [
     "family_name",
     "games",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "Italian Game",
      "107",
      "38",
      "61.7"
     ],
     [
      "King's Pawn Opening",
      "77",
      "33",
      "55.2"
     ],
     [
      "Indian Defense",
      "63",
      "28",
      "54.8"
     ]
    ]
   },
   {
    "columns": [
     "my_color",
     "family_name",
     "games",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "white",
      "Pirc Defense",
      "21",
      "15",
      "28.6"
     ]
    ]
   },
   {
    "columns": [
     "my_color",
     "family_name",
     "games",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "black",
      "Ruy Lopez",
      "46",
      "27",
      "40.2"
     ]
    ]
   },
   {
    "columns": [
     "family_name",
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "Italian Game",
      "315",
      "196",
      "7",
      "112",
      "63.3"
     ],
     [
      "Modern Defense",
      "24",
      "13",
      "2",
      "9",
      "58.3"
     ],
     [
      "Scandinavian Defense",
      "99",
      "51",
      "10",
      "38",
      "56.6"
     ],
     [
      "Sicilian Defense",
      "56",
      "29",
      "2",
      "25",
      "53.6"
     ],
     [
      "King's Pawn Opening",
      "76",
      "37",
      "3",
      "36",
      "50.7"
     ],
     [
      "Philidor Defense",
      "56",
      "28",
      "0",
      "28",
      "50.0"
     ],
     [
      "Petrov's Defense",
      "31",
      "14",
      "0",
      "17",
      "45.2"
     ],
     [
      "Caro-Kann Defense",
      "59",
      "26",
      "1",
      "32",
      "44.9"
     ],
     [
      "French Defense",
      "44",
      "14",
      "2",
      "28",
      "34.1"
     ],
     [
      "Pirc Defense",
      "21",
      "6",
      "0",
      "15",
      "28.6"
     ]
    ]
   },
   {
    "columns": [
     "family_name",
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct"
    ],
    "rows": [
     [
      "Italian Game",
      "107",
      "63",
      "6",
      "38",
      "61.7"
     ],
     [
      "King's Pawn Opening",
      "77",
      "41",
      "3",
      "33",
      "55.2"
     ],
     [
      "Indian Defense",
      "63",
      "34",
      "1",
      "28",
      "54.8"
     ],
     [
      "Center Game Accepted",
      "21",
      "11",
      "1",
      "9",
      "54.8"
     ],
     [
      "Scotch Game",
      "47",
      "21",
      "8",
      "18",
      "53.2"
     ],
     [
      "Queen's Pawn Game",
      "63",
      "29",
      "3",
      "31",
      "48.4"
     ],
     [
      "Vienna Game",
      "24",
      "11",
      "1",
      "12",
      "47.9"
     ],
     [
      "Four Knights Game",
      "95",
      "41",
      "5",
      "49",
      "45.8"
     ],
     [
      "Bishop's Opening",
      "37",
      "16",
      "0",
      "21",
      "43.2"
     ],
     [
      "Ruy Lopez",
      "46",
      "18",
      "1",
      "27",
      "40.2"
     ]
    ]
   }
  ]
 },
 "q7": {
  "file": "sql/analysis/q7_variations.sql",
  "sql": "-- Q7: 오프닝 계열을 바리에이션 단위로 보면 판 수와 결과가 어떤가 (백·흑 따로)\n--   2026-12-06 첫 버전은 이탈리안 게임만 봤다 (sql/drafts/q7_v1_italian.sql).\n--   2026-12-08 약점 계열(Ruy Lopez, French Defense, Pirc Defense)도 보려고 계열 여러 개에 쓸 수 있게 바꿨다.\n--     바뀐 것: (1) family_name 칸 추가  (2) 계열 → 바리에이션 순서로 정렬\n--             (3) 계열 전체 점수율을 계열마다 따로 구해서 family_score_pct 칸으로 보여 줌 (막대그래프의 점선)\n--     이탈리안 행의 결과는 첫 버전과 같다.\n-- 기준 (학생이 정함)\n--   - 바리에이션 목록은 variations 테이블 (직접 작성). Chess.com이 이름을 붙인 바리에이션만 센다.\n--     그래서 블랙번 실링처럼 Chess.com 이름에 없는 수순은 빠진다.\n--   - 어떤 오프닝이 어느 바리에이션인지: openings.eco_url(Chess.com 오프닝 주소)에 url_pattern을 REGEXP로 맞춘다.\n--     REGEXP는 \"이 글자 묶음이 주소 안에 들어 있나\"를 본다. 'Knight-Attack|Traxler'의 | 는 \"또는\"이다.\n--   - 레이팅 반영 판만, 점수율 = (승 + 0.5 x 무) / 판 수 (Q1~Q6과 같음)\n--   - 0판인 바리에이션도 남도록 LEFT JOIN. 게임 조건(색, rated)은 WHERE가 아니라 ON에 둔다 (Q5와 같은 이유).\n--     판 수는 COUNT(*)가 아니라 COUNT(g.game_id)로 센다 (짝 없는 NULL 행을 세지 않으려고).\n--   - 같은 계열 안에서는 부모(예: 나이트 어택) 바로 다음에 자식(폴레리오 등)이 오게 정렬한다.\n--   - 주의: 부모 행은 자식 패턴과 상관없이 따로 센다 (예: 'Morphy-Defense'는 'Morphy-Defense-Exchange' 주소에도 맞는다).\n--     그래서 자식 판 수의 합은 부모 판 수와 다를 수 있다.\n-- 백·흑을 따로 보려고 같은 모양의 SELECT를 두 번 쓴다 (Q2처럼). 결과 표 1번 = 백, 2번 = 흑.\nUSE chess_project;\n\n-- 1) 백일 때\nSELECT 'white' AS my_color,\n       f.family_name,                                                -- 계열 이름 (페이지가 이 이름으로 계열을 고른다)\n       v.variation_id,\n       v.parent_id,                                                  -- NULL이면 맨 위 항목, 값이 있으면 그 항목의 하위\n       v.name_ko,                                                    -- 바리에이션 이름\n       COUNT(g.game_id) AS games,                                    -- 판 수 (0판이면 0)\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END)\n                 / NULLIF(COUNT(g.game_id), 0), 1) AS score_pct,     -- 0판이면 NULL (계산할 수 없음)\n       fs.family_score_pct,                                          -- 이 계열 전체 점수율 (아래 fs 표에서 가져옴)\n       -- 화면 표시용 구분 (페이지가 숫자를 비교하지 않도록 SQL에서 정함): 0판 / 10판 미만(참고용) / 10판 이상\n       CASE WHEN COUNT(g.game_id) = 0  THEN 'none'\n            WHEN COUNT(g.game_id) < 10 THEN 'small'\n            ELSE 'ok' END AS sample_size,\n       -- 막대 색 구분: none = 0판, small = 10판 미만, above = 계열 전체 점수율 이상, below = 미만\n       -- 비교는 화면에 보이는 값끼리 하려고 둘 다 소수 첫째 자리로 반올림한 값으로 한다\n       CASE WHEN COUNT(g.game_id) = 0  THEN 'none'\n            WHEN COUNT(g.game_id) < 10 THEN 'small'\n            WHEN ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                                      WHEN r.outcome = 'draw' THEN 0.5\n                                      ELSE 0 END) / COUNT(g.game_id), 1)\n                 >= fs.family_score_pct\n            THEN 'above' ELSE 'below' END AS bar_group\nFROM variations v\nINNER JOIN families f ON f.family_id = v.family_id                   -- 계열 이름을 붙인다 (variations.family_id는 NULL 없음)\n-- fs: 계열마다 전체 점수율을 먼저 구한 작은 표 (괄호 안 SELECT = 서브쿼리). 같은 색·레이팅 판 전체.\n--     Q2·Q6의 계열 점수율과 같은 계산이다. 계열 번호(family_id)로 variations에 붙인다.\nLEFT JOIN (SELECT o2.family_id,\n                  ROUND(100 * SUM(CASE WHEN r2.outcome = 'win'  THEN 1\n                                       WHEN r2.outcome = 'draw' THEN 0.5\n                                       ELSE 0 END) / COUNT(*), 1) AS family_score_pct\n             FROM games g2\n             INNER JOIN openings o2 ON g2.opening_id  = o2.opening_id\n             INNER JOIN results  r2 ON g2.result_code = r2.result_code\n            WHERE g2.my_color = 'white'\n              AND g2.rated    = 1\n            GROUP BY o2.family_id) fs ON fs.family_id = v.family_id\nLEFT JOIN openings o ON o.family_id = v.family_id                    -- 같은 계열의 오프닝 중\n                    AND o.eco_url REGEXP v.url_pattern               --   주소에 패턴이 들어 있는 것만\nLEFT JOIN games    g ON g.opening_id = o.opening_id                  -- 그 오프닝으로 둔 대국\n                    AND g.my_color   = 'white'                       --   백으로 둔 판만  <- ON에 둔다\n                    AND g.rated      = 1                             --   레이팅 반영 판만 <- ON에 둔다\nLEFT JOIN results  r ON r.result_code = g.result_code\nGROUP BY f.family_name, v.variation_id, v.parent_id, v.name_ko, fs.family_score_pct\nORDER BY f.family_name,                                              -- 계열 이름 순서로 묶고\n         COALESCE(v.parent_id, v.variation_id),                      -- 자식은 부모 번호로 묶어서\n         v.parent_id IS NOT NULL,                                    -- 부모(0)가 자식(1)보다 먼저\n         v.variation_id;\n\n-- 2) 흑일 때 (1)과 같고 색만 다르다 (fs 안의 색, games의 색 두 군데)\nSELECT 'black' AS my_color,\n       f.family_name,\n       v.variation_id,\n       v.parent_id,\n       v.name_ko,\n       COUNT(g.game_id) AS games,\n       SUM(CASE WHEN r.outcome = 'win'  THEN 1 ELSE 0 END) AS wins,\n       SUM(CASE WHEN r.outcome = 'draw' THEN 1 ELSE 0 END) AS draws,\n       SUM(CASE WHEN r.outcome = 'loss' THEN 1 ELSE 0 END) AS losses,\n       ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                            WHEN r.outcome = 'draw' THEN 0.5\n                            ELSE 0 END)\n                 / NULLIF(COUNT(g.game_id), 0), 1) AS score_pct,\n       fs.family_score_pct,\n       CASE WHEN COUNT(g.game_id) = 0  THEN 'none'\n            WHEN COUNT(g.game_id) < 10 THEN 'small'\n            ELSE 'ok' END AS sample_size,\n       CASE WHEN COUNT(g.game_id) = 0  THEN 'none'\n            WHEN COUNT(g.game_id) < 10 THEN 'small'\n            WHEN ROUND(100 * SUM(CASE WHEN r.outcome = 'win'  THEN 1\n                                      WHEN r.outcome = 'draw' THEN 0.5\n                                      ELSE 0 END) / COUNT(g.game_id), 1)\n                 >= fs.family_score_pct\n            THEN 'above' ELSE 'below' END AS bar_group\nFROM variations v\nINNER JOIN families f ON f.family_id = v.family_id\nLEFT JOIN (SELECT o2.family_id,\n                  ROUND(100 * SUM(CASE WHEN r2.outcome = 'win'  THEN 1\n                                       WHEN r2.outcome = 'draw' THEN 0.5\n                                       ELSE 0 END) / COUNT(*), 1) AS family_score_pct\n             FROM games g2\n             INNER JOIN openings o2 ON g2.opening_id  = o2.opening_id\n             INNER JOIN results  r2 ON g2.result_code = r2.result_code\n            WHERE g2.my_color = 'black'\n              AND g2.rated    = 1\n            GROUP BY o2.family_id) fs ON fs.family_id = v.family_id\nLEFT JOIN openings o ON o.family_id = v.family_id\n                    AND o.eco_url REGEXP v.url_pattern\nLEFT JOIN games    g ON g.opening_id = o.opening_id\n                    AND g.my_color   = 'black'\n                    AND g.rated      = 1\nLEFT JOIN results  r ON r.result_code = g.result_code\nGROUP BY f.family_name, v.variation_id, v.parent_id, v.name_ko, fs.family_score_pct\nORDER BY f.family_name,\n         COALESCE(v.parent_id, v.variation_id),\n         v.parent_id IS NOT NULL,\n         v.variation_id;\n",
  "tables": [
   {
    "columns": [
     "my_color",
     "family_name",
     "variation_id",
     "parent_id",
     "name_ko",
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct",
     "family_score_pct",
     "sample_size",
     "bar_group"
    ],
    "rows": [
     [
      "white",
      "French Defense",
      "12",
      null,
      "노멀 바리에이션",
      "22",
      "7",
      "1",
      "14",
      "34.1",
      "34.1",
      "ok",
      "above"
     ],
     [
      "white",
      "French Defense",
      "13",
      null,
      "어드밴스 바리에이션",
      "10",
      "4",
      "0",
      "6",
      "40.0",
      "34.1",
      "ok",
      "above"
     ],
     [
      "white",
      "French Defense",
      "14",
      null,
      "나이트 바리에이션",
      "8",
      "2",
      "0",
      "6",
      "25.0",
      "34.1",
      "small",
      "small"
     ],
     [
      "white",
      "Italian Game",
      "1",
      null,
      "지우코 피아니시모",
      "1",
      "0",
      "0",
      "1",
      "0.0",
      "63.3",
      "small",
      "small"
     ],
     [
      "white",
      "Italian Game",
      "2",
      null,
      "나이트 어택",
      "133",
      "85",
      "4",
      "44",
      "65.4",
      "63.3",
      "ok",
      "above"
     ],
     [
      "white",
      "Italian Game",
      "3",
      "2",
      "폴레리오",
      "17",
      "11",
      "0",
      "6",
      "64.7",
      "63.3",
      "ok",
      "above"
     ],
     [
      "white",
      "Italian Game",
      "4",
      "2",
      "프리츠",
      "16",
      "10",
      "0",
      "6",
      "62.5",
      "63.3",
      "ok",
      "below"
     ],
     [
      "white",
      "Italian Game",
      "5",
      "2",
      "울베슈타드",
      "2",
      "1",
      "0",
      "1",
      "50.0",
      "63.3",
      "small",
      "small"
     ],
     [
      "white",
      "Italian Game",
      "6",
      "2",
      "트랙슬러",
      "24",
      "13",
      "1",
      "10",
      "56.3",
      "63.3",
      "ok",
      "below"
     ],
     [
      "white",
      "Italian Game",
      "7",
      null,
      "헝가리안 디펜스",
      "4",
      "0",
      "0",
      "4",
      "0.0",
      "63.3",
      "small",
      "small"
     ],
     [
      "white",
      "Italian Game",
      "8",
      null,
      "에반스 갬빗",
      "59",
      "37",
      "1",
      "21",
      "63.6",
      "63.3",
      "ok",
      "above"
     ],
     [
      "white",
      "Pirc Defense",
      "15",
      null,
      "메인 라인",
      "8",
      "4",
      "0",
      "4",
      "50.0",
      "28.6",
      "small",
      "small"
     ],
     [
      "white",
      "Pirc Defense",
      "16",
      null,
      "클래시컬 바리에이션",
      "4",
      "0",
      "0",
      "4",
      "0.0",
      "28.6",
      "small",
      "small"
     ],
     [
      "white",
      "Pirc Defense",
      "17",
      null,
      "겔러 시스템",
      "4",
      "1",
      "0",
      "3",
      "25.0",
      "28.6",
      "small",
      "small"
     ],
     [
      "white",
      "Ruy Lopez",
      "9",
      null,
      "모피 디펜스",
      "0",
      "0",
      "0",
      "0",
      null,
      "100.0",
      "none",
      "none"
     ],
     [
      "white",
      "Ruy Lopez",
      "10",
      "9",
      "익스체인지 바리에이션",
      "0",
      "0",
      "0",
      "0",
      null,
      "100.0",
      "none",
      "none"
     ],
     [
      "white",
      "Ruy Lopez",
      "11",
      null,
      "코지오 디펜스",
      "0",
      "0",
      "0",
      "0",
      null,
      "100.0",
      "none",
      "none"
     ]
    ]
   },
   {
    "columns": [
     "my_color",
     "family_name",
     "variation_id",
     "parent_id",
     "name_ko",
     "games",
     "wins",
     "draws",
     "losses",
     "score_pct",
     "family_score_pct",
     "sample_size",
     "bar_group"
    ],
    "rows": [
     [
      "black",
      "French Defense",
      "12",
      null,
      "노멀 바리에이션",
      "0",
      "0",
      "0",
      "0",
      null,
      "50.0",
      "none",
      "none"
     ],
     [
      "black",
      "French Defense",
      "13",
      null,
      "어드밴스 바리에이션",
      "6",
      "2",
      "1",
      "3",
      "41.7",
      "50.0",
      "small",
      "small"
     ],
     [
      "black",
      "French Defense",
      "14",
      null,
      "나이트 바리에이션",
      "3",
      "1",
      "0",
      "2",
      "33.3",
      "50.0",
      "small",
      "small"
     ],
     [
      "black",
      "Italian Game",
      "1",
      null,
      "지우코 피아니시모",
      "36",
      "23",
      "2",
      "11",
      "66.7",
      "61.7",
      "ok",
      "above"
     ],
     [
      "black",
      "Italian Game",
      "2",
      null,
      "나이트 어택",
      "44",
      "24",
      "2",
      "18",
      "56.8",
      "61.7",
      "ok",
      "below"
     ],
     [
      "black",
      "Italian Game",
      "3",
      "2",
      "폴레리오",
      "43",
      "24",
      "2",
      "17",
      "58.1",
      "61.7",
      "ok",
      "below"
     ],
     [
      "black",
      "Italian Game",
      "4",
      "2",
      "프리츠",
      "0",
      "0",
      "0",
      "0",
      null,
      "61.7",
      "none",
      "none"
     ],
     [
      "black",
      "Italian Game",
      "5",
      "2",
      "울베슈타드",
      "0",
      "0",
      "0",
      "0",
      null,
      "61.7",
      "none",
      "none"
     ],
     [
      "black",
      "Italian Game",
      "6",
      "2",
      "트랙슬러",
      "0",
      "0",
      "0",
      "0",
      null,
      "61.7",
      "none",
      "none"
     ],
     [
      "black",
      "Italian Game",
      "7",
      null,
      "헝가리안 디펜스",
      "0",
      "0",
      "0",
      "0",
      null,
      "61.7",
      "none",
      "none"
     ],
     [
      "black",
      "Italian Game",
      "8",
      null,
      "에반스 갬빗",
      "0",
      "0",
      "0",
      "0",
      null,
      "61.7",
      "none",
      "none"
     ],
     [
      "black",
      "Pirc Defense",
      "15",
      null,
      "메인 라인",
      "1",
      "0",
      "0",
      "1",
      "0.0",
      "0.0",
      "small",
      "small"
     ],
     [
      "black",
      "Pirc Defense",
      "16",
      null,
      "클래시컬 바리에이션",
      "0",
      "0",
      "0",
      "0",
      null,
      "0.0",
      "none",
      "none"
     ],
     [
      "black",
      "Pirc Defense",
      "17",
      null,
      "겔러 시스템",
      "1",
      "0",
      "0",
      "1",
      "0.0",
      "0.0",
      "small",
      "small"
     ],
     [
      "black",
      "Ruy Lopez",
      "9",
      null,
      "모피 디펜스",
      "19",
      "6",
      "0",
      "13",
      "31.6",
      "40.2",
      "ok",
      "below"
     ],
     [
      "black",
      "Ruy Lopez",
      "10",
      "9",
      "익스체인지 바리에이션",
      "12",
      "4",
      "0",
      "8",
      "33.3",
      "40.2",
      "ok",
      "below"
     ],
     [
      "black",
      "Ruy Lopez",
      "11",
      null,
      "코지오 디펜스",
      "27",
      "12",
      "1",
      "14",
      "46.3",
      "40.2",
      "ok",
      "above"
     ]
    ]
   }
  ]
 }
};
