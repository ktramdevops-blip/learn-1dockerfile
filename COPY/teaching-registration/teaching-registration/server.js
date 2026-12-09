const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ---------- Config (.env without extra packages) ----------
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';
if (!process.env.ADMIN_PASS) {
  console.warn('WARNING: using default admin password. Create a .env file (see .env.example).');
}

// ---------- Storage (simple JSON file) ----------
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'registrations.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]');

const readAll = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const writeAll = (rows) => fs.writeFileSync(DATA_FILE, JSON.stringify(rows, null, 2));

// ---------- Helpers ----------
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

const sessions = new Map(); // token -> expiry (ms)
const SESSION_MS = 2 * 60 * 60 * 1000;

function getCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}
function requireAuth(req, res, next) {
  const token = getCookie(req, 'sid');
  const exp = token && sessions.get(token);
  if (exp && exp > Date.now()) return next();
  res.status(401).json({ error: 'Please log in.' });
}

const attempts = new Map(); // ip -> { count, reset }
function loginLimiter(req, res, next) {
  const ip = req.ip;
  const now = Date.now();
  const rec = attempts.get(ip);
  if (rec && rec.reset > now && rec.count >= 5) {
    return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
  }
  if (!rec || rec.reset <= now) attempts.set(ip, { count: 0, reset: now + 15 * 60 * 1000 });
  next();
}

const COURSES = [
  'Web Development (HTML, CSS, JavaScript)',
  'React.js',
  'Python Programming',
  'Data Analysis (Pandas & NumPy)',
  'Programming Fundamentals',
];
const QUALIFICATIONS = ['10th', '12th / Intermediate', 'Diploma', 'Degree (UG)', 'Post Graduate (PG)', 'Other'];
const TIME_SLOTS = ['09:00 AM - 10:00 AM', '11:00 AM - 12:00 PM', '03:00 PM - 04:00 PM', '06:00 PM - 07:00 PM'];

// ---------- App ----------
const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Public: options for the form
app.get('/api/options', (req, res) => res.json({ courses: COURSES, qualifications: QUALIFICATIONS, timeSlots: TIME_SLOTS }));

// Public: student registration
app.post('/api/register', (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const course = String(b.course || '');
  const qualification = String(b.qualification || '');
  const mobile = String(b.mobile || '').replace(/[\s-]/g, '').replace(/^(\+91|0)/, '');
  const demoDate = String(b.demoDate || '');
  const demoTime = String(b.demoTime || '');

  const errors = {};
  if (name.length < 2 || name.length > 80) errors.name = 'Enter your full name.';
  if (!COURSES.includes(course)) errors.course = 'Select a course.';
  if (!QUALIFICATIONS.includes(qualification)) errors.qualification = 'Select your qualification.';
  if (!/^[6-9]\d{9}$/.test(mobile)) errors.mobile = 'Enter a valid 10-digit mobile number.';
  const today = new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(demoDate) || demoDate < today) errors.demoDate = 'Choose a date from today onwards.';
  if (!TIME_SLOTS.includes(demoTime)) errors.demoTime = 'Select a time slot.';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const rows = readAll();
  const record = { id: crypto.randomUUID(), name, course, qualification, mobile, demoDate, demoTime, createdAt: new Date().toISOString() };
  rows.push(record);
  writeAll(rows);
  res.status(201).json({ message: 'Registration successful! We will contact you shortly.' });
});

// Admin login / logout
app.post('/api/login', loginLimiter, (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const ok = safeEqual(username, ADMIN_USER) & safeEqual(password, ADMIN_PASS);
  if (!ok) {
    attempts.get(req.ip).count++;
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  attempts.delete(req.ip);
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_MS);
  res.setHeader('Set-Cookie', `sid=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_MS / 1000}`);
  res.json({ ok: true });
});
app.post('/api/logout', (req, res) => {
  sessions.delete(getCookie(req, 'sid'));
  res.setHeader('Set-Cookie', 'sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
  res.json({ ok: true });
});
app.get('/api/me', requireAuth, (req, res) => res.json({ user: ADMIN_USER }));

// Admin: view, delete, export
app.get('/api/registrations', requireAuth, (req, res) => res.json(readAll().reverse()));
app.delete('/api/registrations/:id', requireAuth, (req, res) => {
  const rows = readAll();
  const left = rows.filter((r) => r.id !== req.params.id);
  if (left.length === rows.length) return res.status(404).json({ error: 'Not found.' });
  writeAll(left);
  res.json({ ok: true });
});
app.get('/api/registrations.csv', requireAuth, (req, res) => {
  const esc = (v) => {
    let s = String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // block spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const head = ['Name', 'Course', 'Qualification', 'Mobile', 'Demo Date', 'Demo Time', 'Registered At'];
  const lines = [head.map(esc).join(',')];
  for (const r of readAll()) {
    lines.push([r.name, r.course, r.qualification, r.mobile, r.demoDate, r.demoTime, r.createdAt].map(esc).join(','));
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="registrations.csv"');
  res.send('﻿' + lines.join('\r\n'));
});

app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
