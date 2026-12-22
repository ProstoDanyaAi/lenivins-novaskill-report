#!/usr/bin/env python3
"""NovaSkill report assistant — Telegram-бот (тестовое LENIVINS.AI)."""

from __future__ import annotations

import fcntl
import logging
import os
import re

from telegram import Update
from telegram.ext import Application, CommandHandler, ContextTypes, MessageHandler, filters

from sheets_log import append_email_lead, sheets_configured

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

LANDING_URL = os.environ.get(
    "LANDING_URL",
    "https://prostodanyaai.github.io/lenivins-novaskill-report/",
)

EMAIL_RE = re.compile(
    r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}",
    re.IGNORECASE,
)

_SEEN_UPDATE_IDS: set[int] = set()
_SEEN_LEAD_KEYS: set[str] = set()
_MAX_SEEN_UPDATES = 10_000
_MAX_SEEN_LEADS = 10_000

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


def _extract_email(text: str) -> str | None:
    match = EMAIL_RE.search(text.strip())
    return match.group(0).lower() if match else None


def _telegram_user(update: Update) -> tuple[int | None, str | None, str | None]:
    user = update.effective_user
    if not user:
        return None, None, None
    name = " ".join(filter(None, [user.first_name, user.last_name])).strip() or None
    return user.id, user.username, name


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if _dedupe_update(update):
        return
    if not update.message:
        return
    await update.message.reply_text(
        "Привет! Я бот к отчёту NovaSkill (тестовое LENIVINS.AI).\n\n"
        "Спроси про штат, воронку, аутсорс или напиши «отчёт» за ссылкой.\n"
        "Оставить почту для связи — просто отправь сообщение с email.\n"
        f"Лендинг: {LANDING_URL}",
    )


def _dedupe_update(update: Update) -> bool:
    """Return True if this update was already handled (duplicate delivery)."""
    uid = update.update_id
    if uid in _SEEN_UPDATE_IDS:
        logger.info("Skip duplicate update_id=%s", uid)
        return True
    _SEEN_UPDATE_IDS.add(uid)
    if len(_SEEN_UPDATE_IDS) > _MAX_SEEN_UPDATES:
        _SEEN_UPDATE_IDS.clear()
    return False


def _lead_key(user_id: int | None, message_id: int | None) -> str | None:
    if user_id is None or message_id is None:
        return None
    return f"{user_id}:{message_id}"


def _lead_already_processed(user_id: int | None, message_id: int | None) -> bool:
    key = _lead_key(user_id, message_id)
    if not key:
        return False
    if key in _SEEN_LEAD_KEYS:
        logger.info("Skip duplicate lead key=%s", key)
        return True
    return False


def _mark_lead_processed(user_id: int | None, message_id: int | None) -> None:
    key = _lead_key(user_id, message_id)
    if not key:
        return
    _SEEN_LEAD_KEYS.add(key)
    if len(_SEEN_LEAD_KEYS) > _MAX_SEEN_LEADS:
        _SEEN_LEAD_KEYS.clear()


async def on_text(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if _dedupe_update(update):
        return
    if not update.message:
        return
    text = update.message.text or ""
    email = _extract_email(text)
    if email:
        user_id, username, full_name = _telegram_user(update)
        msg_id = update.message.message_id
        if _lead_already_processed(user_id, msg_id):
            await update.message.reply_text(
                f"Почта {email} уже обработана (дубликат запроса)."
            )
            return
        try:
            if sheets_configured():
                result = append_email_lead(
                    email,
                    user_id=user_id,
                    username=username,
                    full_name=full_name,
                    message=text,
                    message_id=msg_id,
                )
                _mark_lead_processed(user_id, msg_id)
                if result.already_saved:
                    await update.message.reply_text(
                        f"Почта {email} уже есть в базе — повторно не сохраняли."
                    )
                else:
                    await update.message.reply_text(
                        f"Спасибо! Почта {email} сохранена — свяжемся при необходимости."
                    )
            else:
                logger.warning("Sheets not configured; email not persisted: %s", email)
                await update.message.reply_text(
                    f"Принял почту: {email}. (Запись в таблицу на сервере пока не настроена.)"
                )
        except Exception:
            logger.exception("Failed to append email to sheet")
            await update.message.reply_text(
                "Почту увидел, но запись в таблицу не удалась. Попробуйте ещё раз позже "
                "или напишите автору в Telegram."
            )
        return

    for pattern, answer in FAQ:
        if pattern.search(text):
            await update.message.reply_text(answer)
            return
    await update.message.reply_text(
        "Не уверен в вопросе. Попробуй: «сколько штата», «воронка», «аутсорс», "
        "«ссылка на отчёт» — или отправь email одним сообщением."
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


def _public_webhook_base() -> str | None:
    explicit = os.environ.get("WEBHOOK_URL", "").strip().rstrip("/")
    if explicit:
        return explicit
    render_url = os.environ.get("RENDER_EXTERNAL_URL", "").strip().rstrip("/")
    if render_url:
        return render_url
    return None


def _acquire_single_instance_lock() -> None:
    lock_path = os.path.join(os.path.dirname(__file__), ".bot.lock")
    lock_file = open(lock_path, "w", encoding="utf-8")
    try:
        fcntl.flock(lock_file.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError as exc:
        raise SystemExit(
            "Уже запущен другой экземпляр бота (bot/.bot.lock). "
            "Остановите лишние процессы python main.py."
        ) from exc
    # keep fd open for process lifetime
    main._lock_file = lock_file  # type: ignore[attr-defined]


def main() -> None:
    _load_env_file()
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    if not token:
        raise SystemExit("Задайте TELEGRAM_BOT_TOKEN в окружении")

    webhook_base = _public_webhook_base()
    if webhook_base:
        logger.info("Mode: webhook (%s)", webhook_base)
    else:
        _acquire_single_instance_lock()
        logger.info("Mode: polling (local)")

    logger.info(
        "NovaSkill bot starting (email→sheets=%s, landing=%s)",
        "on" if sheets_configured() else "off",
        LANDING_URL,
    )
    app = (
        Application.builder()
        .token(token)
        .concurrent_updates(False)
        .build()
    )
    app.add_handler(CommandHandler("start", start))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, on_text))

    if webhook_base:
        path = os.environ.get("WEBHOOK_PATH", "telegram").strip().strip("/") or "telegram"
        port = int(os.environ.get("PORT", "8080"))
        secret = os.environ.get("WEBHOOK_SECRET", "").strip() or None
        webhook_url = f"{webhook_base}/{path}"
        app.run_webhook(
            listen="0.0.0.0",
            port=port,
            url_path=path,
            webhook_url=webhook_url,
            secret_token=secret,
            drop_pending_updates=True,
        )
    else:
        app.run_polling(allowed_updates=Update.ALL_TYPES, drop_pending_updates=True)


if __name__ == "__main__":
    main()