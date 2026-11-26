"""
Chess.com 공개 API에서 eeeuro의 대국을 받아 data/games_all.json 으로 저장하는 스크립트.

조건 (과제 데이터 범위)
- 일반 체스만         : rules == "chess"   (변형 체스 제외)
- 래피드·블리츠만     : time_class 가 "rapid" 또는 "blitz"   (불렛·데일리 제외)
- 기준일 고정         : 종료 시각이 2026-11-26 23:59:59 (한국 시간)까지인 대국만
                        -> 나중에 다시 실행해도 같은 데이터가 나오게 하려고

저장 형식: games_100.json(시험판)과 같은 13칸 배열. build_sql.py가 이 형식을 읽는다.
  [game_id, 종료시각(UTC 초), time_class, time_control, rated(1/0),
   내 색, 내 레이팅, 상대 레이팅, 첫 수, 내 정확도(없으면 null), 내 결과 코드,
   ECO 분류기호, Chess.com 오프닝 주소]

실행: python tools/fetch_games.py
"""
import json
import re
import time
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

USERNAME = "eeeuro"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data/games_all.json"

KST = timezone(timedelta(hours=9))
# 11/26 23:59:59까지 포함 = 11/27 00:00:00 '전'까지
CUTOFF = datetime(2026, 11, 27, 0, 0, 0, tzinfo=KST).timestamp()

# Chess.com은 요청에 User-Agent를 넣도록 요구한다 (개인정보는 넣지 않는다)
HEADERS = {"User-Agent": "chess-db-course-project/1.0 (database design coursework script)"}


def get_json(url):
    """주소에서 JSON을 받아 파이썬 dict로 돌려준다. 너무 자주 요청해서 429가 오면 잠깐 쉬고 다시 시도."""
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 2:
                time.sleep(5)
                continue
            raise


def first_moves(pgn):
    """PGN에서 첫 수(백 1수 + 흑 1수)를 '1.e4 c5' 형태로 뽑는다. 수가 없으면 None."""
    moves_text = pgn.split("\n\n", 1)[-1]                   # 머리말([Event ...]) 뒤의 수 부분
    moves_text = re.sub(r"\{[^}]*\}", " ", moves_text)      # {[%clk 0:02:59]} 같은 시계 주석 제거
    tokens = [t for t in moves_text.split()
              if not re.fullmatch(r"\d+\.(\.\.)?", t)        # '1.' '1...' 같은 수 번호 제거
              and t not in ("1-0", "0-1", "1/2-1/2", "*")]   # 결과 표시 제거
    if not tokens:
        return None
    return "1." + " ".join(tokens[:2])


def pgn_header(pgn, key):
    """PGN 머리말에서 [ECO "B36"] 같은 값을 꺼낸다."""
    m = re.search(r'\[' + key + r' "([^"]*)"\]', pgn)
    return m.group(1) if m else None


def convert(g):
    """API의 대국 1판(dict)을 13칸 배열로 바꾼다."""
    me_white = g["white"]["username"].lower() == USERNAME
    my_color = "white" if me_white else "black"
    opp_color = "black" if me_white else "white"
    acc = g.get("accuracies", {}).get(my_color)             # 분석 안 한 판은 accuracies가 없다 -> None
    return [
        g["url"].rstrip("/").rsplit("/", 1)[-1],              # game_id: 대국 주소 끝 번호
        g["end_time"],
        g["time_class"],
        g["time_control"],
        1 if g["rated"] else 0,
        my_color,
        g[my_color]["rating"],
        g[opp_color]["rating"],
        first_moves(g.get("pgn", "")),
        acc,
        g[my_color]["result"],
        pgn_header(g.get("pgn", ""), "ECO"),
        g.get("eco"),
    ]


def main():
    archives = get_json(f"https://api.chess.com/pub/player/{USERNAME}/games/archives")["archives"]
    games, skipped = [], {"rules": 0, "time_class": 0, "after_cutoff": 0}
    for url in archives:                                    # 월별 묶음 주소를 하나씩
        month = get_json(url)["games"]
        for g in month:
            if g.get("rules") != "chess":
                skipped["rules"] += 1
            elif g.get("time_class") not in ("rapid", "blitz"):
                skipped["time_class"] += 1
            elif g["end_time"] >= CUTOFF:
                skipped["after_cutoff"] += 1
            else:
                games.append(convert(g))
        print(f"{url.rsplit('/', 2)[-2]}-{url.rsplit('/', 1)[-1]}: {len(month)}판")
        time.sleep(0.5)                                     # 서버에 부담 주지 않게 천천히

    games.sort(key=lambda r: r[1], reverse=True)            # 시험판처럼 최근 대국부터
    # 한 줄에 한 판씩 쓴다 (git에서 바뀐 줄을 보기 쉽게)
    lines = ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in games)
    OUT.write_text("[\n" + lines + "\n]\n", encoding="utf-8")
    print("저장:", OUT.name, len(games), "판 / 제외:", skipped)


if __name__ == "__main__":
    main()
