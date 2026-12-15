# AgriPredict AI — Database Setup

This directory contains reference schemas and setup notes for the local PostgreSQL database.

## Prerequisites

- Local PostgreSQL 14+ instance running locally.
- Dedicated database: `agripredict`
- Dedicated user: `agripredict_user`

## Database Initialization (psql or pgAdmin)

Execute the following commands with local superuser access:

```sql
CREATE ROLE agripredict_user LOGIN PASSWORD 'REPLACE_WITH_LOCAL_SECRET';
CREATE DATABASE agripredict OWNER agripredict_user;
```

## Connection Configuration

Update `backend/.env` with your local credentials:

```dotenv
DATABASE_URL=postgresql+psycopg://agripredict_user:REPLACE_WITH_LOCAL_SECRET@localhost:5432/agripredict
```

## Schema Migrations

Alembic migrations in `backend/migrations` are authoritative.
Apply migrations using:

```bash
cd backend
python -m alembic upgrade head
```

All data populated into this database is synthetic demonstration data.
