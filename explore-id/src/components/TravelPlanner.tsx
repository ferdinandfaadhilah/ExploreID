import { useEffect, useMemo, useRef, useState } from "react";
import type { Destination } from "../data/destinations";
import { useLanguage } from "../hooks/useLanguage";
import Reveal from "./Reveal";
import RouteMiniMap, { type RouteLine } from "./RouteMiniMap";
import TravelModeIcon from "./TravelModeIcon";
import {
  MODE_LABELS,
  ORIGIN_CITIES,
  TRAVEL_MODES,
  estimateTrip,
  formatDistance,
  formatDuration,
  formatDurationShort,
  googleNavigationUrl,
  useTravelMode,
  useTravelOrigin,
  type TravelMode,
  type TripEstimate,
} from "./travel";

const COPY = {
  English: {
    eyebrow: "TRAVEL ESTIMATE",
    title: (name: string) => `How long to get to ${name}?`,
    desc: "Choose a starting point, then tap a vehicle to see the route.",
    from: "Starting point",
    to: "Destination",
    choose: "Choose starting point",
    myLocation: "Use my location",
    locating: "Finding your location…",
    yourLocation: "Your location",
    cities: "Cities",
    denied: "Location permission was denied. Pick a city instead.",
    unsupported: "This browser can't detect your location. Pick a city instead.",
    error: "Couldn't get your location. Try again or pick a city.",
    vehicles: "Vehicle",
    noOrigin: "Choose a starting point to see the route and travel time.",
    sea: "Not reachable by land",
    seaDesc: "Your starting point and this destination are separated by sea. Tap the bus icon to see an estimate by plane.",
    airNote: "Estimated by plane, including time at the airport.",
    ferryNote: "Includes ferry crossing time.",
    walkNote: "Walking this far isn't very practical.",
    rough: "Rough estimate from straight-line distance and average speed.",
    open: "Open route in Google Maps",
    originLabel: "Starting point",
  },
  Indonesia: {
    eyebrow: "ESTIMASI PERJALANAN",
    title: (name: string) => `Berapa lama ke ${name}?`,
    desc: "Pilih titik berangkat, lalu ketuk kendaraan untuk melihat rutenya.",
    from: "Titik berangkat",
    to: "Tujuan",
    choose: "Pilih titik berangkat",
    myLocation: "Gunakan lokasi saya",
    locating: "Mencari lokasi kamu…",
    yourLocation: "Lokasi kamu",
    cities: "Kota",
    denied: "Izin lokasi ditolak. Pilih kota sebagai gantinya.",
    unsupported: "Browser ini tidak bisa mendeteksi lokasi. Pilih kota sebagai gantinya.",
    error: "Lokasi belum bisa didapat. Coba lagi atau pilih kota.",
    vehicles: "Kendaraan",
    noOrigin: "Pilih titik berangkat untuk melihat rute dan waktu tempuh.",
    sea: "Tidak bisa lewat darat",
    seaDesc: "Titik berangkat dan destinasi ini terpisah laut. Ketuk ikon bus untuk estimasi via pesawat.",
    airNote: "Estimasi via pesawat, termasuk waktu di bandara.",
    ferryNote: "Sudah termasuk penyeberangan kapal feri.",
    walkNote: "Jalan kaki sejauh ini kurang praktis.",
    rough: "Estimasi kasar dari jarak garis lurus dan kecepatan rata-rata.",
    open: "Buka rute di Google Maps",
    originLabel: "Titik berangkat",
  },
};

// Bagian di halaman Destinasi, gaya Google Maps: titik berangkat, ikon kendaraan bulat dengan
// waktu di bawahnya, lalu rute + kartu hasil yang berubah saat kendaraan diketuk.
export default function TravelPlanner({ destination }: { destination: Destination }) {
  const { language } = useLanguage();
  const copy = COPY[language];
  const labels = MODE_LABELS[language];

  const [mode, setMode] = useTravelMode();
  const { origin, status, locate, chooseCity } = useTravelOrigin();
  const [open, setOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  // Tutup dropdown titik berangkat saat klik di luar atau menekan Escape.
  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event: PointerEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const estimates = useMemo(() => {
    if (!origin) return null;

    const result = {} as Record<TravelMode, TripEstimate>;

    for (const item of TRAVEL_MODES) {
      result[item] = estimateTrip(origin.coords, destination.position, item);
    }

    return result;
  }, [origin, destination]);

  const current = estimates?.[mode] ?? null;

  const originName =
    origin?.source === "gps" ? copy.yourLocation : origin?.label ?? copy.choose;

  const line: RouteLine | null = !current
    ? null
    : !current.available
    ? "blocked"
    : current.viaAir
    ? "air"
    : "ground";

  const bubble = !current
    ? null
    : current.available
    ? `${formatDurationShort(current.minutes, language)} · ${formatDistance(current.distanceKm).replace("± ", "")}`
    : `🌊 ${copy.sea}`;

  const hasError = status === "denied" || status === "unsupported" || status === "error";

  function pickLocation() {
    setOpen(false);
    locate();
  }

  function pickCity(id: string) {
    setOpen(false);
    chooseCity(id);
  }

  return (
    <Reveal as="section" direction="none" className="travel-planner-section">
      <div className="section-top">
        <div>
          <span className="eyebrow">{copy.eyebrow}</span>
          <h2>{copy.title(destination.name)}</h2>
          <p>{copy.desc}</p>
        </div>
      </div>

      <div className="planner-shell">
        <div className="planner-panel">
          {/* Titik berangkat & tujuan */}
          <div className="planner-route">
            <div className="planner-route-line" aria-hidden="true">
              <span className="planner-dot planner-dot-from" />
              <span className="planner-route-dashes" />
              <span className="planner-dot planner-dot-to" />
            </div>

            <div className="planner-route-fields">
              <div className="planner-picker" ref={pickerRef}>
                <button
                  type="button"
                  className="planner-field"
                  aria-haspopup="listbox"
                  aria-expanded={open}
                  onClick={() => setOpen((value) => !value)}
                >
                  <small>{copy.from}</small>
                  <strong>{status === "locating" ? copy.locating : originName}</strong>
                  <span className="planner-chevron" aria-hidden="true">▾</span>
                </button>

                {open && (
                  <div className="planner-list" role="listbox">
                    <button type="button" className="planner-list-main" onClick={pickLocation}>
                      <span aria-hidden="true">📍</span> {copy.myLocation}
                    </button>

                    <p>{copy.cities}</p>

                    {ORIGIN_CITIES.map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        role="option"
                        aria-selected={origin?.cityId === city.id}
                        className={origin?.cityId === city.id ? "is-selected" : ""}
                        onClick={() => pickCity(city.id)}
                      >
                        {city.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="planner-field planner-field-static">
                <small>{copy.to}</small>
                <strong>{destination.name}</strong>
              </div>
            </div>
          </div>

          {hasError && <p className="planner-error">{copy[status]}</p>}

          {/* Ikon kendaraan bulat + waktu di bawahnya */}
          <div className="planner-modes" role="group" aria-label={copy.vehicles}>
            {TRAVEL_MODES.map((item) => {
              const estimate = estimates?.[item] ?? null;
              const blocked = Boolean(estimate && !estimate.available);

              return (
                <div className="planner-mode-wrap" key={item}>
                  <button
                    type="button"
                    className={`planner-round ${mode === item ? "is-active" : ""} ${
                      blocked ? "is-blocked" : ""
                    }`}
                    aria-pressed={mode === item}
                    aria-label={labels[item]}
                    title={blocked ? copy.sea : labels[item]}
                    onClick={() => setMode(item)}
                  >
                    <TravelModeIcon mode={estimate?.viaAir ? "air" : item} size={26} />
                  </button>

                  <small>
                    {estimate && estimate.available
                      ? formatDurationShort(estimate.minutes, language)
                      : estimate
                      ? "—"
                      : labels[item]}
                  </small>
                </div>
              );
            })}
          </div>

          {/* Hasil: berubah (dengan animasi) setiap kendaraan diketuk */}
          <div className="planner-result" key={`${mode}-${origin?.label ?? ""}-${origin?.source ?? ""}`}>
            {!current ? (
              <>
                <p>{copy.noOrigin}</p>

                <button type="button" className="planner-locate" onClick={pickLocation}>
                  <span aria-hidden="true">📍</span> {copy.myLocation}
                </button>
              </>
            ) : current.available ? (
              <>
                <div className="planner-result-head">
                  <span className="planner-result-icon">
                    <TravelModeIcon mode={current.viaAir ? "air" : mode} size={22} />
                  </span>

                  <div>
                    <strong>{formatDuration(current.minutes, language)}</strong>
                    <span>
                      {labels[mode]} · {formatDistance(current.distanceKm)}
                    </span>
                  </div>
                </div>

                {current.viaAir && <em>{copy.airNote}</em>}
                {current.ferry && <em>{copy.ferryNote}</em>}
                {current.impractical && <em>{copy.walkNote}</em>}
                <em>{copy.rough}</em>
              </>
            ) : (
              <>
                <div className="planner-result-head is-blocked">
                  <span className="planner-result-icon">🌊</span>

                  <div>
                    <strong>{copy.sea}</strong>
                    <span>{labels[mode]}</span>
                  </div>
                </div>

                <em>{copy.seaDesc}</em>
              </>
            )}
          </div>

          <a
            className="primary-button planner-open"
            href={googleNavigationUrl(destination.position, origin, mode)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {copy.open} ↗
          </a>
        </div>

        <div className="planner-map">
          <RouteMiniMap
            destination={destination}
            origin={origin ? origin.coords : null}
            originLabel={copy.originLabel}
            line={line}
            bubble={bubble}
          />
        </div>
      </div>

    </Reveal>
  );
}
