import { auth } from './firebase';
import { login, watchAuth } from './auth';

const form = document.getElementById('loginForm');
const msg = document.getElementById('authMessage');

watchAuth((user) => {
  if (user) {
    window.location.href = '/index.html';
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  try {
    await login(email, password);
    window.location.href = '/index.html';
  } catch (error) {
    msg.textContent = error.message || 'Login failed';
  }
});
