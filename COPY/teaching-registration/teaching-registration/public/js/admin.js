const tbody = document.getElementById('rows');
const countEl = document.getElementById('count');
const emptyEl = document.getElementById('empty');
const searchEl = document.getElementById('search');
let all = [];

async function load() {
  const res = await fetch('/api/registrations');
  if (res.status === 401) {
    window.location.href = 'login.html';
    return;
  }
  all = await res.json();
  render();
}

function render() {
  const q = searchEl.value.trim().toLowerCase();
  const list = all.filter((r) => !q || [r.name, r.course, r.mobile].some((v) => v.toLowerCase().includes(q)));
  tbody.replaceChildren();
  list.forEach((r, i) => {
    const tr = document.createElement('tr');
    [i + 1, r.name, r.course, r.qualification, r.mobile, r.demoDate, r.demoTime].forEach((v) => {
      const td = document.createElement('td');
      td.textContent = v; // textContent keeps user input safe from HTML injection
      tr.appendChild(td);
    });
    const td = document.createElement('td');
    const del = document.createElement('button');
    del.className = 'del';
    del.type = 'button';
    del.textContent = 'Delete';
    del.addEventListener('click', () => remove(r.id, r.name));
    td.appendChild(del);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });
  countEl.textContent = `${list.length} of ${all.length} registrations`;
  emptyEl.hidden = all.length > 0;
}

async function remove(id, name) {
  if (!confirm(`Delete registration of ${name}?`)) return;
  const res = await fetch(`/api/registrations/${id}`, { method: 'DELETE' });
  if (res.ok) load();
}

searchEl.addEventListener('input', render);
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = 'login.html';
});

load();
