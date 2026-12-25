import type * as Leaflet from "leaflet";

export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION = "&copy; OpenStreetMap contributors";

/** Leaflet touches `window` as soon as it loads, so it is only ever imported in the browser. */
export async function loadLeaflet(): Promise<typeof Leaflet> {
  const mod = await import("leaflet");
  return ((mod as unknown as { default?: typeof Leaflet }).default ?? mod) as typeof Leaflet;
}

/** An emoji pin, which also avoids Leaflet's image-path problems under bundlers. */
export function heartPin(L: typeof Leaflet) {
  return L.divIcon({ className: "heart-pin", html: "💗", iconSize: [36, 36], iconAnchor: [18, 30] });
}