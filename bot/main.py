#!/usr/bin/env python3
"""NovaSkill report assistant — Telegram-бот (тестовое LENIVINS.AI)."""

from __future__ import annotations

import os
import re

from telegram import Update
from telegram.ext import Application, CommandHandler, ContextTypes, MessageHandler, filters

LANDING_URL = os.environ.get(
    "LANDING_URL",
    "https://prostodanyaai.github.io/lenivins-novaskill-report/",
)

FAQ = [
    (
        re.compile(r"штат|люд|менедж", re.I),
        "По данным ТЗ: ~48 полезных часов в сутки, ~7 ч на менеджера → ~7 на смене. "
        "Штат 5/2 — около 10 человек, с резервом и пиками эфиров — 12–14.",
    ),
    (
        re.compile(r"аутсорс|переход|сво", re.I),
        "Рекомендация: гибрид — своё ядро на вечер (64% лидов 18:30–22:30) и дни эфиров, "
        "аутсорс на пики. Медиана первого касания сейчас 8 ч 40 мин.",
    ),
    (
        re.compile(r"воронк|конвер", re.I),
        "Из 100 горячих 43 оплачивают за 14 дней, из 100 тёплых — 7. "
        "Быстрый ответ критичен для горячих.",
    ),
    (
        re.compile(r"отч[её]т|лендинг|ссылк", re.I),
        f"Интерактивный отчёт: {LANDING_URL}",
    ),
]


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    await update.message.reply_text(
        "Привет! Я бот к отчёту NovaSkill (тестовое LENIVINS.AI).\n\n"
        "Спроси про штат, воронку, аутсорс или напиши «отчёт» за ссылкой.\n"
        f"Лендинг: {LANDING_URL}",
    )


async def on_text(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    text = update.message.text or ""
    for pattern, answer in FAQ:
        if pattern.search(text):
            await update.message.reply_text(answer)
            return
    await update.message.reply_text(
        "Не уверен в вопросе. Попробуй: «сколько штата», «воронка», «аутсорс», «ссылка на отчёт»."
    )


def _load_env_file() -> None:
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    if not os.path.isfile(env_path):
        return
    with open(env_path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, val = line.partition("=")
            key, val = key.strip(), val.strip()
            if key and key not in os.environ:
                os.environ[key] = val


def main() -> None:
    _load_env_file()
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    if not token:
        raise SystemExit("Задайте TELEGRAM_BOT_TOKEN в окружении")
    app = Application.builder().token(token).build()
    app.add_handler(CommandHandler("start", start))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, on_text))
    app.run_polling(allowed_updates=Update.ALL_TYPES)


if __name__ == "__main__":
    main()