import { useState } from "react";
import { GlassCard } from "../components/GlassCard.jsx";
import { AreaRow } from "../components/AreaRow.jsx";
import { SearchBar } from "../components/SearchBar.jsx";
import { NoDataBanner } from "../components/NoDataBanner.jsx";

export function AreasScreen({ data, t }) {
  const [query, setQuery] = useState("");
  const areas = data?.areas ?? [];

  const filtered = [...areas]
    .filter(a => a.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.pct - a.pct);

  return (
    <div style={{ padding: "8px 16px 110px", display: "flex", flexDirection: "column", gap: 14 }}>

      {/* Header */}
      <div style={{ paddingTop: 4 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: t.text, marginBottom: 3 }}>
          Areas
        </div>
        <div style={{ fontSize: 13, color: t.textTertiary }}>
          {areas.length > 0
            ? `${areas.length} areas tracked · sorted by congestion`
            : "No data connected yet"}
        </div>
      </div>

      {/* Search */}
      <SearchBar
        value={query}
        onChange={setQuery}
        t={t}
        placeholder="Search areas in Accra…"
      />

      {/* Content */}
      {areas.length === 0 ? (
        <NoDataBanner t={t} />
      ) : filtered.length === 0 ? (
        <GlassCard t={t} style={{ textAlign: "center", padding: "28px 20px" }}>
          <div style={{ fontSize: 13, color: t.textTertiary }}>
            No areas match "{query}"
          </div>
        </GlassCard>
      ) : (
        <GlassCard t={t} style={{ padding: "4px 18px" }}>
          {filtered.map((area, i) => (
            <div key={area.name} style={{ paddingTop: 12 }}>
              <AreaRow
                name={area.name}
                pct={area.pct}
                rank={i + 1}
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
