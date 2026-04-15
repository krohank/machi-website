# Carton Rewards (Firebase Auth + Firestore + Vite)

Interactive multi-page rewards website with login, bill validation, claim tracking, points, and awards.

## Pages
- `/login` → user login
- `/register` → user signup
- `/claim` (`/index.html`) → claim points from bill/cartons
- `/profile` → user account stats + personal claim history
- `/dashboard` → leaderboard + recent claims
- `/admin` → register official bills

## Core logic
- 1 carton = 1 point.
- User must login first (Firebase Authentication).
- Claims are validated against official admin bill records.
- User cannot claim a bill twice.
- Carton count must exactly match official bill entry.
- Optional bill-owner binding via customer email.

## Firestore collections
- `bills/{billNumber}`
  - `cartons`, `customerEmail?`, `claimed`, `claimedBy`, `claimedByEmail`, `claimedAt`
- `customers/{uid}`
  - `email`, `points`, `totalCartons`, `createdAt`, `updatedAt`
- `claims/{autoId}`
  - `billNumber`, `customerId`, `customerEmail`, `cartons`, `pointsAwarded`, `tier`, `createdAt`

## Setup
1. Create Firebase project.
2. Enable **Authentication → Email/Password**.
3. Create Firestore database.
4. Copy `.env.example` to `.env` and fill all values.
5. Install and run:
   ```bash
   npm install
   npm run dev
   ```

## Deploy to Vercel
This repo includes a deterministic static-build config:
- `@vercel/static-build`
- output directory: `dist`
- explicit routes for `/login`, `/register`, `/claim`, `/profile`, `/dashboard`, `/admin`

After pushing to GitHub:
1. Import repo in Vercel.
2. Set project root correctly.
3. Add all `VITE_FIREBASE_*` env vars and `VITE_ADMIN_EMAILS`.
4. Redeploy with cache cleared if needed.

## Security note
Current client-side flow is optimized for quick launch. For production, enforce admin-only writes and stronger claim rules with strict Firestore rules and/or Cloud Functions.
