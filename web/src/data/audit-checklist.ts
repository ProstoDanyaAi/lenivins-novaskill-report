export type AuditStatus = "done" | "partial" | "na"

export type AuditItem = {
  title: string
  significance?: string
  status: AuditStatus
  note?: string
}

export const AUDIT_SOURCE =
  "Чек-лист на аудит (artur2k) — адаптировано под одностраничный отчёт NovaSkill, не интернет-магазин."

export const auditChecklist: AuditItem[] = [
  {
    title: "Наличие и валидность robots.txt",
    status: "done",
    significance: "10",
  },
  {
    title: "Карта сайта sitemap.xml",
    status: "done",
    significance: "10",
  },
  {
    title: "Склеивание зеркал и дубли страниц (www, https)",
    status: "done",
    significance: "10",
  },
  {
    title: "Адаптивный дизайн или мобильная версия",
    status: "done",
    significance: "10",
  },
  {
    title: "Кроссбраузерность",
    status: "partial",
    significance: "10",
  },
  {
    title: "Яндекс Метрика + цели",
    status: "partial",
    significance: "10",
    note: "Подключение в продакшене по согласованию с заказчиком.",
  },
  {
    title: "Яндекс Вебмастер",
    status: "partial",
    significance: "10",
  },
  {
    title: "Гугл Аналитикс",
    status: "partial",
    significance: "10",
    note: "Подключение в продакшене по согласованию с заказчиком.",
  },
  {
    title: "Google Search Console",
    status: "partial",
    significance: "10",
  },
  {
    title: "Яндекс Справочник, Google Мой Бизнес",
    status: "partial",
    significance: "10",
  },
  {
    title: "Цены и значение валюты",
    status: "na",
    significance: "10",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Наличие слова \"Цена\"",
    status: "na",
    significance: "10",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Указаны цены на весь ассортимент \"в наличии\"",
    status: "na",
    significance: "10",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Заполненность категорий (в категориях не должно быть меньше 4 товаров)",
    status: "na",
    significance: "10",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Заполненность страниц сайта (не должно быть пустых страниц)",
    status: "partial",
    significance: "10",
  },
  {
    title: "В названии товара/категории нужно использовать самый частотный ключ, учитывая словоформу и порядок слов",
    status: "na",
    significance: "10",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Контент необходимый для ранжирования не должен подгружаться через Javascript (AJAX)",
    status: "partial",
    significance: "10",
  },
  {
    title: "Наличие seo-текстов там, где это не является контентом необходимым для ранжирования",
    status: "na",
    significance: "10",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Меню. Должно содержать основные пункты структуры сайта",
    status: "done",
    significance: "9",
  },
  {
    title: "Время и дни работы. В шапке или подвале необходимо указать время и дни работы",
    status: "partial",
    significance: "9",
  },
  {
    title: "Телефон хорошо видно из любой области страниц сайта и есть возможность позвонить с мобильной версии",
    status: "done",
    significance: "9",
  },
  {
    title: "Доставка",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Наличие УТП",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Детализация услуги, товара",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Фотографии товара",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Время работы в \"Контактах\"",
    status: "done",
    significance: "9",
  },
  {
    title: "Карта местности в \"Контактах\"",
    status: "done",
    significance: "9",
  },
  {
    title: "Код ответа несуществующих страниц 404",
    status: "done",
    significance: "9",
  },
  {
    title: "Гарантии, возврат",
    status: "partial",
    significance: "9",
  },
  {
    title: "Покупка в 1 клик",
    status: "partial",
    significance: "9",
  },
  {
    title: "Наличие и грамотность составления «хлебных крошек»",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Поиск на сайте",
    status: "partial",
    significance: "9",
  },
  {
    title: "Наличие иконки сайта Favicon",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Яндекс YML в вебмастер",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Ключевые слова в description",
    status: "done",
    significance: "9",
  },
  {
    title: "Анализ интента страниц по запросам в ТОП",
    status: "partial",
    significance: "9",
  },
  {
    title: "Логотип. Должен быть ссылкой на главную",
    status: "partial",
    significance: "9",
  },
  {
    title: "Телефон. Желательно купить городской или 8 800",
    status: "partial",
    significance: "9",
  },
  {
    title: "Есть возможность выбора своего региона/города для мультирегиональных сайтов",
    status: "partial",
    significance: "9",
  },
  {
    title: "Возможность перейти в корзину с любой страницы",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Сравнение",
    status: "partial",
    significance: "9",
  },
  {
    title: "Ссылки на авторитетных ресурсах",
    status: "partial",
    significance: "9",
  },
  {
    title: "Упоминания бренда на форумах",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Репутация и возраст домена",
    status: "partial",
    significance: "9",
  },
  {
    title: "Сервисы Яндекса",
    status: "partial",
    significance: "9",
  },
  {
    title: "Отзывы на отзовиках",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Отзывы на агрегаторах",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Фильтр перед каталогом   (дочерние страницы с  rel canonical)",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Расширенный фильтр  (дочерние страницы с  rel canonical)",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Ссылки на тегирование",
    status: "partial",
    significance: "9",
  },
  {
    title: "Выбор комплектации",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Срок доставки",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Топонимы в Тайтлах (для региональных сайтов)",
    status: "partial",
    significance: "9",
  },
  {
    title: "Коммерческая добавка в Тайтлах (чаще всего Купить, Заказать), топоним",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Плотность по ключам: Цена, Заказать, Дешевле, Недорого и т.д.",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Всевозможные способы связи (Skype, Telegram, WhatsApp, Viber)",
    status: "done",
    significance: "9",
  },
  {
    title: "Отзывы и возможность их добавить",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Товарная перелинковка в карточках товаров",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Поиск и фильтрация ассортимента. Чтобы выбор искомого товара был максимально простым",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Наличие товаров \"нет в наличии\" - должны быть, чтобы расширить ассортимент категории",
    status: "na",
    significance: "9",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Кнопка КУПИТЬ, которую можно выделить как текст",
    status: "partial",
    significance: "9",
  },
  {
    title: "Полный почтовый адрес офиса в \"Контактах\"",
    status: "done",
    significance: "9",
  },
  {
    title: "Схема проезда, прохода пешком, на транспорте в \"Контактах\"",
    status: "done",
    significance: "9",
  },
  {
    title: "Форма обратной связи в \"Контактах\"",
    status: "done",
    significance: "9",
  },
  {
    title: "Активные ссылки на социальные сети",
    status: "partial",
    significance: "9",
  },
  {
    title: "Все способы оплаты с логотипами и описанием",
    status: "na",
    significance: "8",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Карта сайта HTML",
    status: "partial",
    significance: "8",
  },
  {
    title: "Наличие и корректность формирования SEO-Friendly URL (ЧПУ)",
    status: "na",
    significance: "8",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "AMP и Турбо-страницы",
    status: "partial",
    significance: "8",
  },
  {
    title: "Скорость загрузки сайта (Google и gtmetrix.com)",
    status: "done",
    significance: "8",
  },
  {
    title: "Реквизиты в контактах",
    status: "done",
    significance: "8",
  },
  {
    title: "Наличие формы обратной связи и обратного звонка",
    status: "na",
    significance: "8",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Ссылка Обратного звонка на первом экране",
    status: "partial",
    significance: "8",
  },
  {
    title: "Личный кабинет",
    status: "partial",
    significance: "8",
  },
  {
    title: "Акции",
    status: "partial",
    significance: "8",
  },
  {
    title: "Самовывоз",
    status: "partial",
    significance: "8",
  },
  {
    title: "Адреса сервисных центров",
    status: "na",
    significance: "8",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Наличие форм допродаж «с этим покупают» и т.д.",
    status: "na",
    significance: "8",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Отметки на товаре Новинка, Хит продаж, Распродажа и так далее",
    status: "na",
    significance: "8",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Ответы на часто задаваемые вопросы",
    status: "partial",
    significance: "8",
  },
  {
    title: "Микроразметка в отзывах и других модулях сайта",
    status: "na",
    significance: "8",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Микроразметка в КТ",
    status: "done",
    significance: "8",
  },
  {
    title: "Микроразметка в \"Контактах\"",
    status: "done",
    significance: "8",
  },
  {
    title: "Подробная инструкция как сделать заказ",
    status: "na",
    significance: "8",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Фотографии офиса",
    status: "partial",
    significance: "8",
  },
  {
    title: "Фото и имена сотрудников",
    status: "partial",
    significance: "8",
  },
  {
    title: "Сертификат SSL, протокол HTTPS",
    status: "done",
    significance: "8",
  },
  {
    title: "Наличие онлайн консультанта",
    status: "na",
    significance: "7",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Корпоративный блог",
    status: "partial",
    significance: "7",
  },
  {
    title: "Слайдер",
    status: "partial",
    significance: "7",
  },
  {
    title: "Сообщить о поступлении",
    status: "partial",
    significance: "7",
  },
  {
    title: "Наличие обзоров на товар",
    status: "na",
    significance: "7",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Название и страна производителя",
    status: "na",
    significance: "7",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Калькуляторы стоимости, доставки",
    status: "na",
    significance: "7",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Шрифт (должен быть один на всём сайте)",
    status: "partial",
    significance: "7",
  },
  {
    title: "Копирайт и год основания",
    status: "partial",
    significance: "6",
  },
  {
    title: "Политика обработки персональных данных",
    status: "done",
    significance: "6",
  },
  {
    title: "Прайс-лист",
    status: "partial",
    significance: "6",
  },
  {
    title: "Фото и видео-отчеты",
    status: "partial",
    significance: "6",
  },
  {
    title: "Инструкции",
    status: "partial",
    significance: "6",
  },
  {
    title: "3D-модель",
    status: "partial",
    significance: "6",
  },
  {
    title: "Цена со скидкой",
    status: "na",
    significance: "6",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Артикул товара",
    status: "na",
    significance: "6",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Кнопка быстрой прокрутки вверх",
    status: "done",
    significance: "6",
  },
  {
    title: "E-mail на своем домене",
    status: "partial",
    significance: "6",
  },
  {
    title: "Блок \"Недавно просмотренные товары\"",
    status: "na",
    significance: "6",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Звездочки рейтинга (важно для Гугл)",
    status: "na",
    significance: "5",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Быстрый просмотр",
    status: "partial",
    significance: "5",
  },
  {
    title: "Вакансии",
    status: "partial",
    significance: "5",
  },
  {
    title: "Партнеры",
    status: "partial",
    significance: "5",
  },
  {
    title: "Представители",
    status: "partial",
    significance: "5",
  },
  {
    title: "Рекомендации и благодарности",
    status: "partial",
    significance: "5",
  },
  {
    title: "Наши клиенты",
    status: "partial",
    significance: "5",
  },
  {
    title: "Сертификаты и лицензии",
    status: "na",
    significance: "5",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Достижения",
    status: "partial",
    significance: "5",
  },
  {
    title: "Портфолио",
    status: "partial",
    significance: "5",
  },
  {
    title: "Оптовикам",
    status: "partial",
    significance: "5",
  },
  {
    title: "Условия оферты",
    status: "partial",
    significance: "5",
  },
  {
    title: "Франчайзинг",
    status: "partial",
    significance: "5",
  },
  {
    title: "Преимущества",
    status: "partial",
    significance: "5",
  },
  {
    title: "Видео/ канал на youtube",
    status: "partial",
    significance: "5",
  },
  {
    title: "Блок с новостями, транслируемый на главной",
    status: "partial",
    significance: "5",
  },
  {
    title: "Распродажа",
    status: "partial",
    significance: "5",
  },
  {
    title: "Кнопка печати данной страницы \"контакты\"",
    status: "done",
    significance: "5",
  },
  {
    title: "Эмодзи в Тайтлы (важно для Яндекс, но не для всех тематик)",
    status: "partial",
    significance: "4",
  },
  {
    title: "Спецсимволы в description",
    status: "done",
    significance: "4",
  },
  {
    title: "Видеообращение директора",
    status: "partial",
    significance: "3",
  },
  {
    title: "Отсутствие сторонней рекламы",
    status: "partial",
    significance: "3",
  },
  {
    title: "Читабельность домена",
    status: "partial",
    significance: "3",
  },
  {
    title: "Push-уведомление",
    status: "partial",
    significance: "2",
  },
  {
    title: "Кнопки шаринга",
    status: "partial",
    significance: "1",
  },
  {
    title: "Проверка полного дублирования контента",
    status: "partial",
    significance: "10",
  },
  {
    title: "Малоинформативные страницы",
    status: "partial",
    significance: "10",
  },
  {
    title: "Глубина вложенности страниц не больше 3-го уровня",
    status: "partial",
    significance: "9",
  },
  {
    title: "Проверить битые ссылки",
    status: "partial",
    significance: "8",
  },
  {
    title: "Наличие неоптимизированных title, description и заголовков (h1, h2…)",
    status: "na",
    significance: "8",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Длина URL внутренних страниц до 115 символов",
    status: "partial",
    significance: "6",
  },
  {
    title: "Внешние ссылки (noindex или nofollow)",
    status: "partial",
    significance: "6",
  },
  {
    title: "Наличие пустых описаний изображений(теги alt, title)",
    status: "na",
    significance: "4",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Удобство пользования контактами на сайте",
    status: "done",
    significance: "9",
  },
  {
    title: "Страницы с большим числом отказов",
    status: "partial",
    significance: "8",
  },
  {
    title: "Каннибализация запросов",
    status: "partial",
    significance: "8",
  },
  {
    title: "Товарная матрица (количество элементов на листингах должно быть не меньше, чем у конкурентов)",
    status: "na",
    significance: "10",
    note: "Не применимо: тестовый отчёт без каталога и корзины.",
  },
  {
    title: "Правильность структуры сайта (иерархия)",
    status: "done",
    significance: "10",
  },
]

export const auditStats = {
  done: auditChecklist.filter((i) => i.status === "done").length,
  partial: auditChecklist.filter((i) => i.status === "partial").length,
  na: auditChecklist.filter((i) => i.status === "na").length,
}