# VibeSpace - Social Media Reimagined

VibeSpace is a high-performance, real-time social media platform built with React, Firebase, and Express. It features real-time interactions, a clean aesthetic, and a robust security model.

## Features

- **Auth**: Google Social Login via Firebase Auth.
- **Feed**: Chronological feed of "vibes" (posts) with real-time updates.
- **Interactions**: Like, comment, and follow system.
- **Real-time Notifications**: Instant alerts for social actions.
- **Profiles**: Personalized user profiles with bio and post history.
- **Architecture**: Full-stack setup with Express + Vite + Firestore.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS 4, Motion, Lucide Icons.
- **Backend/DB**: Firebase (Firestore, Auth, Storage), Express (REST API).
- **Tools**: Vitest (Testing), ESLint (Security Rules Linter).

## Project Structure

```text
/src
  /components      # UI Components (Navbar, etc.)
  /contexts        # AuthContext, etc.
  /hooks           # Custom React hooks
  /lib             # Firebase init & Utilities
  /pages           # Page views (Feed, Profile, Notifications)
  /services        # Firestore data services
  /tests           # Unit tests
/server.ts         # Express server & Vite middleware
/firestore.rules   # Hardened security rules
/firebase-blueprint.json # Database schema IR
```

## Setup Instructions

1. **Clone & Install**: `npm install`
2. **Firebase Setup**: 
   - Ensure `firebase-applet-config.json` is present.
   - Run `npx eslint firestore.rules` to verify security logic.
   - Use `deploy_firebase` tool to push rules.
3. **Environment**: Add `GEMINI_API_KEY` and `APP_URL` to `.env`.
4. **Development**: `npm run dev`

## API Endpoints

- `GET /api/health`: Health check.
- `GET /api/v1/stats`: Public platform statistics.
- `Firestore SDK`: Direct real-time data access for posts and profiles.

## Deployment

The project is optimized for **Cloud Run** and **Firebase**.
- Build: `npm run build`
- Start: `npm run start`

## Security Model

VibeSpace follows the **Eight Pillars of Hardened Rules**:
- **Identity Integrity**: Users can only write as themselves.
- **Master Gate Pattern**: Relational sync for nested subcollections.
- **Terminal State Locking**: Immutable timestamps and core fields.
- **Zero-Trust List Queries**: Rule-side query enforcement.
