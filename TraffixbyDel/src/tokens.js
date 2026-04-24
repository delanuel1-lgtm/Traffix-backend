export const tokens = {
  light: {
    bg: "#F0EEE9",
    surface: "rgba(255,255,255,0.55)",
    surfaceStrong: "rgba(255,255,255,0.82)",
    border: "rgba(255,255,255,0.7)",
    borderSubtle: "rgba(0,0,0,0.06)",
    text: "#1A1714",
    textSecondary: "#6B6560",
    textTertiary: "#A09A94",
    low: "#4A9B7F",      lowBg: "rgba(74,155,127,0.12)",
    medium: "#C97B2E",   mediumBg: "rgba(201,123,46,0.12)",
    high: "#C0442A",     highBg: "rgba(192,68,42,0.12)",
    accent: "#7B6FA0",   accentBg: "rgba(123,111,160,0.12)",
    shadow: "rgba(0,0,0,0.08)",
    glass: "rgba(255,255,255,0.4)",
    glassBlur: "blur(20px)",
    tabBar: "rgba(240,238,233,0.92)",
    input: "rgba(255,255,255,0.7)",
    inputPlaceholder: "#A09A94",
  },
  dark: {
    bg: "#131210",
    surface: "rgba(30,28,26,0.72)",
    surfaceStrong: "rgba(38,36,33,0.9)",
    border: "rgba(255,255,255,0.08)",
    borderSubtle: "rgba(255,255,255,0.05)",
    text: "#F2EFE8",
    textSecondary: "#9A9490",
    textTertiary: "#5C5854",
    low: "#5DBF9C",      lowBg: "rgba(93,191,156,0.15)",
    medium: "#E8943A",   mediumBg: "rgba(232,148,58,0.15)",
    high: "#E05C40",     highBg: "rgba(224,92,64,0.15)",
    accent: "#A99ECE",   accentBg: "rgba(169,158,206,0.15)",
    shadow: "rgba(0,0,0,0.4)",
    glass: "rgba(255,255,255,0.04)",
    glassBlur: "blur(24px)",
    tabBar: "rgba(13,12,11,0.92)",
    input: "rgba(255,255,255,0.06)",
    inputPlaceholder: "#5C5854",
  },
};

export const HEAVY_THRESHOLD = 60;
export const POLL_INTERVAL_MS = 60000;

export function getState(pct) {
  if (pct == null) return "low";
  if (pct < 40) return "low";
  if (pct < HEAVY_THRESHOLD) return "medium";
  return "high";
}

export function getLabel(pct) {
  if (pct == null) return "—";
  if (pct < 40) return "Light";
  if (pct < HEAVY_THRESHOLD) return "Moderate";
  return "Heavy";
}

export function formatDuration(seconds) {
  if (!seconds || seconds < 60) return `${seconds || 0}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function formatTime(minutesSinceMidnight) {
  if (minutesSinceMidnight == null) return "--";
  const h = Math.floor(minutesSinceMidnight / 60);
  const m = minutesSinceMidnight % 60;
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`;
}
