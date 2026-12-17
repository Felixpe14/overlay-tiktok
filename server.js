'use strict';

const crypto = require('node:crypto');
const path = require('node:path');
const express = require('express');

const app = express();
const port = Number(process.env.PORT) || 10000;
const apiKey = process.env.OVERLAY_API_KEY || '';

if (!apiKey) throw new Error('OVERLAY_API_KEY is required.');

app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use(express.static(path.join(__dirname, 'public'), {
  etag: false,
  lastModified: false,
  setHeaders(res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
  }
}));

let lastUpdate = 0;
let state = {
  phase: 'active',
  goalSide: 'restart',
  goalCount: 0,
  goalTarget: 0,
  countdown: null,
  restartNeeded: 0,
  restartLabel: 'Dona',
  saveLabel: 'Capibara',
  saver: null,
  queuedShield: 0
};

function authorize(req, res, next) {
  const provided = String(req.get('authorization') || '');
  const expected = 'Bearer ' + apiKey;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}
function integer(value, fallback, min, max) {
  return Number.isSafeInteger(value) ? Math.min(max, Math.max(min, value)) : fallback;
}
function safeText(value, fallback, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : fallback;
}
function normalizeState(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('State must be an object.');
  const phases = new Set(['active', 'timer', 'reset', 'saved']);
  const phase = phases.has(input.phase) ? input.phase : 'active';
  const saverName = safeText(input.saver && input.saver.name, '', 80);
  let avatarUrl = '';
  const candidate = input.saver && input.saver.avatarUrl;
  if (typeof candidate === 'string' && /^https?:\/\//i.test(candidate)) avatarUrl = candidate.slice(0, 2048);
  return {
    phase,
    goalSide: input.goalSide === 'save' ? 'save' : 'restart',
    goalCount: integer(input.goalCount, 0, 0, 100000),
    goalTarget: integer(input.goalTarget, 0, 0, 100000),
    countdown: input.countdown === null ? null : integer(input.countdown, null, 0, 3600),
    restartNeeded: integer(input.restartNeeded, 0, 0, 100000),
    restartLabel: safeText(input.restartLabel, 'Dona', 60),
    saveLabel: safeText(input.saveLabel, 'Capibara', 60),
    saver: saverName ? { name: saverName, ...(avatarUrl ? { avatarUrl } : {}) } : null,
    queuedShield: integer(input.queuedShield, 0, 0, 100000)
  };
}

app.get('/', (_req, res) => res.redirect(302, '/overlay'));
app.get('/health', (_req, res) => res.json({ ok: true }));
app.get('/api/state', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ...state, online: lastUpdate > 0 && Date.now() - lastUpdate < 6000 });
});
app.post('/api/state', authorize, (req, res) => {
  try {
    state = normalizeState(req.body);
    lastUpdate = Date.now();
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, online: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.get('/overlay', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'overlay.html')));
app.use((_req, res) => res.status(404).send('Not found'));

app.listen(port, '0.0.0.0', () => {
  console.log('TikTok reset overlay listening on port ' + port);
});