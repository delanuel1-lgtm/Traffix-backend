import { useState, useEffect, useCallback } from "react";
import { fetchTrafficData } from "../data/api.js";
import { POLL_INTERVAL_MS } from "../tokens.js";

export function useTrafficData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const result = await fetchTrafficData();
      setData(result);
      if (result) setLastUpdated(new Date());
    } catch (e) {
      console.error("Traffic fetch error:", e);
      setError(e.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [load]);

  return { data, loading, error, lastUpdated, refresh: load };
}
