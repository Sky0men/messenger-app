# Backend: полный локальный запуск

Гайд описывает запуск всего сервиса: PostgreSQL, pgAdmin в браузере, миграции Alembic, FastAPI backend и Next.js frontend.

## Что нужно установить

- Docker Desktop
- Python 3.11+
- Node.js 20+
- npm

Все команды ниже выполняются из корня проекта `messenger-app`, если явно не указано другое.

## 1. Подготовить переменные окружения

Backend читает настройки из `backend/.env`.

Если файла нет, создайте его из примера:

```powershell
Copy-Item backend\.env.example backend\.env
```

Для локального запуска должны быть такие значения:

```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5433/messenger_app
FRONTEND_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001
COOKIE_SECURE=false
```

## 2. Запустить PostgreSQL и pgAdmin

Перейдите в папку backend:

```powershell
cd backend
```

Запустите контейнеры:

```powershell
docker compose up -d
```

Проверить статус:

```powershell
docker compose ps
```

Должны подняться:

- `messenger-postgres`
- `messenger-pgadmin`

PostgreSQL доступен с компьютера на:

```text
localhost:5433
```

Внутри Docker-сети, например из pgAdmin, PostgreSQL доступен как:

```text
Host: postgres
Port: 5432
Database: messenger_app
Username: postgres
Password: postgres
```

## 3. Открыть PostgreSQL в браузере через pgAdmin

Откройте в браузере:

```text
http://127.0.0.1:5050
```

Логин:

```text
Email: admin@example.com
Password: admin
```

Сервер уже должен быть добавлен как `Messenger PostgreSQL`.

Если сервер не появился автоматически, добавьте его вручную:

1. Правый клик по `Servers`.
2. `Register` -> `Server...`.
3. Вкладка `General`:
   - Name: `Messenger PostgreSQL`
4. Вкладка `Connection`:
   - Host name/address: `postgres`
   - Port: `5432`
   - Maintenance database: `messenger_app`
   - Username: `postgres`
   - Password: `postgres`
5. Нажмите `Save`.

## 4. Установить backend-зависимости

Находясь в папке `backend`, создайте виртуальное окружение:

```powershell
python -m venv .venv
```

Активируйте его:

```powershell
.\.venv\Scripts\Activate.ps1
```

Установите зависимости:

```powershell
pip install -r requirements.txt
```

## 5. Применить миграции базы данных

Находясь в папке `backend` и с активированным `.venv`, выполните:

```powershell
alembic upgrade head
```

Эта команда создаст все таблицы: пользователей, чаты, задачи, комментарии, документацию, вложения и вложенные документы.

## 6. Запустить backend

Находясь в папке `backend`:

```powershell
uvicorn app.main:app --reload --port 8005
```

Backend будет доступен по адресу:

```text
http://127.0.0.1:8005
```

Swagger/OpenAPI:

```text
http://127.0.0.1:8005/docs
```

## 7. Запустить frontend

Откройте второй терминал из корня проекта:

```powershell
cd frontend
npm install
npm run dev
```

Frontend будет доступен по адресу:

```text
http://localhost:3000
```

Если порт `3000` занят, Next.js может предложить другой порт, например `3001`. Он уже разрешён в `FRONTEND_ORIGINS`.

## Быстрый запуск после первой настройки

Терминал 1:

```powershell
cd backend
docker compose up -d
.\.venv\Scripts\Activate.ps1
alembic upgrade head
uvicorn app.main:app --reload --port 8005
```

Терминал 2:

```powershell
cd frontend
npm run dev
```

Открыть:

```text
http://localhost:3000
```

pgAdmin:

```text
http://127.0.0.1:5050
```

## Полезные команды

Остановить PostgreSQL и pgAdmin:

```powershell
cd backend
docker compose down
```

Остановить и удалить данные базы:

```powershell
cd backend
docker compose down -v
```

Посмотреть логи PostgreSQL:

```powershell
cd backend
docker compose logs -f postgres
```

Посмотреть логи pgAdmin:

```powershell
cd backend
docker compose logs -f pgadmin
```

Проверить текущую миграцию:

```powershell
cd backend
alembic current
```

## Частые проблемы

### Порт 5433 занят

PostgreSQL из Docker проброшен на `localhost:5433`. Если порт занят, измените порт в `backend/docker-compose.yml`:

```yaml
ports:
  - "5434:5432"
```

И обновите `DATABASE_URL` в `backend/.env`:

```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5434/messenger_app
```

### Backend не видит базу

Проверьте:

```powershell
cd backend
docker compose ps
```

Контейнер `messenger-postgres` должен быть `running` и `healthy`.

### pgAdmin открылся, но сервер не подключается

В pgAdmin используйте host `postgres`, а не `localhost`. Внутри Docker-сети имя сервиса PostgreSQL именно `postgres`.

### Frontend не авторизуется или запросы падают по CORS

Проверьте `FRONTEND_ORIGINS` в `backend/.env`. Там должен быть порт, на котором запущен frontend.
