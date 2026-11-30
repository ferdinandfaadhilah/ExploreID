import type { TravelMode } from "./travel";

// Ikon garis sederhana untuk tiap kendaraan ("air" = pesawat, dipakai moda Umum antar-pulau).
export default function TravelModeIcon({
  mode,
  size = 24,
}: {
  mode: TravelMode | "air";
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {mode === "motor" && (
        <>
          <circle cx="5.5" cy="16.5" r="3" />
          <circle cx="18.5" cy="16.5" r="3" />
          <path d="M5.5 16.5 9 10.5h5.5l4 6M9 10.5 7.8 7.5H6M14.5 10.5l-1.2-3h2.4" />
        </>
      )}

      {mode === "car" && (
        <>
          <path d="M3.5 16v-3.4l1.9-4.6a1.2 1.2 0 0 1 1.1-.75h11a1.2 1.2 0 0 1 1.1.75l1.9 4.6V16a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" />
          <path d="M3.5 12.5h17" />
          <circle cx="7.5" cy="17.5" r="1.6" fill="currentColor" />
          <circle cx="16.5" cy="17.5" r="1.6" fill="currentColor" />
        </>
      )}

      {mode === "transit" && (
        <>
          <rect x="4.5" y="3.5" width="15" height="13.5" rx="2.5" />
          <path d="M4.5 10.5h15M8 7h8" />
          <circle cx="8.5" cy="19.8" r="1.3" />
          <circle cx="15.5" cy="19.8" r="1.3" />
        </>
      )}

      {mode === "walk" && (
        <>
          <circle cx="13" cy="4.5" r="1.7" />
          <path d="M13 8.2 10.4 11.6 13 14l-1 6M13 8.2l3 3 2.4.6M10.4 11.6 8 14.2M13 14l3 2.2.8 3.8" />
        </>
      )}

      {mode === "air" && (
        <path d="M21 15.5 13.5 11V5.2a1.5 1.5 0 0 0-3 0V11L3 15.5V17l7.5-2v3.6L8.6 20v1.5l3.4-1 3.4 1V20l-1.9-1.4V15l7.5 2z" />
      )}
    </svg>
  );
}
