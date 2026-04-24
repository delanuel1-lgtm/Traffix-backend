import { getState, getLabel, formatDuration, formatTime } from "../tokens.js";
import { GlassCard } from "../components/GlassCard.jsx";
import { TrafficRing } from "../components/TrafficRing.jsx";
import { TrendBadge } from "../components/TrendBadge.jsx";
import { LiveDot } from "../components/LiveDot.jsx";
import { AreaRow } from "../components/AreaRow.jsx";
import { RouteRow } from "../components/RouteRow.jsx";
import { TrafficTimeline } from "../components/TrafficTimeline.jsx";
import { NoDataBanner } from "../components/NoDataBanner.jsx";

export function HomeScreen({ data, loading, lastUpdated, t, onSeeAllAreas, onSeeAllRoutes }) {
  if (loading) {
    return (
      <div style={{ padding: "60px 16px", display: "flex", justifyContent: "center" }}>
        <span style={{ fontSize: 13, color: t.textTertiary }}>Loading…</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ padding: "24px 16px 110px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ textAlign: "center", padding: "20px 0 8px" }}>
          <TrafficRing pct={null} t={t} />
          <div style={{ marginTop: 10 }}>
            <span style={{ fontSize: 13, color: t.textTertiary }}>No live data connected</span>
          </div>
        </div>
        <NoDataBanner t={t} />
      </div>
    );
  }

  const {
    pct, trend, heavyDurationSec,
    areas = [], routes = [],
    timeline, baseMinute,
    peakPct, peakMinOffset, startMinOffset,
    mock, message,
  } = data;

  const isHeavy = getState(pct) === "high";

  return (
    <div style={{ padding: "8px 16px 110px", display: "flex", flexDirection: "column", gap: 14 }}>

      {/* ── Mock data banner ── */}
      {mock && (
        <div style={{
          padding: "12px 16px",
          backgroundColor: "#fff3cd",
          border: "1px solid #ffc107",
          borderRadius: 8,
          fontSize: 12,
          color: "#856404",
          textAlign: "center",
        }}>
          ⚠️ {message || "Demo data - TomTom API unavailable"}
        </div>
      )}

      {/* ── Hero ring ── */}
      <div style={{ textAlign: "center", padding: "8px 0 4px" }}>
        <TrafficRing pct={pct} t={t} />

        <div style={{
          marginTop: 10,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
        }}>
          {isHeavy ? (
            <span style={{ fontSize: 13, color: t.textSecondary }}>
              Heavy for{" "}
              <strong style={{ color: t.text }}>{formatDuration(heavyDurationSec)}</strong>
            </span>
          ) : (
            <span style={{ fontSize: 13, color: t.textSecondary }}>
              {getLabel(pct)} conditions
            </span>
          )}
          <TrendBadge trend={trend} t={t} />
        </div>

        <div style={{
          marginTop: 6,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          <LiveDot t={t} />
          {lastUpdated && (
            <span style={{ fontSize: 10, color: t.textTertiary }}>
              {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </div>
      </div>

      {/* ── Timeline ── */}
      <GlassCard t={t}>
        <div style={{
          marginBottom: 10,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{
            fontSize: 12, fontWeight: 700, color: t.text,
            letterSpacing: "0.5px", textTransform: "uppercase",
          }}>
            Today's Timeline
          </span>
          {peakPct != null && (
            <span style={{ fontSize: 10, color: t.textTertiary }}>
              Peak {peakPct}% · {formatTime((baseMinute ?? 360) + (peakMinOffset ?? 0))}
            </span>
          )}
        </div>
        <TrafficTimeline
          timeline={timeline}
          baseMinute={baseMinute}
          peakPct={peakPct}
          peakMinOffset={peakMinOffset}
          t={t}
        />
      </GlassCard>

      {/* ── Worst Areas ── */}
      <GlassCard t={t}>
        <div style={{
          marginBottom: 12,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{
            fontSize: 12, fontWeight: 700, color: t.text,
            letterSpacing: "0.5px", textTransform: "uppercase",
          }}>
            Worst Areas
          </span>
          <button onClick={onSeeAllAreas} style={{
            background: "none", border: "none", cursor: "pointer",
            fontSize: 11, color: t.accent, fontWeight: 600, padding: 0,
          }}>
            See all →
          </button>
        </div>
        {areas.length === 0 ? (
          <span style={{ fontSize: 12, color: t.textTertiary }}>No area data yet</span>
        ) : (
          areas.slice(0, 3).map((area, i) => (
            <AreaRow
              key={area.name}
              name={area.name}
              pct={area.pct}
              rank={i + 1}
              t={t}
              isLast={i === 2}
            />
          ))
        )}
      </GlassCard>

      {/* ── Worst Routes ── */}
      <GlassCard t={t}>
        <div style={{
          marginBottom: 12,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{
            fontSize: 12, fontWeight: 700, color: t.text,
            letterSpacing: "0.5px", textTransform: "uppercase",
          }}>
            Worst Routes
          </span>
          <button onClick={onSeeAllRoutes} style={{
            background: "none", border: "none", cursor: "pointer",
            fontSize: 11, color: t.accent, fontWeight: 600, padding: 0,
          }}>
            See all →
          </button>
        </div>
        {routes.length === 0 ? (
          <span style={{ fontSize: 12, color: t.textTertiary }}>No route data yet</span>
        ) : (
          routes.map((route, i) => (
            <RouteRow
              key={i}
              from={route.from}
              to={route.to}
              duration={route.duration}
              pct={route.pct}
              t={t}
              isLast={i === routes.length - 1}
            />
          ))
        )}
      </GlassCard>

      <div style={{ textAlign: "center", paddingBottom: 4 }}>
        <span style={{ fontSize: 11, color: t.textTertiary }}>
          Accra · Greater Accra Region
        </span>
      </div>
    </div>
  );
}
