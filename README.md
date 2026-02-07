# Stream App

Единый проект: Discord-подобные серверы/каналы/чаты + лента шортсов и стримов (ReelBoost). Один бэкенд, один вход (JWT).

## Структура

```
stream-app/
├── backend/   # Node.js (Express, Sequelize, Socket.io) — ReelBoost API + Discord-функции
├── frontend/  # Next.js — Discord UI + лента шортсов, профиль и др.
├── admin/     # Vite + React — админ-панель (без изменений)
└── README.md
```

## Требования

- Node.js 18+
- PostgreSQL или MySQL (см. `backend/.env`)
- npm или yarn

## Запуск

### 1. Backend

```bash
cd backend
cp .env.example .env   # или скопируй свой .env из старого reel-boost-backend
npm install
npm run dev
```

Сервер по умолчанию на порту из `process.env.Port` (часто 3001). API: `http://localhost:PORT/api/...`, сокеты: путь `/socket`.

### 2. Admin

Админка собирается и отдаётся бэкендом из папки `admin/dist`. Сначала собери:

```bash
cd admin
npm install
npm run build
```

После этого при запуске backend корень `http://localhost:PORT/` будет отдавать админку. Для разработки админки можно запустить отдельно:

```bash
cd admin
npm run dev
```

(Для dev нужна переменная с URL бэкенда, если она есть в админке.)

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# В .env укажи NEXT_PUBLIC_API_URL и NEXT_PUBLIC_SOCKET_URL на твой backend (например http://localhost:3001)
npm install
npm run dev
```

Фронт откроется на порту 3000 (или следующем свободном).

## Переменные окружения

- **backend/.env** — порт, БД, JWT, S3, Stripe, сокеты и т.д. (как в ReelBoost).
- **frontend/.env** — `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SOCKET_URL` (и позже убрать Clerk, использовать JWT с бэкенда).
- **admin/** — URL бэкенда для API, если задаётся в админке.

## Дальнейшие шаги

- Подключить фронт к Node.js бэкенду (заменить Next.js API и Clerk на JWT + запросы к backend).
- Добавить в backend модели и роуты для серверов/каналов/чатов (Discord).
- Реализовать модерацию каналов: заявка на создание канала → одобрение в админке → создание канала.
- Перенести ленту шортсов и профиль из reelboost_web во frontend.
