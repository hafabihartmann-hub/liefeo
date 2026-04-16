const { getDb } = require('./database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

async function seed() {
  const db = getDb();

  console.log('🌱 Seeding database...');

  // Clear existing data
  db.exec(`
    DELETE FROM reviews; DELETE FROM reservations; DELETE FROM group_order_items;
    DELETE FROM group_orders; DELETE FROM orders; DELETE FROM favorites;
    DELETE FROM menu_items; DELETE FROM menu_categories; DELETE FROM opening_hours;
    DELETE FROM restaurants; DELETE FROM addresses; DELETE FROM users;
    DELETE FROM coupons;
  `);

  // Users
  const passwordHash = await bcrypt.hash('test1234', 10);

  const users = [
    { id: uuidv4(), email: 'demo@lieferfix.de', name: 'Max Mustermann', phone: '+49 151 12345678', role: 'customer', loyalty_points: 450 },
    { id: uuidv4(), email: 'owner@pizzaroma.de', name: 'Luigi Romano', phone: '+49 89 112233', role: 'restaurant_owner', loyalty_points: 0 },
    { id: uuidv4(), email: 'owner@saigon.de', name: 'Linh Nguyen', phone: '+49 89 445566', role: 'restaurant_owner', loyalty_points: 0 },
    { id: uuidv4(), email: 'owner@burgerjoint.de', name: 'Tom Fischer', phone: '+49 89 778899', role: 'restaurant_owner', loyalty_points: 0 },
    { id: uuidv4(), email: 'driver1@lieferfix.de', name: 'Ali Yilmaz', phone: '+49 160 9876543', role: 'driver', loyalty_points: 0 },
  ];

  const insertUser = db.prepare(`INSERT INTO users (id, email, password_hash, name, phone, role, loyalty_points) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  users.forEach(u => insertUser.run(u.id, u.email, passwordHash, u.name, u.phone, u.role, u.loyalty_points));

  // Addresses for demo user
  const insertAddr = db.prepare(`INSERT INTO addresses (id, user_id, label, street, city, zip, lat, lng, is_default) VALUES (?,?,?,?,?,?,?,?,?)`);
  insertAddr.run(uuidv4(), users[0].id, 'Zuhause', 'Marienplatz 1', 'München', '80331', 48.1373, 11.5754, 1);
  insertAddr.run(uuidv4(), users[0].id, 'Büro', 'Maximilianstraße 15', 'München', '80539', 48.1396, 11.5824, 0);

  // Restaurants
  const restaurants = [
    {
      id: uuidv4(), owner_id: users[1].id,
      name: 'Pizza Roma', description: 'Authentische neapolitanische Pizza, seit 1987 in München. Holzofenpizza nach Originalrezept.',
      category: 'Italienisch', cuisine_tags: JSON.stringify(['Pizza', 'Pasta', 'Italienisch']),
      address: 'Schwabing, Leopoldstraße 45', city: 'München', zip: '80802', lat: 48.1631, lng: 11.5820,
      image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', cover_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
      rating: 4.7, rating_count: 312, delivery_time_min: 25, delivery_time_max: 40, min_order: 12.0, delivery_fee: 0,
      is_open: 1, has_delivery: 1, has_pickup: 1, has_dine_in: 1, is_eco_certified: 1, premium_plan: 1
    },
    {
      id: uuidv4(), owner_id: users[2].id,
      name: 'Saigon Kitchen', description: 'Frische vietnamesische Küche mit authentischen Rezepten aus Hanoi und Saigon.',
      category: 'Asiatisch', cuisine_tags: JSON.stringify(['Vietnamesisch', 'Asiatisch', 'Pho', 'Banh Mi']),
      address: 'Au-Haidhausen, Rosenheimer Str. 12', city: 'München', zip: '81669', lat: 48.1283, lng: 11.5912,
      image_url: 'https://images.unsplash.com/photo-1551326844-4df70f78d0e9?w=400', cover_url: 'https://images.unsplash.com/photo-1540914124281-342587941389?w=800',
      rating: 4.5, rating_count: 187, delivery_time_min: 30, delivery_time_max: 50, min_order: 15.0, delivery_fee: 1.5,
      is_open: 1, has_delivery: 1, has_pickup: 1, has_dine_in: 0, is_eco_certified: 0, premium_plan: 0
    },
    {
      id: uuidv4(), owner_id: users[3].id,
      name: 'Burger Joint', description: 'Handgemachte Smash Burger mit 100% deutschem Rindfleisch und frischen Zutaten.',
      category: 'Burger', cuisine_tags: JSON.stringify(['Burger', 'Amerikanisch', 'Fastfood']),
      address: 'Maxvorstadt, Amalienstraße 63', city: 'München', zip: '80799', lat: 48.1504, lng: 11.5725,
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', cover_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800',
      rating: 4.8, rating_count: 524, delivery_time_min: 20, delivery_time_max: 35, min_order: 10.0, delivery_fee: 0,
      is_open: 1, has_delivery: 1, has_pickup: 1, has_dine_in: 1, is_eco_certified: 0, premium_plan: 1
    },
    {
      id: uuidv4(), owner_id: users[1].id,
      name: 'Sushi Matsuri', description: 'Premium Sushi & Ramen von unserem japanischen Küchenchef. Täglich frischer Fisch.',
      category: 'Japanisch', cuisine_tags: JSON.stringify(['Sushi', 'Ramen', 'Japanisch']),
      address: 'Altstadt, Sendlinger Str. 29', city: 'München', zip: '80331', lat: 48.1349, lng: 11.5671,
      image_url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400', cover_url: 'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=800',
      rating: 4.6, rating_count: 241, delivery_time_min: 35, delivery_time_max: 55, min_order: 20.0, delivery_fee: 2.0,
      is_open: 1, has_delivery: 1, has_pickup: 1, has_dine_in: 1, is_eco_certified: 1, premium_plan: 0
    },
    {
      id: uuidv4(), owner_id: users[2].id,
      name: 'Döner König', description: 'Der beste Döner Münchens — frisches Fleisch vom Spieß, hausgemachte Soßen.',
      category: 'Türkisch', cuisine_tags: JSON.stringify(['Döner', 'Türkisch', 'Falafel']),
      address: 'Neuhausen, Rotkreuzplatz 8', city: 'München', zip: '80636', lat: 48.1549, lng: 11.5398,
      image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400', cover_url: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=800',
      rating: 4.4, rating_count: 892, delivery_time_min: 15, delivery_time_max: 30, min_order: 8.0, delivery_fee: 0,
      is_open: 1, has_delivery: 1, has_pickup: 1, has_dine_in: 0, is_eco_certified: 0, premium_plan: 0
    },
    {
      id: uuidv4(), owner_id: users[3].id,
      name: 'Green Bowl', description: 'Gesunde Bowls, Salate und Smoothies. 100% bio, 100% lecker.',
      category: 'Gesund', cuisine_tags: JSON.stringify(['Vegan', 'Vegetarisch', 'Bowls', 'Bio']),
      address: 'Schwabing, Türkenstraße 18', city: 'München', zip: '80333', lat: 48.1528, lng: 11.5779,
      image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400', cover_url: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800',
      rating: 4.3, rating_count: 156, delivery_time_min: 20, delivery_time_max: 35, min_order: 14.0, delivery_fee: 1.0,
      is_open: 0, has_delivery: 1, has_pickup: 1, has_dine_in: 1, is_eco_certified: 1, premium_plan: 0
    },
  ];

  const insertRest = db.prepare(`INSERT INTO restaurants (id, owner_id, name, description, category, cuisine_tags, address, city, zip, lat, lng, image_url, cover_url, rating, rating_count, delivery_time_min, delivery_time_max, min_order, delivery_fee, is_open, has_delivery, has_pickup, has_dine_in, is_eco_certified, premium_plan, commission_rate) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0.01)`);
  restaurants.forEach(r => insertRest.run(r.id, r.owner_id, r.name, r.description, r.category, r.cuisine_tags, r.address, r.city, r.zip, r.lat, r.lng, r.image_url, r.cover_url, r.rating, r.rating_count, r.delivery_time_min, r.delivery_time_max, r.min_order, r.delivery_fee, r.is_open, r.has_delivery, r.has_pickup, r.has_dine_in, r.is_eco_certified, r.premium_plan));

  // Menu for Pizza Roma
  const pizzaId = restaurants[0].id;
  const cats = [
    { id: uuidv4(), restaurant_id: pizzaId, name: 'Pizza', sort_order: 0 },
    { id: uuidv4(), restaurant_id: pizzaId, name: 'Pasta', sort_order: 1 },
    { id: uuidv4(), restaurant_id: pizzaId, name: 'Vorspeisen', sort_order: 2 },
    { id: uuidv4(), restaurant_id: pizzaId, name: 'Desserts', sort_order: 3 },
  ];
  const insertCat = db.prepare(`INSERT INTO menu_categories (id, restaurant_id, name, sort_order) VALUES (?,?,?,?)`);
  cats.forEach(c => insertCat.run(c.id, c.restaurant_id, c.name, c.sort_order));

  const insertItem = db.prepare(`INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, allergens, is_available, is_popular, is_vegan, is_vegetarian, prep_time_minutes) VALUES (?,?,?,?,?,?,?,1,?,?,?,?)`);

  // Pizza items
  insertItem.run(uuidv4(), pizzaId, cats[0].id, 'Margherita', 'San Marzano Tomaten, Büffelmozzarella, Basilikum', 11.90, JSON.stringify(['Gluten', 'Laktose']), 1, 0, 1, 10);
  insertItem.run(uuidv4(), pizzaId, cats[0].id, 'Diavola', 'Tomaten, Mozzarella, scharfe Salami, Peperoncini', 13.90, JSON.stringify(['Gluten', 'Laktose']), 1, 0, 0, 10);
  insertItem.run(uuidv4(), pizzaId, cats[0].id, 'Quattro Stagioni', 'Tomaten, Mozzarella, Schinken, Pilze, Artischocken, Oliven', 14.90, JSON.stringify(['Gluten', 'Laktose']), 1, 0, 0, 12);
  insertItem.run(uuidv4(), pizzaId, cats[0].id, 'Tartufo', 'Trüffelcreme, Mozzarella, Parmigiano, frische Trüffel', 18.90, JSON.stringify(['Gluten', 'Laktose']), 1, 0, 1, 12);
  // Pasta items
  insertItem.run(uuidv4(), pizzaId, cats[1].id, 'Spaghetti Carbonara', 'Spaghetti, Guanciale, Pecorino, Eigelb, schwarzer Pfeffer', 13.50, JSON.stringify(['Gluten', 'Laktose', 'Eier']), 1, 0, 0, 15);
  insertItem.run(uuidv4(), pizzaId, cats[1].id, 'Penne Arrabbiata', 'Penne, Tomaten, Knoblauch, Peperoncini, Basilikum', 11.90, JSON.stringify(['Gluten']), 1, 0, 1, 12);
  insertItem.run(uuidv4(), pizzaId, cats[1].id, 'Tagliatelle al Ragù', 'Hausgemachte Tagliatelle, langsam gekochtes Rindfleisch-Ragù', 15.90, JSON.stringify(['Gluten', 'Laktose']), 1, 0, 0, 18);
  // Vorspeisen
  insertItem.run(uuidv4(), pizzaId, cats[2].id, 'Bruschetta al Pomodoro', 'Geröstetes Brot, frische Tomaten, Basilikum, Olivenöl', 6.90, JSON.stringify(['Gluten']), 1, 0, 1, 5);
  insertItem.run(uuidv4(), pizzaId, cats[2].id, 'Caprese', 'Büffelmozzarella, Tomaten, Basilikum, Olivenöl extra vergine', 9.90, JSON.stringify(['Laktose']), 1, 0, 1, 5);
  // Desserts
  insertItem.run(uuidv4(), pizzaId, cats[3].id, 'Tiramisù', 'Klassisches Tiramisù nach Hausrezept', 6.50, JSON.stringify(['Gluten', 'Laktose', 'Eier']), 1, 0, 1, 5);
  insertItem.run(uuidv4(), pizzaId, cats[3].id, 'Panna Cotta', 'Mit Waldbeer-Coulis', 5.90, JSON.stringify(['Laktose']), 1, 0, 1, 5);

  // Menu for Burger Joint
  const burgerId = restaurants[2].id;
  const burgerCats = [
    { id: uuidv4(), restaurant_id: burgerId, name: 'Burger', sort_order: 0 },
    { id: uuidv4(), restaurant_id: burgerId, name: 'Sides', sort_order: 1 },
    { id: uuidv4(), restaurant_id: burgerId, name: 'Drinks', sort_order: 2 },
  ];
  burgerCats.forEach(c => insertCat.run(c.id, c.restaurant_id, c.name, c.sort_order));
  insertItem.run(uuidv4(), burgerId, burgerCats[0].id, 'Classic Smash', 'Doppelt gesmashtes Rindfleisch, American Cheese, Pickles, Senfmayo', 10.90, JSON.stringify(['Gluten', 'Laktose']), 1, 0, 0, 8);
  insertItem.run(uuidv4(), burgerId, burgerCats[0].id, 'Bacon BBQ', 'Rindfleisch, Cheddar, knuspriger Bacon, Zwiebelringe, BBQ-Sauce', 13.90, JSON.stringify(['Gluten', 'Laktose']), 1, 0, 0, 10);
  insertItem.run(uuidv4(), burgerId, burgerCats[0].id, 'Mushroom Swiss', 'Rindfleisch, Schweizer Käse, sautierte Pilze, Trüffelmayo', 14.90, JSON.stringify(['Gluten', 'Laktose']), 1, 0, 0, 10);
  insertItem.run(uuidv4(), burgerId, burgerCats[0].id, 'Veggie Smash', 'Schwarzbohnen-Patty, Avocado, Tomate, Chipotle-Sauce', 12.90, JSON.stringify(['Gluten']), 1, 0, 1, 10);
  insertItem.run(uuidv4(), burgerId, burgerCats[1].id, 'Pommes Frites', 'Knusprig frittiert, Meersalz', 3.90, JSON.stringify([]), 1, 0, 1, 5);
  insertItem.run(uuidv4(), burgerId, burgerCats[1].id, 'Sweet Potato Fries', 'Süßkartoffel-Frites, Aioli', 4.90, JSON.stringify([]), 1, 0, 1, 5);
  insertItem.run(uuidv4(), burgerId, burgerCats[1].id, 'Onion Rings', 'Panierte Zwiebelringe, Ranch-Sauce', 4.50, JSON.stringify(['Gluten']), 1, 0, 1, 5);
  insertItem.run(uuidv4(), burgerId, burgerCats[2].id, 'Cola / Fanta / Sprite', '0,5L', 3.20, JSON.stringify([]), 1, 0, 1, 1);
  insertItem.run(uuidv4(), burgerId, burgerCats[2].id, 'Milkshake', 'Vanille, Schokolade oder Erdbeere — 0,4L', 5.90, JSON.stringify(['Laktose']), 1, 0, 1, 5);

  // Menu for Saigon Kitchen
  const saigonId = restaurants[1].id;
  const saigonCats = [
    { id: uuidv4(), restaurant_id: saigonId, name: 'Pho & Suppen', sort_order: 0 },
    { id: uuidv4(), restaurant_id: saigonId, name: 'Banh Mi', sort_order: 1 },
    { id: uuidv4(), restaurant_id: saigonId, name: 'Reisgerichte', sort_order: 2 },
  ];
  saigonCats.forEach(c => insertCat.run(c.id, c.restaurant_id, c.name, c.sort_order));
  insertItem.run(uuidv4(), saigonId, saigonCats[0].id, 'Phở Bò', 'Rindfleisch-Pho mit Reisnudeln, Koriander, Bohnenkeim, Zitrone', 12.90, JSON.stringify([]), 1, 0, 0, 15);
  insertItem.run(uuidv4(), saigonId, saigonCats[0].id, 'Phở Gà', 'Hühner-Pho, aromatische Brühe, Ingwer, Frühlingszwiebeln', 11.90, JSON.stringify([]), 1, 0, 0, 15);
  insertItem.run(uuidv4(), saigonId, saigonCats[1].id, 'Bánh Mì Thịt Nướng', 'Gegrilltes Schweinefleisch, eingelegtes Gemüse, Koriander, Chili', 8.90, JSON.stringify(['Gluten']), 1, 0, 0, 8);
  insertItem.run(uuidv4(), saigonId, saigonCats[1].id, 'Bánh Mì Chay', 'Gebratener Tofu, Pilze, eingelegtes Gemüse — vegan', 7.90, JSON.stringify(['Gluten']), 1, 0, 1, 8);
  insertItem.run(uuidv4(), saigonId, saigonCats[2].id, 'Cơm Tấm', 'Gebrochener Reis, Schweinekotelett, Spiegelei, Gurkensalat', 13.90, JSON.stringify(['Eier']), 1, 0, 0, 12);

  // Opening hours for all restaurants (Mo-So)
  const insertHours = db.prepare(`INSERT INTO opening_hours (id, restaurant_id, day_of_week, open_time, close_time) VALUES (?,?,?,?,?)`);
  restaurants.forEach(r => {
    for (let day = 0; day <= 6; day++) {
      const closed = (r.id === restaurants[5].id && day === 0); // Green Bowl closed Sunday
      if (!closed) insertHours.run(uuidv4(), r.id, day, day >= 5 ? '11:00' : '11:30', '22:30');
    }
  });

  // Reviews
  const insertReview = db.prepare(`INSERT INTO reviews (id, restaurant_id, user_id, rating, comment, is_verified, created_at) VALUES (?,?,?,?,?,1,datetime('now', '-? days'))`);
  const reviewData = [
    [pizzaId, 5, 'Absolut beste Pizza in München! Der Teig ist perfekt, genau wie in Neapel.', 2],
    [pizzaId, 4, 'Sehr lecker, aber die Lieferung hat etwas länger gedauert als angegeben.', 5],
    [burgerId, 5, 'Der Classic Smash ist ein Meisterwerk. Komme jetzt jede Woche!', 1],
    [burgerId, 5, 'Bestes Burger-Erlebnis in ganz München, kein Vergleich zu anderen Apps!', 3],
  ];
  reviewData.forEach(([rid, rating, comment, days]) => {
    db.prepare(`INSERT INTO reviews (id, restaurant_id, user_id, rating, comment, is_verified, created_at) VALUES (?,?,?,?,?,1,datetime('now', '-${days} days'))`).run(uuidv4(), rid, users[0].id, rating, comment);
  });

  // Favorites
  db.prepare(`INSERT INTO favorites (user_id, restaurant_id, created_at) VALUES (?,?,datetime('now'))`).run(users[0].id, pizzaId);
  db.prepare(`INSERT INTO favorites (user_id, restaurant_id, created_at) VALUES (?,?,datetime('now'))`).run(users[0].id, burgerId);

  // Sample order history
  const orderId = uuidv4();
  const orderItems = JSON.stringify([
    { id: 'item1', name: 'Margherita', price: 11.90, quantity: 2 },
    { id: 'item2', name: 'Tiramisù', price: 6.50, quantity: 1 },
  ]);
  db.prepare(`INSERT INTO orders (id, user_id, restaurant_id, status, order_type, items, subtotal, delivery_fee, service_fee, total, loyalty_points_earned, created_at, updated_at) VALUES (?,?,?,'delivered','delivery',?,30.30,0,0,30.30,30,datetime('now','-3 days'),datetime('now','-3 days'))`).run(orderId, users[0].id, pizzaId, orderItems);

  // Loyalty for that order
  db.prepare(`INSERT INTO loyalty_transactions (id, user_id, order_id, points_delta, reason, created_at) VALUES (?,?,?,30,'Bestellung #1',datetime('now','-3 days'))`).run(uuidv4(), users[0].id, orderId);

  // Coupons
  db.prepare(`INSERT INTO coupons (id, code, discount_type, discount_value, min_order, max_uses, expires_at) VALUES (?,?,?,?,?,?,datetime('now','+30 days'))`).run(uuidv4(), 'WILLKOMMEN10', 'percent', 10, 15, 500);
  db.prepare(`INSERT INTO coupons (id, code, discount_type, discount_value, min_order, max_uses, expires_at) VALUES (?,?,?,?,?,?,datetime('now','+14 days'))`).run(uuidv4(), 'FREI5', 'fixed', 5, 20, 200);

  console.log('✅ Database seeded successfully!');
  console.log('📧 Demo Login: demo@lieferfix.de / test1234');
  console.log(`🍕 ${restaurants.length} Restaurants, Menüs, Reviews & Orders erstellt`);
}

seed().catch(console.error);
