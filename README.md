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
