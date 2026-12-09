const form = document.getElementById('loginForm');
const msg = document.getElementById('loginMsg');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.textContent = '';
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: document.getElementById('username').value.trim(),
        password: document.getElementById('password').value,
      }),
    });
    const body = await res.json();
    if (res.ok) {
      window.location.href = 'admin.html';
    } else {
      msg.textContent = body.error || 'Login failed.';
    }
  } catch {
    msg.textContent = 'Network error. Please try again.';
  }
});
