# Messenger App

Проект разделен на две части:

- `backend/` - FastAPI backend, миграции Alembic, зависимости и Docker Compose для PostgreSQL/pgAdmin.
- `frontend/` - место для frontend-приложения.

## Backend

Перейдите в папку backend перед запуском команд:

```bash
cd backend
pip install -r requirements.txt
docker compose up -d postgres
alembic upgrade head
uvicorn app.main:app --reload --port 8005
```

## Frontend

Frontend по умолчанию ходит в backend на `http://localhost:8005`.

```bash
cd frontend
npm install
npm run dev
```
