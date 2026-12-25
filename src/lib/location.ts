export interface PlaceInput {
  name: string;
  lat: number;
  lng: number;
}

/** Returns the place, `null` for "no place", or `undefined` if the input is malformed. */
export function parseLocationInput(value: unknown): PlaceInput | null | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "object") return undefined;
  const { name, lat, lng } = value as Record<string, unknown>;
  if (typeof name !== "string" || typeof lat !== "number" || typeof lng !== "number") return undefined;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return undefined;
  }
  return { name: name.trim().slice(0, 80), lat, lng };
}