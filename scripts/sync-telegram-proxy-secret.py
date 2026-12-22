#!/usr/bin/env python3
"""Подставить TELEGRAM_PROXY_SECRET из bot/.env в submission/google-apps-script-emails.gs."""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENV = ROOT / "bot" / ".env"
GS = ROOT / "submission" / "google-apps-script-emails.gs"


def main() -> None:
    secret = ""
    for line in ENV.read_text(encoding="utf-8").splitlines():
        if line.startswith("TELEGRAM_PROXY_SECRET="):
            secret = line.split("=", 1)[1].strip()
            break
    if not secret:
        raise SystemExit("Задайте TELEGRAM_PROXY_SECRET в bot/.env (или запустите deploy-bot-wallrush.py)")
    text = GS.read_text(encoding="utf-8")
    text, n = re.subn(
        r'const TELEGRAM_PROXY_SECRET = "[^"]*";',
        f'const TELEGRAM_PROXY_SECRET = "{secret}";',
        text,
        count=1,
    )
    if n != 1:
        raise SystemExit("TELEGRAM_PROXY_SECRET not found in .gs")
    GS.write_text(text, encoding="utf-8")
    print("OK: TELEGRAM_PROXY_SECRET synced into google-apps-script-emails.gs")
    print("Дальше: вставить скрипт в таблицу → Deploy → New deployment → обновить GOOGLE_SHEETS_WEBHOOK_URL")


if __name__ == "__main__":
    main()