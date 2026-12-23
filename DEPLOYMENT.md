# Deployment Guide — PharmaLink UNILAG

## 1. Environment Variables
Copy `.env.example` to `.env` (or configure in your hosting dashboard).

Required in `NODE_ENV=production`:
- `MONGODB_URI` — MongoDB Atlas or self-hosted MongoDB connection string.
- `JWT_SECRET` — strong random string (at least 32 characters). The server refuses to start in production if this is missing or left at the dev default.
- `CLIENT_URL` — allowed frontend origin for CORS (e.g. `https://pharmalink-unilag.vercel.app`).

Optional:
- `STORAGE_PROVIDER` — `local` (default), `s3`, or `cloudinary`.
  - For `local`, files are written to `UPLOAD_DIR` (default `./uploads`) and served at `/uploads/...`.
  - For `s3` or `cloudinary`, install the corresponding SDK (`@aws-sdk/client-s3` or `cloudinary`), wire up the adapter in `backend/src/services/storageService.js`, and set the credentials listed in `.env.example`.
- `MAX_FILE_SIZE_BYTES` — max upload size (default `20971520` = 20 MB).
- `PUBLIC_BASE_URL` — optional public prefix for returned file URLs.
- `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`, `AUTH_RATE_LIMIT_MAX` — rate limiter tuning.
- `VITE_API_URL` — frontend API base URL (e.g. `https://pharmalink-unilag-api.onrender.com/api`).

## 2. Docker Compose (Local / VPS)
```bash
export JWT_SECRET="$(openssl rand -hex 32)"
docker compose up --build -d
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000/api/health`
- MongoDB: `localhost:27017`

Persistent volumes are mounted for MongoDB (`mongo_data`) and local uploads (`uploads_data`).

## 3. Cloud Deployment (Render + Vercel + MongoDB Atlas)
1. **Database**: Provision a MongoDB Atlas cluster and copy the connection string as `MONGODB_URI`.
2. **Backend (Render)**:
   - Connect the repository; Render detects `render.yaml`.
   - Set `MONGODB_URI` and `CLIENT_URL` (your Vercel URL).
   - Health check path is `/api/health`.
   - Note: Render's free tier has an ephemeral filesystem; switch `STORAGE_PROVIDER` to S3 or Cloudinary for persistent file uploads.
3. **Frontend (Vercel)**:
   - Import the repository; Vercel uses `vercel.json`.
   - Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.
   - Deploy.

## 4. CI
`.github/workflows/ci.yml` runs on pushes and pull requests to `main`:
- `npm ci`
- `npm run build --workspace=frontend`
- `npm test --workspace=backend --if-present`
