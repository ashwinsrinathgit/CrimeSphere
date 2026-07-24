# CrimeSphere AI Backend

## Dataset-backed mode

The backend reads the privacy-safe corpus from `data/crimesphere-dataset` at
startup. The corpus contains 19,579 rows across 21 CSV tables; row-level FIR,
incident, investigation, and intelligence records are synthetic and are marked
with `synthetic_demo_data`, `assumption_based`, and `confidence` fields.

Useful endpoints:

- `GET /data/summary` — table counts and dataset metadata.
- `GET /data/{table}?limit=100&offset=0` — paginated table access.
- `GET /data/{table}?district_id=DIST-BLU&year=2025` — basic filters.
- `GET /data/crime-twin/overview` — dashboard payload for the digital twin.

Run from the repository root with:

```powershell
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8010
```

FastAPI backend for the CrimeSphere AI frontend at `C:\Users\Ashwin\Downloads\huma-vision-core-main\crimesphere-ai`.

## Stack

- FastAPI
- SQLAlchemy + Alembic
- PostgreSQL-ready schema
- Neo4j graph seed generation
- Chroma-style vector search repository with frontend-ready RAG responses
- JWT authentication with role-aware access checks

## Run locally

```powershell
cd C:\Users\Ashwin\Downloads\huma-vision-core-main\crimesphere-ai\backend
py -3 -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
py -3 -m app.main
```

API docs:

- Swagger UI: `http://127.0.0.1:8000/docs`
- OpenAPI: `http://127.0.0.1:8000/openapi.json`

## Mock Users

- `admin@crimesphere.ai` / `CrimeSphere#Admin2026!`
- `investigator@crimesphere.ai` / `CrimeSphere#Investigator2026!`
- `analyst@crimesphere.ai` / `CrimeSphere#Analyst2026!`
- `supervisor@crimesphere.ai` / `CrimeSphere#Supervisor2026!`

## Seed Artifacts

Generate summary metadata and Neo4j Cypher:

```powershell
cd C:\Users\Ashwin\Downloads\huma-vision-core-main\crimesphere-ai\backend
py -3 scripts\export_seed_artifacts.py
```

Output files are written to `backend/generated/`.
