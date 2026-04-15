import { register, watchAuth } from './auth';

const form = document.getElementById('registerForm');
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
    await register(email, password);
    window.location.href = '/index.html';
  } catch (error) {
    msg.textContent = error.message || 'Registration failed';
  }
});
