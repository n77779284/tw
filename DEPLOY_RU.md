# 🚀 Деплой stream-app на Render

## Рекомендуемый вариант: Один проект, 2 сервиса

✅ **Backend + Admin вместе** (admin собирается в `admin/dist` и отдаётся через backend)  
✅ **Frontend отдельно** (Next.js требует отдельного сервиса)  
✅ **PostgreSQL** — используется существующая БД на Render

## Быстрый старт

### 1. Подготовка

- Убедись что все изменения закоммичены в Git
- Файл `render.yaml` уже создан в корне `stream-app/`

### 2. Деплой через Blueprint (автоматически)

1. Зайди на [render.com](https://render.com) и зарегистрируйся
2. Нажми **"New"** → **"Blueprint"**
3. Подключи свой Git репозиторий (GitHub/GitLab/Bitbucket)
4. Выбери `render.yaml` из папки `stream-app/`
5. Render создаст все 3 сервиса автоматически:
   - `stream-app-db` (PostgreSQL)
   - `stream-app-backend` (Express + Admin)
   - `stream-app-frontend` (Next.js)

### 3. Настройка переменных окружения

**База данных:** уже настроена в `render.yaml` (используется существующая БД).

После первого деплоя (5-10 минут) нужно вручную установить:

#### Backend (`stream-app-backend`):

1. Зайди в настройки сервиса → **"Environment"**
2. Установи:
   ```
   baseUrl = https://stream-app-backend.onrender.com
   ```
   (или твой кастомный домен, если настроен)

3. Остальные переменные (Stripe, Twilio, S3) — только если используешь эти фичи

#### Frontend (`stream-app-frontend`):

1. Зайди в настройки сервиса → **"Environment"**
2. Установи:
   ```
   NEXT_PUBLIC_API_URL = https://stream-app-backend.onrender.com
   NEXT_PUBLIC_SITE_URL = https://stream-app-frontend.onrender.com
   ```
   (замени на реальные URL из Render Dashboard)

3. После изменения переменных Render автоматически пересоберёт сервисы

### 4. Проверка

- **Backend:** `https://stream-app-backend.onrender.com/` → должна открыться админ-панель
- **Frontend:** `https://stream-app-frontend.onrender.com/` → должен открыться сайт
- **API:** `https://stream-app-backend.onrender.com/api/users/signup` → должен отвечать

## Что изменилось в коде

✅ **Порт:** теперь читается из `PORT` (Render) или `Port` (.env) или дефолт 3001  
✅ **render.yaml:** автоматическая конфигурация всех сервисов  
✅ **Build команды:** admin собирается автоматически перед запуском backend

## Важные моменты

⚠️ **Файлы (uploads):** При `MEDIAFLOW=LOCAL` файлы теряются при перезапуске (эфемерная файловая система Render). Для продакшена используй S3 (`MEDIAFLOW=S3`).

⚠️ **Free план:** Сервисы могут "засыпать" после 15 минут бездействия (просыпаются при первом запросе, но первый запрос может быть медленным ~30 сек).

💡 **Starter план ($7/мес):** Рекомендуется для продакшена — сервисы не засыпают.

## Подробная инструкция

Смотри `RENDER_DEPLOY.md` для детальной информации и troubleshooting.

## Альтернатива: Ручной деплой

Если не хочешь использовать Blueprint, смотри раздел "Вариант 2" в `RENDER_DEPLOY.md`.
