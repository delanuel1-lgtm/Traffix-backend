export function TrendBadge({ trend, t }) {
  const cfg = {
    rising:  { icon: "↑", label: "Rising",  color: t.high,   bg: t.highBg },
    falling: { icon: "↓", label: "Easing",  color: t.low,    bg: t.lowBg },
    stable:  { icon: "→", label: "Stable",  color: t.accent, bg: t.accentBg },
  };
  const c = cfg[trend] || cfg.stable;

  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "5px 12px", borderRadius: 100,
      background: c.bg, color: c.color,
      fontSize: 12, fontWeight: 600, letterSpacing: "0.5px",
      transition: "background 0.4s ease, color 0.4s ease",
    }}>
      <span style={{ fontSize: 14 }}>{c.icon}</span>
      {c.label}
    </div>
  );
}
