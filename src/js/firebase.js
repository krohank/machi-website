import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const rewardTiers = [
  { name: 'Starter', minPoints: 0, award: 'Welcome Badge' },
  { name: 'Bronze', minPoints: 25, award: 'Gift Voucher' },
  { name: 'Silver', minPoints: 75, award: 'Premium Hamper' },
  { name: 'Gold', minPoints: 150, award: 'Exclusive Product Bundle' },
  { name: 'Platinum', minPoints: 300, award: 'Mega Annual Reward' }
];

export function getTier(points) {
  const sorted = [...rewardTiers].sort((a, b) => a.minPoints - b.minPoints);
  return sorted.reduce((curr, tier) => (points >= tier.minPoints ? tier : curr), sorted[0]);
}
