require("dotenv").config();

const express = require("express");
const cors    = require("cors");
const { getFlowSegment, getRouteTime } = require("./tomtom");
const { calcTrafficPct, calcRoutePct, calcTrend, updateState, state } = require("./trafficLogic");
const { ACCRA_AREAS, ACCRA_ROUTES } = require("./accraConfig");

const app    = express();
const PORT   = process.env.PORT || 3000;
const API_KEY = process.env.TOMTOM_API_KEY;

app.use(cors());
app.use(express.json());

// ── Validate API key on startup ────────────────────────────────────
if (!API_KEY || API_KEY === "YOUR_TOMTOM_KEY_HERE") {
  console.error("\n❌  No TomTom API key found.");
  console.error("    Copy .env.example → .env and paste your key.\n");
  process.exit(1);
}

// ── Cache: avoid hammering TomTom on every request ─────────────────
let cache = null;
let cacheTime = null;
const CACHE_TTL_MS = 60 * 1000; // 1 minute

async function fetchFreshData() {
  console.log(`[${new Date().toLocaleTimeString()}] Fetching from TomTom…`);

  // ── 1. Fetch all areas in parallel ──────────────────────────────
  const areaResults = await Promise.allSettled(
    ACCRA_AREAS.map(area =>
      getFlowSegment(area.lat, area.lng, API_KEY)
        .then(flow => ({
          name: area.name,
          pct:  calcTrafficPct(flow.currentSpeed, flow.freeFlowSpeed),
          currentSpeed:  flow.currentSpeed,
          freeFlowSpeed: flow.freeFlowSpeed,
        }))
    )
  );

  const areas = areaResults
    .map((r, i) => {
      if (r.status === "fulfilled") return r.value;
      console.warn(`  ⚠ Area "${ACCRA_AREAS[i].name}" failed:`, r.reason?.message);
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => b.pct - a.pct);

  // ── 2. Fetch all routes in parallel ─────────────────────────────
  const routeResults = await Promise.allSettled(
    ACCRA_ROUTES.map(route =>
      getRouteTime(route.fromCoords, route.toCoords, API_KEY)
        .then(times => ({
          from:     route.from,
          to:       route.to,
          pct:      calcRoutePct(times.travelTimeSec, times.noTrafficTravelTimeSec),
          duration: Math.round(times.travelTimeSec / 60), // → minutes
          noTrafficDuration: Math.round(times.noTrafficTravelTimeSec / 60),
        }))
    )
  );

  const routes = routeResults
    .map((r, i) => {
      if (r.status === "fulfilled") return r.value;
      console.warn(`  ⚠ Route "${ACCRA_ROUTES[i].from}→${ACCRA_ROUTES[i].to}" failed:`, r.reason?.message);
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => b.pct - a.pct);

  // ── 3. Citywide % = average of all area readings ─────────────────
  const citywidePct = areas.length
    ? Math.round(areas.reduce((sum, a) => sum + a.pct, 0) / areas.length)
    : 0;

  // ── 4. Update in-memory state (trend, timeline, duration) ────────
  updateState(citywidePct);
  const trend = calcTrend(state.history);

  console.log(`  → Citywide: ${citywidePct}%  Trend: ${trend}  Areas: ${areas.length}  Routes: ${routes.length}`);

  return {
    pct:              citywidePct,
    trend,
    heavyDurationSec: state.heavyDurationSec,
    areas,
    routes,
    timeline:         state.timeline,
    baseMinute:       state.baseMinute,
    peakPct:          state.peakPct,
    peakMinOffset:    state.peakMinOffset,
    startMinOffset:   state.startMinOffset ?? 0,
    fetchedAt:        new Date().toISOString(),
  };
}

// ── GET /api/traffic ───────────────────────────────────────────────
app.get("/api/traffic", async (req, res) => {
  try {
    // Serve from cache if fresh
    if (cache && cacheTime && (Date.now() - cacheTime < CACHE_TTL_MS)) {
      return res.json(cache);
    }

    const data = await fetchFreshData();
    cache     = data;
    cacheTime = Date.now();
    res.json(data);
  } catch (err) {
    console.error("Fatal fetch error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/health ────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    status:    "ok",
    uptime:    Math.round(process.uptime()),
    cached:    !!cache,
    cacheAge:  cacheTime ? Math.round((Date.now() - cacheTime) / 1000) + "s" : null,
  });
});

// ── Start ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🟢  Pulse Accra server running on http://localhost:${PORT}`);
  console.log(`    Traffic endpoint: http://localhost:${PORT}/api/traffic`);
  console.log(`    Health check:     http://localhost:${PORT}/api/health\n`);

  // Warm the cache immediately on startup
  fetchFreshData()
    .then(data => { cache = data; cacheTime = Date.now(); })
    .catch(err  => console.error("Startup fetch failed:", err.message));
});
