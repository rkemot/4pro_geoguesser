"use client";
import { useEffect, useState } from "react";
import type { GeoJsonObject } from "geojson";
import { CircleMarker, GeoJSON, MapContainer, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";

export type LatLng = { lat: number; lng: number };

// CARTO wymaga darmowego klucza (https://carto.com/basemaps/apikey). Klucz jest publiczny z natury
// (widać go w adresach kafelków), więc może mieć prefiks NEXT_PUBLIC_.
const CARTO_KEY = process.env.NEXT_PUBLIC_CARTO_KEY;
const TILE_URL = CARTO_KEY
  ? `https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png?key=${CARTO_KEY}`
  : // zapas bez klucza: jasna mapa bez nazw miast
    "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
const TILE_ATTRIBUTION = CARTO_KEY ? "&copy; OpenStreetMap &copy; CARTO" : "Tiles &copy; Esri";

const BOUNDS: [[number, number], [number, number]] = [[48.9, 13.9], [55.0, 24.3]];

function ClickHandler({ onPick, disabled }: { onPick: (p: LatLng) => void; disabled: boolean }) {
  useMapEvents({
    click(e) {
      if (!disabled) onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

// Granice województw widać zawsze (bez nazw, żeby nie podpowiadały odpowiedzi).
// Żeby pokazywać je dopiero po przybliżeniu, ustaw np. 8.
const BORDERS_MIN_ZOOM = 0;
let bordersCache: GeoJsonObject | null = null;

function VoivodeshipBorders() {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  const [data, setData] = useState<GeoJsonObject | null>(bordersCache);

  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });

  useEffect(() => {
    if (zoom < BORDERS_MIN_ZOOM || data) return;
    fetch("/wojewodztwa.geojson")
      .then((r) => r.json())
      .then((g: GeoJsonObject) => {
        bordersCache = g;
        setData(g);
      })
      .catch(() => {});
  }, [zoom, data]);

  if (zoom < BORDERS_MIN_ZOOM || !data) return null;
  return (
    <GeoJSON
      data={data}
      interactive={false}
      style={{ color: "#7c3aed", weight: 1.5, opacity: 0.7, fill: false, dashArray: "6 4" }}
    />
  );
}

type Props = {
  guess: LatLng | null;
  truth: (LatLng & { name: string }) | null;
  onPick: (p: LatLng) => void;
  locked: boolean;
};

export default function LeafletMap({ guess, truth, onPick, locked }: Props) {
  return (
    <MapContainer
      center={[52.0, 19.1]}
      zoom={6}
      minZoom={6}
      maxBounds={BOUNDS}
      maxBoundsViscosity={1.0}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      <VoivodeshipBorders />
      <ClickHandler onPick={onPick} disabled={locked} />
      {guess && <CircleMarker center={[guess.lat, guess.lng]} radius={9} pathOptions={{ color: "#2563eb", fillOpacity: 0.8 }} />}
      {truth && (
        <>
          <CircleMarker center={[truth.lat, truth.lng]} radius={9} pathOptions={{ color: "#16a34a", fillOpacity: 0.9 }}>
            <Tooltip permanent>{truth.name}</Tooltip>
          </CircleMarker>
          {guess && (
            <Polyline positions={[[guess.lat, guess.lng], [truth.lat, truth.lng]]} pathOptions={{ color: "#dc2626", dashArray: "6" }} />
          )}
        </>
      )}
    </MapContainer>
  );
}
