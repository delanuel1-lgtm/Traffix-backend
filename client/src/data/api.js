// ─────────────────────────────────────────────────────────────────
// PULSE ACCRA — API DATA LAYER
// ─────────────────────────────────────────────────────────────────
//
// TO CONNECT YOUR GOOGLE MAPS API:
//
// 1. Create a backend endpoint (Node.js / Python) that calls:
//    - Routes API or Distance Matrix API  →  route congestion %
//    - Roads API (speedLimits)            →  per-area congestion %
//    - Optional: Places API               →  area name autocomplete
//
// 2. Your backend should return JSON matching this shape:
//
// {
//   pct: 76,                        // citywide traffic % (0-100)
//   trend: "rising",                // "rising" | "falling" | "stable"
//   heavyDurationSec: 8100,         // seconds traffic has been >= 60%
//   areas: [
//     { name: "Kwame Nkrumah Circle", pct: 88 },
//     { name: "Tema Station",         pct: 82 },
//     ...
//   ],
//   routes: [
//     { from: "East Legon", to: "CBD",    pct: 84, duration: 48 },
//     { from: "Adenta",     to: "Madina", pct: 79, duration: 32 },
//     ...
//   ],
//   timeline: [
//     { pct: 14, minuteOffset: 0  },   // first point = baseMinute
//     { pct: 47, minuteOffset: 35 },
//     ...                              // add a point every 5-10 min
//   ],
//   baseMinute: 360,        // start of timeline (360 = 6:00 AM)
//   peakPct: 88,            // highest pct seen today
//   startMinOffset: 40,     // minutes after baseMinute when heavy started
//   peakMinOffset: 150,     // minutes after baseMinute when peak occurred
// }
//
// 3. Replace the URL below with your backend endpoint:
//    const res = await fetch("https://your-api.com/traffic");
//
// 4. Remove the `return null` line.
//
// ─────────────────────────────────────────────────────────────────

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export async function fetchTrafficData() {
  const res = await fetch(`${API_BASE_URL}/api/traffic`);
  if (!res.ok) throw new Error("Server error");
  return res.json();
}