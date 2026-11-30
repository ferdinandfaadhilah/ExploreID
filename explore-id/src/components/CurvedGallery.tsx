import { useEffect, useRef, useState } from "react";
import type { Destination } from "../data/destinations";
import { useLanguage } from "../hooks/useLanguage";
import Reveal, { prefersReducedMotion } from "./Reveal";

const COPY = {
  English: {
    home: { eyebrow: "AT A GLANCE", title: "A glimpse of the archipelago" },
    more: { eyebrow: "STILL CURIOUS?", title: "More places for you" },
    hint: "Drag, scroll sideways, or use the arrows",
    prev: "Previous destination",
    next: "Next destination",
  },
  Indonesia: {
    home: { eyebrow: "SEKILAS DESTINASI", title: "Sekilas dari Nusantara" },
    more: { eyebrow: "MASIH PENASARAN?", title: "Destinasi lain untukmu" },
    hint: "Geser, scroll ke samping, atau pakai panah",
    prev: "Destinasi sebelumnya",
    next: "Destinasi berikutnya",
  },
};

const SPEED = 42; // px per detik (gerak otomatis)
const GAP = 22;
const COPIES = 3;
const IDLE_MS = 2200; // jeda gerak otomatis setelah pengguna berinteraksi

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const pad = (value: number) => String(value).padStart(2, "0");

type CurvedGalleryProps = {
  items: Destination[];
  variant?: "home" | "more";
  onOpen: (item: Destination) => void;
};

type GalleryState = {
  offset: number;
  dragging: boolean;
  hover: boolean;
  lastX: number;
  lastTime: number;
  moved: number;
  velocity: number; // px per detik, dari lemparan drag
  idleUntil: number;
  glide: { from: number; to: number; start: number; duration: number } | null;
};

// Galeri foto yang bergerak sendiri; kartu di tepi miring seperti layar melengkung.
// Bisa digeser dengan drag (dengan inersia), scroll ke samping / Shift+roda, panah, dan keyboard.
export default function CurvedGallery({ items, variant = "home", onOpen }: CurvedGalleryProps) {
  const { language } = useLanguage();
  const text = COPY[language];
  const copy = text[variant];

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stateRef = useRef<GalleryState>({
    offset: 0,
    dragging: false,
    hover: false,
    lastX: 0,
    lastTime: 0,
    moved: 0,
    velocity: 0,
    idleUntil: 0,
    glide: null,
  });
  const renderRef = useRef<(dt: number) => void>(() => undefined);
  const [active, setActive] = useState(0);

  const count = items.length;
  const list = Array.from({ length: COPIES }, () => items).flat();

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport || count === 0) return undefined;

    const state = stateRef.current;
    const reduced = prefersReducedMotion();
    let frame = 0;
    let last = performance.now();
    let visible = false;
    let current = -1;

    const render = (dt: number) => {
      const first = cardRefs.current[0];

      if (!first) return;

      const now = performance.now();
      const viewportWidth = viewport.clientWidth;
      const cardWidth = first.offsetWidth;
      const step = cardWidth + GAP;
      const setWidth = step * count;

      if (state.glide) {
        // Animasi halus saat tombol panah / keyboard dipakai.
        const progress = clamp((now - state.glide.start) / state.glide.duration, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        state.offset = state.glide.from + (state.glide.to - state.glide.from) * eased;

        if (progress >= 1) state.glide = null;
      } else if (!state.dragging && Math.abs(state.velocity) > 8) {
        // Inersia setelah drag dilepas.
        state.offset -= state.velocity * dt;
        state.velocity *= Math.pow(0.04, dt);
      } else if (!state.dragging && !state.hover && !reduced && now > state.idleUntil) {
        state.offset += SPEED * dt;
      }

      state.offset = ((state.offset % setWidth) + setWidth) % setWidth;

      const shift = viewportWidth / 2 - cardWidth / 2;
      let nearest = 0;
      let nearestDistance = Infinity;

      cardRefs.current.forEach((card, index) => {
        if (!card) return;

        const x = (index - count) * step - state.offset + shift;
        const norm = (x + cardWidth / 2 - viewportWidth / 2) / (viewportWidth / 2);
        const distance = Math.min(Math.abs(norm), 1.6);

        card.style.transform = `translate3d(${x}px,0,0) rotateY(${clamp(-norm, -1.3, 1.3) * 30}deg) scale(${
          1 - Math.min(distance, 1) * 0.14
        })`;
        card.style.zIndex = String(Math.round(100 - distance * 50));
        card.style.opacity = String(clamp(1.3 - Math.max(0, distance - 0.9) * 1.1, 0.3, 1));

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = index % count;
        }
      });

      if (nearest !== current) {
        current = nearest;
        setActive(nearest);
      }
    };

    renderRef.current = render;

    const tick = (now: number) => {
      frame = 0;

      if (!visible) return;

      const dt = Math.min((now - last) / 1000, 0.05);

      last = now;
      render(dt);
      frame = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (visible && !frame && !reduced) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    // Scroll ke samping (trackpad / mouse tilt) atau Shift + roda mouse.
    // Scroll vertikal biasa tetap menggulung halaman.
    const onWheel = (event: WheelEvent) => {
      const horizontal =
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || (event.shiftKey && event.deltaY !== 0);

      if (!horizontal) return;

      event.preventDefault();

      const delta = Math.abs(event.deltaX) > 0 ? event.deltaX : event.deltaY;

      state.glide = null;
      state.velocity = 0;
      state.offset += delta;
      state.idleUntil = performance.now() + IDLE_MS;
      render(0);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      startLoop();
    });

    render(0);
    observer.observe(viewport);
    viewport.addEventListener("wheel", onWheel, { passive: false });
    const onResize = () => render(0);

    window.addEventListener("resize", onResize);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      viewport.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
    };
  }, [count]);

  // Geser satu kartu ke kiri/kanan dengan animasi halus.
  function glideBy(direction: 1 | -1) {
    const first = cardRefs.current[0];

    if (!first) return;

    const state = stateRef.current;
    const step = first.offsetWidth + GAP;
    const reduced = prefersReducedMotion();

    state.velocity = 0;
    state.idleUntil = performance.now() + IDLE_MS;

    if (reduced) {
      state.offset += direction * step;
      renderRef.current(0);

      return;
    }

    state.glide = {
      from: state.offset,
      to: state.offset + direction * step,
      start: performance.now(),
      duration: 520,
    };
  }

  if (count < 3) return null;

  const focused = items[active] ?? items[0];

  return (
    <Reveal as="section" className="explore-section curved-gallery-section">
      <div className="curved-inner">
        <div className="curved-head">
          <div>
            <span className="eyebrow">{copy.eyebrow}</span>
            <h2>{copy.title}</h2>
          </div>

          <div className="curved-arrows">
            <button type="button" aria-label={text.prev} onClick={() => glideBy(-1)}>
              ←
            </button>
            <button type="button" aria-label={text.next} onClick={() => glideBy(1)}>
              →
            </button>
          </div>
        </div>

        <div
          ref={viewportRef}
          className="curved-viewport"
          tabIndex={0}
          aria-label={text.hint}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              glideBy(1);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              glideBy(-1);
            }
          }}
          onPointerDown={(event) => {
            const state = stateRef.current;

            state.dragging = true;
            state.glide = null;
            state.velocity = 0;
            state.lastX = event.clientX;
            state.lastTime = performance.now();
            state.moved = 0;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const state = stateRef.current;

            if (!state.dragging) return;

            const now = performance.now();
            const dx = event.clientX - state.lastX;
            const dt = Math.max(1, now - state.lastTime) / 1000;

            // Kecepatan lemparan (dihaluskan) untuk inersia saat dilepas.
            state.velocity = state.velocity * 0.6 + (dx / dt) * 0.4;
            state.lastX = event.clientX;
            state.lastTime = now;
            state.moved += Math.abs(dx);
            state.offset -= dx;
            state.idleUntil = now + IDLE_MS;
            renderRef.current(0);
          }}
          onPointerUp={() => {
            const state = stateRef.current;

            state.dragging = false;
            state.idleUntil = performance.now() + IDLE_MS;

            if (prefersReducedMotion()) state.velocity = 0;
          }}
          onPointerCancel={() => {
            stateRef.current.dragging = false;
          }}
          onMouseEnter={() => {
            stateRef.current.hover = true;
          }}
          onMouseLeave={() => {
            stateRef.current.hover = false;
          }}
        >
          {list.map((item, index) => {
            const isMiddleCopy = index >= count && index < count * 2;

            return (
              <button
                key={`${index}-${item.id}`}
                type="button"
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                className="curved-card"
                tabIndex={isMiddleCopy ? 0 : -1}
                aria-hidden={isMiddleCopy ? undefined : true}
                onClick={() => {
                  if (stateRef.current.moved < 6) onOpen(item);
                }}
              >
                <img src={item.image} alt={isMiddleCopy ? item.name : ""} loading="lazy" draggable={false} />
                <span className="curved-card-shade" />
                <span className="curved-card-meta">
                  <small>{item.category}</small>
                  <strong>{item.name}</strong>
                </span>
              </button>
            );
          })}
        </div>

        <div className="curved-caption" aria-live="polite">
          <strong>{focused.name}</strong>
          <span>{focused.location}</span>
          <small>
            {pad(active + 1)} / {pad(count)}
          </small>
        </div>
      </div>
    </Reveal>
  );
}
