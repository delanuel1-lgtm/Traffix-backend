export function SearchBar({ value, onChange, t, placeholder = "Search…" }) {
  return (
    <div style={{ position: "relative" }}>
      {/* Search icon */}
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{
        position: "absolute", left: 12, top: "50%",
        transform: "translateY(-50%)", pointerEvents: "none",
      }}>
        <circle cx="6" cy="6" r="4.5" stroke={t.textTertiary} strokeWidth="1.3" />
        <line x1="9.5" y1="9.5" x2="13" y2="13"
          stroke={t.textTertiary} strokeWidth="1.3" strokeLinecap="round" />
      </svg>

      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%", boxSizing: "border-box",
          padding: "10px 36px 10px 34px",
          borderRadius: 14, fontSize: 14,
          background: t.input,
          backdropFilter: t.glassBlur,
          WebkitBackdropFilter: t.glassBlur,
          border: `1px solid ${t.border}`,
          color: t.text, outline: "none",
          fontFamily: "inherit",
          transition: "border-color 0.2s ease",
        }}
        onFocus={e => { e.target.style.borderColor = t.accent; }}
        onBlur={e => { e.target.style.borderColor = t.border; }}
      />

      {value && (
        <button
          onClick={() => onChange("")}
          style={{
            position: "absolute", right: 10, top: "50%",
            transform: "translateY(-50%)",
            width: 18, height: 18, borderRadius: "50%",
            background: t.textTertiary, border: "none",
            cursor: "pointer", color: t.bg,
            fontSize: 10, display: "flex",
            alignItems: "center", justifyContent: "center",
            padding: 0, lineHeight: 1,
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
}
