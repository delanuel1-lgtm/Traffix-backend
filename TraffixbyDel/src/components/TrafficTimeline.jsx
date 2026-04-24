import { HEAVY_THRESHOLD, formatTime } from "../tokens.js";

export function TrafficTimeline({ timeline, baseMinute, peakPct, peakMinOffset, t }) {
  if (!timeline || timeline.length < 2) {
    return (
      <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 12, color: t.textTertiary }}>No timeline data yet</span>
      </div>
    );
  }

  const h = 56;
  const points = timeline.map((pt, i) => ({
    ...pt,
    x: (i / (timeline.length - 1)) * 100,
    y: h - (pt.pct / 100) * h,
  }));

  const pathD = points.map((p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = points[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
  }).join(" ");

  const fillD =
    pathD +
    ` L ${points[points.length - 1].x} ${h} L 0 ${h} Z`;

  const peakPt = [...points].sort((a, b) => b.pct - a.pct)[0];
  const startPt = points.find(p => p.pct >= HEAVY_THRESHOLD) || points[0];
  const nowPt = points[points.length - 1];

  const labelIdxs = [
    0,
    Math.floor(points.length / 3),
    Math.floor((2 * points.length) / 3),
    points.length - 1,
  ];

  return (
    <div style={{ padding: "0 2px" }}>
      <div style={{ position: "relative", height: h + 28 }}>
        <svg
          viewBox={`-2 0 104 ${h + 2}`}
          preserveAspectRatio="none"
          style={{ width: "100%", height: h, overflow: "visible", display: "block" }}
        >
          <defs>
            <linearGradient id="tlFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={t.medium} stopOpacity="0.28" />
              <stop offset="100%" stopColor={t.medium} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Fill area */}
          <path d={fillD} fill="url(#tlFill)" />

          {/* Line */}
          <path d={pathD} fill="none" stroke={t.medium}
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Heavy threshold dashed line */}
          <line
            x1={0} y1={h - (HEAVY_THRESHOLD / 100) * h}
            x2={100} y2={h - (HEAVY_THRESHOLD / 100) * h}
            stroke={t.high} strokeWidth="0.6"
            strokeDasharray="2,3" opacity={0.4}
          />

          {/* Start marker */}
          <circle cx={startPt.x} cy={startPt.y} r={3} fill={t.medium} opacity={0.8} />

          {/* Peak marker */}
          <circle cx={peakPt.x} cy={peakPt.y} r={3.5} fill={t.high} />

          {/* Now marker */}
          <circle cx={nowPt.x} cy={nowPt.y} r={4} fill={t.text} />
          <circle cx={nowPt.x} cy={nowPt.y} r={7} fill={t.text} opacity={0.12} />
        </svg>

        {/* Floating labels */}
        {[
          { pt: startPt, label: "Start", color: t.medium },
          { pt: peakPt,  label: "Peak",  color: t.high },
          { pt: nowPt,   label: "Now",   color: t.text },
        ].map(({ pt, label, color }, i) => (
          <div key={i} style={{
            position: "absolute",
            left: `${pt.x}%`, top: h + 6,
            transform: "translateX(-50%)",
            fontSize: 10, fontWeight: 600, color,
            whiteSpace: "nowrap",
          }}>
            {label}
          </div>
        ))}
      </div>

      {/* Time axis */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        marginTop: 26, paddingTop: 6,
        borderTop: `1px solid ${t.borderSubtle}`,
      }}>
        {labelIdxs.map(idx => (
          <span key={idx} style={{ fontSize: 10, color: t.textTertiary }}>
            {formatTime((baseMinute ?? 360) + (points[idx]?.minuteOffset ?? 0))}
          </span>
        ))}
      </div>
    </div>
  );
}
