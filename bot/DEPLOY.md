# Бот 24/7 без локального ПК

**Лендинг** живёт на GitHub Pages (статика):  
https://prostodanyaai.github.io/lenivins-novaskill-report/

**Telegram-бот** на Pages «приклеить» нельзя — нужен всегда включённый сервер. Лендинг уже ссылается на [@iloyoubotBot](https://t.me/iloyoubotBot); после деплоя бот работает независимо от вашего компьютера.

## Прод: wallrush.rf.gd (PHP webhook, InfinityFree)

Бот развёрнут как **webhook** (не polling):

- **URL:** https://wallrush.rf.gd/api/novaskill/telegram.php  
- **Health:** GET на этот же URL → `{"ok":true,"service":"novaskill-telegram-bot",...}`

Из корня репозитория (нужны `bot/.env` и проект wallrush с FTP в `~/Рабочий стол/job/projects/wallrush/.env`):

```bash
python3 scripts/deploy-bot-wallrush.py
python3 scripts/test-bot-wallrush.py
```

Скрипт копирует `deploy/wallrush-novaskill-bot/` на FTP, собирает `config.php` из `bot/.env`, вызывает `setWebhook`.

Важно:

- Один активный webhook на токен — не держите параллельно Render и wallrush на том же боте.
- `WEBHOOK_SECRET` в `bot/.env` должен совпадать с серверным `config.php` (при первом деплое сгенерирован — можно дописать в `.env`).
- Дедуп: файл `data/dedupe.json` на хостинге + Apps Script с `LockService` (см. `submission/google-apps-script-emails.gs`).
- **InfinityFree не открывает `api.telegram.org`** — ответы боту идут через **прокси в Apps Script** (`novaskill_telegram` в `google-apps-script-emails.gs`). Секрет: `TELEGRAM_PROXY_SECRET` в `bot/.env` = `TELEGRAM_PROXY_SECRET` в `.gs` (`python3 scripts/sync-telegram-proxy-secret.py`).
- URL `GOOGLE_SHEETS_WEBHOOK_URL` должен отвечать **не 404** (Deploy → **New deployment** в таблице, затем обновить `.env` и заново `deploy-bot-wallrush.py`).

## Альтернатива: Render (бесплатный тариф)

1. Аккаунт на [render.com](https://render.com), подключить GitHub `ProstoDanyaAi/lenivins-novaskill-report`.
2. **New → Blueprint** → указать репозиторий (файл `render.yaml` в корне).
3. В переменных окружения задать:
   - `TELEGRAM_BOT_TOKEN` — из BotFather
   - `GOOGLE_SHEETS_WEBHOOK_URL` — ваш Apps Script `/exec`
4. Deploy. Render выставит `RENDER_EXTERNAL_URL` — бот сам включит **webhook** (не polling).
5. В Render → **Settings** → только **1 instance**, иначе возможны дубли записей в таблице.
6. **Не запускайте** `python main.py` локально, пока бот на Render включён (два poller/webhook = дубли).
7. В таблице: **Apps Script** → вставить актуальный `submission/google-apps-script-emails.gs` → **Deploy → New deployment** (иначе дедуп в таблице не работает).

Проверка: написать боту в Telegram; в логах Render — `Mode: webhook`.

## Локально (разработка)

```bash
cd bot
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # токен + GOOGLE_SHEETS_WEBHOOK_URL
python main.py         # polling, пока нет WEBHOOK_URL / RENDER_EXTERNAL_URL
```

## Docker

```bash
docker build -t novaskill-bot ./bot
docker run --env-file bot/.env -e RENDER_EXTERNAL_URL=https://your-host.example -p 8080:8080 novaskill-bot
```