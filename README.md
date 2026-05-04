# Messenger App

FastAPI-приложение с авторизацией, SQLAlchemy 2, асинхронными сессиями и миграциями Alembic.

## Стек

- FastAPI
- SQLAlchemy 2 async
- PostgreSQL
- asyncpg
- Alembic
- bcrypt / passlib
- python-jose
- loguru

## Настройка

Создайте `.env` по примеру `.env.example`:

```env
SECRET_KEY=change-me
ALGORITHM=HS256
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5433/messenger_app
```

`DATABASE_URL` является основной переменной подключения к базе. Старое имя `DB_URL` пока поддерживается как совместимый alias.

## Локальный PostgreSQL

Запустите базу через Docker Compose:

```bash
docker compose up -d postgres
```

## Установка зависимостей

```bash
pip install -r requirements.txt
```

## Миграции

Примените миграции:

```bash
alembic upgrade head
```

Создание новой миграции:

```bash
alembic revision --autogenerate -m "migration message"
```

## Запуск

```bash
uvicorn app.main:app --reload --port 8005
```

## Структура

- `app/config.py` - настройки приложения и URL базы данных.
- `app/dao/database.py` - async engine, session maker и базовая модель SQLAlchemy.
- `app/auth/` - модели, схемы, DAO и роутеры авторизации.
- `app/migration/` - Alembic-конфигурация и версии миграций.
- `docker-compose.yml` - локальный PostgreSQL для разработки.
