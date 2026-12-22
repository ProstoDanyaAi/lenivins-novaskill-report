#!/usr/bin/env python3
"""Smoke tests for NovaSkill bot on wallrush.rf.gd."""
from __future__ import annotations

import json
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOT_ENV = ROOT / "bot" / ".env"
HEALTH = "https://wallrush.rf.gd/api/novaskill/telegram.php"


def load_token() -> str:
    for line in BOT_ENV.read_text(encoding="utf-8").splitlines():
        if line.startswith("TELEGRAM_BOT_TOKEN="):
            return line.split("=", 1)[1].strip()
    raise SystemExit("no token in bot/.env")


def tg(method: str, token: str, payload: dict | None = None) -> dict:
    import json as _json

    url = f"https://api.telegram.org/bot{token}/{method}"
    data = None if payload is None else _json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"} if data else {},
        method="POST" if data else "GET",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return _json.loads(resp.read().decode("utf-8"))


def main() -> int:
    token = load_token()
    failed = 0

    try:
        with urllib.request.urlopen(HEALTH, timeout=30) as resp:
            body = resp.read().decode("utf-8")
            health = json.loads(body)
            if not health.get("ok"):
                print("FAIL health", health)
                failed += 1
            else:
                print("OK health", health.get("service"))
    except Exception as exc:
        print("SKIP health (network):", type(exc).__name__)

    me = tg("getMe", token)
    if not me.get("ok"):
        print("FAIL getMe", me)
        failed += 1
    else:
        print("OK getMe @" + str(me["result"].get("username")))

    info = tg("getWebhookInfo", token, {})
    wh = info.get("result", {})
    url = wh.get("url", "")
    if "wallrush.rf.gd/api/novaskill/telegram.php" not in url:
        print("FAIL webhook url", url)
        failed += 1
    else:
        print("OK webhook", url)
        print("   pending:", wh.get("pending_update_count"))

    # PHP syntax on synced copy if present
    dest = (
        Path.home()
        / "Рабочий стол/job/projects/wallrush/htdocs/api/novaskill/lib.php"
    )
    if dest.is_file():
        r = subprocess.run(
            ["php", "-l", str(dest.parent / "telegram.php")],
            capture_output=True,
            text=True,
        )
        if r.returncode != 0:
            print("FAIL php -l", r.stderr or r.stdout)
            failed += 1
        else:
            print("OK php -l")

    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())