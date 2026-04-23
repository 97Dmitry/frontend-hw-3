# GigaChat Frontend

Веб-приложение в стиле ChatGPT на базе [GigaChat API](https://developers.sber.ru/portal/products/gigachat-api).

## Стек

- **React 19** + **TypeScript**
- **Vite 8** (сборщик)
- **react-markdown** — рендеринг Markdown в ответах
- **highlight.js** — подсветка синтаксиса кода
- **react-virtuoso** — виртуализация списка сообщений
- Context API + useReducer (state management)
- localStorage (персистентность чатов) + IndexedDB (персистентность изображений)

## Функциональность

### Интерфейс чата
- Отображение сообщений пользователя и ассистента с визуальным разделением
- Markdown-форматирование ответов GigaChat (заголовки, списки, блоки кода, ссылки)
- Подсветка синтаксиса в блоках кода
- Индикатор загрузки во время ответа
- Автоматическая прокрутка к последнему сообщению
- Копирование ответа ассистента в буфер обмена
- Кнопка «Стоп» для прерывания генерации
- **Прикрепление изображений** (кнопка 📎) — multimodal через GigaChat API

### Управление чатами
- Боковая панель со списком всех чатов
- Создание нового чата с автоматической генерацией названия из первого сообщения
- Переключение между чатами без потери данных
- Редактирование названия и удаление чата с подтверждением
- Поиск по названию и содержимому чатов
- Сохранение истории в **localStorage**, изображений в **IndexedDB**

### Работа с GigaChat API
- SSE Streaming (`stream: true`) для постепенного отображения ответа
- Полный контекст диалога (system / user / assistant)
- OAuth-авторизация через `/api/v2/oauth`
- Автоматическое обновление access token
- Настройка параметров: модель, temperature, top_p, max_tokens, системный промпт
- Загрузка файлов через `/api/v1/files` (multimodal)

## Требования

- **Node.js 18+**
- Учётные данные GigaChat API (Authorization Key в формате Base64)

## Установка и запуск

```bash
# 1. Клонировать репозиторий
git clone <repo-url>
cd frontend-hw-3

# 2. Установить зависимости
npm install

# 3. (Опционально) Задать credentials через переменные окружения
#    Создайте файл .env в корне проекта:
#    VITE_GIGACHAT_AUTH_KEY=<ваш_base64_ключ>
#    VITE_GIGACHAT_SCOPE=GIGACHAT_API_PERS

# 4. Запустить dev-сервер
npm run dev
```

Приложение откроется на `http://localhost:5173`.

> **Примечание**: в режиме разработки запросы к GigaChat проксируются через Vite (`/api/gigachat` → `gigachat.devices.sberbank.ru`, `/api/gigachat-auth` → `ngw.devices.sberbank.ru:9443`), поэтому проблем с CORS нет.

## Конфигурация

| Переменная | Описание | По умолчанию |
|---|---|---|
| `VITE_GIGACHAT_AUTH_KEY` | Base64 Authorization Key | — |
| `VITE_GIGACHAT_SCOPE` | Scope токена | `GIGACHAT_API_PERS` |
| `VITE_GIGACHAT_AUTH_BASE_URL` | URL OAuth-эндпоинта | `https://ngw.devices.sberbank.ru:9443` |
| `VITE_GIGACHAT_API_BASE_URL` | Базовый URL API | `https://gigachat.devices.sberbank.ru` |

Credentials также можно ввести прямо в приложении через форму авторизации.

## Сборка для продакшена

```bash
npm run build
# Собранные файлы окажутся в папке dist/
```

Папку `dist/` нужно раздавать через веб-сервер (nginx, Apache и т.п.), который также проксирует `/api/gigachat*` к серверам GigaChat — иначе браузер получит CORS-ошибку при прямых запросах.

Для быстрой локальной проверки сборки используйте dev-сервер с прокси:

```bash
npm run dev
```
## Структура проекта

```
src/
├── api/
│   └── gigachat.ts          # API-клиент (OAuth, chat/completions, file upload, SSE)
├── app/
│   ├── providers/
│   │   └── ChatProvider.tsx  # Глобальный стор (Context + Reducer)
│   └── router/
│       └── routes.tsx        # React Router
├── components/
│   ├── auth/                 # Форма авторизации
│   ├── chat/                 # ChatWindow, MessageList, Message, InputArea
│   ├── layout/               # AppLayout
│   ├── settings/             # Панель настроек
│   ├── sidebar/              # Sidebar, ChatList, ChatItem, SearchInput
│   └── ui/                   # Переиспользуемые UI-компоненты
├── types/
│   └── message.ts            # Типы сообщений
├── types.ts                  # Остальные типы (Chat, Settings, Actions)
└── utils/
    ├── storage.ts            # localStorage helpers
    ├── imageDb.ts            # IndexedDB для хранения изображений
    └── highlight.ts          # highlight.js setup
```
