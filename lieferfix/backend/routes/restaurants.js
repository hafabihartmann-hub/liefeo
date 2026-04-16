const express = require('express');
const { getDb } = require('../db/database');
const { authMiddleware, optionalAuth } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// GET /api/restaurants - list with filters
router.get('/', optionalAuth, (req, res) => {
  const db = getDb();
  const { category, search, city, open_only, sort, limit = 20, offset = 0 } = req.query;

  let query = 'SELECT r.* FROM restaurants r WHERE 1=1';
  const params = [];

  if (category && category !== 'Alle') { query += ' AND r.category = ?'; params.push(category); }
  if (city) { query += ' AND r.city = ?'; params.push(city); }
  if (open_only === '1') { query += ' AND r.is_open = 1'; }
  if (search) {
    query += ' AND (r.name LIKE ? OR r.description LIKE ? OR r.cuisine_tags LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s);
  }

  if (sort === 'rating') query += ' ORDER BY r.rating DESC, r.rating_count DESC';
  else if (sort === 'delivery_time') query += ' ORDER BY r.delivery_time_min ASC';
  else if (sort === 'min_order') query += ' ORDER BY r.min_order ASC';
  else query += ' ORDER BY r.premium_plan DESC, r.rating DESC';

  query += ' LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const restaurants = db.prepare(query).all(...params);

  // Add is_favorite if user is authenticated
  const result = restaurants.map(r => {
    let is_favorite = false;
    if (req.user) {
      const fav = db.prepare('SELECT 1 FROM favorites WHERE user_id = ? AND restaurant_id = ?').get(req.user.id, r.id);
      is_favorite = !!fav;
    }
    return { ...r, cuisine_tags: JSON.parse(r.cuisine_tags || '[]'), is_favorite };
  });

  res.json(result);
});

// GET /api/restaurants/categories
router.get('/categories', (req, res) => {
  const db = getDb();
  const cats = db.prepare('SELECT DISTINCT category FROM restaurants ORDER BY category').all();
  res.json(['Alle', ...cats.map(c => c.category)]);
});

// GET /api/restaurants/:id
router.get('/:id', optionalAuth, (req, res) => {
  const db = getDb();
  const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(req.params.id);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant nicht gefunden' });

  const categories = db.prepare('SELECT * FROM menu_categories WHERE restaurant_id = ? ORDER BY sort_order').all(req.params.id);
  const items = db.prepare('SELECT * FROM menu_items WHERE restaurant_id = ? AND is_available = 1 ORDER BY is_popular DESC, sort_order').all(req.params.id);
  const hours = db.prepare('SELECT * FROM opening_hours WHERE restaurant_id = ? ORDER BY day_of_week').all(req.params.id);
  const reviews = db.prepare(`
    SELECT r.*, u.name as user_name, u.avatar_url as user_avatar
    FROM reviews r JOIN users u ON r.user_id = u.id
    WHERE r.restaurant_id = ? ORDER BY r.created_at DESC LIMIT 10
  `).all(req.params.id);

  let is_favorite = false;
  if (req.user) {
    const fav = db.prepare('SELECT 1 FROM favorites WHERE user_id = ? AND restaurant_id = ?').get(req.user.id, req.params.id);
    is_favorite = !!fav;
  }

  const menu = categories.map(cat => ({
    ...cat,
    items: items.filter(i => i.category_id === cat.id).map(i => ({
      ...i,
      allergens: JSON.parse(i.allergens || '[]'),
      nutritional_info: JSON.parse(i.nutritional_info || '{}'),
    }))
  }));

  res.json({
    ...restaurant,
    cuisine_tags: JSON.parse(restaurant.cuisine_tags || '[]'),
    menu,
    opening_hours: hours,
    reviews,
    is_favorite,
  });
});

// POST /api/restaurants/:id/favorite
router.post('/:id/favorite', authMiddleware, (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT 1 FROM favorites WHERE user_id = ? AND restaurant_id = ?').get(req.user.id, req.params.id);
  if (existing) {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND restaurant_id = ?').run(req.user.id, req.params.id);
    res.json({ is_favorite: false });
  } else {
    db.prepare('INSERT INTO favorites (user_id, restaurant_id) VALUES (?,?)').run(req.user.id, req.params.id);
    res.json({ is_favorite: true });
  }
});

// GET /api/restaurants/user/favorites
router.get('/user/favorites', authMiddleware, (req, res) => {
  const db = getDb();
  const favs = db.prepare(`
    SELECT r.* FROM restaurants r
    JOIN favorites f ON f.restaurant_id = r.id
    WHERE f.user_id = ? ORDER BY f.created_at DESC
  `).all(req.user.id);
  res.json(favs.map(r => ({ ...r, cuisine_tags: JSON.parse(r.cuisine_tags || '[]'), is_favorite: true })));
});

// POST /api/restaurants/:id/reviews
router.post('/:id/reviews', authMiddleware, (req, res) => {
  const { rating, comment, order_id } = req.body;
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Bewertung 1-5 erforderlich' });
  const db = getDb();
  // Verify purchase
  if (order_id) {
    const order = db.prepare('SELECT id FROM orders WHERE id = ? AND user_id = ? AND restaurant_id = ? AND status = ?').get(order_id, req.user.id, req.params.id, 'delivered');
    if (!order) return res.status(403).json({ error: 'Nur nach einer Bestellung möglich' });
  }
  const id = uuidv4();
  db.prepare('INSERT INTO reviews (id, restaurant_id, user_id, order_id, rating, comment) VALUES (?,?,?,?,?,?)').run(id, req.params.id, req.user.id, order_id || null, rating, comment || null);
  // Update restaurant rating
  const stats = db.prepare('SELECT AVG(rating) as avg, COUNT(*) as cnt FROM reviews WHERE restaurant_id = ?').get(req.params.id);
  db.prepare('UPDATE restaurants SET rating = ?, rating_count = ? WHERE id = ?').run(Math.round(stats.avg * 10) / 10, stats.cnt, req.params.id);
  res.json({ success: true, id });
});

module.exports = router;
