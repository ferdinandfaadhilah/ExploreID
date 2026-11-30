import { useEffect, useRef, useState } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { destinations, type Destination } from "../data/destinations";
import { useLanguage } from "../hooks/useLanguage";
import DestinationCard from "./DestinationCard";
import DestinationInfoPanel from "./DestinationInfoPanel";
import { activeIcon, destinationIcon } from "./mapIcons";
import PageHeader from "./PageHeader";
import Reveal from "./Reveal";

const PAGE_SIZE = 8;

const COPY = {
  English: { hint: "Click a marker to see the place" },
  Indonesia: { hint: "Klik marker untuk melihat tempatnya" },
};

// Menggeser/zoom peta ke destinasi terpilih.
function MapFocus({ target }: { target: Destination | null }) {
  const map = useMap();

  const targetLat = target?.position[0];
  const targetLng = target?.position[1];

  useEffect(() => {
    if (targetLat === undefined || targetLng === undefined) return;

    // Sisakan ruang untuk panel info di sisi kanan (desktop). Di HP panel ada di bawah peta.
    const wide = window.innerWidth > 860;

    map.flyToBounds(
      [
        [targetLat - 1.2, targetLng - 1.2],
        [targetLat + 1.2, targetLng + 1.2],
      ],
      {
        paddingTopLeft: [50, 50],
        paddingBottomRight: wide ? [370, 50] : [50, 50],
        maxZoom: 9,
        duration: 0.9,
      }
    );
  }, [map, targetLat, targetLng]);

  return null;
}

type MapPageProps = {
  onOpen: (item: Destination) => void;
  favorites: number[];
  onToggleFavorite: (id: number) => void;
};

export default function MapPage({ onOpen, favorites, onToggleFavorite }: MapPageProps) {
  const { language, t } = useLanguage();
  const copy = COPY[language];

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const selected = destinations.find((item) => item.id === selectedId) ?? null;
  const visibleDestinations = destinations.slice(0, visibleCount);
  const hasMore = visibleCount < destinations.length;

  return (
    <section className="inner-page map-page">
      <PageHeader
        eyebrow={t.map.eyebrow}
        title={t.map.title}
        subtitle={t.map.subtitle}
      />

      {/* Peta hanya fade (tanpa geser) agar Leaflet tidak terganggu */}
      <Reveal direction="none" delay={200}>
        <div className="map-stage" ref={stageRef}>
          <MapContainer
            center={[-2.5, 118]}
            zoom={5}
            scrollWheelZoom={true}
            className="map-container"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MapFocus target={selected} />

            {destinations.map((item) => (
              <Marker
                key={item.id}
                position={item.position}
                icon={item.id === selectedId ? activeIcon : destinationIcon}
                eventHandlers={{ click: () => setSelectedId(item.id) }}
              >
                <Tooltip direction="top" offset={[0, -10]}>
                  {item.name}
                </Tooltip>
              </Marker>
            ))}
          </MapContainer>

          {!selected && <div className="map-hint">{copy.hint}</div>}

          {selected && (
            <DestinationInfoPanel
              key={selected.id}
              destination={selected}
              onClose={() => setSelectedId(null)}
              onOpen={onOpen}
            />
          )}
        </div>
      </Reveal>

      {/* Kartu dimuat bertahap supaya halaman tetap ringan */}
      <Reveal className="destination-grid map-list" threshold={0.05}>
        {visibleDestinations.map((item) => (
          <DestinationCard
            key={item.id}
            item={item}
            saved={favorites.includes(item.id)}
            selected={item.id === selectedId}
            onOpen={onOpen}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </Reveal>

      {hasMore && (
        <div className="map-load-more">
          <button
            type="button"
            className="primary-button"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          >
            {t.map.showMore}
          </button>

          <small>{t.map.shown(visibleCount, destinations.length)}</small>
        </div>
      )}
    </section>
  );
}
