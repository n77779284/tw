# Деплой stream-app на Render

## Структура деплоя

Проект разбит на **3 сервиса**:

1. **PostgreSQL Database** (`stream-app-db`) — база данных
2. **Backend + Admin** (`stream-app-backend`) — Express API + админ-панель (Vite)
3. **Frontend** (`stream-app-frontend`) — Next.js приложение

## Варианты деплоя

### Вариант 1: Автоматический деплой через render.yaml (рекомендуется)

1. **Подготовка репозитория:**
   - Убедись что `render.yaml` находится в корне `stream-app/`
   - Закоммить все изменения в Git

2. **Создание проекта на Render:**
   - Зайди на [render.com](https://render.com)
   - Нажми "New" → "Blueprint"
   - Подключи репозиторий (GitHub/GitLab/Bitbucket)
   - Выбери `render.yaml` из корня `stream-app/`
   - Render автоматически создаст все 3 сервиса

3. **Настройка переменных окружения:**
   
   После первого деплоя нужно вручную установить:
   
   **Backend (`stream-app-backend`):**
   - `baseUrl` → `https://stream-app-backend.onrender.com` (или твой кастомный домен)
   - `DB_SSL` → `true` (уже установлено в render.yaml)
   - Остальные переменные (Stripe, Twilio, S3 и т.д.) — по необходимости
   
   **Frontend (`stream-app-frontend`):**
   - `NEXT_PUBLIC_API_URL` → `https://stream-app-backend.onrender.com`
   - `NEXT_PUBLIC_SITE_URL` → `https://stream-app-frontend.onrender.com` (или твой кастомный домен)
   - UploadThing, LiveKit — по необходимости

4. **Пересборка:**
   - После изменения переменных окружения Render автоматически пересоберёт сервисы
   - Или нажми "Manual Deploy" → "Clear build cache & deploy"

### Вариант 2: Ручной деплой (пошагово)

#### Шаг 1: PostgreSQL Database

1. "New" → "PostgreSQL"
2. Имя: `stream-app-db`
3. Database: `reel_boost`
4. User: `stream_app_user`
5. Plan: Free (или Starter для продакшена)
6. Создай и скопируй данные подключения (host, user, password, database)

#### Шаг 2: Backend + Admin

1. "New" → "Web Service"
2. Подключи репозиторий
3. Настройки:
   - **Name:** `stream-app-backend`
   - **Root Directory:** `stream-app` (если репозиторий в корне) или оставь пустым
   - **Environment:** `Node`
   - **Build Command:**
     ```bash
     cd backend && npm install && cd ../admin && npm install && npm run build && cd ../backend
     ```
   - **Start Command:**
     ```bash
     cd backend && node index.js
     ```
   - **Plan:** Free (или Starter)

4. **Environment Variables:**
   ```
   Port=3001
   baseUrl=https://stream-app-backend.onrender.com
   DB_HOST=<из PostgreSQL>
   DB_USERNAME=<из PostgreSQL>
   DB_PASSWORD=<из PostgreSQL>
   DB_DATABASE=reel_boost
   DB_SSL=true
   screteKey=<случайная строка минимум 32 символа>
   MEDIAFLOW=LOCAL
   ```
   
   Для получения данных БД: в PostgreSQL сервисе → "Connections" → скопируй значения.

5. После деплоя скопируй URL бэкенда (например, `https://stream-app-backend.onrender.com`)

#### Шаг 3: Frontend

1. "New" → "Web Service"
2. Подключи тот же репозиторий
3. Настройки:
   - **Name:** `stream-app-frontend`
   - **Root Directory:** `stream-app` (или оставь пустым)
   - **Environment:** `Node`
   - **Build Command:**
     ```bash
     cd frontend && npm install && npm run build
     ```
   - **Start Command:**
     ```bash
     cd frontend && npm start
     ```
   - **Plan:** Free (или Starter)

4. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://stream-app-backend.onrender.com
   NEXT_PUBLIC_SITE_URL=https://stream-app-frontend.onrender.com
   ```
   
   (UploadThing, LiveKit — по необходимости)

5. После деплоя скопируй URL фронтенда

#### Шаг 4: Обновление переменных

После деплоя фронтенда вернись в Backend и обнови:
- `baseUrl` → URL бэкенда (если ещё не установлен)

## Важные моменты

### Порты

- Backend слушает порт **3001** (hardcoded в `index.js`)
- Render автоматически устанавливает переменную `PORT`, но твой код использует `Port` из `.env`
- Если Render требует использовать `PORT`, нужно изменить `index.js`:
  ```js
  const port = process.env.PORT || process.env.Port || 3001;
  ```

### Admin панель

- Admin собирается в `admin/dist` во время build команды backend
- Backend отдаёт admin из `../admin/dist` (строка 72 в `index.js`)
- Admin доступен на корневом URL бэкенда: `https://your-backend.onrender.com/`

### База данных

- Render PostgreSQL требует SSL (`DB_SSL=true`)
- Подключение автоматически через переменные из `render.yaml`
- При ручном деплое скопируй данные из "Connections" PostgreSQL сервиса

### CORS и Socket.io

- Backend настроен на CORS `origin: "*"` (строка 30-32 в `index.js`)
- Socket.io путь: `/socket` (строка 37)
- Убедись что фронтенд указывает правильный URL для сокетов

### Файлы (uploads)

- При `MEDIAFLOW=LOCAL` файлы сохраняются в `backend/uploads`
- **Проблема:** на Render файловая система эфемерная (файлы теряются при перезапуске)
- **Решение:** используй S3 (`MEDIAFLOW=S3`) или другой облачный storage

### Переменные окружения

- Все переменные с `NEXT_PUBLIC_` доступны в браузере (Next.js)
- `VITE_` переменные встраиваются в билд админки
- Остальные переменные только на сервере

## Проверка деплоя

1. **Backend:**
   - `https://your-backend.onrender.com/` → должна открыться админ-панель
   - `https://your-backend.onrender.com/api/users/signup` → должен отвечать API

2. **Frontend:**
   - `https://your-frontend.onrender.com/` → должен открыться Next.js
   - `https://your-frontend.onrender.com/sign-in` → страница входа

3. **База данных:**
   - В логах backend должно быть: "Database Connected ✅!"

## Troubleshooting

### Backend не запускается

- Проверь логи в Render Dashboard
- Убедись что `admin/dist` собран (проверь build логи)
- Проверь переменные окружения (особенно `DB_*`)

### Frontend не подключается к backend

- Проверь `NEXT_PUBLIC_API_URL` (должен быть URL бэкенда)
- Проверь CORS настройки backend
- Проверь что backend запущен и доступен

### Socket.io не работает

- Проверь путь `/socket` в настройках Socket.io клиента
- Проверь что WebSocket включён на Render (должен работать автоматически)

### Admin не открывается

- Проверь что `admin/dist` собран (build логи backend)
- Проверь путь в `index.js` (строка 72): `../admin/dist`

## Обновление кода

После каждого push в Git:
- Render автоматически пересоберёт сервисы (если включён Auto-Deploy)
- Или нажми "Manual Deploy" → "Deploy latest commit"

## Кастомные домены

1. В настройках сервиса → "Custom Domains"
2. Добавь домен и следуй инструкциям DNS
3. Обнови переменные:
   - Backend: `baseUrl` → новый домен
   - Frontend: `NEXT_PUBLIC_SITE_URL` → новый домен

## Стоимость

- **Free план:** подходит для тестирования
  - PostgreSQL: 90 дней бесплатно, затем $7/мес
  - Web Services: могут "засыпать" после 15 минут бездействия (просыпаются при первом запросе)
- **Starter план:** для продакшена
  - Web Service: $7/мес (без "засыпания")
  - PostgreSQL: $7/мес
