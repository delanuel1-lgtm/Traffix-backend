const fetch = require("node-fetch");

const BASE = "https://api.tomtom.com";

// ── Traffic Flow: get current vs free-flow speed for a coordinate ──
async function getFlowSegment(lat, lng, apiKey) {
  const zoom = 10; // zoom 10 covers ~city-block level roads
  const url =
    `${BASE}/traffic/services/4/flowSegmentData/absolute/${zoom}/json` +
    `?point=${lat},${lng}&unit=KMPH&key=${apiKey}`;

  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    console.error(`🔴 TomTom Flow API error ${res.status}:`, text);
    throw new Error(`TomTom Flow API error ${res.status}: ${text}`);
  }
  const data = await res.json();
  return data.flowSegmentData;
}

// ── Routing: get travel time with traffic vs without ──
async function getRouteTime(fromCoords, toCoords, apiKey) {
  const origin = `${fromCoords.lat},${fromCoords.lng}`;
  const dest   = `${toCoords.lat},${toCoords.lng}`;
  const url =
    `${BASE}/routing/1/calculateRoute/${origin}:${dest}/json` +
    `?traffic=true&travelMode=car&key=${apiKey}`;

  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`TomTom Routing API error ${res.status}: ${text}`);
  }
  const data = await res.json();
  const summary = data.routes?.[0]?.summary;
  if (!summary) throw new Error("No route returned");

  return {
    travelTimeSec:        summary.travelTimeInSeconds,        // with traffic
    noTrafficTravelTimeSec: summary.noTrafficTravelTimeInSeconds, // free flow
    lengthMeters:         summary.lengthInMeters,
  };
}

module.exports = { getFlowSegment, getRouteTime };
