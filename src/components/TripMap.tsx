"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { heartPin, loadLeaflet, TILE_ATTRIBUTION, TILE_URL } from "@/lib/leaflet";

export interface MapPlace {
  key: string;
  name: string;
  lat: number;
  lng: number;
  posts: { id: string; title: string; date: string }[];
}

export default function TripMap({ places }: { places: MapPlace[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let map: import("leaflet").Map | null = null;

    loadLeaflet().then((L) => {
      if (cancelled || !containerRef.current) return;
      map = L.map(containerRef.current, { worldCopyJump: true }).setView([25, 45], 2);
      L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);

      const icon = heartPin(L);
      for (const place of places) {
        // Built as DOM nodes, so titles are shown as text and never parsed as HTML.
        const popup = document.createElement("div");
        const heading = document.createElement("strong");
        heading.textContent = place.name || "Our spot";
        popup.appendChild(heading);
        for (const post of place.posts) {
          const link = document.createElement("a");
          link.href = `/post/${post.id}`;
          link.textContent = `${post.title} (${post.date})`;
          link.style.display = "block";
          link.style.padding = "0.35rem 0";
          popup.appendChild(link);
        }
        L.marker([place.lat, place.lng], { icon, title: place.name }).addTo(map).bindPopup(popup);
      }
      if (places.length > 0) {
        map.fitBounds(L.latLngBounds(places.map((p) => [p.lat, p.lng])), { padding: [40, 40], maxZoom: 11 });
      }
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [places]);

  return (
    <div
      ref={containerRef}
      className="relative z-0 isolate h-[60dvh] w-full overflow-hidden rounded-3xl border border-border bg-cream"
      aria-label="Map of places we have been"
    />
  );
}