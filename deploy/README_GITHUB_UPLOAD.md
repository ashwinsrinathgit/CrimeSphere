# GitHub Upload Package

The `CRIMEASH` folder is a clean source package for GitHub. It contains the complete CrimeSphere AI frontend, FastAPI backend, dataset, tests, and deployment documentation.

## Upload

1. Create a new GitHub repository named `CRIMEASH`.
2. Upload the contents of this folder to the repository root.
3. Do not upload `.env`, `node_modules`, `dist`, `.venv`, `__pycache__`, or database files.
4. Copy `.env.example` to `.env` only on the machine or hosting service that runs the application.
5. Add the real `GROQ_API_KEY` only as a hosting-provider secret.

## Local setup

```powershell
npm.cmd install
cd backend
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..
powershell -ExecutionPolicy Bypass -File .\run-crimesphere.ps1
```

The frontend runs on `http://127.0.0.1:5176` and the backend runs on `http://127.0.0.1:8010`.
