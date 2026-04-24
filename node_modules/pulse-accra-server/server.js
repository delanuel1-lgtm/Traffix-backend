require("dotenv").config();

const express = require("express");
const cors    = require("cors");
const { getFlowSegment, getRouteTime } = require("./tomtom");
const { calcTrafficPct, calcRoutePct, calcTrend, updateState, state } = require("./trafficLogic");
const { ACCRA_AREAS, ACCRA_ROUTES } = require("./accraConfig");
const { generateMockData } = require("./mockData");

const app    = express();
const PORT   = process.env.PORT || 3000;
const API_KEY = process.env.TOMTOM_API_KEY;

app.use(cors());
app.use(express.json());

// ── Validate API key on startup ────────────────────────────────────
if (!API_KEY || API_KEY === "YOUR_TOMTOM_KEY_HERE") {
  console.warn("\n⚠️  No valid TomTom API key found.");
  console.warn("    Using mock data instead. Add your key to .env to use real data.\n");
} else {
  console.log("✅ TomTom API key configured\n");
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

  // If no real data was fetched, throw error to trigger mock data fallback
  if (areas.length === 0 && routes.length === 0) {
    throw new Error("Failed to fetch real traffic data from TomTom");
  }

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
  console.log(`\n[Endpoint] Request received. Cache exists: ${!!cache}, CacheTime: ${cacheTime}, Fresh: ${!cacheTime || Date.now() - cacheTime >= CACHE_TTL_MS}`);
  
  try {
    // Serve from cache if fresh
    if (cache && cacheTime && (Date.now() - cacheTime < CACHE_TTL_MS)) {
      console.log(`[Endpoint] Returning cached data. Pct: ${cache.pct}, Mock: ${cache.mock}`);
      return res.json(cache);
    }

    console.log("[Endpoint] Cache miss or stale. Fetching fresh data...");
    const data = await fetchFreshData();
    console.log(`[Endpoint] Fresh fetch successful. Pct: ${data.pct}`);
    cache     = data;
    cacheTime = Date.now();
    res.json(data);
  } catch (err) {
    console.error(`[Endpoint] Exception in fetch: ${err.message}`);
    console.error("[Endpoint] Falling back to mock data...");
    
    // Fall back to mock data if API fails
    const mockData = generateMockData();
    console.log(`[Endpoint] Generated mock data. Pct: ${mockData.pct}, Areas: ${mockData.areas?.length}`);
    
    cache = mockData;
    cacheTime = Date.now();
    
    // Return mock data with a flag indicating it's not real
    const response = {
      ...mockData,
      mock: true,
      message: "⚠️  Using demo data (TomTom API unavailable)"
    };
    console.log(`[Endpoint] Returning mock response. Pct: ${response.pct}, Mock: ${response.mock}`);
    res.json(response);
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
async function startServer() {
  // Initialize cache before listening
  try {
    console.log("[StartServer] Attempting TomTom fetch...");
    const data = await fetchFreshData();
    console.log("[StartServer] TomTom fetch succeeded. Setting cache.");
    cache = data;
    cacheTime = Date.now();
  } catch (err) {
    console.error("[StartServer] TomTom API failed. Generating mock data...");
    // Fall back to mock data if initial fetch fails
    const mockData = generateMockData();
    console.log("[StartServer] Generated mock data:", { pct: mockData.pct, areasCount: mockData.areas?.length });
    
    cache = {
      ...mockData,
      mock: true,
      message: "⚠️  Using demo data (TomTom API unavailable)"
    };
    console.log("[StartServer] Cache set to mock data:", { pct: cache.pct, mock: cache.mock });
    cacheTime = Date.now();
  }

  // Now start the server
  app.listen(PORT, () => {
    console.log(`\n🟢  Pulse Accra server running on http://localhost:${PORT}`);
    console.log(`    Traffic endpoint: http://localhost:${PORT}/api/traffic`);
    console.log(`    Health check:     http://localhost:${PORT}/api/health\n`);
    console.log(`[StartServer] Cache initialized. Mock: ${cache.mock}, Pct: ${cache.pct}\n`);
  });
}

startServer();
