import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db, getTier } from './firebase';
import { bindHeaderAuthUI, requireAuth } from './auth';

const customerTable = document.getElementById('customerTable');
const claimTable = document.getElementById('claimTable');

await requireAuth('/login.html');
bindHeaderAuthUI();

onSnapshot(query(collection(db, 'customers'), orderBy('points', 'desc'), limit(50)), (snap) => {
  customerTable.innerHTML = '';
  snap.forEach((docSnap) => {
    const data = docSnap.data();
    const tier = getTier(Number(data.points || 0));
    const row = document.createElement('tr');
    row.innerHTML = `<td>${data.email || data.customerId}</td><td>${data.totalCartons || 0}</td><td>${
      data.points || 0
    }</td><td>${tier.name} - ${tier.award}</td>`;
    customerTable.appendChild(row);
  });
});

onSnapshot(query(collection(db, 'claims'), orderBy('createdAt', 'desc'), limit(50)), (snap) => {
  claimTable.innerHTML = '';
  snap.forEach((docSnap) => {
    const data = docSnap.data();
    const claimedAt = data.createdAt?.toDate?.();
    const row = document.createElement('tr');
    row.innerHTML = `<td>${claimedAt ? claimedAt.toLocaleString() : '-'}</td><td>${
      data.billNumber
    }</td><td>${data.customerEmail || data.customerId}</td><td>${data.cartons}</td>`;
    claimTable.appendChild(row);
  });
});
