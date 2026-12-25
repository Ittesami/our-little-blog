"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { heartPin, loadLeaflet, TILE_ATTRIBUTION, TILE_URL } from "@/lib/leaflet";

export interface Place {
  name: string;
  lat: number;
  lng: number;
}

/** Name a place, then find it or tap the map to drop the pin. */
export default function LocationPicker({
  value,
  onChange,
}: {
  value: Place | null;
  onChange: (place: Place | null) => void;
}) {
  const [open, setOpen] = useState(value !== null);
  const [name, setName] = useState(value?.name ?? "");
  const [status, setStatus] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const nameRef = useRef(name);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    nameRef.current = name;
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    loadLeaflet().then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return;
      const map = L.map(containerRef.current).setView([25, 45], 2);
      L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);
      map.on("click", (e) => {
        const { lat, lng } = e.latlng.wrap();
        onChangeRef.current({ name: nameRef.current.trim(), lat, lng });
      });
      mapRef.current = map;
      // Re-run the pin effect now that the map exists.
      setStatus((s) => s ?? "");
    });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [open]);

  const lat = value?.lat;
  const lng = value?.lng;
  const ready = status !== null;
  useEffect(() => {
    if (lat === undefined || lng === undefined || !mapRef.current) return;
    let marker: import("leaflet").Marker | null = null;
    let cancelled = false;
    loadLeaflet().then((L) => {
      const map = mapRef.current;
      if (cancelled || !map) return;
      marker = L.marker([lat, lng], { icon: heartPin(L) }).addTo(map);
      map.setView([lat, lng], Math.max(map.getZoom(), 10));
    });
    return () => {
      cancelled = true;
      marker?.remove();
    };
  }, [lat, lng, ready]);

  function changeName(next: string) {
    setName(next);
    if (value) onChange({ ...value, name: next.trim() });
  }

  async function find() {
    const query = name.trim();
    if (!query) {
      setStatus("Type a place name first.");
      return;
    }
    setStatus("Searching...");
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
      );
      const [hit] = (await res.json()) as { lat: string; lon: string }[];
      if (!hit) {
        setStatus("Couldn't find that. Tap the map to place the pin.");
        return;
      }
      onChange({ name: query, lat: Number(hit.lat), lng: Number(hit.lon) });
      setStatus("");
    } catch {
      setStatus("Search failed. Tap the map to place the pin.");
    }
  }

  function remove() {
    onChange(null);
    setName("");
    setOpen(false);
    setStatus(null);
  }

  const button =
    "flex min-h-11 shrink-0 items-center rounded-full border border-border px-4 text-sm transition-transform duration-150 active:scale-[0.97]";

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${button} text-pink-deep`}>
        📍 Add a place
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <label className="text-xs text-muted">Place (for the trip map)</label>
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => changeName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              find();
            }
          }}
          placeholder="e.g. Cox's Bazar"
          maxLength={80}
          className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-pink-dark"
        />
        <button type="button" onClick={find} className={`${button} text-pink-deep`}>
          Find
        </button>
      </div>
      <div
        ref={containerRef}
        className="relative z-0 isolate h-56 w-full overflow-hidden rounded-2xl border border-border bg-cream"
      />
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted">
          {status || (value ? "Pin placed. Tap the map to move it." : "Find the place or tap the map.")}
        </p>
        <button type="button" onClick={remove} className={`${button} text-muted`}>
          Remove
        </button>
      </div>
    </div>
  );
}