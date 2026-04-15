import {
  doc,
  getDoc,
  increment,
  runTransaction,
  serverTimestamp,
  collection,
  addDoc
} from 'firebase/firestore';
import { db, getTier, rewardTiers } from './firebase';

const claimForm = document.getElementById('claimForm');
const claimMessage = document.getElementById('claimMessage');
const rewardTiersContainer = document.getElementById('rewardTiers');

rewardTiersContainer.innerHTML = rewardTiers
  .map(
    (tier) => `
      <article class="tier-card">
        <h4>${tier.name}</h4>
        <p>From <b>${tier.minPoints}</b> points</p>
        <p>${tier.award}</p>
      </article>
    `
  )
  .join('');

function showMessage(text, ok = false) {
  claimMessage.textContent = text;
  claimMessage.classList.toggle('ok', ok);
}

claimForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const customerId = document.getElementById('customerId').value.trim().toLowerCase();
  const billNumber = document.getElementById('billNumber').value.trim().toUpperCase();
  const cartons = Number(document.getElementById('cartons').value);

  if (!customerId || !billNumber || cartons < 1) {
    showMessage('Please fill all fields with valid values.');
    return;
  }

  const billRef = doc(db, 'bills', billNumber);
  const customerRef = doc(db, 'customers', customerId);

  try {
    await runTransaction(db, async (transaction) => {
      const billSnap = await transaction.get(billRef);

      if (!billSnap.exists()) {
        throw new Error('Bill number does not exist in official records.');
      }

      const billData = billSnap.data();

      if (billData.claimed) {
        throw new Error('This bill has already been claimed.');
      }

      if (Number(billData.cartons) !== cartons) {
        throw new Error(
          `Carton mismatch. Official cartons for this bill are ${billData.cartons}.`
        );
      }

      if (billData.customerId && billData.customerId !== customerId) {
        throw new Error('This bill belongs to a different customer account.');
      }

      transaction.update(billRef, {
        claimed: true,
        claimedBy: customerId,
        claimedCartons: cartons,
        claimedAt: serverTimestamp()
      });

      const customerSnap = await transaction.get(customerRef);

      if (customerSnap.exists()) {
        transaction.update(customerRef, {
          totalCartons: increment(cartons),
          points: increment(cartons),
          updatedAt: serverTimestamp()
        });
      } else {
        transaction.set(customerRef, {
          customerId,
          totalCartons: cartons,
          points: cartons,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
    });

    const customerSnap = await getDoc(customerRef);
    const customer = customerSnap.data();
    const tier = getTier(customer.points);

    await addDoc(collection(db, 'claims'), {
      billNumber,
      customerId,
      cartons,
      pointsAwarded: cartons,
      tier: tier.name,
      createdAt: serverTimestamp()
    });

    showMessage(
      `Success! +${cartons} points added. Total points: ${customer.points}. Tier: ${tier.name} (${tier.award}).`,
      true
    );

    claimForm.reset();
  } catch (error) {
    showMessage(error.message || 'Failed to claim points. Try again.');
  }
});
