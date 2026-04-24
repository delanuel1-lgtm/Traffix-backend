// ─────────────────────────────────────────────────────────────────
// MOCK TRAFFIC DATA — for testing when TomTom API is unavailable
// ─────────────────────────────────────────────────────────────────

const MOCK_AREAS = [
  { name: "Kwame Nkrumah Circle", basePct: 78 },
  { name: "Tema Station", basePct: 65 },
  { name: "Lapaz Junction", basePct: 72 },
  { name: "Adenta", basePct: 55 },
  { name: "Madina", basePct: 60 },
  { name: "Spintex Road", basePct: 68 },
  { name: "Kaneshie", basePct: 70 },
  { name: "East Legon", basePct: 62 },
  { name: "Airport Area", basePct: 48 },
  { name: "Accra CBD", basePct: 85 },
  { name: "Kasoa", basePct: 52 },
  { name: "Achimota", basePct: 58 },
];

const MOCK_ROUTES = [
  { from: "East Legon", to: "CBD", basePct: 84, duration: 48 },
  { from: "Adenta", to: "Madina", basePct: 79, duration: 32 },
  { from: "Spintex", to: "Airport", basePct: 71, duration: 35 },
  { from: "Kasoa", to: "Circle", basePct: 68, duration: 52 },
  { from: "Achimota", to: "CBD", basePct: 82, duration: 38 },
  { from: "Lapaz", to: "Kaneshie", basePct: 75, duration: 29 },
];

// Add realistic variance to simulate changing traffic
function addVariance(basePct, timeSinceStart) {
  const variation = Math.sin(timeSinceStart / 3000) * 8; // Wave pattern
  const noise = (Math.random() - 0.5) * 6; // Random noise
  return Math.round(Math.max(0, Math.min(100, basePct + variation + noise)));
}

function generateMockData() {
  const now = new Date();
  const timeSinceStart = now.getTime() % (24 * 60 * 60 * 1000); // Time within today

  // ── Generate areas with variance ──────────────────────────────
  const areas = MOCK_AREAS.map(area => ({
    name: area.name,
    pct: addVariance(area.basePct, timeSinceStart),
  }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 8); // Top 8 by congestion

  // ── Calculate citywide percentage ─────────────────────────────
  const citywidePct = Math.round(
    areas.reduce((sum, a) => sum + a.pct, 0) / areas.length
  );

  // ── Generate routes with variance ────────────────────────────
  const routes = MOCK_ROUTES.map(route => ({
    from: route.from,
    to: route.to,
    pct: addVariance(route.basePct, timeSinceStart),
    duration: Math.round(route.duration * (1 + (citywidePct - 50) / 100)),
  }));

  // ── Generate timeline (historical data for today) ───────────
  const timeline = [];
  const baseMinute = 360; // 6:00 AM
  for (let offset = 0; offset < timeSinceStart / 60000; offset += 5) {
    timeline.push({
      pct: addVariance(65, timeSinceStart - offset * 60000),
      minuteOffset: Math.floor(offset),
    });
  }

  // ── Determine trend ───────────────────────────────────────────
  let trend = "stable";
  if (timeline.length >= 4) {
    const recent = timeline.slice(-4);
    const delta = recent[recent.length - 1].pct - recent[0].pct;
    if (delta >= 5) trend = "rising";
    else if (delta <= -5) trend = "falling";
  }

  // ── Calculate peak and duration ───────────────────────────────
  const peakPct = Math.max(...timeline.map(t => t.pct), citywidePct);
  const peakMinOffset = timeline.length > 0
    ? timeline.reduce((max, t, i) => t.pct > timeline[max]?.pct ? i : max, 0)
    : 0;

  const heavyThreshold = 60;
  let heavyStartIdx = null;
  for (let i = 0; i < timeline.length; i++) {
    if (timeline[i].pct >= heavyThreshold) {
      heavyStartIdx = i;
      break;
    }
  }
  const startMinOffset = heavyStartIdx !== null ? timeline[heavyStartIdx].minuteOffset : null;
  const heavyDurationSec = startMinOffset !== null
    ? Math.round((timeSinceStart / 60000 - startMinOffset) * 60)
    : 0;

  return {
    pct: citywidePct,
    trend,
    heavyDurationSec,
    areas,
    routes,
    timeline,
    baseMinute,
    peakPct,
    peakMinOffset,
    startMinOffset,
  };
}

module.exports = { generateMockData };
