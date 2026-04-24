import { useState } from "react";
import { tokens } from "./tokens.js";
import { useTrafficData } from "./hooks/useTrafficData.js";
import { TopBar } from "./components/TopBar.jsx";
import { TabBar } from "./components/TabBar.jsx";
import { HomeScreen } from "./screens/HomeScreen.jsx";
import { AreasScreen } from "./screens/AreasScreen.jsx";
import { RoutesScreen } from "./screens/RoutesScreen.jsx";
import { InsightsScreen } from "./screens/InsightsScreen.jsx";

export default function App() {
  const [theme, setTheme] = useState("dark");
  const [tab, setTab] = useState("home");
  // overlay: null | "areas" | "routes"  (pushed from "See All" on Home)
  const [overlay, setOverlay] = useState(null);

  const t = tokens[theme];
  const { data, loading, lastUpdated } = useTrafficData();

  const handleTabChange = (id) => {
    setOverlay(null);
    setTab(id);
  };

  // Determine top bar title and back button
  const overlayTitles = { areas: "All Areas", routes: "All Routes" };
  const topBarTitle = overlay ? overlayTitles[overlay] : null;

  // Decide which screen to render
  const renderScreen = () => {
    if (overlay === "areas")  return <AreasScreen  data={data} t={t} />;
    if (overlay === "routes") return <RoutesScreen data={data} t={t} />;

    if (tab === "home") return (
      <HomeScreen
        data={data}
        loading={loading}
        lastUpdated={lastUpdated}
        t={t}
        onSeeAllAreas={()  => setOverlay("areas")}
        onSeeAllRoutes={() => setOverlay("routes")}
      />
    );
    if (tab === "areas")    return <AreasScreen    data={data} t={t} />;
    if (tab === "insights") return <InsightsScreen data={data} t={t} />;
    return null;
  };

  return (
    // Outer canvas — desktop background
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      background: theme === "dark" ? "#080807" : "#D8D4CC",
      fontFamily: "-apple-system, 'Helvetica Neue', BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: "antialiased",
      padding: "20px 0",
    }}>
      {/* Phone shell */}
      <div style={{
        width: 390,
        height: 844,
        background: t.bg,
        borderRadius: 52,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        boxShadow: theme === "dark"
          ? "0 40px 80px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)"
          : "0 40px 80px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.8)",
        border: theme === "dark"
          ? "1px solid rgba(255,255,255,0.07)"
          : "1px solid rgba(255,255,255,0.6)",
        transition: "background 0.4s ease, box-shadow 0.4s ease",
      }}>
        {/* Top bar */}
        <TopBar
          theme={theme}
          onToggle={() => setTheme(p => p === "dark" ? "light" : "dark")}
          t={t}
          title={topBarTitle}
          onBack={overlay ? () => setOverlay(null) : null}
        />

        {/* Scrollable content */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}>
          {renderScreen()}
        </div>

        {/* Tab bar */}
        <TabBar active={overlay ? null : tab} onChange={handleTabChange} t={t} />
      </div>
    </div>
  );
}
