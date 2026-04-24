import { getState } from "../tokens.js";

export function AreaRow({ name, pct, rank, t, isLast }) {
  const state = getState(pct);
  const cm = { low: t.low, medium: t.medium, high: t.high };
  const color = cm[state];

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      paddingBottom: isLast ? 0 : 12,
      marginBottom: isLast ? 0 : 12,
      borderBottom: isLast ? "none" : `1px solid ${t.borderSubtle}`,
    }}>
      {rank != null && (
        <span style={{
          width: 22, height: 22, borderRadius: 8,
          background: t.glass, border: `1px solid ${t.border}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 10, fontWeight: 700, color: t.textTertiary, flexShrink: 0,
        }}>
          {rank}
        </span>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 600, color: t.text, marginBottom: 4,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>
          {name}
        </div>
        <div style={{ height: 4, borderRadius: 100, background: t.borderSubtle, overflow: "hidden" }}>
          <div style={{
            height: "100%",
            width: `${pct ?? 0}%`,
            borderRadius: 100,
            background: `linear-gradient(90deg, ${color}99, ${color})`,
            transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)",
          }} />
        </div>
      </div>
      <span style={{
        fontSize: 13, fontWeight: 700, color,
        flexShrink: 0, minWidth: 34, textAlign: "right",
      }}>
        {pct != null ? `${pct}%` : "—"}
      </span>
    </div>
  );
}
