export function LiveDot({ t }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <style>{`
        @keyframes livePulse {
          0%   { box-shadow: 0 0 0 0 ${t.low}88; }
          70%  { box-shadow: 0 0 0 5px transparent; }
          100% { box-shadow: 0 0 0 0 transparent; }
        }
      `}</style>
      <span style={{
        width: 6, height: 6, borderRadius: "50%",
        background: t.low, display: "inline-block",
        animation: "livePulse 2s infinite",
      }} />
      <span style={{ fontSize: 10, color: t.textTertiary, letterSpacing: "0.5px" }}>
        LIVE
      </span>
    </span>
  );
}
