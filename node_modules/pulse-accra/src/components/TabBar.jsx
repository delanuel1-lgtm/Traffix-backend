function HomeIcon({ color, size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none">
      <path d="M3 9.5L11 3l8 6.5V19a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"
        stroke={color} strokeWidth="1.5" strokeLinejoin="round" fill="none" />
      <path d="M8 20v-7h6v7"
        stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MapIcon({ color, size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none">
      <circle cx="11" cy="9.5" r="3" stroke={color} strokeWidth="1.5" />
      <path d="M11 2C7.686 2 5 4.686 5 8c0 5.25 6 12 6 12s6-6.75 6-12c0-3.314-2.686-6-6-6z"
        stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function InsightIcon({ color, size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none">
      <polyline points="3,16 8,10 13,13 19,6"
        stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const TABS = [
  { id: "home",     label: "Home",     Icon: HomeIcon },
  { id: "areas",    label: "Areas",    Icon: MapIcon },
  { id: "insights", label: "Insights", Icon: InsightIcon },
];

export function TabBar({ active, onChange, t }) {
  return (
    <div style={{
      flexShrink: 0,
      padding: "8px 16px 24px",
      background: t.tabBar,
      backdropFilter: "blur(24px)",
      WebkitBackdropFilter: "blur(24px)",
      borderTop: `1px solid ${t.border}`,
      display: "flex", justifyContent: "space-around", alignItems: "center",
      zIndex: 200,
    }}>
      {TABS.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button key={id} onClick={() => onChange(id)} style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
            background: "none", border: "none", cursor: "pointer",
            padding: "6px 16px", borderRadius: 12,
          }}>
            <Icon color={isActive ? t.accent : t.textTertiary} size={22} />
            <span style={{
              fontSize: 10,
              fontWeight: isActive ? 700 : 500,
              color: isActive ? t.accent : t.textTertiary,
              letterSpacing: "0.3px",
            }}>
              {label}
            </span>
            {isActive && (
              <div style={{
                width: 4, height: 4, borderRadius: "50%",
                background: t.accent, marginTop: -2,
              }} />
            )}
          </button>
        );
      })}
    </div>
  );
}
