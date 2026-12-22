#!/usr/bin/env python3
"""Deploy NovaSkill Telegram bot webhook to wallrush.rf.gd (InfinityFree PHP)."""
from __future__ import annotations

import json
import secrets
import shutil
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOT_ENV = ROOT / "bot" / ".env"
SRC = ROOT / "deploy" / "wallrush-novaskill-bot"
WALLRUSH_ROOT = Path.home() / "Рабочий стол/job/projects/wallrush"
HTDOCS = WALLRUSH_ROOT / "htdocs"
DEST = HTDOCS / "api" / "novaskill"
DEPLOY_FTP = WALLRUSH_ROOT / "scripts" / "deploy-ftp.py"
WEBHOOK_PATH = "api/novaskill/telegram.php"
PUBLIC_URL = "https://wallrush.rf.gd/" + WEBHOOK_PATH


def load_bot_env() -> dict[str, str]:
    if not BOT_ENV.is_file():
        raise SystemExit(f"Missing {BOT_ENV}")
    out: dict[str, str] = {}
    for line in BOT_ENV.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        out[k.strip()] = v.strip()
    return out


def php_export(values: dict[str, str]) -> str:
    lines = ["<?php", "declare(strict_types=1);", "", "return ["]
    for key, val in values.items():
        esc = val.replace("\\", "\\\\").replace("'", "\\'")
        lines.append(f"  '{key}' => '{esc}',")
    lines.append("];")
    lines.append("")
    return "\n".join(lines)


def sync_files() -> None:
    if not SRC.is_dir():
        raise SystemExit(f"Missing {SRC}")
    DEST.parent.mkdir(parents=True, exist_ok=True)
    if DEST.exists():
        shutil.rmtree(DEST)
    shutil.copytree(SRC, DEST)


def telegram_post(token: str, method: str, payload: dict) -> dict:
    url = f"https://api.telegram.org/bot{token}/{method}"
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    env = load_bot_env()
    token = env.get("TELEGRAM_BOT_TOKEN", "")
    sheets = env.get("GOOGLE_SHEETS_WEBHOOK_URL", "")
    landing = env.get(
        "LANDING_URL",
        "https://prostodanyaai.github.io/lenivins-novaskill-report/",
    )
    if not token:
        raise SystemExit("TELEGRAM_BOT_TOKEN empty in bot/.env")
    if not sheets:
        raise SystemExit("GOOGLE_SHEETS_WEBHOOK_URL empty in bot/.env")
    if not DEPLOY_FTP.is_file():
        raise SystemExit(f"Wallrush deploy script not found: {DEPLOY_FTP}")

    secret = env.get("WEBHOOK_SECRET", "").strip() or secrets.token_hex(16)
    proxy_secret = env.get("TELEGRAM_PROXY_SECRET", "").strip() or secrets.token_hex(16)
    if "WEBHOOK_SECRET" not in env or not env.get("WEBHOOK_SECRET", "").strip():
        print("hint: add WEBHOOK_SECRET to bot/.env to keep stable across redeploys")

    sync_files()
    config_php = DEST / "config.php"
    config_php.write_text(
        php_export(
            {
                "telegram_bot_token": token,
                "webhook_secret": secret,
                "landing_url": landing,
                "google_sheets_webhook_url": sheets,
                "telegram_proxy_secret": proxy_secret,
                "bot_username": "iloyoubotBot",
            }
        ),
        encoding="utf-8",
    )

    files = [
        "api/novaskill/.htaccess",
        "api/novaskill/lib.php",
        "api/novaskill/telegram.php",
        "api/novaskill/config.php",
        "api/novaskill/data/.htaccess",
    ]
    subprocess.run(
        [sys.executable, str(DEPLOY_FTP), *files],
        check=True,
        cwd=str(WALLRUSH_ROOT),
    )

    wh = telegram_post(
        token,
        "setWebhook",
        {
            "url": PUBLIC_URL,
            "secret_token": secret,
            "drop_pending_updates": True,
            "allowed_updates": ["message"],
        },
    )
    if not wh.get("ok"):
        raise SystemExit(f"setWebhook failed: {wh}")

    me = telegram_post(token, "getMe", {})
    info = telegram_post(token, "getWebhookInfo", {})

    health_url = PUBLIC_URL
    req = urllib.request.Request(health_url, method="GET")
    with urllib.request.urlopen(req, timeout=30) as resp:
        health = resp.read().decode("utf-8")

    print("OK deploy wallrush novaskill bot")
    print("webhook_url:", PUBLIC_URL)
    print("getMe:", me.get("result", {}).get("username"))
    print("webhook_info:", json.dumps(info.get("result", {}), ensure_ascii=False))
    print("health:", health[:200])


if __name__ == "__main__":
    main()