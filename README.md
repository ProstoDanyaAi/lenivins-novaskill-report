# NovaSkill — интерактивный отчёт (тестовое LENIVINS.AI)

React + **shadcn/ui** (классика neutral), анимации Motion и Recharts.

- **Прод:** https://prostodanyaai.github.io/lenivins-novaskill-report/
- **Бот:** https://t.me/iloyoubotBot
- **Сдача в Google Sheets:** `submission/TASK2_GOOGLE_SHEET.md`

## Разработка UI

```bash
cd web
pnpm install
pnpm dev
```

Сборка и деплой на GitHub Pages (копия в корень репозитория + Actions):

```bash
cd web && pnpm build && cp -r dist/* ..
```

## Telegram-бот

- **Лендинг (Pages):** https://prostodanyaai.github.io/lenivins-novaskill-report/
- **Бот в Telegram:** https://t.me/iloyoubotBot (работает на сервере, не на Pages)

**Локально** (пока включён ваш ПК):

```bash
cd bot && source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

**24/7 без локального ПК:** см. [`bot/DEPLOY.md`](bot/DEPLOY.md) (Render + `render.yaml`, webhook).

### Email → Google Таблица

Лист: [gid=547197439](https://docs.google.com/spreadsheets/d/1pPMyMnzsp8gEB3ZCvucgCr4PUE2UQ9dApWPoqdilIy0/edit?gid=547197439).

Рекомендуемые заголовки в первой строке: `Дата`, `Email`, `Telegram ID`, `Username`, `Имя`, `Сообщение`, `Источник`.

**Быстрая настройка (Apps Script):**

1. В таблице: **Расширения → Apps Script** → вставьте код из `submission/google-apps-script-emails.gs`.
2. **Развернуть** → веб-приложение → выполнять от вашего имени → доступ «Все».
3. URL веб-приложения в `bot/.env` как `GOOGLE_SHEETS_WEBHOOK_URL=...`
4. Перезапустить бота. Любое сообщение с email сохраняется в лист сразу.

Альтернатива: service account — см. `bot/.env.example`.

## Краткий вывод для сдачи

Поток тёплых контактов за лето вырос с 92 до 176 в день, пик эфира — до 690, при этом 64% обращений приходят вечером. Аутсорс даёт медиану первого касания 8 ч 40 мин и только 6% ответов за 15 минут; 65% диалогов начинает автоматика. По 48 полезным часам в сутки нужно ~7 менеджеров на смене и ~10–14 в штате 5/2 с резервом. Рекомендация — гибрид: своё ядро на вечер и эфиры, аутсорс на пики.