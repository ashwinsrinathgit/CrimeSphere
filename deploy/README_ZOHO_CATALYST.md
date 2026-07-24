# Zoho Catalyst Deployment Package

This package is split into two Catalyst resources:

- `client/`: the built Vite frontend for Catalyst Web Client Hosting.
- `backend/`: the FastAPI backend source and Dockerfile for Catalyst AppSail or another Python service.

The frontend must know the public backend URL. Build it again after the backend is deployed:

```powershell
$env:VITE_CRIMESPHERE_API_URL="https://YOUR_BACKEND_DOMAIN"
npm.cmd run build
```

Then copy the contents of `dist/client` into `client/` and upload the contents of `client/` as a zip. `client-package.json` must be at the root of that zip.

## Web Client Hosting

1. Open the Catalyst Cloud Scale console.
2. Open **Web Client Hosting** under **Host and Manage**.
3. Upload a zip containing the contents of `client/`, not the `client` folder itself.
4. Verify the generated frontend URL.

## Backend

Deploy `backend/` as a Catalyst AppSail managed-runtime app or as a Linux AMD64 OCI image using `backend/Dockerfile`. Configure these environment variables in Catalyst; never put them in the frontend package:

```text
AI_PROVIDER=groq
GROQ_API_KEY=your-secret-key
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_BASE_URL=https://api.groq.com/openai/v1
GROQ_TIMEOUT_SECONDS=45
GROQ_MAX_RETRIES=2
CRIMESPHERE_ENV=production
CRIMESPHERE_HOST=0.0.0.0
CRIMESPHERE_PORT=8000
CRIMESPHERE_JWT_SECRET=replace-with-a-long-random-secret
CRIMESPHERE_SEED_ENABLED=true
```

After the backend is live, rebuild the frontend with its HTTPS URL. The AI key stays server-side.

## Catalyst CLI structure

For CLI or GitHub deployment, the Catalyst project root must contain `catalyst.json` and `client/`. The included `catalyst.json` points to the built client. Catalyst AppSail can be initialized from the CLI for the FastAPI backend, or the backend can be deployed separately from the Catalyst console.

Useful commands after installing and logging into the Catalyst CLI:

```powershell
catalyst serve
catalyst deploy
```

## Important

The included client build uses the local API default unless rebuilt with `VITE_CRIMESPHERE_API_URL`. Do not treat a local API URL as a production endpoint.
