# TaskFlow

TaskFlow is a JavaScript learning project with a React/Vite frontend and an Express API.

## Local API configuration

The backend connects to MongoDB Atlas using `MONGODB_URI`. Create an Atlas database user with only the permissions the app needs, configure Atlas network access for your development machine, and use the connection string Atlas provides.

From the repository root, create the backend's local environment file:

```powershell
if (-not (Test-Path .\backend\.env)) { Copy-Item .env.example .\backend\.env } else { Write-Output 'backend\.env already exists; not overwriting it' }
```

Edit `backend\.env` and set `MONGODB_URI` to the Atlas connection string. Generate a JWT secret locally:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Set `JWT_SECRET` to the generated value in `backend\.env`; do not share or commit it. The API requires at least 32 bytes. Keep `.env` private; it is ignored by Git. Never put the database connection string or JWT secret in frontend code.

Run the API from the backend directory:

```powershell
Set-Location .\backend
npm run dev
```

The API listens on port `5000` by default. `GET /api/health` checks that the process is running, and `GET /api/ready` reports whether the MongoDB connection is ready.

Run the frontend in a second terminal:

```powershell
Set-Location .\frontend
npm run dev
```

Vite serves the frontend on port `5173` and proxies `/api` requests to the backend on port `5000` during development. The browser only communicates with the API through the relative `/api` path, so the HttpOnly cookie is not exposed to JavaScript.

## Authentication API

- `POST /api/auth/register` creates an account and sets an HttpOnly JWT cookie.
- `POST /api/auth/login` authenticates and sets the same cookie.
- `GET /api/auth/me` returns the authenticated user.
- `POST /api/auth/logout` clears the browser cookie.

The cookie is `SameSite=Lax`, uses `Secure` in production, and expires after 15 minutes. Logout clears the browser cookie; because JWTs are stateless, an already copied token remains valid until expiry. The frontend must send credentialed requests and the deployed frontend origin must be listed in `FRONTEND_ORIGINS`.

The authentication rate limiter currently uses per-process memory. Replace it with a shared store before running multiple API instances so limits are consistent across replicas.

## Task API

Every task endpoint requires the authentication cookie:

- `GET /api/tasks?status=TODO&priority=HIGH` lists only the signed-in user's tasks and applies the optional filters.
- `POST /api/tasks` creates a task. The server assigns its owner.
- `GET /api/tasks/:id` retrieves one owned task.
- `PATCH /api/tasks/:id` updates supported task fields.
- `PATCH /api/tasks/:id/status` changes the status.
- `DELETE /api/tasks/:id` deletes an owned task.

Task statuses are `TODO`, `IN_PROGRESS`, and `COMPLETED`; priorities are `LOW`, `MEDIUM`, and `HIGH`. Missing or non-owned task IDs return the same 404 response.

## Automated tests

Run backend API and ownership tests:

```powershell
Set-Location .\backend
npm test
```

Run frontend component and interaction tests:

```powershell
Set-Location .\frontend
npm test
```

The backend tests use Supertest with mocked service/database boundaries and do not write to Atlas. The frontend tests use Vitest, jsdom, and Testing Library.

## Docker Compose

Docker Desktop with Docker Compose is required. MongoDB remains external in Atlas; Compose does not start a MongoDB container. Before starting the stack, make sure `backend\.env` contains a valid `MONGODB_URI` and a random `JWT_SECRET` of at least 32 bytes. That file is passed to the API container at runtime and is not copied into either image.

Start the application from the repository root:

```powershell
docker compose up --build -d
docker compose ps
Invoke-RestMethod http://localhost:8080/api/health
```

The frontend container serves the built React app with Nginx on container port `80`, published as host port `8080` by default. Change the host port by setting `TASKFLOW_PORT` before starting Compose; if you change it, also set `TASKFLOW_FRONTEND_ORIGINS` to the corresponding browser origin (for example, `http://localhost:8081`). The API listens on container port `5000` and is not published directly to the host; Nginx proxies `/api` requests to it over the Compose network. Compose waits for the API health check before starting the frontend.

Stop the containers with:

```powershell
docker compose down
```

The frontend image uses a multi-stage build and serves only the production Vite output. The API image installs production dependencies in a separate build stage and runs as the non-root `node` user. Neither image includes local environment files or `node_modules`.

## Jenkins CI

The root `Jenkinsfile` defines CI only; it does not deploy to production. Configure a Jenkins **Multibranch Pipeline** for this GitHub repository and a webhook that notifies Jenkins when changes are pushed. The agent must use Linux, have Node.js 22, npm, Git, and Docker Engine installed, and be labeled `linux-docker`.

The pipeline checks out the source, installs locked dependencies, runs Oxlint and both test suites, builds the frontend, then builds API and frontend images tagged with the full Git commit SHA and Jenkins build number. This produces a unique tag per build; it does not push a mutable `latest` tag. On the `main` branch only, it pushes those tags to GitHub Container Registry (GHCR). Create a Jenkins username/password credential with ID `ghcr-push`; use a GitHub account username and a personal access token (classic) with only the `write:packages` scope. GitHub Packages currently requires classic tokens for registry authentication. Store the token only in Jenkins, rotate/revoke it when needed, and never put it in the Jenkinsfile or repository. If the GHCR packages should be publicly pullable, set their package visibility in GitHub after the first push.

The GHCR push is a CI artifact, not a production deployment. Vercel does not run this Compose stack or these Docker images; the later Vercel deployment will use a Vercel-compatible frontend/API arrangement and separate deployment configuration. Production deployment remains a separate, explicit step and must not be added as an automatic Jenkins stage without an approval and deployment strategy.
