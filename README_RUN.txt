CrimeSphere AI - Run Guide

Project folder:
C:\Users\Ashwin\Downloads\CrimeSphere-AI-main

Recommended PowerShell command:
cd "C:\Users\Ashwin\Downloads\CrimeSphere-AI-main"
powershell -ExecutionPolicy Bypass -File .\run-crimesphere.ps1

Or double-click:
run-crimesphere.bat

The launcher starts:
- Backend API: http://127.0.0.1:8010
- Frontend: http://127.0.0.1:5176

Open the application:
http://127.0.0.1:5176/dashboard

New AI Chatbot:
http://127.0.0.1:5176/ai-chatbot

Before starting Groq AI, create .env in the project root:
AI_PROVIDER=groq
GROQ_API_KEY=YOUR_ROTATED_GROQ_KEY
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_BASE_URL=https://api.groq.com/openai/v1
GROQ_TIMEOUT_SECONDS=45
GROQ_MAX_RETRIES=2

Never commit .env or share the API key.

Manual backend start:
cd "C:\Users\Ashwin\Downloads\CrimeSphere-AI-main\backend"
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8010

Manual frontend start in a second PowerShell window:
cd "C:\Users\Ashwin\Downloads\CrimeSphere-AI-main"
$env:VITE_CRIMESPHERE_API_URL="http://127.0.0.1:8010"
npm.cmd run dev -- --host 127.0.0.1 --port 5176

API documentation:
http://127.0.0.1:8010/docs

If dependencies are missing, run-crimesphere.bat or the PowerShell launcher installs them automatically.
