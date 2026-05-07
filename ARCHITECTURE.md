# VibeSpace Architecture

## 1. Frontend: React + Vite SPA
The frontend is a single-page application built with React 19. It uses **Tailwind CSS 4** for styling with a custom design system centered around "Vibrant Utility". **Framer Motion** handles all route transitions and micro-interactions.

## 2. Backend: Firebase + Express Hybrid
- **Firestore**: Used as a real-time, NoSQL database. It handles posts, comments, likes, and notifications.
- **Firebase Auth**: Manages user authentication and session persistence.
- **Express Server**: Acts as the production entry point, serving static assets and providing a REST API layer for public metrics and health monitoring.

## 3. Data Flow
- **Client-to-DB**: The frontend communicates directly with Firestore using the Firebase JS SDK for performance and real-time synchronization.
- **Real-time**: Firestore `onSnapshot` listeners provide live updates for the home feed and notifications without manual polling.

## 4. Security
- **Hardened Rules**: The `firestore.rules` file enforces a strict attribute-based access control (ABAC) model.
- **Validation**: Every write is validated against a schema helper (`isValidPost`, `isValidUser`, etc.) before being committed.
- **Atomicity**: Transactions are used for critical operations like liking a post (which increments a counter and adds a document simultaneously).

## 5. Media Management
Media URLs are stored as strings in document fields. In a production environment, these would point to **Firebase Cloud Storage** buckets.
