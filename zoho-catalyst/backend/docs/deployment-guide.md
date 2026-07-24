# Deployment Guide

## Local Docker stack

```powershell
cd C:\Users\Ashwin\Downloads\huma-vision-core-main\crimesphere-ai
docker compose up --build
```

Services:

- API: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`
- PostgreSQL: `localhost:5432`
- Neo4j Browser: `http://127.0.0.1:7474`
- Chroma: `http://127.0.0.1:8001`

## Frontend connection

Start the frontend with:

```powershell
cd C:\Users\Ashwin\Downloads\huma-vision-core-main\crimesphere-ai
$env:VITE_CRIMESPHERE_API_URL="http://127.0.0.1:8000"
npm run dev
```

## Production notes

- Replace `CRIMESPHERE_JWT_SECRET`
- Point `CRIMESPHERE_DATABASE_URL` to managed PostgreSQL
- Put CORS on an explicit allowlist
- Run Alembic migrations before first boot
- Persist Chroma and Neo4j volumes
