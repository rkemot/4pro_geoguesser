export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// 0 km -> 5000 pkt, 50 km -> ok. 3580, 100 km -> ok. 2570, 300 km -> ok. 680
export function calcScore(distanceKm: number): number {
  return Math.round(5000 * Math.exp(-distanceKm / 150));
}

import { pointInPoland } from "./poland";

// Czy punkt leży w granicach Polski (obrys państwa, a nie prostokąt).
export function isInPoland(lat: number, lng: number): boolean {
  return pointInPoland(lat, lng);
}
