-- 01_schema.sql : 데이터베이스와 테이블 만들기 (MySQL 8)
-- 실행 순서: 01_schema.sql -> 02_data.sql -> 03_check.sql

DROP DATABASE IF EXISTS chess_project;          -- 다시 실행할 때 처음부터 새로 만들기 위해 지운다
-- COLLATE(문자 비교·정렬 규칙)를 명시한다 (2026-12-06 추가).
-- 이유: 기본값이 로컬 MySQL 9.7은 utf8mb4_0900_ai_ci(대소문자·악센트 구별 안 함),
--       TiDB Cloud는 utf8mb4_bin(글자 코드 그대로 비교, 대소문자 구별)으로 서로 달라서
--       같은 SQL이라도 비교·정렬·REGEXP 결과가 달라질 수 있다. 두 DB가 같은 규칙을 쓰도록 맞춘다.
CREATE DATABASE chess_project DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE chess_project;

-- 오프닝 계열 (Lichess 공개 데이터 기준). 다른 테이블이 참조하는 '기준 목록'
CREATE TABLE families (
    family_id    INT          PRIMARY KEY,
    family_name  VARCHAR(80)  NOT NULL UNIQUE      -- 예: 'Sicilian Defense'
);

-- 결과 코드표: Chess.com 결과 코드를 승/무/패로 묶는다
CREATE TABLE results (
    result_code     VARCHAR(30)  PRIMARY KEY,      -- 예: 'resigned'
    outcome         VARCHAR(4)   NOT NULL,         -- 'win' / 'draw' / 'loss'
    description_ko  VARCHAR(50)
);

-- 세부 오프닝 (Chess.com이 붙인 이름). 각 오프닝은 계열 하나에 속한다
CREATE TABLE openings (
    opening_id    INT           PRIMARY KEY,
    eco_code      CHAR(3),                         -- 예: 'B36' (ECO 분류기호)
    eco_url       VARCHAR(255)  NOT NULL UNIQUE,   -- Chess.com 오프닝 주소
    opening_name  VARCHAR(200)  NOT NULL,
    -- family_id는 NULL을 허용한다 (2026-11-26 변경, 처음에는 NOT NULL).
    -- 이유: Chess.com이 이름을 붙이지 못한 'Undefined' 오프닝은 서로 다른 첫 수(1.a4, 1.Nh3)의 판이
    --       주소 하나를 같이 써서 계열 하나로 정할 수 없다. families는 Lichess 데이터를 그대로 두는 것이
    --       원칙이라 '미분류' 행을 만들지 않고, 계열을 '모름'(NULL)으로 둔다.
    --       NULL이어도 FOREIGN KEY는 그대로 동작한다 (값이 있으면 families에 있는 값이어야 한다).
    family_id     INT           NULL,
    family_match  VARCHAR(6)    NOT NULL,          -- 'auto' = 이름으로 자동 연결, 'manual' = 직접 연결, 'none' = 계열 없음(family_id NULL)
    FOREIGN KEY (family_id) REFERENCES families(family_id)
);

-- 대국 1판 = 1행
CREATE TABLE games (
    game_id       BIGINT        PRIMARY KEY,       -- 대국 주소 끝의 번호
    played_at     DATETIME      NOT NULL,          -- 대국 종료 시각 (한국 시간)
    time_class    VARCHAR(10)   NOT NULL,          -- 'blitz' / 'rapid'
    time_control  VARCHAR(10)   NOT NULL,          -- 예: '180+2' (3분 + 수당 2초)
    rated         BOOLEAN       NOT NULL,          -- 1 = 레이팅 반영 대국
    my_color      VARCHAR(5)    NOT NULL,          -- 'white' / 'black'
    my_rating     INT           NOT NULL,
    opp_rating    INT           NOT NULL,
    first_moves   VARCHAR(20),                     -- 예: '1.e4 c5'
    my_accuracy   DECIMAL(5,2),                    -- 분석하지 않은 판은 NULL
    result_code   VARCHAR(30)   NOT NULL,
    opening_id    INT           NOT NULL,
    FOREIGN KEY (result_code) REFERENCES results(result_code),
    FOREIGN KEY (opening_id)  REFERENCES openings(opening_id)
);

-- 내가 공부 중인 오프닝 계열 (직접 작성)
CREATE TABLE repertoire (
    repertoire_id  INT          PRIMARY KEY,
    family_id      INT          NOT NULL,
    my_side        VARCHAR(5)   NOT NULL,          -- 이 계열을 어느 색으로 두는지
    note           VARCHAR(100),
    FOREIGN KEY (family_id) REFERENCES families(family_id)
);

-- 이탈리안 게임 바리에이션 목록 (직접 작성, 2026-12-06 추가). API에 없는 정보라 repertoire처럼 내가 정했다.
-- Chess.com이 이름을 붙인 바리에이션만 다룬다. 어떤 오프닝이 어느 바리에이션인지는
-- openings.eco_url(Chess.com 오프닝 주소)에 url_pattern을 REGEXP로 맞춰서 찾는다. (새 칼럼을 만들지 않으려고)
CREATE TABLE variations (
    variation_id  INT           PRIMARY KEY,
    family_id     INT           NOT NULL,          -- 어느 계열의 바리에이션인지 (지금은 모두 Italian Game)
    parent_id     INT           NULL,              -- 상위 바리에이션 (예: 폴레리오 -> 나이트 어택). 맨 위 항목은 NULL
    name_ko       VARCHAR(50)   NOT NULL,          -- 예: '나이트 어택'
    url_pattern   VARCHAR(100)  NOT NULL,          -- 예: 'Knight-Attack|Traxler' ( | = 또는 )
    FOREIGN KEY (family_id) REFERENCES families(family_id),
    FOREIGN KEY (parent_id) REFERENCES variations(variation_id)   -- 같은 테이블을 가리키는 외래키
);
