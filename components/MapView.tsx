"use client";
import dynamic from "next/dynamic";

// Leaflet nie działa przy renderowaniu na serwerze, więc wyłączamy SSR.
const MapView = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <p style={{ padding: 16 }}>Ładowanie mapy…</p>,
});
export default MapView;
