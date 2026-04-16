const express = require('express');
const { getDb } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'on_the_way', 'delivered', 'cancelled'];

// POST /api/orders - place order
router.post('/', authMiddleware, (req, res) => {
  const { restaurant_id, items, order_type, delivery_address, scheduled_at, special_instructions, coupon_code } = req.body;
  if (!restaurant_id || !items || !items.length) return res.status(400).json({ error: 'Restaurant und Artikel erforderlich' });

  const db = getDb();
  const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restaurant_id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant nicht gefunden' });
  if (!restaurant.is_open) return res.status(400).json({ error: 'Restaurant ist gerade geschlossen' });

  // Validate items and calculate total
  const itemsWithPrices = items.map(item => {
    const dbItem = db.prepare('SELECT * FROM menu_items WHERE id = ? AND restaurant_id = ?').get(item.id, restaurant_id);
    if (!dbItem) throw new Error(`Artikel ${item.id} nicht gefunden`);
    return { ...item, price: dbItem.price, name: dbItem.name };
  });

  const subtotal = itemsWithPrices.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (subtotal < restaurant.min_order) {
    return res.status(400).json({ error: `Mindestbestellwert: ${restaurant.min_order.toFixed(2)} €` });
  }

  // Apply coupon
  let discount = 0;
  if (coupon_code) {
    const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND (restaurant_id IS NULL OR restaurant_id = ?) AND used_count < max_uses AND (expires_at IS NULL OR expires_at > datetime(\'now\'))').get(coupon_code.toUpperCase(), restaurant_id);
    if (coupon && subtotal >= coupon.min_order) {
      if (coupon.discount_type === 'percent') discount = subtotal * (coupon.discount_value / 100);
      else discount = coupon.discount_value;
      db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?').run(coupon.id);
    }
  }

  const delivery_fee = order_type === 'delivery' ? restaurant.delivery_fee : 0;
  const service_fee = 0; // USP: keine Servicegebühr!
  const total = Math.max(0, subtotal - discount + delivery_fee + service_fee);
  const loyalty_points_earned = Math.floor(total);

  // Estimated delivery time
  const now = new Date();
  const estimatedMinutes = restaurant.delivery_time_min + Math.floor(Math.random() * (restaurant.delivery_time_max - restaurant.delivery_time_min));
  const estimated_delivery = new Date(now.getTime() + estimatedMinutes * 60000).toISOString();

  const id = uuidv4();
  db.prepare(`INSERT INTO orders (id, user_id, restaurant_id, status, order_type, items, subtotal, delivery_fee, service_fee, total, delivery_address, scheduled_at, estimated_delivery, special_instructions, loyalty_points_earned)
    VALUES (?,?,?,'confirmed',?,?,?,?,?,?,?,?,?,?,?)`).run(
    id, req.user.id, restaurant_id, order_type || 'delivery',
    JSON.stringify(itemsWithPrices), subtotal, delivery_fee, service_fee, total,
    delivery_address ? JSON.stringify(delivery_address) : null,
    scheduled_at || null, estimated_delivery, special_instructions || null, loyalty_points_earned
  );

  // Update loyalty points
  db.prepare('UPDATE users SET loyalty_points = loyalty_points + ? WHERE id = ?').run(loyalty_points_earned, req.user.id);
  db.prepare(`INSERT INTO loyalty_transactions (id, user_id, order_id, points_delta, reason) VALUES (?,?,?,?,'Bestellbonus')`).run(uuidv4(), req.user.id, id, loyalty_points_earned);

  // Simulate status progression (in production: real driver/kitchen system)
  setTimeout(() => simulateOrderProgress(id), 30000);

  res.json({
    id, status: 'confirmed', total, subtotal, delivery_fee, service_fee, discount,
    loyalty_points_earned, estimated_delivery, items: itemsWithPrices
  });
});

function simulateOrderProgress(orderId) {
  const db = getDb();
  const statuses = ['preparing', 'ready', 'picked_up', 'on_the_way', 'delivered'];
  let i = 0;
  const advance = () => {
    if (i >= statuses.length) return;
    const order = db.prepare('SELECT status FROM orders WHERE id = ?').get(orderId);
    if (!order || order.status === 'cancelled') return;
    db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(statuses[i], orderId);
    i++;
    if (i < statuses.length) setTimeout(advance, 60000 + Math.random() * 30000);
  };
  advance();
}

// GET /api/orders - order history
router.get('/', authMiddleware, (req, res) => {
  const db = getDb();
  const orders = db.prepare(`
    SELECT o.*, r.name as restaurant_name, r.image_url as restaurant_image
    FROM orders o JOIN restaurants r ON o.restaurant_id = r.id
    WHERE o.user_id = ? ORDER BY o.created_at DESC LIMIT 20
  `).all(req.user.id);
  res.json(orders.map(o => ({ ...o, items: JSON.parse(o.items), delivery_address: o.delivery_address ? JSON.parse(o.delivery_address) : null })));
});

// GET /api/orders/:id
router.get('/:id', authMiddleware, (req, res) => {
  const db = getDb();
  const order = db.prepare(`
    SELECT o.*, r.name as restaurant_name, r.image_url as restaurant_image, r.phone as restaurant_phone, r.address as restaurant_address
    FROM orders o JOIN restaurants r ON o.restaurant_id = r.id
    WHERE o.id = ? AND o.user_id = ?
  `).get(req.params.id, req.user.id);
  if (!order) return res.status(404).json({ error: 'Bestellung nicht gefunden' });
  res.json({ ...order, items: JSON.parse(order.items), delivery_address: order.delivery_address ? JSON.parse(order.delivery_address) : null });
});

// POST /api/orders/:id/cancel
router.post('/:id/cancel', authMiddleware, (req, res) => {
  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!order) return res.status(404).json({ error: 'Bestellung nicht gefunden' });
  if (!['pending', 'confirmed'].includes(order.status)) return res.status(400).json({ error: 'Bestellung kann nicht mehr storniert werden' });
  db.prepare("UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?").run(req.params.id);
  // Refund loyalty points
  if (order.loyalty_points_earned > 0) {
    db.prepare('UPDATE users SET loyalty_points = loyalty_points - ? WHERE id = ?').run(order.loyalty_points_earned, req.user.id);
    db.prepare(`INSERT INTO loyalty_transactions (id, user_id, order_id, points_delta, reason) VALUES (?,?,?,?,'Stornierung')`).run(uuidv4(), req.user.id, req.params.id, -order.loyalty_points_earned);
  }
  res.json({ success: true });
});

// ---- GROUP ORDERS ----

// POST /api/orders/group/create
router.post('/group/create', authMiddleware, (req, res) => {
  const { restaurant_id, delivery_address, scheduled_at } = req.body;
  const db = getDb();
  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  const id = uuidv4();
  const expires_at = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 min
  db.prepare('INSERT INTO group_orders (id, restaurant_id, creator_id, code, delivery_address, scheduled_at, expires_at) VALUES (?,?,?,?,?,?,?)').run(id, restaurant_id, req.user.id, code, delivery_address ? JSON.stringify(delivery_address) : null, scheduled_at || null, expires_at);
  res.json({ id, code, expires_at });
});

// GET /api/orders/group/:code
router.get('/group/:code', authMiddleware, (req, res) => {
  const db = getDb();
  const group = db.prepare(`
    SELECT g.*, r.name as restaurant_name, r.image_url as restaurant_image, u.name as creator_name
    FROM group_orders g
    JOIN restaurants r ON g.restaurant_id = r.id
    JOIN users u ON g.creator_id = u.id
    WHERE g.code = ?
  `).get(req.params.code.toUpperCase());
  if (!group) return res.status(404).json({ error: 'Gruppenbestellung nicht gefunden' });
  const participants = db.prepare('SELECT * FROM group_order_items WHERE group_order_id = ?').all(group.id);
  res.json({ ...group, participants: participants.map(p => ({ ...p, items: JSON.parse(p.items) })) });
});

// POST /api/orders/group/:id/join
router.post('/group/:id/join', authMiddleware, (req, res) => {
  const { items } = req.body;
  const db = getDb();
  const group = db.prepare('SELECT * FROM group_orders WHERE id = ? AND status = ? AND expires_at > datetime(\'now\')').get(req.params.id, 'open');
  if (!group) return res.status(404).json({ error: 'Gruppe nicht gefunden oder abgelaufen' });
  const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const existingEntry = db.prepare('SELECT id FROM group_order_items WHERE group_order_id = ? AND user_id = ?').get(group.id, req.user.id);
  if (existingEntry) {
    db.prepare('UPDATE group_order_items SET items = ?, subtotal = ? WHERE id = ?').run(JSON.stringify(items), subtotal, existingEntry.id);
  } else {
    db.prepare('INSERT INTO group_order_items (id, group_order_id, user_id, user_name, items, subtotal) VALUES (?,?,?,?,?,?)').run(uuidv4(), group.id, req.user.id, user.name, JSON.stringify(items), subtotal);
  }
  res.json({ success: true, subtotal });
});

// POST /api/orders/group/:id/checkout - creator finalizes
router.post('/group/:id/checkout', authMiddleware, (req, res) => {
  const db = getDb();
  const group = db.prepare('SELECT * FROM group_orders WHERE id = ? AND creator_id = ?').get(req.params.id, req.user.id);
  if (!group) return res.status(403).json({ error: 'Nicht berechtigt' });
  const participants = db.prepare('SELECT * FROM group_order_items WHERE group_order_id = ?').all(group.id);
  if (!participants.length) return res.status(400).json({ error: 'Keine Teilnehmer' });

  // Create individual orders for each participant
  const orderIds = [];
  participants.forEach(p => {
    const items = JSON.parse(p.items);
    const orderId = uuidv4();
    db.prepare(`INSERT INTO orders (id, user_id, restaurant_id, status, order_type, items, subtotal, delivery_fee, service_fee, total, delivery_address, loyalty_points_earned)
      VALUES (?,?,?,'confirmed','delivery',?,?,0,0,?,?,?)`).run(
      orderId, p.user_id, group.restaurant_id, p.items, p.subtotal, p.subtotal,
      group.delivery_address, Math.floor(p.subtotal)
    );
    db.prepare('UPDATE users SET loyalty_points = loyalty_points + ? WHERE id = ?').run(Math.floor(p.subtotal), p.user_id);
    orderIds.push(orderId);
  });

  db.prepare("UPDATE group_orders SET status = 'completed' WHERE id = ?").run(group.id);
  res.json({ success: true, order_count: orderIds.length });
});

module.exports = router;
