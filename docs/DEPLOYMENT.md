# ApplyTrack — Deployment Preparation Guide

Complete local testing and MongoDB Atlas verification before deploying.

> **Important:** Verify current free-tier limits and pricing on Render, Vercel, and MongoDB Atlas before creating production services, as cloud provider free tiers can change over time.

---

## 1. Database — MongoDB Atlas
1. Use your MongoDB Atlas cluster (`M0` tier if available in your region).
2. Ensure **Network Access** permits connections from your backend host (e.g., Render's outbound IPs or `0.0.0.0/0` if dynamic IPs are used, paired with a strong database password).
3. Copy your production connection string into your backend host's `MONGODB_URI` environment variable.

## 2. Backend — Render (Node / Express Web Service)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `PORT=5000` *(or leave Render's injected `PORT`)*
  - `MONGODB_URI=<your-atlas-connection-string>`
  - `JWT_SECRET=<long-random-secret>`
  - `CLIENT_URL=<your-vercel-frontend-url>` (e.g., `https://applytrack.vercel.app`)
  - `NODE_ENV=production`
- **Verify:** Visit `https://<your-render-service>.onrender.com/api/health` and confirm `database: "connected"`.

## 3. Frontend — Vercel (Vite React SPA)
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:**
  - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
- **SPA Routing Note:** Because ApplyTrack uses React Router (`BrowserRouter`), add a `frontend/vercel.json` rewrite if you deploy to Vercel so refreshing `/dashboard` or `/applications` routes to `index.html`:
  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```
