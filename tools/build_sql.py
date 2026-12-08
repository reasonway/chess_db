"""
data/ 폴더의 원본(JSON)을 읽어 MySQL용 INSERT 문(sql/02_data.sql)을 만드는 스크립트.

원본 파일
- data/games_all.json        : tools/fetch_games.py 로 받은 eeeuro의 래피드·블리츠 전체
                               (일반 체스, 2026-11-26 23:59 한국 시간까지)
                               ※ data/games_100.json 은 처음 만든 100판 시험판 기록 (지금은 읽지 않음)
                               (한 판 = [game_id, 종료시각(UTC 초), time_class, time_control, rated,
                                         내 색, 내 레이팅, 상대 레이팅, 첫 수, 내 정확도, 내 결과 코드,
                                         ECO 분류기호, Chess.com 오프닝 주소])
- data/lichess_families.json : lichess-org/chess-openings 이름의 ':' 앞부분(오프닝 계열) 목록
"""
import json
import re
import unicodedata
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
games = json.loads((ROOT / "data/games_all.json").read_text(encoding="utf-8"))
families = json.loads((ROOT / "data/lichess_families.json").read_text(encoding="utf-8"))

# ---------- 1. 계열 이름을 Chess.com 주소 형식으로 맞추기 ----------
# "Petrov's Defense" -> "petrovs-defense",  "Réti Opening" -> "reti-opening"
def slugify(name):
    name = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    name = name.replace("'", "").replace(",", "").replace(".", "")
    return re.sub(r"[\s]+", "-", name.strip()).lower()

family_slugs = {slugify(f): f for f in families}

# 자동으로 안 맞는 Chess.com 이름 -> Lichess 계열 (직접 확인해서 적은 표)
MANUAL = {
    "giuoco-piano-game": "Italian Game",          # Lichess는 'Italian Game: Giuoco Piano'
    "alapin-sicilian-defense": "Sicilian Defense",  # Lichess는 'Sicilian Defense: Alapin Variation'
    "indian-game": "Indian Defense",
    "nimzowitsch-larsen-attack": "Nimzo-Larsen Attack",
    "alekhines-defense": "Alekhine Defense",
    "queens-pawn-opening": "Queen's Pawn Game",
    # 전체 데이터로 늘리면서 추가 (2026-11-26). 규칙: 첫 수가 아니라 'Chess.com 이름'을 기준으로 연결한다.
    "van-t-kruijs-opening": "Van't Kruijs Opening",  # Lichess 표기는 Van't
    "owens": "Owen Defense",                         # Owens-Defense..., 1.e4 e6 뒤 b6로 이어진 판도 이름대로
    "kings-fianchetto": "Hungarian Opening",         # 1.g3 = Lichess의 Hungarian Opening
    "birds-opening": "Bird Opening",
    "anderssen-opening": "Anderssen's Opening",      # 1.h3 e5 판이지만 Chess.com 이름대로 (첫 수 기준이면 Clemenz)
}

# 계열을 정할 수 없는 Chess.com 오프닝 -> family_id를 NULL, family_match를 'none'으로 둔다
# 'Undefined' 주소 하나를 첫 수가 다른 판(1.a4, 1.Nh3)이 같이 쓴다
NO_FAMILY = {"undefined"}

def find_family(eco_url):
    slug = eco_url.rsplit("/", 1)[-1].lower()
    if slug in NO_FAMILY:
        return None, "none"
    for prefix, fam in MANUAL.items():
        if slug.startswith(prefix):
            return fam, "manual"
    # 가장 길게 일치하는 계열을 고른다 (예: 'kings-gambit-declined' > 'kings-gambit')
    best = None
    for fslug, fam in family_slugs.items():
        if slug == fslug or slug.startswith(fslug + "-") or slug.startswith(fslug + "."):
            if best is None or len(fslug) > len(best[0]):
                best = (fslug, fam)
    return (best[1], "auto") if best else (None, None)

# ---------- 2. 테이블별 행 만들기 ----------
family_rows = sorted(families)                       # families: Lichess 계열 전체
family_id = {f: i + 1 for i, f in enumerate(family_rows)}

opening_rows, opening_id, unmatched = [], {}, []
for g in games:
    eco_code, eco_url = g[11], g[12]
    if eco_url in opening_id:
        continue
    fam, how = find_family(eco_url)
    if how is None:                                  # 규칙에도 없고 자동으로도 못 찾음 -> 멈춰서 사람이 정한다
        if eco_url not in unmatched:
            unmatched.append(eco_url)
        continue
    name = eco_url.rsplit("/", 1)[-1].replace("-", " ").replace("O O O", "O-O-O").replace("O O", "O-O")
    opening_id[eco_url] = len(opening_rows) + 1
    fid = family_id[fam] if fam else None            # 'none'이면 family_id는 NULL
    opening_rows.append((opening_id[eco_url], eco_code, eco_url, name, fid, how))

if unmatched:
    raise SystemExit("계열을 못 찾은 오프닝:\n" + "\n".join(unmatched))

RESULTS = [  # (Chess.com 결과 코드, 승/무/패, 설명)
    ("win", "win", "승리"),
    ("checkmated", "loss", "체크메이트 당함"),
    ("resigned", "loss", "기권"),
    ("timeout", "loss", "시간 초과"),
    ("abandoned", "loss", "중도 이탈"),
    ("agreed", "draw", "합의 무승부"),
    ("repetition", "draw", "반복 무승부"),
    ("stalemate", "draw", "스테일메이트"),
    ("insufficient", "draw", "기물 부족 무승부"),
    ("50move", "draw", "50수 규칙 무승부"),
    ("timevsinsufficient", "draw", "시간 초과지만 상대 기물 부족으로 무승부"),
]

KST = timezone(timedelta(hours=9))

def q(v):
    """파이썬 값을 SQL 값으로: None -> NULL, 문자열 -> '...'"""
    if v is None:
        return "NULL"
    if isinstance(v, str):
        return "'" + v.replace("\\", "\\\\").replace("'", "''") + "'"
    return str(v)

# ---------- 3. SQL 파일 쓰기 ----------
out = []
out.append("-- 02_data.sql : tools/build_sql.py 가 data/ 의 원본으로 만든 파일 (직접 고치지 말 것)")
out.append(f"-- 대국 {len(games)}판, 오프닝 {len(opening_rows)}개, 계열 {len(family_rows)}개, 결과 코드 {len(RESULTS)}개\n")
out.append("USE chess_project;\n")

out.append("-- 1) families : 다른 테이블이 참조하므로 가장 먼저 넣는다")
out.append("INSERT INTO families (family_id, family_name) VALUES")
out.append(",\n".join(f"({family_id[f]}, {q(f)})" for f in family_rows) + ";\n")

out.append("-- 2) results")
out.append("INSERT INTO results (result_code, outcome, description_ko) VALUES")
out.append(",\n".join(f"({q(c)}, {q(o)}, {q(d)})" for c, o, d in RESULTS) + ";\n")

out.append("-- 3) openings : families 를 참조 (family_match = 'manual' 은 직접 연결, 'none' 은 계열 없음 = family_id NULL)")
out.append("INSERT INTO openings (opening_id, eco_code, eco_url, opening_name, family_id, family_match) VALUES")
out.append(",\n".join(f"({i}, {q(c)}, {q(u)}, {q(n)}, {q(f)}, {q(h)})" for i, c, u, n, f, h in opening_rows) + ";\n")

out.append("-- 4) games : results, openings 를 참조하므로 마지막에 넣는다")
out.append("INSERT INTO games (game_id, played_at, time_class, time_control, rated, my_color, my_rating, opp_rating, first_moves, my_accuracy, result_code, opening_id) VALUES")
rows = []
for g in games:
    played = datetime.fromtimestamp(g[1], KST).strftime("%Y-%m-%d %H:%M:%S")
    rows.append("(" + ", ".join([g[0], q(played), q(g[2]), q(g[3]), str(g[4]), q(g[5]), str(g[6]), str(g[7]),
                                 q(g[8]), q(g[9]), q(g[10]), str(opening_id[g[12]])]) + ")")
out.append(",\n".join(rows) + ";\n")

out.append("-- 5) repertoire : 내가 공부 중인 오프닝 계열 (2026-12-04 학생이 정한 3개, 계열 단위)")
REPERTOIRE = [  # (색, 계열 이름, 메모) - 세부 라인(에반스 갬빗 등)은 메모로만 남기고 분석은 계열 단위로 한다
    ("white", "Italian Game", "에반스 갬빗, 폴레리오 디펜스 위주로 공부"),
    ("black", "Sicilian Defense", "엑셀드래곤, 안티 시실리안 대응 포함"),
    ("black", "Nimzo-Indian Defense", "1.d4 상대"),
]
out.append("INSERT INTO repertoire (repertoire_id, family_id, my_side, note) VALUES")
out.append(",\n".join(f"({i + 1}, {family_id[fam]}, {q(side)}, {q(note)})"
                      for i, (side, fam, note) in enumerate(REPERTOIRE)) + ";\n")

out.append("-- 6) variations : 이탈리안 게임 바리에이션 (2026-12-06 학생이 정한 8개). families와 자기 자신(parent_id)을 참조")
out.append("--    상위 항목(나이트 어택)이 하위 항목(폴레리오 등)보다 먼저 들어가야 외래키 오류(1452)가 나지 않는다")
VARIATIONS = [  # (번호, 상위 번호, 계열 이름, 한국어 이름, eco_url에 REGEXP로 맞출 패턴)
    (1, None, "Italian Game", "지우코 피아니시모", "Pianissimo"),
    (2, None, "Italian Game", "나이트 어택", "Knight-Attack|Traxler"),  # 트랙슬러 주소에는 Knight-Attack이 없어서 함께 넣음
    (3, 2, "Italian Game", "폴레리오", "Polerio"),
    (4, 2, "Italian Game", "프리츠", "Fritz"),
    (5, 2, "Italian Game", "울베슈타드", "Ulvestad"),
    (6, 2, "Italian Game", "트랙슬러", "Traxler"),
    (7, None, "Italian Game", "헝가리안 디펜스", "Hungarian-Defense"),
    (8, None, "Italian Game", "에반스 갬빗", "Evans"),
    # 2026-12-08 추가: 약점 계열도 바리에이션 단위로 본다 (표 구조는 그대로, 행만 추가)
    (9, None, "Ruy Lopez", "모피 디펜스", "Morphy-Defense"),
    (10, 9, "Ruy Lopez", "익스체인지 바리에이션", "Morphy-Defense-Exchange"),  # 모피 디펜스의 하위 항목
    (11, None, "Ruy Lopez", "코지오 디펜스", "Cozio"),
    (12, None, "French Defense", "노멀 바리에이션", "French-Defense-Normal"),
    (13, None, "French Defense", "어드밴스 바리에이션", "French-Defense-Advance"),
    (14, None, "French Defense", "나이트 바리에이션", "French-Defense-Knight"),
    (15, None, "Pirc Defense", "메인 라인", "Pirc-Defense-Main-Line"),
    (16, None, "Pirc Defense", "클래시컬 바리에이션", "Pirc-Defense-Classical"),
    (17, None, "Pirc Defense", "겔러 시스템", "Geller"),
]
out.append("INSERT INTO variations (variation_id, family_id, parent_id, name_ko, url_pattern) VALUES")
out.append(",\n".join(f"({vid}, {family_id[fam]}, {q(parent)}, {q(name)}, {q(pat)})"
                      for vid, parent, fam, name, pat in VARIATIONS) + ";")

(ROOT / "sql/02_data.sql").write_text("\n".join(out) + "\n", encoding="utf-8")
print("games:", len(games), "openings:", len(opening_rows),
      "auto:", sum(1 for r in opening_rows if r[5] == "auto"),
      "manual:", sum(1 for r in opening_rows if r[5] == "manual"),
      "none:", sum(1 for r in opening_rows if r[5] == "none"))
