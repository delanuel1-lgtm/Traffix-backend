export function TopBar({ theme, onToggle, t, title, onBack }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "14px 20px 8px",
      background: `${t.bg}CC`,
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      flexShrink: 0,
      zIndex: 100,
    }}>
      {/* Left */}
      <div style={{ width: 36, display: "flex", alignItems: "center" }}>
        {onBack ? (
          <button onClick={onBack} style={{
            background: "none", border: "none", cursor: "pointer",
            fontSize: 24, color: t.accent, padding: 0,
            lineHeight: 1, display: "flex", alignItems: "center",
          }}>
            ‹
          </button>
        ) : (
          <div style={{
            width: 28, height: 28, borderRadius: 10,
            background: t.surface, border: `1px solid ${t.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="5.5" stroke={t.textTertiary} strokeWidth="1.2" />
              <path d="M7 4.5v3l2 1.5" stroke={t.textTertiary} strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </div>
        )}
      </div>

      {/* Center */}
      <div style={{ textAlign: "center" }}>
        {title ? (
          <div style={{ fontSize: 16, fontWeight: 700, color: t.text, letterSpacing: "-0.3px" }}>
            {title}
          </div>
        ) : (
          <>
            <div style={{ fontSize: 16, fontWeight: 700, color: t.text, letterSpacing: "-0.3px" }}>
              Pulse Accra
            </div>
            <div style={{
              fontSize: 10, color: t.textTertiary,
              letterSpacing: "1.5px", textTransform: "uppercase", marginTop: 1,
            }}>
              Traffic Intelligence
            </div>
          </>
        )}
      </div>

      {/* Right — theme toggle */}
      <button onClick={onToggle} style={{
        width: 36, height: 22, borderRadius: 100,
        background: theme === "dark" ? t.accent : t.borderSubtle,
        border: `1px solid ${t.border}`,
        cursor: "pointer", position: "relative",
        transition: "background 0.3s ease", padding: 0, flexShrink: 0,
      }}>
        <div style={{
          width: 16, height: 16, borderRadius: "50%",
          background: theme === "dark" ? "#fff" : t.textSecondary,
          position: "absolute", top: 2,
          left: theme === "dark" ? 16 : 2,
          transition: "left 0.3s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
        }} />
      </button>
    </div>
  );
}
