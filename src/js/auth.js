import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { auth } from './firebase';

export function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function register(email, password) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export function logout() {
  return signOut(auth);
}

export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export function requireAuth(redirectTo = '/login.html') {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      if (!user) {
        window.location.href = redirectTo;
        return;
      }
      resolve(user);
    });
  });
}

export function bindHeaderAuthUI() {
  const userPill = document.getElementById('userPill');
  const logoutBtn = document.getElementById('logoutBtn');

  onAuthStateChanged(auth, (user) => {
    if (userPill) userPill.textContent = user?.email || 'Guest';
    if (!user && logoutBtn) {
      logoutBtn.style.display = 'none';
    }
  });

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await logout();
      window.location.href = '/login.html';
    });
  }
}
