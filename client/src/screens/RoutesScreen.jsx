import { useState } from "react";
import { GlassCard } from "../components/GlassCard.jsx";
import { RouteRow } from "../components/RouteRow.jsx";
import { SearchBar } from "../components/SearchBar.jsx";
import { NoDataBanner } from "../components/NoDataBanner.jsx";

export function RoutesScreen({ data, t }) {
  const [query, setQuery] = useState("");
  const routes = data?.routes ?? [];

  const filtered = routes.filter(r =>
    `${r.from} ${r.to}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div style={{ padding: "8px 16px 110px", display: "flex", flexDirection: "column", gap: 14 }}>

      {/* Header */}
      <div style={{ paddingTop: 4 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: t.text, marginBottom: 3 }}>
          Routes
        </div>
        <div style={{ fontSize: 13, color: t.textTertiary }}>
          {routes.length > 0
            ? `${routes.length} routes tracked · sorted by congestion`
            : "No data connected yet"}
        </div>
      </div>

      {/* Search */}
      <SearchBar
        value={query}
        onChange={setQuery}
        t={t}
        placeholder="Search routes…"
      />

      {/* Content */}
      {routes.length === 0 ? (
        <NoDataBanner t={t} />
      ) : filtered.length === 0 ? (
        <GlassCard t={t} style={{ textAlign: "center", padding: "28px 20px" }}>
          <div style={{ fontSize: 13, color: t.textTertiary }}>
            No routes match "{query}"
          </div>
        </GlassCard>
      ) : (
        <GlassCard t={t} style={{ padding: "4px 18px" }}>
          {filtered.map((route, i) => (
            <div key={i} style={{ paddingTop: 12 }}>
              <RouteRow
                from={route.from}
                to={route.to}
                duration={route.duration}
                pct={route.pct}
                t={t}
                isLast={i === filtered.length - 1}
              />
            </div>
          ))}
        </GlassCard>
      )}
    </div>
  );
}
