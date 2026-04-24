import { getState } from "../tokens.js";

export function RouteRow({ from, to, duration, pct, t, isLast }) {
  const state = getState(pct);
  const cm = { low: t.low, medium: t.medium, high: t.high };
  const color = cm[state];

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      paddingBottom: isLast ? 0 : 12,
      marginBottom: isLast ? 0 : 12,
      borderBottom: isLast ? "none" : `1px solid ${t.borderSubtle}`,
    }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{from}</span>
          <span style={{ fontSize: 10, color: t.textTertiary }}>→</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{to}</span>
        </div>
        <span style={{ fontSize: 11, color: t.textSecondary }}>
          {duration != null ? `${duration} min estimated` : "No duration data"}
        </span>
      </div>
      <div style={{
        padding: "4px 10px", borderRadius: 100,
        background: `${color}20`, color,
        fontSize: 12, fontWeight: 700, flexShrink: 0, marginLeft: 10,
      }}>
        {pct != null ? `${pct}%` : "—"}
      </div>
    </div>
  );
}
