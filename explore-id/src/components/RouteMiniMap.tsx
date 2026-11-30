import { useEffect, useMemo } from "react";
import { divIcon } from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { Destination } from "../data/destinations";
import type { Coordinates } from "../lib/geo";
import { activeIcon, originIcon } from "./mapIcons";

function FitRoute({ target, origin }: { target: Coordinates; origin: Coordinates | null }) {
  const map = useMap();

  const targetLat = target[0];
  const targetLng = target[1];
  const originLat = origin?.[0];
  const originLng = origin?.[1];

  useEffect(() => {
    if (originLat !== undefined && originLng !== undefined) {
      map.fitBounds(
        [
          [originLat, originLng],
          [targetLat, targetLng],
        ],
        { padding: [56, 56], maxZoom: 9 }
      );
    } else {
      map.setView([targetLat, targetLng], 9);
    }
  }, [map, targetLat, targetLng, originLat, originLng]);

  return null;
}

// Jenis garis rute: darat (biru tebal), udara (titik-titik), atau terhalang laut (abu-abu putus-putus).
export type RouteLine = "ground" | "air" | "blocked";

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

type RouteMiniMapProps = {
  destination: Destination;
  origin: Coordinates | null;
  originLabel: string;
  line: RouteLine | null;
  // Teks pada label di tengah rute, mis. "9 jam 30 mnt · 526 km".
  bubble: string | null;
};

// Peta rute mini bergaya Google Maps: garis rute dengan label waktu di tengahnya.
export default function RouteMiniMap({
  destination,
  origin,
  originLabel,
  line,
  bubble,
}: RouteMiniMapProps) {
  const middle: Coordinates | null = origin
    ? [(origin[0] + destination.position[0]) / 2, (origin[1] + destination.position[1]) / 2]
    : null;

  const bubbleIcon = useMemo(
    () =>
      bubble
        ? divIcon({
            className: "route-bubble-wrap",
            html: `<div class="route-bubble route-bubble-${line ?? "ground"}">${escapeHtml(bubble)}</div>`,
            iconSize: [0, 0],
          })
        : null,
    [bubble, line]
  );

  return (
    <MapContainer
      center={destination.position}
      zoom={8}
      scrollWheelZoom={false}
      className="route-mini-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FitRoute target={destination.position} origin={origin} />

      {origin && line === "ground" && (
        <>
          <Polyline
            positions={[origin, destination.position]}
            pathOptions={{ color: "#ffffff", weight: 10, opacity: 0.95, lineCap: "round" }}
          />
          <Polyline
            positions={[origin, destination.position]}
            pathOptions={{ color: "#2d6cdf", weight: 5, lineCap: "round" }}
          />
        </>
      )}

      {origin && line === "air" && (
        <Polyline
          positions={[origin, destination.position]}
          pathOptions={{ color: "#2d6cdf", weight: 5, dashArray: "1 11", lineCap: "round" }}
        />
      )}

      {origin && line === "blocked" && (
        <Polyline
          positions={[origin, destination.position]}
          pathOptions={{ color: "#8a97a3", weight: 3, dashArray: "6 9" }}
        />
      )}

      {middle && bubbleIcon && (
        <Marker position={middle} icon={bubbleIcon} interactive={false} keyboard={false} />
      )}

      {origin && (
        <Marker position={origin} icon={originIcon}>
          <Tooltip direction="top" offset={[0, -8]}>
            {originLabel}
          </Tooltip>
        </Marker>
      )}

      <Marker position={destination.position} icon={activeIcon}>
        <Tooltip direction="top" offset={[0, -10]}>
          {destination.name}
        </Tooltip>
      </Marker>
    </MapContainer>
  );
}
