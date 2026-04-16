# 🚀 LieferFix — Lieferando-Konkurrenz App

Eine vollständige Food-Delivery App mit React Native (Expo) + Node.js/SQLite Backend.

## 📱 Features

| Feature | Details |
|---|---|
| **0% Servicegebühr** | Endkunde zahlt nichts, Restaurant nur 1% |
| **Tischreservierung** | Datum/Zeit-Picker, Bestätigungscode |
| **Sammelbestellung** | Gruppen-Code, mehrere Teilnehmer, gemeinsame Lieferung |
| **Live Order-Tracking** | Echtzeit-Statusupdates mit Timeline |
| **Treuepunkte** | Punkte sammeln & Prämien einlösen |
| **Gutscheincodes** | WILLKOMMEN10, FREI5 bereits inklusive |
| **Geplante Lieferung** | "Liefere um 18:30 Uhr" |
| **Verifizierte Bewertungen** | Nur nach echter Bestellung möglich |
| **Favoriten** | Restaurants merken |
| **Multisprache-ready** | Deutsche UI komplett |

---

## 🛠️ Setup

### Schritt 1 — Backend starten

```bash
cd backend
npm install
npm run seed    # Datenbank befüllen (Münchner Restaurants, Demo-User)
npm start       # Server startet auf Port 3001
```

**Demo-Login:** `demo@lieferfix.de` / `test1234`

### Schritt 2 — App starten

```bash
cd app
npm install
npm start       # Expo Dev Server startet
```

Dann im Terminal **`a`** drücken → öffnet Android Emulator  
Oder **Expo Go App** auf dem Handy → QR-Code scannen

### ⚠️ Wichtig: Backend-URL anpassen

In `app/src/services/api.js` Zeile 5:

| Situation | URL |
|---|---|
| Android Emulator | `http://10.0.2.2:3001/api` (Standard) |
| Echtes Android-Gerät | `http://DEINE_LOCAL_IP:3001/api` |
| iOS Simulator | `http://localhost:3001/api` |

Deine lokale IP findest du mit: `ipconfig` (Windows) oder `ifconfig` (Mac/Linux)

---

## 📦 Als APK bauen (Android)

### Option A: Expo Go (einfachste, zum Testen)
Einfach `npm start` und QR-Code mit der [Expo Go App](https://expo.dev/go) scannen.

### Option B: APK mit EAS Build (empfohlen für Distribution)

```bash
# EAS CLI installieren
npm install -g eas-cli

# Einloggen (kostenloses Expo-Konto)
eas login

# EAS konfigurieren
eas build:configure

# APK bauen (dauert ~5-10 Min auf Expo-Servern)
eas build --platform android --profile preview
```

Die fertige APK wird dir als Download-Link geliefert.

### Option C: Lokaler Build mit Android Studio

```bash
# Android-Ordner generieren
npx expo prebuild --platform android

# Öffne /android in Android Studio → Build → Generate APK
```

---

## 🗂️ Projektstruktur

```
lieferfix/
├── backend/
│   ├── server.js           # Express Server
│   ├── db/
│   │   ├── database.js     # SQLite Schema
│   │   └── seed.js         # Demo-Daten
│   ├── middleware/
│   │   └── auth.js         # JWT Auth
│   └── routes/
│       ├── auth.js         # Login, Register, Profil
│       ├── restaurants.js  # Restaurants, Menü, Bewertungen
│       ├── orders.js       # Bestellungen, Gruppenbestellungen
│       ├── reservations.js # Tischreservierungen
│       └── loyalty.js      # Punkte, Coupons
│
└── app/
    ├── app/                # Expo Router Pages
    │   ├── (tabs)/         # Bottom Navigation
    │   ├── restaurant/     # Restaurant-Detail
    │   ├── order-tracking/ # Live-Tracking
    │   ├── reserve/        # Tischreservierung
    │   └── auth/           # Login/Register
    └── src/
        ├── screens/        # Screen-Komponenten
        ├── components/     # UI-Komponenten
        ├── context/        # Auth & Cart Context
        ├── services/       # API-Service
        └── utils/          # Theme, Farben
```

---

## 🧪 Test-Daten

Nach `npm run seed` sind folgende Restaurants verfügbar:

| Restaurant | Kategorie | Besonderheit |
|---|---|---|
| Pizza Roma | Italienisch | Öko-zertifiziert, Premium |
| Saigon Kitchen | Vietnamesisch | Pho & Bánh Mì |
| Burger Joint | Burger | Höchste Bewertung (4.8⭐) |
| Sushi Matsuri | Japanisch | Öko-zertifiziert |
| Döner König | Türkisch | Meiste Bewertungen |
| Green Bowl | Vegan | Geschlossen (Testfall) |

**Gutscheincodes:**
- `WILLKOMMEN10` — 10% Rabatt ab 15€
- `FREI5` — 5€ Rabatt ab 20€

---

## 💡 Weiterentwicklung

Mögliche nächste Schritte:
- Push-Notifications (Expo Notifications)
- Google Maps Integration für echtes Live-Tracking
- Stripe/PayPal Zahlung
- Restaurant Owner Dashboard
- Admin Panel
- Multi-Stadt Unterstützung
