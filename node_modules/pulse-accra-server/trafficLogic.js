// ─────────────────────────────────────────────
// TRAFFIC LOGIC
// ─────────────────────────────────────────────

const HEAVY_THRESHOLD = 60;

// Traffic % from TomTom flow segment
function calcTrafficPct(currentSpeed, freeFlowSpeed) {
  if (!freeFlowSpeed || freeFlowSpeed === 0) return 0;
  const pct = (1 - currentSpeed / freeFlowSpeed) * 100;
  return Math.round(Math.max(0, Math.min(99, pct)));
}

// Route congestion % from travel times
function calcRoutePct(travelTimeSec, noTrafficSec) {
  if (!noTrafficSec || noTrafficSec === 0) return 0;
  const pct = (1 - noTrafficSec / travelTimeSec) * 100;
  return Math.round(Math.max(0, Math.min(99, pct)));
}

// Trend: compare last N readings
function calcTrend(history) {
  if (history.length < 4) return "stable";
  const recent = history.slice(-4);
  const delta = recent[recent.length - 1] - recent[0];
  if (delta >= 4)  return "rising";
  if (delta <= -4) return "falling";
  return "stable";
}

// ── In-memory state ────────────────────────────────────────────────
// Stored between polls so we can track duration + timeline
const state = {
  history:          [],   // last N citywide pct values
  timeline:         [],   // [{ pct, minuteOffset }]  — today's readings
  baseMinute:       null, // minutes since midnight of first reading today
  heavyStartTime:   null, // Date when heavy traffic began
  heavyDurationSec: 0,
  peakPct:          0,
  peakMinOffset:    0,
  startMinOffset:   null,
  lastDate:         null, // to detect day rollover
};

function updateState(citywidePct) {
  const now = new Date();
  const todayStr = now.toDateString();

  // Reset on day rollover
  if (state.lastDate && state.lastDate !== todayStr) {
    state.timeline   = [];
    state.baseMinute = null;
    state.peakPct    = 0;
    state.peakMinOffset = 0;
    state.startMinOffset = null;
    state.heavyStartTime = null;
    state.heavyDurationSec = 0;
  }
  state.lastDate = todayStr;

  // Minutes since midnight
  const minutesSinceMidnight = now.getHours() * 60 + now.getMinutes();

  // Set base minute on first reading of the day
  if (state.baseMinute === null) {
    state.baseMinute = minutesSinceMidnight;
  }

  const minuteOffset = minutesSinceMidnight - state.baseMinute;

  // Add to timeline (cap at 200 points)
  state.timeline.push({ pct: citywidePct, minuteOffset });
  if (state.timeline.length > 200) state.timeline.shift();

  // Track history for trend
  state.history.push(citywidePct);
  if (state.history.length > 20) state.history.shift();

  // Track peak
  if (citywidePct > state.peakPct) {
    state.peakPct       = citywidePct;
    state.peakMinOffset = minuteOffset;
  }

  // Heavy traffic duration
  const isHeavy = citywidePct >= HEAVY_THRESHOLD;

  if (isHeavy && !state.heavyStartTime) {
    // Just crossed into heavy — record start
    state.heavyStartTime  = now;
    state.startMinOffset  = minuteOffset;
  } else if (!isHeavy && state.heavyStartTime) {
    // Dropped below heavy — reset
    state.heavyStartTime  = null;
    state.heavyDurationSec = 0;
  }

  if (state.heavyStartTime) {
    state.heavyDurationSec = Math.round(
      (now - state.heavyStartTime) / 1000
    );
  }
}

module.exports = {
  calcTrafficPct,
  calcRoutePct,
  calcTrend,
  updateState,
  state,
  HEAVY_THRESHOLD,
};
