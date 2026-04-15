import { collection, doc, getDoc, limit, onSnapshot, query, where } from 'firebase/firestore';
import { db, getTier } from './firebase';
import { bindHeaderAuthUI, requireAuth } from './auth';

const profileSummary = document.getElementById('profileSummary');
const myClaims = document.getElementById('myClaims');

const user = await requireAuth('/login.html');
bindHeaderAuthUI();

const customerRef = doc(db, 'customers', user.uid);
const customerSnap = await getDoc(customerRef);
const customer = customerSnap.data() || { points: 0, totalCartons: 0 };
const tier = getTier(customer.points || 0);

profileSummary.textContent = `Email: ${user.email} | Points: ${customer.points || 0} | Cartons: ${
  customer.totalCartons || 0
} | Tier: ${tier.name} (${tier.award})`;

onSnapshot(query(collection(db, 'claims'), where('customerId', '==', user.uid), limit(50)), (snap) => {
  myClaims.innerHTML = '';
  const claims = snap.docs.map((d) => d.data()).sort((a, b) => {
    const aSec = a.createdAt?.seconds || 0;
    const bSec = b.createdAt?.seconds || 0;
    return bSec - aSec;
  });

  claims.forEach((data) => {
    const dt = data.createdAt?.toDate?.();
    const row = document.createElement('tr');
    row.innerHTML = `<td>${dt ? dt.toLocaleString() : '-'}</td><td>${data.billNumber}</td><td>${
      data.cartons
    }</td><td>${data.pointsAwarded || data.cartons}</td>`;
    myClaims.appendChild(row);
  });
});
