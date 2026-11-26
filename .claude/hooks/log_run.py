"""
Claude Code가 터미널 명령을 실행할 때마다 호출되어(PostToolUse hook),
명령과 결과를 logs/run-log.md 에 시간 순서대로 덧붙인다.
실패해도 작업을 막지 않도록 모든 오류를 조용히 넘긴다.
"""
import json
import os
import sys
from datetime import datetime
from pathlib import Path

MAX_OUTPUT = 4000  # 결과가 너무 길면 앞부분만 남긴다


def as_text(value):
    """tool_response 형태가 문자열이든 딕셔너리든 읽을 수 있는 글자로 바꾼다."""
    if value is None:
        return ""
    if isinstance(value, str):
        return value
    if isinstance(value, dict):
        parts = []
        for key in ("stdout", "output", "stderr", "error"):
            if value.get(key):
                label = "" if key in ("stdout", "output") else f"[{key}]\n"
                parts.append(label + str(value[key]))
        if parts:
            return "\n".join(parts)
    return json.dumps(value, ensure_ascii=False, indent=2)


def main():
    raw = sys.stdin.buffer.read().decode("utf-8", errors="replace")
    data = json.loads(raw)
    tool_input = data.get("tool_input") or {}
    command = tool_input.get("command", "")
    description = tool_input.get("description", "")
    output = as_text(data.get("tool_response")).strip()
    if len(output) > MAX_OUTPUT:
        output = output[:MAX_OUTPUT] + f"\n... (이하 {len(output) - MAX_OUTPUT}자 생략)"

    project = Path(os.environ.get("CLAUDE_PROJECT_DIR") or data.get("cwd") or ".")
    log = project / "logs" / "run-log.md"
    log.parent.mkdir(parents=True, exist_ok=True)
    if not log.exists():
        log.write_text("# 명령 실행 자동 기록\n\nClaude Code hook이 자동으로 남기는 기록이다.\n", encoding="utf-8")

    stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    entry = [f"\n## {stamp} · {description or data.get('tool_name', '')}\n", "```", command, "```\n"]
    if output:
        entry += ["결과:\n", "```", output.replace("```", "'''"), "```\n"]
    with log.open("a", encoding="utf-8") as f:
        f.write("\n".join(entry))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        pass
    sys.exit(0)
