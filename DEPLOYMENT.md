# 🛡️ AEGIS Cores — Vercel Deployment Guide

Deploy your **AEGIS (Autonomous Emergency Guardian Intelligence System)** full-stack application securely on Vercel with serverless API capabilities and cryptographic security.

---

## ⚡ Quick Start: Deploy to Vercel

### Step 1: Export Project to GitHub
1. Open the **Settings** menu inside Google AI Studio.
2. Select **Export to GitHub** to sync your current code repository.
3. Keep the repository private or public depending on your preference.

### Step 2: Set Up Project on Vercel
1. Log in to your [Vercel Dashboard](https://vercel.com).
2. Click **Add New** > **Project**.
3. Import your exported AEGIS GitHub repository.
4. Vercel will automatically detect **Vite** as the framework.

### Step 3: Configure Environment Variables (CRITICAL)
Before hitting **Deploy**, expand the **Environment Variables** section and configure your security keys. This ensures end-to-end encrypted telemetry and fast friendly AI responses:

| Variable Name | Type | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Secret | Your Google Gemini API Key. Required for the instant friendly AEGIS Safety Chatbot. |
| `AEGIS_E2EE_KEY` | Secret | Master key / custom salt for AES-256-CBC and HMAC-SHA256 end-to-end telemetry encryption. |

> 🔒 **Security Notice:** Vercel encrypts these secrets at rest and injects them only in serverless sandboxes. They will never be exposed to browser developer tools.

### Step 4: Deploy 🚀
Click **Deploy**! Vercel will automatically compile the Vite frontend, bundle the serverless Node.js endpoints in `/api`, and launch your secure production site.

---

## 🛠️ Included Deployment Assets

The following configurations have been pre-installed in your repository for a zero-config setup:

- **`vercel.json`**: Explicitly maps API requests to serverless runtimes and preserves frontend routing states.
- **`api/index.ts`**: Standalone optimized Node.js endpoint managing Chat and Cryptographic services, independent of the local Express dev server.
- **`.env.example`**: Updated manifest listing both encryption and model secrets.

---

## 🔒 Post-Deployment Security Audit
Once live, navigate to the **Aegis Link (Connect)** tab of your production website to audit the encryption parameters. The system will report `✓ CUSTOM_SECRET_ENV` as its key authority, confirming that your custom environment key is securely signed.
