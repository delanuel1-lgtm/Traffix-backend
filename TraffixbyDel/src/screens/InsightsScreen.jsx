import { GlassCard } from "../components/GlassCard.jsx";
import { NoDataBanner } from "../components/NoDataBanner.jsx";
import { getState, formatTime, HEAVY_THRESHOLD } from "../tokens.js";

// ── Hourly bar chart ──────────────────────────────────────────────
function HourlyChart({ timeline, baseMinute, t }) {
  if (!timeline || timeline.length === 0) return null;

  // Bucket into hours
  const hours = {};
  timeline.forEach(pt => {
    const minute = (baseMinute ?? 360) + pt.minuteOffset;
    const hour = Math.floor(minute / 60);
    if (!hours[hour]) hours[hour] = [];
    hours[hour].push(pt.pct);
  });

  const buckets = Object.entries(hours).map(([h, vals]) => ({
    hour: parseInt(h),
    avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
    label: formatTime(parseInt(h) * 60),
  }));

  const maxPct = Math.max(...buckets.map(b => b.avg), 1);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 64 }}>
        {buckets.map((b, i) => {
          const state = getState(b.avg);
          const cm = { low: t.low, medium: t.medium, high: t.high };
          const color = cm[state];
          const barH = Math.max(4, (b.avg / 100) * 64);
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
              <div style={{
                width: "100%", height: barH, borderRadius: "4px 4px 0 0",
                background: `linear-gradient(180deg, ${color}, ${color}88)`,
                transition: "height 0.8s cubic-bezier(0.4,0,0.2,1)",
              }} />
            </div>
          );
        })}
      </div>
      {/* X-axis */}
      <div style={{
        display: "flex", gap: 6,
        marginTop: 6, paddingTop: 6,
        borderTop: `1px solid ${t.borderSubtle}`,
      }}>
        {buckets.map((b, i) => (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <span style={{ fontSize: 9, color: t.textTertiary }}>
              {b.label.replace(" AM", "").replace(" PM", "")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Stat tile ─────────────────────────────────────────────────────
function StatTile({ label, value, sub, color, t }) {
  return (
    <div style={{
      flex: 1, background: t.surface,
      backdropFilter: t.glassBlur, WebkitBackdropFilter: t.glassBlur,
      border: `1px solid ${t.border}`, borderRadius: 16,
      padding: "14px 14px 12px",
      boxShadow: `0 2px 8px ${t.shadow}`,
    }}>
      <div style={{
        fontSize: 22, fontWeight: 300, color: color || t.text,
        letterSpacing: "-1px", marginBottom: 2,
      }}>
        {value}
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: t.text, marginBottom: 1 }}>{label}</div>
      {sub && <div style={{ fontSize: 10, color: t.textTertiary }}>{sub}</div>}
    </div>
  );
}

// ── Congestion band row ───────────────────────────────────────────
function BandRow({ label, pct, color, bg, t }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: t.textSecondary }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{pct}%</span>
      </div>
      <div style={{ height: 5, borderRadius: 100, background: t.borderSubtle, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`, borderRadius: 100,
          background: `linear-gradient(90deg, ${color}88, ${color})`,
          transition: "width 1s ease",
        }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
export function InsightsScreen({ data, t }) {
  if (!data) {
    return (
      <div style={{ padding: "8px 16px 110px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ paddingTop: 4 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: t.text, marginBottom: 3 }}>Insights</div>
          <div style={{ fontSize: 13, color: t.textTertiary }}>Today's traffic summary</div>
        </div>
        <NoDataBanner t={t} />
      </div>
    );
  }

  const {
    pct, peakPct, heavyDurationSec,
    timeline = [], baseMinute = 360,
    peakMinOffset, startMinOffset,
    areas = [],
  } = data;

  // Compute summary stats from timeline
  const allPcts = timeline.map(p => p.pct);
  const avgPct = allPcts.length
    ? Math.round(allPcts.reduce((a, b) => a + b, 0) / allPcts.length)
    : null;

  const heavyPoints = allPcts.filter(p => p >= HEAVY_THRESHOLD);
  const heavyPct = allPcts.length
    ? Math.round((heavyPoints.length / allPcts.length) * 100)
    : 0;
  const moderatePoints = allPcts.filter(p => p >= 40 && p < HEAVY_THRESHOLD);
  const moderatePct = allPcts.length
    ? Math.round((moderatePoints.length / allPcts.length) * 100)
    : 0;
  const lightPct = Math.max(0, 100 - heavyPct - moderatePct);

  // Format peak time
  const peakTimeStr = peakMinOffset != null
    ? formatTime(baseMinute + peakMinOffset)
    : "—";

  const startTimeStr = startMinOffset != null
    ? formatTime(baseMinute + startMinOffset)
    : "—";

  // Heavy duration
  const h = heavyDurationSec ? Math.floor(heavyDurationSec / 3600) : 0;
  const m = heavyDurationSec ? Math.floor((heavyDurationSec % 3600) / 60) : 0;
  const durationStr = h > 0 ? `${h}h ${m}m` : m > 0 ? `${m}m` : "—";

  // Best and worst areas
  const sortedAreas = [...areas].sort((a, b) => b.pct - a.pct);
  const worstArea = sortedAreas[0];
  const bestArea = sortedAreas[sortedAreas.length - 1];

  return (
    <div style={{ padding: "8px 16px 110px", display: "flex", flexDirection: "column", gap: 14 }}>

      {/* Header */}
      <div style={{ paddingTop: 4 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: t.text, marginBottom: 3 }}>
          Insights
        </div>
        <div style={{ fontSize: 13, color: t.textTertiary }}>
          Today's traffic summary
        </div>
      </div>

      {/* Key stats row */}
      <div style={{ display: "flex", gap: 10 }}>
        <StatTile
          label="Current"
          value={`${pct}%`}
          sub={getState(pct) === "high" ? "Heavy traffic" : getState(pct) === "medium" ? "Moderate" : "Light"}
          color={({ low: t.low, medium: t.medium, high: t.high })[getState(pct)]}
          t={t}
        />
        <StatTile
          label="Today's Peak"
          value={peakPct != null ? `${peakPct}%` : "—"}
          sub={peakTimeStr}
          color={t.high}
          t={t}
        />
        <StatTile
          label="Daily Avg"
          value={avgPct != null ? `${avgPct}%` : "—"}
          sub="since 6 AM"
          t={t}
        />
      </div>

      {/* Hourly chart */}
      <GlassCard t={t}>
        <div style={{
          marginBottom: 14,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{
            fontSize: 12, fontWeight: 700, color: t.text,
            letterSpacing: "0.5px", textTransform: "uppercase",
          }}>
            Hourly Breakdown
          </span>
          <span style={{ fontSize: 10, color: t.textTertiary }}>Today</span>
        </div>
        <HourlyChart timeline={timeline} baseMinute={baseMinute} t={t} />
      </GlassCard>

      {/* Congestion distribution */}
      <GlassCard t={t}>
        <div style={{ marginBottom: 14 }}>
          <span style={{
            fontSize: 12, fontWeight: 700, color: t.text,
            letterSpacing: "0.5px", textTransform: "uppercase",
          }}>
            Time in Congestion
          </span>
        </div>
        <BandRow label="Heavy (≥60%)"     pct={heavyPct}   color={t.high}   bg={t.highBg}   t={t} />
        <BandRow label="Moderate (40–60%)" pct={moderatePct} color={t.medium} bg={t.mediumBg} t={t} />
        <BandRow label="Light (<40%)"      pct={lightPct}   color={t.low}    bg={t.lowBg}    t={t} />
      </GlassCard>

      {/* Timeline milestones */}
      <GlassCard t={t}>
        <div style={{ marginBottom: 14 }}>
          <span style={{
            fontSize: 12, fontWeight: 700, color: t.text,
            letterSpacing: "0.5px", textTransform: "uppercase",
          }}>
            Milestones
          </span>
        </div>
        {[
          { dot: t.medium, label: "Heavy traffic started", value: startTimeStr },
          { dot: t.high,   label: "Peak congestion",        value: `${peakPct ?? "—"}% at ${peakTimeStr}` },
          { dot: t.accent, label: "Heavy duration so far",  value: durationStr },
        ].map(({ dot, label, value }, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 12,
            paddingBottom: i < 2 ? 12 : 0,
            marginBottom: i < 2 ? 12 : 0,
            borderBottom: i < 2 ? `1px solid ${t.borderSubtle}` : "none",
          }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: dot, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: t.textSecondary }}>{label}</div>
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: t.text }}>{value}</div>
          </div>
        ))}
      </GlassCard>

      {/* Best vs worst area */}
      {areas.length > 0 && (
        <GlassCard t={t}>
          <div style={{ marginBottom: 14 }}>
            <span style={{
              fontSize: 12, fontWeight: 700, color: t.text,
              letterSpacing: "0.5px", textTransform: "uppercase",
            }}>
              Area Extremes
            </span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {/* Worst */}
            <div style={{
              flex: 1, padding: "12px 14px", borderRadius: 14,
              background: t.highBg, border: `1px solid ${t.high}22`,
            }}>
              <div style={{ fontSize: 10, color: t.high, fontWeight: 600, letterSpacing: "0.5px", marginBottom: 4 }}>
                WORST
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: t.text, marginBottom: 2 }}>
                {worstArea?.name ?? "—"}
              </div>
              <div style={{ fontSize: 18, fontWeight: 300, color: t.high, letterSpacing: "-1px" }}>
                {worstArea ? `${worstArea.pct}%` : "—"}
              </div>
            </div>
            {/* Best */}
            <div style={{
              flex: 1, padding: "12px 14px", borderRadius: 14,
              background: t.lowBg, border: `1px solid ${t.low}22`,
            }}>
              <div style={{ fontSize: 10, color: t.low, fontWeight: 600, letterSpacing: "0.5px", marginBottom: 4 }}>
                CLEAREST
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: t.text, marginBottom: 2 }}>
                {bestArea?.name ?? "—"}
              </div>
              <div style={{ fontSize: 18, fontWeight: 300, color: t.low, letterSpacing: "-1px" }}>
                {bestArea ? `${bestArea.pct}%` : "—"}
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      <div style={{ textAlign: "center", paddingBottom: 4 }}>
        <span style={{ fontSize: 11, color: t.textTertiary }}>
          Accra · Greater Accra Region
        </span>
      </div>
    </div>
  );
}
