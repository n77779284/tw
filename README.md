# Stream App

Единый проект: Discord-подобные серверы/каналы/чаты + лента шортсов и стримов (ReelBoost). Один бэкенд, один вход (JWT).

## Структура

```
stream-app/
├── backend/   # Node.js (Express, Sequelize, Socket.io) — одна БД (PostgreSQL), ReelBoost + Discord
├── frontend/  # Next.js — Discord UI + лента шортсов, профиль; ходит в backend API
├── admin/     # Vite + React — админ-панель (без изменений)
└── README.md
```

**Одна БД:** PostgreSQL + Sequelize в backend. Prisma во frontend удалён; все данные (ReelBoost и Discord: серверы, каналы, сообщения) — в backend.

## Требования

- **Node.js 18+**
- **PostgreSQL** (в backend используется `pg`; одна БД для ReelBoost и Discord)
- npm или yarn

## Как запустить

### 1. База данных

Создай базу и пользователя (если ещё нет):

```bash
# Вход в psql (macOS/Linux)
psql -U postgres

# В psql:
CREATE DATABASE reel_boost;
\q
```

Имя базы можно другое — тогда укажи его в `backend/.env` как `DB_DATABASE`.

### 2. Backend

```bash
cd stream-app/backend
cp .env.example .env
```

В **`.env`** обязательно заполни:

| Переменная    | Пример              | Описание |
|---------------|---------------------|----------|
| `Port`        | `3001`              | Порт сервера |
| `baseUrl`     | `http://localhost:3001` | Публичный URL бэкенда |
| `DB_HOST`     | `localhost`         | Хост PostgreSQL |
| `DB_USERNAME` | `postgres`          | Пользователь БД |
| `DB_PASSWORD` | твой пароль         | Пароль БД |
| `DB_DATABASE` | `reel_boost`        | Имя базы |
| `screteKey`   | длинная случайная строка (≥32 символа) | Секрет для JWT |

Остальное (Stripe, Twilio, S3, SMTP и т.д.) нужно только для соответствующих фич. Для локального запуска достаточно `MEDIAFLOW=LOCAL`.

Затем:

```bash
npm install
npm run dev
```

Таблицы создаются при старте (Sequelize `sync`). API: `http://localhost:3001/api/...`, сокеты: тот же хост, путь `/socket`.

### 3. Frontend

В **другом** терминале:

```bash
cd stream-app/frontend
cp .env.example .env
```

В **`.env`** укажи:

| Переменная | Пример | Описание |
|------------|--------|----------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | URL бэкенда |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | URL фронта (редиректы, сокеты) |

Затем:

```bash
npm install
npm run dev
```

Фронт откроется на **http://localhost:3000**. Вход: страница `/sign-in` (email → OTP через бэкенд → cookie `backend_token`).

### 4. Admin (опционально)

Админка отдаётся бэкендом из `admin/dist`. Сборка:

```bash
cd stream-app/admin
cp .env.example .env
# В .env: VITE_API_URL=http://localhost:3001
npm install
npm run build
```

После этого при запущенном backend админка будет на **http://localhost:3001/** (корень). Для разработки админки: `npm run dev` в папке `admin`.

## Переменные окружения

- **backend/.env** — порт, БД, JWT, MEDIAFLOW (LOCAL/S3), Stripe, Twilio, SMTP и т.д. Подробно: `backend/.env.example` и `stream-app/ENV.md`.
- **frontend/.env** — `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`; опционально UploadThing, LiveKit.
- **admin/.env** — `VITE_API_URL`, при необходимости `VITE_IS_DEMO`.

## Авторизация (один вход — JWT)

После входа через ReelBoost (логин/OTP на backend) нужно:
- Выдать JWT и записать его в cookie `backend_token` (и при необходимости в `localStorage` для клиентских запросов).
- Frontend читает `backend_token` из cookie (серверные компоненты и прокси API) и отправляет его в backend в заголовке `Authorization: Bearer <token>`.

## Дальнейшие шаги

- Реализовать модерацию каналов: заявка на создание канала → одобрение в админке → создание канала.
- Перенести ленту шортсов и профиль из reelboost_web во frontend.
