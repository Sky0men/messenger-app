# PostgreSQL setup

The application now uses PostgreSQL through SQLAlchemy async and `asyncpg`.

## Local database

Run the commands from the `backend` directory:

```bash
cd backend
```

Start PostgreSQL and pgAdmin:

```bash
docker compose up -d
```

pgAdmin will be available at:

```text
http://127.0.0.1:5050
```

Login:

```text
Email: admin@example.com
Password: admin
```

The PostgreSQL server is preconfigured in pgAdmin as `Messenger PostgreSQL`.
If you add it manually, use these values:

```text
Host: postgres
Port: 5432
Database: messenger_app
Username: postgres
Password: postgres
```

From the host machine, the same database is available at `localhost:5433`.

Install dependencies:

```bash
pip install -r requirements.txt
```

Apply migrations:

```bash
alembic upgrade head
```

Run the app:

```bash
uvicorn app.main:app --reload --port 8005
```

## Environment

Use `DATABASE_URL` for the database connection:

```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5433/messenger_app
```

`DB_URL` is still accepted as a legacy alias, but new configuration should use `DATABASE_URL`.
