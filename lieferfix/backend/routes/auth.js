const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/database');
const { authMiddleware, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { email, password, name, phone } = req.body;
  if (!email || !password || !name) return res.status(400).json({ error: 'E-Mail, Passwort und Name sind erforderlich' });
  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'E-Mail bereits registriert' });
  const password_hash = await bcrypt.hash(password, 10);
  const id = uuidv4();
  db.prepare('INSERT INTO users (id, email, password_hash, name, phone, role) VALUES (?,?,?,?,?,?)').run(id, email.toLowerCase(), password_hash, name, phone || null, 'customer');
  // Welcome coupon
  db.prepare(`INSERT INTO loyalty_transactions (id, user_id, points_delta, reason) VALUES (?,?,50,'Willkommensbonus')`).run(uuidv4(), id);
  db.prepare('UPDATE users SET loyalty_points = 50 WHERE id = ?').run(id);
  const token = jwt.sign({ id, email, role: 'customer' }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: { id, email, name, phone, role: 'customer', loyalty_points: 50 } });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'E-Mail und Passwort erforderlich' });
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user) return res.status(401).json({ error: 'Ungültige Anmeldedaten' });
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Ungültige Anmeldedaten' });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, phone: user.phone, role: user.role, loyalty_points: user.loyalty_points, avatar_url: user.avatar_url } });
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT id, email, name, phone, role, loyalty_points, avatar_url, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'Benutzer nicht gefunden' });
  const addresses = db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC').all(req.user.id);
  res.json({ ...user, addresses });
});

// PUT /api/auth/profile
router.put('/profile', authMiddleware, (req, res) => {
  const { name, phone } = req.body;
  const db = getDb();
  db.prepare('UPDATE users SET name = ?, phone = ?, updated_at = datetime(\'now\') WHERE id = ?').run(name, phone, req.user.id);
  res.json({ success: true });
});

// POST /api/auth/addresses
router.post('/addresses', authMiddleware, (req, res) => {
  const { label, street, city, zip, lat, lng, is_default } = req.body;
  const db = getDb();
  if (is_default) db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
  const id = uuidv4();
  db.prepare('INSERT INTO addresses (id, user_id, label, street, city, zip, lat, lng, is_default) VALUES (?,?,?,?,?,?,?,?,?)').run(id, req.user.id, label, street, city, zip, lat || null, lng || null, is_default ? 1 : 0);
  res.json({ id, label, street, city, zip, lat, lng, is_default: is_default ? 1 : 0 });
});

// DELETE /api/auth/addresses/:id
router.delete('/addresses/:id', authMiddleware, (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

module.exports = router;
