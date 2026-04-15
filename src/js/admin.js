import { collection, doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { bindHeaderAuthUI, requireAuth } from './auth';

const billForm = document.getElementById('billForm');
const billMessage = document.getElementById('billMessage');
const guardMessage = document.getElementById('adminGuardMessage');
const billTable = document.getElementById('billTable');

let canManage = false;

function showMessage(text, ok = false) {
  billMessage.textContent = text;
  billMessage.classList.toggle('ok', ok);
}

async function init() {
  const user = await requireAuth('/login.html');
  bindHeaderAuthUI();

  const allowedEmails = (import.meta.env.VITE_ADMIN_EMAILS || '')
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);

  canManage = allowedEmails.length === 0 || allowedEmails.includes((user.email || '').toLowerCase());

  if (!canManage) {
    guardMessage.textContent = 'You are logged in, but not authorized as admin.';
    billForm.querySelectorAll('input,button').forEach((el) => (el.disabled = true));
  } else {
    guardMessage.textContent = 'Admin access granted.';
    guardMessage.classList.add('ok');
  }
}

billForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!canManage) return;

  const billNumber = document.getElementById('billNumber').value.trim().toUpperCase();
  const customerEmail = document.getElementById('customerEmail').value.trim().toLowerCase();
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
        customerEmail: customerEmail || null,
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

onSnapshot(query(collection(db, 'bills'), orderBy('createdAt', 'desc'), limit(30)), (snap) => {
  billTable.innerHTML = '';
  snap.forEach((docSnap) => {
    const data = docSnap.data();
    const row = document.createElement('tr');
    row.innerHTML = `<td>${data.billNumber}</td><td>${data.customerEmail || '-'}</td><td>${
      data.cartons
    }</td><td><span class="pill ${data.claimed ? 'claimed' : 'open'}">${
      data.claimed ? 'Yes' : 'No'
    }</span></td>`;
    billTable.appendChild(row);
  });
});

init();
