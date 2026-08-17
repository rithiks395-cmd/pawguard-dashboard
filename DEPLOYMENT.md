# PawGuard Dashboard – Netlify & GitHub Deployment Guide

This document provides exact, step-by-step instructions to host and deploy the **PawGuard – Smart Pet Health & GPS Tracker** dashboard online using **GitHub** and **Netlify**.

---

## 📋 Quick Deployment Specs

| Configuration Key | Value | Notes |
| :--- | :--- | :--- |
| **Framework** | Vite + React 18 | Single Page Application (SPA) |
| **Build Command** | `npm run build` | Compiles production assets into `dist/` |
| **Publish Directory** | `dist` | Root of compiled HTML/JS/CSS assets |
| **SPA Redirects** | Included (`_redirects` & `netlify.toml`) | Prevents 404 on page refreshes |
| **Environment Variable** | `VITE_ESP32_API_URL` | Optional: Cloud/MQTT API gateway URL |

---

## 🛠️ Step 1: Push Code to GitHub

1. Open your terminal or Command Prompt in the project folder:
   ```bash
   cd c:\Users\ELCOT\Desktop\hacthon\pawguard-dashboard
   ```

2. Initialize Git (if not already done) and stage files:
   ```bash
   git init
   git add .
   git commit -m "Prepare PawGuard dashboard for Netlify deployment"
   ```

3. Go to [GitHub.com](https://github.com) and click **New Repository**.
   - **Repository name**: `pawguard-dashboard`
   - Set to **Public** or **Private**.
   - Do **NOT** initialize with a README (you already have files).

4. Link and push your local code to GitHub:
   ```bash
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/pawguard-dashboard.git
   git branch -M main
   git push -u origin main
   ```

---

## 🚀 Step 2: Deploy to Netlify

### Option A: Via Netlify Web Interface (Recommended)

1. Go to [Netlify App](https://app.netlify.com) and log in.
2. Click **Add new site** > **Import an existing project**.
3. Select **GitHub** as your Git provider and authorize Netlify.
4. Choose the repository: `pawguard-dashboard`.
5. Netlify will automatically detect the build settings from `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
6. *(Optional)* Set **Environment Variables**:
   - Go to **Site Configuration** > **Environment variables** > **Add a variable**.
   - **Key**: `VITE_ESP32_API_URL`
   - **Value**: `http://10.113.177.165/data` *(or your cloud server URL e.g. `https://your-api-gateway.com/data`)*
7. Click **Deploy pawguard-dashboard**.

Netlify will build your project in ~30 seconds and provide a live URL (e.g. `https://pawguard-dashboard.netlify.app`).

---

### Option B: Via Netlify CLI (Direct Command Line Deploy)

1. Install Netlify CLI globally:
   ```bash
   npm install -g netlify-cli
   ```

2. Login to Netlify:
   ```bash
   netlify login
   ```

3. Build and deploy:
   ```bash
   npm run build
   netlify deploy --prod --dir=dist
   ```

---

## 🌐 Local Network vs. Online ESP32 Telemetry Notes

> [!IMPORTANT]
> - `http://10.113.177.165/data` is a **private local IP address**.
> - When accessing your hosted Netlify website:
>   - **On the same local Wi-Fi network as the ESP32**: Browsers on desktop/Android connected to the same Wi-Fi can reach the local ESP32 IP directly.
>   - **Outside the local Wi-Fi network**: The dashboard will display `ESP32 Offline / Unreachable` with clear status feedback instead of crashing or showing fake data.
> - **Future Cloud Backend Integration**:
>   When you deploy a public cloud API (e.g., AWS EC2, Firebase, or Node.js server receiving ESP32 telemetry via HTTP/MQTT), simply set the `VITE_ESP32_API_URL` environment variable on Netlify to point to your cloud URL. The frontend will instantly stream from your cloud backend!

---

## 🔄 How to Update & Redeploy

Whenever you make changes to the dashboard:
```bash
git add .
git commit -m "Updated dashboard features"
git push origin main
```
Netlify will automatically detect the commit and redeploy your live website within seconds!

---

## ✅ Readiness Status

The PawGuard project is **100% production-ready** and fully configured for immediate deployment to GitHub and Netlify.
