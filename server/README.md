# Pulse Accra — Backend Server

Node.js server that fetches real-time traffic data from TomTom
and serves it to the Pulse Accra frontend app.

---

## Setup (takes 2 minutes)

### 1. Install dependencies
```bash
npm install
```

### 2. Add your TomTom API key
```bash
cp .env.example .env
```
Open `.env` and replace `YOUR_TOMTOM_KEY_HERE` with your actual key.

### 3. Start the server
```bash
npm start
```

You'll see:
```
🟢  Pulse Accra server running on http://localhost:3000
    Traffic endpoint: http://localhost:3000/api/traffic
    Health check:     http://localhost:3000/api/health
```

---

## Connect the frontend

Open `pulse-accra/src/data/api.js` and change:

```js
export async function fetchTrafficData() {
  return null;
}
```

To:

```js
export async function fetchTrafficData() {
  const res = await fetch("http://localhost:3000/api/traffic");
  if (!res.ok) throw new Error("Server error");
  return res.json();
}
```

That's it. The app will now show live Accra traffic.

---

## API Response Shape

`GET /api/traffic` returns:

```json
{
  "pct": 76,
  "trend": "rising",
  "heavyDurationSec": 4200,
  "areas": [
    { "name": "Kwame Nkrumah Circle", "pct": 88 },
    ...
  ],
  "routes": [
    { "from": "East Legon", "to": "CBD", "pct": 84, "duration": 48 },
    ...
  ],
  "timeline": [
    { "pct": 32, "minuteOffset": 0 },
    { "pct": 45, "minuteOffset": 1 },
    ...
  ],
  "baseMinute": 360,
  "peakPct": 88,
  "peakMinOffset": 90,
  "startMinOffset": 40,
  "fetchedAt": "2025-04-24T08:30:00.000Z"
}
```

---

## Adding / Removing Areas

Open `accraConfig.js` and add to the `ACCRA_AREAS` array:

```js
{
  name: "Tema",
  lat: 5.6698,
  lng: -0.0166,
},
```

Coordinates = any busy road in that area (get from Google Maps).

---

## Files

```
pulse-accra-server/
├── server.js        ← Express server, caching, /api/traffic endpoint
├── tomtom.js        ← All TomTom API calls
├── trafficLogic.js  ← Formulas, trend, timeline, duration tracking
├── accraConfig.js   ← Areas + routes to track (edit this freely)
├── .env.example     ← Copy to .env and add your key
└── package.json
```
