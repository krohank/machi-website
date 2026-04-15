# Carton Rewards (Firebase + Vite)

Multi-page rewards website where:
- Admin registers official bill purchases (bill number + cartons).
- Customer can claim points only if bill data matches official records.
- 1 carton = 1 point.
- Points determine customer reward tier.
- Dashboard shows customers and recent claims.

## Pages
- `/index.html` → customer claim form
- `/admin.html` → admin bill registration
- `/dashboard.html` → points and claims overview

## Data model in Firestore
- `bills/{billNumber}`
  - `cartons`, `customerId?`, `claimed`, `claimedBy?`, `claimedAt`
- `customers/{customerId}`
  - `points`, `totalCartons`, `createdAt`, `updatedAt`
- `claims/{autoId}`
  - `billNumber`, `customerId`, `cartons`, `pointsAwarded`, `tier`, `createdAt`

## Fraud prevention logic
During claim:
1. Bill must already exist in `bills`.
2. Entered cartons must exactly match registered cartons.
3. Bill can only be claimed once (`claimed === false` required).
4. If bill has customer binding, claimant must match that customer.
5. All updates run in a Firestore transaction.

## Setup
1. Create Firebase project and Firestore database.
2. Copy `.env.example` to `.env` and fill project keys.
3. Install deps:
   ```bash
   npm install
   ```
4. Start locally in VS Code terminal:
   ```bash
   npm run dev
   ```
   Or run **Run Vite Dev Server** from `.vscode/launch.json`.

## Deploy to Vercel
1. Push to GitHub.
2. Import repo in Vercel.
3. Add the same `VITE_FIREBASE_*` env vars in Vercel project settings.
4. Deploy.

## Suggested Firestore rules (starter)
Use stronger auth for production. Example only:

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /bills/{billNumber} {
      allow read: if true;
      allow write: if true; // Restrict to admins in production
    }
    match /customers/{customerId} {
      allow read, write: if true; // Restrict as needed
    }
    match /claims/{claimId} {
      allow read, write: if true; // Restrict as needed
    }
  }
}
```
