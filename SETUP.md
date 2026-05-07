# VibeSpace Setup & Deployment

## Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Start Dev Server**:
   ```bash
   npm run dev
   ```
   Access the app at `http://localhost:3000`.

## Firebase Configuration

To update database rules:
1. Edit `firestore.rules`.
2. Run linter: `npx eslint firestore.rules`.
3. Deploy: Use the Firebase Console or CLI.

## Deployment to Cloud Run / Railway / Heroku

1. **Build the assets**:
   ```bash
   npm run build
   ```
2. **Set Environment Variables**:
   - `GEMINI_API_KEY`: Your Google AI SDK key.
   - `NODE_ENV`: `production`.
3. **Start the production server**:
   ```bash
   npm start
   ```

Note: The `server.ts` handles serving the `dist/` folder in production mode automatically.
