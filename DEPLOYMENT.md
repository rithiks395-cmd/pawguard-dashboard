# PawGuard Production Cloud Deployment Guide

This guide details the complete process for deploying the PawGuard Cloud REST API backend to Render/Railway, PostgreSQL database to Neon/Supabase, and the PawGuard React Dashboard to Netlify.

---

## 1. GitHub Setup
1. Commit all project changes:
   ```bash
   git add .
   git commit -m "Configure PawGuard production cloud architecture"
   git push origin main
   ```

---

## 2. PostgreSQL Cloud Database Setup (Neon / Supabase / Render Postgres)
1. Create a free PostgreSQL instance on [Neon.tech](https://neon.tech), [Supabase.com](https://supabase.com), or [Render.com](https://render.com).
2. Copy your PostgreSQL Connection String URI:
   ```
   postgres://username:password@ep-cool-db-12345.us-east-2.aws.neon.tech/pawguard?sslmode=require
   ```

---

## 3. Backend Cloud Deployment (Render / Railway)
1. Create a new **Web Service** on Render connected to your GitHub repository.
2. Root Directory: `pawguard-dashboard/backend` (or root if repository root).
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Configure Environment Variables in Render:
   | Key | Value | Description |
   |-----|-------|-------------|
   | `PORT` | `5000` | Application Server Port |
   | `DATABASE_URL` | `postgres://...` | PostgreSQL Connection URI |
   | `CORS_ORIGIN` | `*` or `https://pawguard.netlify.app` | Allowed Frontend Domain |
6. Click **Deploy**. Note your live Cloud Backend API URL:
   `https://pawguard-backend.onrender.com`

---

## 4. Frontend Netlify Deployment
1. Connect your GitHub repository to [Netlify](https://netlify.app).
2. Base directory: `pawguard-dashboard`
3. Build command: `npm run build`
4. Publish directory: `pawguard-dashboard/dist`
5. Configure Environment Variables in Netlify:
   | Key | Value |
   |-----|-------|
   | `VITE_API_BASE_URL` | `https://pawguard-backend.onrender.com/api` |
   | `VITE_DEFAULT_DEVICE_ID` | `PAWGUARD-001` |
6. Click **Deploy Site**.

---

## 5. Device Registration
To register additional customer belts:
Send a POST request to `https://pawguard-backend.onrender.com/api/devices`:
```json
{
  "deviceId": "PAWGUARD-002",
  "petName": "Max",
  "breed": "German Shepherd",
  "age": "2 Years",
  "weight": "32 kg"
}
```

---

## 6. End-to-End Verification & Testing
1. Test Health Endpoint:
   `GET https://pawguard-backend.onrender.com/api/health`
2. Test Ingestion Payload:
   ```bash
   curl -X POST https://pawguard-backend.onrender.com/api/pet-data \
     -H "Content-Type: application/json" \
     -d '{"deviceId":"PAWGUARD-001","temperature":29.2,"heartRate":72,"gpsFixed":true,"latitude":11.0168,"longitude":76.9558,"satellites":8}'
   ```
3. Open Customer Dashboard URL:
   `https://pawguard.netlify.app/?device=PAWGUARD-001`
4. Verify that the dashboard live-streams the exact sensor values sent above!
