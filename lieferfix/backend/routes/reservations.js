const express = require('express');
const { getDb } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// GET /api/reservations/availability/:restaurantId
router.get('/availability/:restaurantId', (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: 'Datum erforderlich' });
  const db = getDb();

  // Check if restaurant has dine-in
  const restaurant = db.prepare('SELECT has_dine_in FROM restaurants WHERE id = ?').get(req.params.restaurantId);
  if (!restaurant || !restaurant.has_dine_in) return res.status(400).json({ error: 'Keine Tische verfügbar' });

  // Mock available time slots (in production: real table management system)
  const dayDate = new Date(date);
  const dayOfWeek = dayDate.getDay();
  const hours = db.prepare('SELECT * FROM opening_hours WHERE restaurant_id = ? AND day_of_week = ?').get(req.params.restaurantId, dayOfWeek);

  if (!hours) return res.json({ available_times: [] });

  // Generate 30-min slots between open/close
  const [openH, openM] = hours.open_time.split(':').map(Number);
  const [closeH, closeM] = hours.close_time.split(':').map(Number);
  const slots = [];
  let h = openH, m = openM;
  while (h < closeH - 1 || (h === closeH - 1 && m <= closeM)) {
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    // Check existing reservations for that slot
    const existingCount = db.prepare("SELECT COUNT(*) as cnt FROM reservations WHERE restaurant_id = ? AND date = ? AND time = ? AND status != 'cancelled'").get(req.params.restaurantId, date, timeStr);
    slots.push({ time: timeStr, available: existingCount.cnt < 5 }); // max 5 concurrent reservations
    m += 30;
    if (m >= 60) { m = 0; h++; }
  }

  res.json({ available_times: slots, date });
});

// POST /api/reservations
router.post('/', authMiddleware, (req, res) => {
  const { restaurant_id, date, time, party_size, pre_order_items, special_requests } = req.body;
  if (!restaurant_id || !date || !time || !party_size) {
    return res.status(400).json({ error: 'Restaurant, Datum, Uhrzeit und Personenanzahl erforderlich' });
  }
  const db = getDb();

  const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restaurant_id);
  if (!restaurant || !restaurant.has_dine_in) return res.status(400).json({ error: 'Reservierung nicht möglich' });

  // Check availability
  const existingCount = db.prepare("SELECT COUNT(*) as cnt FROM reservations WHERE restaurant_id = ? AND date = ? AND time = ? AND status != 'cancelled'").get(restaurant_id, date, time);
  if (existingCount.cnt >= 5) return res.status(400).json({ error: 'Keine Tische mehr für diesen Zeitraum verfügbar' });

  const preOrderTotal = pre_order_items ? pre_order_items.reduce((s, i) => s + i.price * i.quantity, 0) : 0;
  const confirmationCode = 'LF-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const id = uuidv4();

  db.prepare('INSERT INTO reservations (id, restaurant_id, user_id, date, time, party_size, pre_order_items, pre_order_total, special_requests, confirmation_code) VALUES (?,?,?,?,?,?,?,?,?,?)').run(
    id, restaurant_id, req.user.id, date, time, party_size,
    JSON.stringify(pre_order_items || []), preOrderTotal,
    special_requests || null, confirmationCode
  );

  res.json({ id, confirmation_code: confirmationCode, date, time, party_size, pre_order_total: preOrderTotal, status: 'pending', restaurant_name: restaurant.name });
});

// GET /api/reservations - user's reservations
router.get('/', authMiddleware, (req, res) => {
  const db = getDb();
  const reservations = db.prepare(`
    SELECT rv.*, r.name as restaurant_name, r.image_url as restaurant_image, r.address as restaurant_address
    FROM reservations rv JOIN restaurants r ON rv.restaurant_id = r.id
    WHERE rv.user_id = ? ORDER BY rv.date DESC, rv.time DESC
  `).all(req.user.id);
  res.json(reservations.map(rv => ({ ...rv, pre_order_items: JSON.parse(rv.pre_order_items || '[]') })));
});

// DELETE /api/reservations/:id
router.delete('/:id', authMiddleware, (req, res) => {
  const db = getDb();
  const reservation = db.prepare('SELECT * FROM reservations WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!reservation) return res.status(404).json({ error: 'Reservierung nicht gefunden' });
  if (reservation.status === 'completed') return res.status(400).json({ error: 'Abgeschlossene Reservierungen können nicht storniert werden' });
  db.prepare("UPDATE reservations SET status = 'cancelled' WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
