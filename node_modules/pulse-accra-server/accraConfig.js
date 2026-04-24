// ─────────────────────────────────────────────────────────────────
// ACCRA AREAS — coordinates for TomTom Traffic Flow API
//
// Each entry represents a key road point in that area.
// TomTom's flowSegmentData API returns speed data for the
// nearest road segment to these coordinates.
//
// To add more areas: find the lat/lng of a busy road in that
// area on Google Maps, add it here.
// ─────────────────────────────────────────────────────────────────

const ACCRA_AREAS = [
  {
    name: "Kwame Nkrumah Circle",
    lat: 5.5600,
    lng: -0.2169,
  },
  {
    name: "Tema Station",
    lat: 5.5481,
    lng: -0.2074,
  },
  {
    name: "Lapaz Junction",
    lat: 5.6023,
    lng: -0.2466,
  },
  {
    name: "Adenta",
    lat: 5.7020,
    lng: -0.1610,
  },
  {
    name: "Madina",
    lat: 5.6814,
    lng: -0.1671,
  },
  {
    name: "Spintex Road",
    lat: 5.6128,
    lng: -0.1363,
  },
  {
    name: "Kaneshie",
    lat: 5.5623,
    lng: -0.2390,
  },
  {
    name: "East Legon",
    lat: 5.6366,
    lng: -0.1549,
  },
  {
    name: "Airport Area",
    lat: 5.6052,
    lng: -0.1718,
  },
  {
    name: "Accra CBD",
    lat: 5.5500,
    lng: -0.2057,
  },
  {
    name: "Kasoa",
    lat: 5.5317,
    lng: -0.4197,
  },
  {
    name: "Achimota",
    lat: 5.6142,
    lng: -0.2314,
  },
];

// Routes to track: from → to with coordinates
const ACCRA_ROUTES = [
  {
    from: "East Legon",
    to: "CBD",
    fromCoords: { lat: 5.6366, lng: -0.1549 },
    toCoords:   { lat: 5.5500, lng: -0.2057 },
  },
  {
    from: "Adenta",
    to: "Madina",
    fromCoords: { lat: 5.7020, lng: -0.1610 },
    toCoords:   { lat: 5.6814, lng: -0.1671 },
  },
  {
    from: "Spintex",
    to: "Airport",
    fromCoords: { lat: 5.6128, lng: -0.1363 },
    toCoords:   { lat: 5.6052, lng: -0.1718 },
  },
  {
    from: "Kasoa",
    to: "Circle",
    fromCoords: { lat: 5.5317, lng: -0.4197 },
    toCoords:   { lat: 5.5600, lng: -0.2169 },
  },
  {
    from: "Achimota",
    to: "CBD",
    fromCoords: { lat: 5.6142, lng: -0.2314 },
    toCoords:   { lat: 5.5500, lng: -0.2057 },
  },
  {
    from: "Lapaz",
    to: "Kaneshie",
    fromCoords: { lat: 5.6023, lng: -0.2466 },
    toCoords:   { lat: 5.5623, lng: -0.2390 },
  },
];

module.exports = { ACCRA_AREAS, ACCRA_ROUTES };
