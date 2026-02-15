# Переменные окружения (stream-app)

Кратко: какие `.env` где лежат, что обязательно, какие данные нужны от сторонних сервисов.

---

## Где что лежит

| Часть     | Файл              | Кто читает        |
|----------|--------------------|-------------------|
| Backend  | `backend/.env`     | Node.js (Express) |
| Frontend | `frontend/.env`    | Next.js           |
| Admin    | `admin/.env`       | Vite (билд)       |

Скопируй соответствующий `.env.example` в `.env` и подставь свои значения.

---

## Backend (`backend/.env`)

### Обязательные (без них не запустится)

| Переменная    | Пример              | Описание |
|---------------|---------------------|----------|
| `Port`        | `3001`              | Порт сервера |
| `baseUrl`     | `http://localhost:3001` | Публичный URL бэкенда (ссылки на медиа, письма) |
| `DB_HOST`     | `localhost`         | Хост PostgreSQL |
| `DB_USERNAME` | `postgres`          | Пользователь БД |
| `DB_PASSWORD` | `***`               | Пароль БД |
| `DB_DATABASE` | `reel_boost`       | Имя базы (одна БД для всего) |
| `screteKey`   | длинная случайная строка | Секрет для JWT (минимум ~32 символа) |

**Данные:** свои хост/пользователь/пароль/база PostgreSQL. Секрет JWT придумать или сгенерировать.

### Опциональные

- **MEDIAFLOW** — `LOCAL` (файлы в `backend/uploads`) или `S3` (облако).
- **ISDEMO, DEMO_LIVE, DEMO_CREDENTIALS, DEMO_CHATS, DELETE_BY_CRON** — флаги демо/крон.

### Сторонние сервисы (нужны только если используешь фичи)

| Переменные | Сервис | Для чего | Где взять |
|------------|--------|----------|-----------|
| `STRIPE_SECRET_KEY` | **Stripe** | Платежи (подписки, донаты) | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) → API Keys |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | **Twilio** | SMS для OTP (подтверждение по телефону) | [Twilio Console](https://www.twilio.com/console) |
| `EMAIL`, `PASSWORD`, `SMTP_HOST`, `EMAIL_PORT`, `EMAIL_SERVICE` | **SMTP (Gmail и др.)** | Письма для OTP и уведомлений | Настройки почты / App Password для Gmail |
| `MSG_91_AUTH_KEY`, `MSG_91_TEMPLATE_ID`, `MSG91_SENDER_ID` | **MSG91** | SMS (альтернатива Twilio, часто для Индии) | [MSG91](https://msg91.com) |
| `ONE_SIGNAL_APP_ID`, `ONE_SIGNAL_API_KEY`, `ANDROID_CHANNEL_ID` | **OneSignal** | Push-уведомления | [OneSignal](https://onesignal.com) |
| `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET_NAME` | **Amazon S3** | Хранение медиа (если `MEDIAFLOW=S3`) | [AWS Console](https://console.aws.amazon.com) → IAM + S3 |
| `LIVEKIT_API_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | **LiveKit** | Twitch-style стриминг (ingress, rooms, токены) | [LiveKit Cloud](https://cloud.livekit.io) |

Остальное (например `APP_NAME`, `JWT_EXPIRY`) — по желанию, в коде есть дефолты.

---

## Frontend (`frontend/.env`)

### Обязательные

| Переменная | Пример | Описание |
|------------|--------|----------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | URL бэкенда (тот же, что `baseUrl` на backend) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | URL самого фронта (сокеты, редиректы) |

**Данные:** свои домены/порты в dev или prod.

### Сторонние сервисы (по мере использования фич)

| Переменные | Сервис | Для чего | Где взять |
|------------|--------|----------|-----------|
| `UPLOADTHING_SECRET`, `UPLOADTHING_APP_ID` | **UploadThing** | Загрузка файлов (аватарки, вложения в чат) | [uploadthing.com](https://uploadthing.com) |
| `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `NEXT_PUBLIC_LIVEKIT_URL` | **LiveKit** | Голос/видео в каналах (MediaRoom) | [LiveKit Cloud](https://cloud.livekit.io) |
---


## Admin (`admin/.env`)

### Обязательные

| Переменная | Пример | Описание |
|------------|--------|----------|
| `VITE_API_URL` | `http://localhost:3001` | URL бэкенда (админка дергает его API) |

### Опциональные

| Переменная | Описание |
|------------|----------|
| `VITE_IS_DEMO` | `true` — демо-режим (скрывает покупку кода и часть настроек) |
| `VITE_IS_CLIENT`, `VITE_CLIENT_URI` | Если админка на отдельном домене |

---

## Минимальный набор для локального запуска

1. **Backend:** заполнить в `backend/.env` — `Port`, `baseUrl`, `DB_*`, `screteKey`; `MEDIAFLOW=LOCAL`. Остальные сторонние (Stripe, Twilio, S3 и т.д.) можно не трогать, если не используешь.
2. **Frontend:** в `frontend/.env` — `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`. UploadThing и LiveKit — по желанию.
3. **Admin:** в `admin/.env` — `VITE_API_URL`.

После логина через бэкенд нужно выставлять cookie `backend_token` (JWT) — тогда фронт и прокси смогут ходить в API.


Email: demo@reelboost.com
Password: Admin@123