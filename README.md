<div align="center">

# 🛡️ STRONGHOLD
### The Operating System For Strength Athletes

![Next.js 16](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=for-the-badge&logo=tailwind-css)
![Express](https://img.shields.io/badge/Express.js-4-000000?style=for-the-badge&logo=express)
![Prisma](https://img.shields.io/badge/Prisma_ORM-5-2D3748?style=for-the-badge&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-8E75B2?style=for-the-badge&logo=google)

*Build strength with purpose. An elite, scientific training platform and analytics OS engineered for powerlifters, bodybuilders, and serious strength athletes.*

[Live Frontend (Vercel)](https://vercel.com) • [Live API (Render)](https://render.com) • [Deployment Guide](#-deployment-guide)

</div>

---

## 📖 Executive Overview

**STRONGHOLD** is a full-stack, enterprise-grade Athlete Operating System designed to replace generic fitness trackers with scientific precision. Built specifically for Squat, Bench Press, and Deadlift (SBD) progression, Stronghold combines real-time training telemetry, 3D biometric muscle mapping, auto-regulated periodization, and AI biomechanical form analysis.

---

## ✨ Key Features

### 🏋️ Active Lift Cockpit & Workout Logger
* **Live Session Tracking**: Log sets, reps, weight, and RPE with real-time volume accumulation tracking.
* **Plate Loading Calculator**: Built-in 3D barbell plate loading utility breaking down exact 25kg, 20kg, 15kg, 10kg, 5kg, 2.5kg, and 1.25kg plate arrangements.
* **CNS Recovery Timer**: Automated rest countdown timer auto-triggered upon checking off sets (3 mins for compounds, 90s for accessories).

### ⏱️ Persistent Cross-Tab Active Session Banner
* **Global Session Continuity**: Navigate between Strength Analytics, Exercise Intel, Profile, or Leaderboard pages without interrupting your workout session.
* **Floating Rest & Workout Widget**: Displays live session time, rest countdown, completed sets, and an instant 1-click **"RESUME WORKOUT"** shortcut that brings you back right where you left off.
* **User-Scoped Storage**: Auto-clears stale state when switching accounts or terminating user sessions.

### 🤖 AI Strength Coach (Gemini 2.5 Flash)
* **Scientific Biomechanical Advice**: Personalized guidance on scapular retraction, valgus fixes, torque generation, and J-curve bar paths.
* **Multimodal Form Analysis**: Upload lifting photos or video stills for AI joint angle and spine neutrality inspection.
* **Resilient Offline Fallback**: Generates localized, deterministic coaching cues if API keys are missing or offline.

### 📊 WHOOP-Style Biological Analytics & 3D Muscle Heatmap
* **Daily Readiness Score (0–100)**: Deterministic recovery score calculated from cumulative volume load and fatigue index.
* **Interactive 3D Mannequin**: Real-time muscle heatmap visualizing load distribution across Chest, Back, Quads, Shoulders, Arms, and Core.

### ⚙️ Periodized Program Builder
* **Periodization Engine**: Auto-generates customized 3, 4, 5, and 6-day SBD powerlifting and hypertrophy split programs.
* **Interactive AI Chat Architect**: Chat with the program engine to tweak volume, reps, or swap accessory movements on the fly.

---

## 🛠️ Architecture & Tech Stack

### Frontend (`/frontend`)
* **Framework**: Next.js 16 (App Router), React 19
* **Styling**: Tailwind CSS v4, Custom Vanilla CSS Glassmorphism
* **3D Visualizations**: Three.js, `@react-three/fiber`, `@react-three/drei`
* **Animations**: Framer Motion, GSAP
* **Charts & Icons**: Recharts, Lucide React

### Backend (`/backend`)
* **Server**: Express.js, TypeScript (`tsc`)
* **Database & ORM**: PostgreSQL, Prisma ORM (v5)
* **Security & Auth**: JWT (JSON Web Tokens), `bcryptjs` password hashing, `express-rate-limit`, CORS origin sanitizer
* **AI Engine**: `@google/genai` (Google Gemini 2.5 Flash API)

---

## 🚀 Local Development Setup

### Prerequisites
* Node.js $\ge 20.0.0$
* npm $\ge 10.0.0$
* PostgreSQL database instance

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Moonlightemperor/Stronghold.git
cd Stronghold

# Install monorepo, frontend, and backend packages
npm run install:all
```

### 2. Environment Variables Setup

#### Backend Environment (`backend/.env`)
```ini
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters
DATABASE_URL="postgresql://user:password@localhost:5432/stronghold?schema=public"
ALLOWED_ORIGIN="http://localhost:3000"
GEMINI_API_KEY="AIzaSy..." # Optional: Google Gemini API key
```

#### Frontend Environment (`frontend/.env.local`)
```ini
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
```

### 3. Initialize Database Schema
```bash
cd backend
npx prisma db push
npm run db:seed # Seeds initial exercise library and sample protocols
```

### 4. Run Application
From the root directory:
```bash
npm run dev
```
* **Frontend**: `http://localhost:3000`
* **Backend API**: `http://localhost:5000/api`
* **Backend Healthcheck**: `http://localhost:5000/health`

---

## 🌐 Deployment Guide

### Deploying Backend on Render
1. Create a **New Web Service** on Render connected to `Moonlightemperor/Stronghold`.
2. Configure settings:
   * **Root Directory**: `backend`
   * **Build Command**: `npm install && npm run build`
   * **Start Command**: `npx prisma db push && node dist/server.js`
3. Environment Variables:
   * `NODE_ENV`: `production`
   * `JWT_SECRET`: *(32+ random characters)*
   * `DATABASE_URL`: *(Production PostgreSQL connection URL)*
   * `ALLOWED_ORIGIN`: `https://your-app.vercel.app`

### Deploying Frontend on Vercel
1. Import repository on Vercel.
2. Configure settings:
   * **Framework Preset**: Next.js
   * **Root Directory**: `frontend`
3. Environment Variable:
   * `NEXT_PUBLIC_API_URL`: `https://your-backend.onrender.com/api`
4. Deploy!

---

## 📋 Database Schema Reference

```mermaid
erDiagram
    USER ||--o{ PROGRAM : creates
    USER ||--o{ WORKOUT : logs
    USER ||--o{ DAILY_ANALYTICS : records
    PROGRAM ||--o{ PROGRAM_DAY : contains
    PROGRAM_DAY ||--o{ PROGRAM_EXERCISE : defines
    WORKOUT ||--o{ WORKOUT_LOG : contains

    USER {
        string id PK
        string email UK
        string password
        string name
        string lifterType
        float weight
        float height
        string experienceLevel
        string primaryGoal
    }

    EXERCISE {
        string id PK
        string name UK
        string category
        string primaryMuscles
        string secondaryMuscles
        string execution
    }

    WORKOUT_LOG {
        string id PK
        string workoutId FK
        string exerciseName
        int setNumber
        float weight
        int reps
        float rpe
        float oneRepMax
    }
```

---

## 🛡️ License

This project is open-source and available under the **MIT License**.
