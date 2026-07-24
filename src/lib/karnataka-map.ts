export const KARNATAKA_PATH =
  "M54,4 L61,7 L64,13 L71,16 L76,23 L82,28 L78,36 L81,44 L76,51 L82,62 L75,73 L67,80 L61,91 L50,96 L43,91 L35,92 L30,84 L24,78 L21,66 L18,58 L21,49 L16,40 L21,31 L26,25 L28,16 L37,12 L44,6 Z";

const BOUNDS = {
  minLat: 11.55,
  maxLat: 18.55,
  minLng: 74.0,
  maxLng: 78.8,
};

export type GeoPoint = {
  latitude?: number;
  longitude?: number;
  x?: number;
  y?: number;
};

export function projectKarnataka(point: GeoPoint) {
  if (typeof point.x === "number" && typeof point.y === "number") {
    return { x: point.x, y: point.y };
  }

  const latitude = point.latitude ?? 12.9716;
  const longitude = point.longitude ?? 77.5946;
  const x = 13 + ((longitude - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 70;
  const y = 96 - ((latitude - BOUNDS.minLat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 92;

  return {
    x: Math.max(11, Math.min(91, x)),
    y: Math.max(4, Math.min(96, y)),
  };
}

export function hotspotTone(score: number) {
  if (score >= 0.75) return "#ef4444";
  if (score >= 0.5) return "#f59e0b";
  return "#22d3ee";
}
