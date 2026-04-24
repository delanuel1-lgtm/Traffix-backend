import { GlassCard } from "./GlassCard.jsx";

export function NoDataBanner({ t }) {
  return (
    <GlassCard t={t} style={{ textAlign: "center", padding: "32px 24px" }}>
      <div style={{ fontSize: 32, marginBottom: 12 }}>📡</div>
      <div style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 8 }}>
        No data connected yet
      </div>
      <div style={{ fontSize: 12, color: t.textTertiary, lineHeight: 1.7 }}>
        Open{" "}
        <code style={{
          fontFamily: "monospace", fontSize: 11,
          background: t.borderSubtle, padding: "2px 6px", borderRadius: 4,
        }}>
          src/data/api.js
        </code>
        {" "}and replace{" "}
        <code style={{
          fontFamily: "monospace", fontSize: 11,
          background: t.borderSubtle, padding: "2px 6px", borderRadius: 4,
        }}>
          fetchTrafficData()
        </code>
        {" "}with your Google Maps API call.
      </div>
    </GlassCard>
  );
}
