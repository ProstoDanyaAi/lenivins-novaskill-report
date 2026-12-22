# Задача 2 · Google Таблица (что отправить)

В блоке **«Что отправить»** в ТЗ LENIVINS просят не только ссылку в анкете, но и **Google Таблицу** со сводкой.

## Готовая таблица

**Ссылка для анкеты:**

https://docs.google.com/spreadsheets/d/1pPMyMnzsp8gEB3ZCvucgCr4PUE2UQ9dApWPoqdilIy0/edit?usp=sharing

Убедитесь, что доступ **«Просмотр по ссылке»** (или «Редактор» для HR).

## Шаблон полей (если дублируете на новый лист)

Импорт: `submission/sheet-lenivins.csv`

| Поле | Значение |
|------|----------|
| ФИО | Брантов Даниил Альбертович |
| Лендинг (живая ссылка) | https://prostodanyaai.github.io/lenivins-novaskill-report/ |
| Telegram-бот | https://t.me/iloyoubotBot |
| Исходный код | https://github.com/ProstoDanyaAi/lenivins-novaskill-report |
| Google Таблица | https://docs.google.com/spreadsheets/d/1pPMyMnzsp8gEB3ZCvucgCr4PUE2UQ9dApWPoqdilIy0/edit?usp=sharing |
| Краткий вывод (2–4 предложения) | *(см. README.md в репозитории)* |
| Затраченное время | **【честно, часы】** |
| AI / инструменты | Cursor, shadcn/ui, Vite, Recharts, Motion; чек-лист artur2k на лендинге |
| Telegram автора | https://t.me/prosto_danya_ru |
| Резюме | **【ссылка на PDF в Google Drive или hh】** |

## Текст для поля «Ссылки» в hh

```
Лендинг: https://prostodanyaai.github.io/lenivins-novaskill-report/
Бот: https://t.me/iloyoubotBot
Сводка (Google Sheets): https://docs.google.com/spreadsheets/d/1pPMyMnzsp8gEB3ZCvucgCr4PUE2UQ9dApWPoqdilIy0/edit?usp=sharing
```

## Сценарий проверки бота

`/start` → спросить «сколько штата» → «воронка» → «аутсорс».

## Быстро заполнить пустую таблицу (1 минута)

1. Откройте таблицу под своим Google-аккаунтом.
2. **Файл → Импортировать → вкладка «Загрузка»** → выберите файл из репозитория:  
   `submission/sheet-lenivins.csv` (все поля уже заполнены).
3. В диалоге импорта: **«Заменить текущий лист»** (или «Заменить данные») → **Импортировать данные**.
4. При желании переименуйте вкладку в **«Сдача тестового»**.

Актуальный CSV всегда в GitHub:  
https://github.com/ProstoDanyaAi/lenivins-novaskill-report/blob/main/submission/sheet-lenivins.csv