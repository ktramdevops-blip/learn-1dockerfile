const form = document.getElementById('regForm');
const msg = document.getElementById('formMsg');
const btn = document.getElementById('submitBtn');

document.getElementById('year').textContent = new Date().getFullYear();

// Earliest demo date = today (local time)
const dateInput = document.getElementById('demoDate');
const t = new Date();
dateInput.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

// Fill dropdowns from the server
fetch('/api/options')
  .then((r) => r.json())
  .then((o) => {
    fill('course', o.courses);
    fill('qualification', o.qualifications);
    fill('demoTime', o.timeSlots);
  })
  .catch(() => showMsg('Could not load form options. Please refresh.', false));

function fill(id, items) {
  const sel = document.getElementById(id);
  items.forEach((v) => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    sel.appendChild(opt);
  });
}

function showMsg(text, ok) {
  msg.textContent = text;
  msg.className = ok ? 'ok' : 'bad';
}

function setErrors(errors = {}) {
  form.querySelectorAll('.field').forEach((f) => f.classList.remove('invalid'));
  form.querySelectorAll('.err').forEach((e) => (e.textContent = ''));
  for (const [key, text] of Object.entries(errors)) {
    const el = form.querySelector(`.err[data-for="${key}"]`);
    if (el) {
      el.textContent = text;
      el.closest('.field').classList.add('invalid');
    }
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  setErrors();
  showMsg('', true);
  const data = Object.fromEntries(new FormData(form).entries());
  btn.disabled = true;
  btn.textContent = 'Submitting...';
  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const body = await res.json();
    if (res.ok) {
      form.reset();
      showMsg(body.message, true);
    } else if (body.errors) {
      setErrors(body.errors);
      showMsg('Please correct the highlighted fields.', false);
    } else {
      showMsg(body.error || 'Something went wrong.', false);
    }
  } catch {
    showMsg('Network error. Please try again.', false);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Register Now';
  }
});
