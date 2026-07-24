# Testing Guide

## Backend smoke tests

```powershell
cd C:\Users\Ashwin\Downloads\huma-vision-core-main\crimesphere-ai\backend
py -3 -m pytest tests -q
```

## Recommended checks

- Hit `GET /health`
- Hit `GET /dashboard`
- Hit `GET /analytics/dashboard`
- Hit `GET /network/graph`
- Post to `POST /chat`
- Open frontend routes and verify cards, charts, and investigation views populate from API responses

## Demo credentials

- `admin@crimesphere.ai` / `CrimeSphere#Admin2026!`
- `investigator@crimesphere.ai` / `CrimeSphere#Investigator2026!`
- `analyst@crimesphere.ai` / `CrimeSphere#Analyst2026!`
- `supervisor@crimesphere.ai` / `CrimeSphere#Supervisor2026!`
