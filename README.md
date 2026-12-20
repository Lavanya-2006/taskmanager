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

The GHCR push is a CI artifact, not a production deployment. Vercel does not run this Compose stack or these Docker images; Vercel will deploy the frontend and API as separate projects. Production deployment remains a separate, explicit step and must not be added as an automatic Jenkins stage without an approval and deployment strategy.

## Vercel deployment

Vercel replaces Azure as the planned deployment target. Use two Vercel projects connected to this GitHub repository: an API project with its Root Directory set to `backend`, and a frontend project with its Root Directory set to `frontend`. Vercel detects the exported Express app in `backend/src/app.js`; the frontend uses Vite's detected build settings. These projects run as Vercel deployments, not as the Docker Compose containers.

Configure the API project's Production environment variables in the Vercel dashboard:

- `MONGODB_URI`: the Atlas connection string.
- `JWT_SECRET`: a randomly generated secret of at least 32 bytes.
- `FRONTEND_ORIGINS`: the exact frontend origin, including `https://` and no trailing slash.
- `AUTH_COOKIE_SAME_SITE`: `none`, required for credentialed requests between the separate Vercel project origins. Vercel cookies are marked `Secure`.

Configure the frontend project's `VITE_API_BASE_URL` to `https://<api-project-domain>/api`. The frontend already sends credentialed Axios requests; the API CORS allowlist must exactly match the frontend origin. For Preview deployments, set Preview environment variables too and include the exact preview origin in `FRONTEND_ORIGINS`. Never put production secrets in a frontend variable or commit local `.env` files.

Configure Atlas Network Access for the Vercel API's outbound connectivity and selected region/plan. Do not use `0.0.0.0/0` for production; if the plan cannot provide an appropriate restricted egress path, resolve that limitation before production deployment. Use a separate Atlas database for Preview deployments, or disable Preview deployments until one is available.

The API connects to Atlas on demand and reuses the Mongoose connection in a warm function instance. A small connection pool is used to limit Atlas connections across serverless instances. `/api/health` is a liveness check; `/api/ready` reports the current database connection state.

Review the Vercel project's environment variables and domains before deploying. Vercel may send a new project's first deployment to Production, so do not trigger that first deployment until the Production configuration is reviewed and deployment is explicitly approved. Test a Preview deployment before promoting changes to Production. Rollback is performed by promoting a previously successful Vercel deployment; preserve Atlas backups independently.
