"""
sql/analysis/ 의 SQL 파일을 MySQL에서 실행하고, 그 결과를 docs/data/results.js 로 저장하는 스크립트.

왜 필요한가
- 진단 리포트(docs/index.html)의 숫자는 모두 이 SQL 결과에서만 나와야 한다.
  페이지의 JavaScript는 이 파일을 읽어 보여 주기만 하고, 다시 계산하지 않는다.
- .json이 아니라 .js로 저장한다. 그래야 index.html을 더블클릭해서 열어도(서버 없이) 읽힌다.

하는 일
1. sql/analysis/*.sql 파일을 이름 순서대로 하나씩 연다.
2. `mysql --login-path=chess --xml` 로 실행한다. (--xml: 결과 표를 하나씩 <resultset>으로 나눠서 출력)
3. 결과 표마다 칸 이름(columns)과 행(rows)을 꺼낸다. 값은 MySQL이 출력한 글자 그대로 두고,
   NULL은 null로 둔다. 숫자로 바꾸거나 계산하지 않는다.
4. SQL 파일 원문도 같이 담는다 (페이지의 "SQL 보기"에서 그대로 보여 준다).
5. window.RESULTS = {...}; 형태로 docs/data/results.js 에 쓴다.

실행: python tools/export_results.py
"""
import json
import shutil
import subprocess
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SQL_DIR = ROOT / "sql/analysis"
OUT = ROOT / "docs/data/results.js"

# mysql.exe 위치: PATH에 있으면 그것을, 없으면 이 컴퓨터의 설치 경로를 쓴다
MYSQL = shutil.which("mysql") or r"C:\Program Files\MySQL\MySQL Server 9.7\bin\mysql.exe"
XSI_NIL = "{http://www.w3.org/2001/XMLSchema-instance}nil"   # XML에서 NULL을 표시하는 속성 이름


def run_sql(path):
    """SQL 파일 하나를 실행해서 결과 표 목록을 돌려준다."""
    proc = subprocess.run(
        [MYSQL, "--login-path=chess", "--default-character-set=utf8mb4", "--xml"],
        input=path.read_bytes(),            # SQL 파일 내용을 그대로 mysql에 넘긴다 (Workbench에서 실행하는 것과 같음)
        capture_output=True,
    )
    if proc.returncode != 0:
        raise SystemExit(f"{path.name} 실행 실패:\n{proc.stderr.decode('utf-8', 'replace')}")

    text = proc.stdout.decode("utf-8")
    tables = []
    # 결과 표마다 '<?xml version="1.0"?>'로 시작하는 XML 문서가 하나씩 이어 붙어 나온다 -> 잘라서 하나씩 읽는다
    for part in text.split('<?xml version="1.0"?>'):
        if not part.strip():
            continue
        resultset = ET.fromstring(part.strip())
        columns, rows = [], []
        for row in resultset.findall("row"):
            fields = row.findall("field")
            if not columns:
                columns = [f.get("name") for f in fields]
            # NULL이면 None(-> JavaScript의 null), 아니면 MySQL이 출력한 글자 그대로
            rows.append([None if f.get(XSI_NIL) == "true" else (f.text or "") for f in fields])
        tables.append({"columns": columns, "rows": rows})
    return tables


def main():
    results = {}
    for path in sorted(SQL_DIR.glob("*.sql")):
        key = path.stem.split("_")[0]                # 'q3_black_vs_e4' -> 'q3'
        results[key] = {
            "file": f"sql/analysis/{path.name}",
            "sql": path.read_text(encoding="utf-8"),  # "SQL 보기"에 보여 줄 원문
            "tables": run_sql(path),
        }
        print(f"{path.name}: 결과 표 {len(results[key]['tables'])}개")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    generated = datetime.now().strftime('%Y-%m-%d %H:%M')
    header = (
        "// 자동 생성 파일: tools/export_results.py 가 sql/analysis/ 의 SQL을 MySQL에서 실행한 결과다.\n"
        "// 직접 고치지 말 것. SQL을 고쳤으면 스크립트를 다시 실행한다.\n"
        f"window.RESULTS_GENERATED = \"{generated}\";   // 생성 시각 (페이지 아래쪽에 표시)\n"
    )
    body = "window.RESULTS = " + json.dumps(results, ensure_ascii=False, indent=1) + ";\n"
    OUT.write_text(header + body, encoding="utf-8")
    print("저장:", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
