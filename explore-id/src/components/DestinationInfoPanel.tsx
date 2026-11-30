import type { Destination } from "../data/destinations";
import { ticketInformation } from "../data/ticketInformation";
import { useLanguage } from "../hooks/useLanguage";
import { googleNavigationUrl } from "./travel";

const COPY = {
  English: {
    close: "Close panel",
    ticket: "Estimated ticket / cost",
    viewDetail: "View details",
    route: "Route in Google Maps",
    note: "Travel time estimates are on the details page.",
  },
  Indonesia: {
    close: "Tutup panel",
    ticket: "Estimasi tiket / biaya",
    viewDetail: "Lihat detail",
    route: "Rute di Google Maps",
    note: "Estimasi waktu tempuh ada di halaman detail.",
  },
};

type DestinationInfoPanelProps = {
  destination: Destination;
  onClose: () => void;
  onOpen: (item: Destination) => void;
};

// Panel di sisi kanan peta saat sebuah marker dipilih.
export default function DestinationInfoPanel({
  destination,
  onClose,
  onOpen,
}: DestinationInfoPanelProps) {
  const { language } = useLanguage();
  const copy = COPY[language];

  const ticket =
    ticketInformation[destination.id]?.ticketPrice?.trim() || destination.price;

  return (
    <aside className="map-info-panel" aria-live="polite">
      <button
        type="button"
        className="map-info-close"
        aria-label={copy.close}
        onClick={onClose}
      >
        ×
      </button>

      <span className="map-info-tag">{destination.category}</span>
      <h3>{destination.name}</h3>
      <p className="map-info-location">⌖ {destination.location}</p>

      <div className="map-info-row">
        <span>{copy.ticket}</span>
        <strong>{ticket}</strong>
      </div>

      <div className="map-info-actions">
        <button
          type="button"
          className="primary-button"
          onClick={() => onOpen(destination)}
        >
          {copy.viewDetail} ↗
        </button>

        <a
          className="map-info-nav"
          href={googleNavigationUrl(destination.position, null, "car")}
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.route} ↗
        </a>
      </div>

      <p className="map-info-note">{copy.note}</p>
    </aside>
  );
}
