const express = require('express');
const { getDb } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/loyalty/summary
router.get('/summary', authMiddleware, (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT loyalty_points FROM users WHERE id = ?').get(req.user.id);
  const transactions = db.prepare('SELECT * FROM loyalty_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(req.user.id);

  const rewards = [
    { id: 'r1', name: '5€ Rabatt', points_required: 500, type: 'discount', value: 5 },
    { id: 'r2', name: '10€ Rabatt', points_required: 900, type: 'discount', value: 10 },
    { id: 'r3', name: 'Gratis Lieferung (3x)', points_required: 300, type: 'free_delivery', value: 3 },
    { id: 'r4', name: 'Gratis Dessert', points_required: 200, type: 'free_item', value: 1 },
  ];

  res.json({ points: user.loyalty_points, transactions, rewards, next_reward_at: 500, next_reward_progress: Math.min(user.loyalty_points, 500) });
});

// POST /api/loyalty/redeem
router.post('/redeem', authMiddleware, (req, res) => {
  const { reward_id } = req.body;
  const db = getDb();
  const rewards = { r1: 500, r2: 900, r3: 300, r4: 200 };
  const cost = rewards[reward_id];
  if (!cost) return res.status(400).json({ error: 'Unbekannte Prämie' });
  const user = db.prepare('SELECT loyalty_points FROM users WHERE id = ?').get(req.user.id);
  if (user.loyalty_points < cost) return res.status(400).json({ error: 'Nicht genug Punkte' });
  db.prepare('UPDATE users SET loyalty_points = loyalty_points - ? WHERE id = ?').run(cost, req.user.id);
  const { v4: uuidv4 } = require('uuid');
  db.prepare(`INSERT INTO loyalty_transactions (id, user_id, points_delta, reason) VALUES (?,?,?,'Prämie eingelöst')`).run(uuidv4(), req.user.id, -cost);
  res.json({ success: true, remaining_points: user.loyalty_points - cost });
});

// POST /api/coupons/validate
router.post('/coupons/validate', authMiddleware, (req, res) => {
  const { code, restaurant_id, subtotal } = req.body;
  const db = getDb();
  const coupon = db.prepare("SELECT * FROM coupons WHERE code = ? AND (restaurant_id IS NULL OR restaurant_id = ?) AND used_count < max_uses AND (expires_at IS NULL OR expires_at > datetime('now'))").get(code.toUpperCase(), restaurant_id);
  if (!coupon) return res.status(404).json({ error: 'Ungültiger oder abgelaufener Gutschein' });
  if (subtotal && subtotal < coupon.min_order) return res.status(400).json({ error: `Mindestbestellwert: ${coupon.min_order.toFixed(2)} €` });
  const discount = coupon.discount_type === 'percent' ? (subtotal || 0) * coupon.discount_value / 100 : coupon.discount_value;
  res.json({ valid: true, discount_type: coupon.discount_type, discount_value: coupon.discount_value, discount, code: coupon.code });
});

module.exports = router;
