import { getState, getLabel } from "../tokens.js";
import { AnimatedNumber } from "./AnimatedNumber.jsx";

export function TrafficRing({ pct, t }) {
  const size = 230;
  const sw = 14;
  const r = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const state = getState(pct);
  const cm = { low: t.low, medium: t.medium, high: t.high };
  const bm = { low: t.lowBg, medium: t.mediumBg, high: t.highBg };
  const color = cm[state];
  const safePct = pct ?? 0;
  const offset = circ * (1 - safePct / 100);

  const ticks = Array.from({ length: 36 }, (_, i) => {
    const angle = (i / 36) * 360 - 90;
    const rad = (angle * Math.PI) / 180;
    const outer = size / 2;
    const innerLen = i % 3 === 0 ? 10 : 6;
    const inner = outer - sw - innerLen - 4;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return {
      x1: outer + outer * cos, y1: outer + outer * sin,
      x2: outer + inner * cos, y2: outer + inner * sin,
      isActive: (i / 36) * 100 <= safePct,
      isMajor: i % 3 === 0,
    };
  });

  const dotAngle = (safePct / 100) * 360 - 90;
  const dotRad = (dotAngle * Math.PI) / 180;
  const dotCx = size / 2 + r * Math.cos(dotRad);
  const dotCy = size / 2 + r * Math.sin(dotRad);

  return (
    <div style={{ position: "relative", width: size, height: size, margin: "0 auto" }}>
      {/* Glow halo */}
      <div style={{
        position: "absolute", inset: 20, borderRadius: "50%",
        background: `radial-gradient(circle, ${bm[state]} 0%, transparent 70%)`,
        filter: "blur(16px)",
        opacity: pct ? 0.9 : 0.3,
        transition: "all 0.8s ease",
      }} />

      <svg width={size} height={size} style={{ position: "relative", zIndex: 1 }}>
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.6" />
            <stop offset="100%" stopColor={color} stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Track */}
        <circle cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={t.border} strokeWidth={sw} />

        {/* Tick marks */}
        {ticks.map((tick, i) => (
          <line key={i}
            x1={tick.x1} y1={tick.y1} x2={tick.x2} y2={tick.y2}
            stroke={tick.isActive ? color : t.textTertiary}
            strokeWidth={tick.isMajor ? 1.5 : 0.8}
            strokeLinecap="round"
            opacity={tick.isActive ? 0.7 : 0.25}
            style={{ transition: "all 0.6s ease" }}
          />
        ))}

        {/* Progress arc */}
        <circle cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)" }}
        />

        {/* End dot */}
        {safePct > 0 && (
          <circle cx={dotCx} cy={dotCy} r={6} fill={color}
            style={{
              transition: "all 1s cubic-bezier(0.4,0,0.2,1)",
              filter: `drop-shadow(0 0 4px ${color})`,
            }}
          />
        )}
      </svg>

      {/* Center text */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 2,
      }}>
        {pct != null ? (
          <>
            <div style={{ lineHeight: 1 }}>
              <AnimatedNumber value={pct} style={{
                fontSize: 58, fontWeight: 300, letterSpacing: "-3px",
                color: t.text,
                fontFamily: "-apple-system, 'Helvetica Neue', sans-serif",
              }} />
              <span style={{ fontSize: 24, fontWeight: 400, letterSpacing: "-1px", color: t.textSecondary }}>
                %
              </span>
            </div>
            <span style={{
              fontSize: 12, fontWeight: 500, letterSpacing: "2px",
              textTransform: "uppercase", color,
              transition: "color 0.8s ease",
            }}>
              {getLabel(pct)}
            </span>
          </>
        ) : (
          <span style={{
            fontSize: 12, color: t.textTertiary,
            textAlign: "center", padding: "0 30px", lineHeight: 1.6,
          }}>
            Waiting for{"\n"}API data
          </span>
        )}
      </div>
    </div>
  );
}
