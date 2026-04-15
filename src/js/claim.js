import {
  addDoc,
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  runTransaction,
  serverTimestamp
} from 'firebase/firestore';
import { db, getTier, rewardTiers } from './firebase';
import { bindHeaderAuthUI, requireAuth } from './auth';

const claimForm = document.getElementById('claimForm');
const claimMessage = document.getElementById('claimMessage');
const rewardTiersContainer = document.getElementById('rewardTiers');
const accountSummary = document.getElementById('accountSummary');

let currentUser;

rewardTiersContainer.innerHTML = rewardTiers
  .map(
    (tier) => `<article class="tier-card"><h4>${tier.name}</h4><p>From <b>${tier.minPoints}</b> points</p><p>${tier.award}</p></article>`
  )
  .join('');

function showMessage(text, ok = false) {
  claimMessage.textContent = text;
  claimMessage.classList.toggle('ok', ok);
}

async function init() {
  currentUser = await requireAuth('/login.html');
  bindHeaderAuthUI();

  const customerRef = doc(db, 'customers', currentUser.uid);
  onSnapshot(customerRef, (snap) => {
    const data = snap.data();
    if (!data) {
      accountSummary.textContent = 'No claims yet. Claim your first bill to start earning points.';
      return;
    }
    const tier = getTier(data.points || 0);
    accountSummary.textContent = `Points: ${data.points || 0} | Cartons: ${
      data.totalCartons || 0
    } | Tier: ${tier.name} (${tier.award})`;
  });
}

claimForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const billNumber = document.getElementById('billNumber').value.trim().toUpperCase();
  const cartons = Number(document.getElementById('cartons').value);

  if (!billNumber || cartons < 1) {
    showMessage('Please fill all fields with valid values.');
    return;
  }

  const customerId = currentUser.uid;
  const customerEmail = currentUser.email || null;
  const billRef = doc(db, 'bills', billNumber);
  const customerRef = doc(db, 'customers', customerId);

  try {
    await runTransaction(db, async (transaction) => {
      const billSnap = await transaction.get(billRef);

      if (!billSnap.exists()) throw new Error('Bill number does not exist in official records.');

      const billData = billSnap.data();
      if (billData.claimed) throw new Error('This bill has already been claimed.');
      if (Number(billData.cartons) !== cartons) {
        throw new Error(`Carton mismatch. Official cartons are ${billData.cartons}.`);
      }
      if (billData.customerEmail && billData.customerEmail !== customerEmail) {
        throw new Error('This bill belongs to another customer email account.');
      }

      transaction.update(billRef, {
        claimed: true,
        claimedBy: customerId,
        claimedByEmail: customerEmail,
        claimedCartons: cartons,
        claimedAt: serverTimestamp()
      });

      const customerSnap = await transaction.get(customerRef);
      if (customerSnap.exists()) {
        transaction.update(customerRef, {
          email: customerEmail,
          totalCartons: increment(cartons),
          points: increment(cartons),
          updatedAt: serverTimestamp()
        });
      } else {
        transaction.set(customerRef, {
          customerId,
          email: customerEmail,
          totalCartons: cartons,
          points: cartons,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
    });

    const customerSnap = await getDoc(customerRef);
    const customer = customerSnap.data();
    const tier = getTier(customer.points || 0);

    await addDoc(collection(db, 'claims'), {
      billNumber,
      customerId,
      customerEmail,
      cartons,
      pointsAwarded: cartons,
      tier: tier.name,
      createdAt: serverTimestamp()
    });

    showMessage(`Success! +${cartons} points added. Total: ${customer.points}. Tier: ${tier.name}.`, true);
    claimForm.reset();
  } catch (error) {
    showMessage(error.message || 'Failed to claim points.');
  }
});

init();
