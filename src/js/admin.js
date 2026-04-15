import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  limit
} from 'firebase/firestore';
import { db } from './firebase';

const billForm = document.getElementById('billForm');
const billMessage = document.getElementById('billMessage');
const billTable = document.getElementById('billTable');

function showMessage(text, ok = false) {
  billMessage.textContent = text;
  billMessage.classList.toggle('ok', ok);
}

billForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const billNumber = document.getElementById('billNumber').value.trim().toUpperCase();
  const customerIdInput = document.getElementById('customerId').value.trim().toLowerCase();
  const cartons = Number(document.getElementById('cartons').value);

  if (!billNumber || cartons < 1) {
    showMessage('Enter valid bill number and cartons.');
    return;
  }

  try {
    await setDoc(
      doc(db, 'bills', billNumber),
      {
        billNumber,
        customerId: customerIdInput || null,
        cartons,
        claimed: false,
        createdAt: serverTimestamp()
      },
      { merge: true }
    );

    showMessage('Bill saved successfully.', true);
    billForm.reset();
  } catch (error) {
    showMessage(error.message || 'Failed to save bill.');
  }
});

onSnapshot(query(collection(db, 'bills'), orderBy('createdAt', 'desc'), limit(20)), (snap) => {
  billTable.innerHTML = '';

  snap.forEach((docSnap) => {
    const row = document.createElement('tr');
    const data = docSnap.data();
    row.innerHTML = `
      <td>${data.billNumber}</td>
      <td>${data.customerId || '-'}</td>
      <td>${data.cartons}</td>
      <td><span class="pill ${data.claimed ? 'claimed' : 'open'}">${
      data.claimed ? 'Yes' : 'No'
    }</span></td>
    `;
    billTable.appendChild(row);
  });
});
