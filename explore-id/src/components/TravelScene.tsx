import { useEffect, useRef } from "react";
import { useLanguage } from "../hooks/useLanguage";
import { prefersReducedMotion } from "./Reveal";

/* =========================================
   Adegan perjalanan: pesawat, kapal, perahu layar, mobil, bus, dan motor
   bergerak sendiri dan bereaksi saat kursor / jari mendekat (tanpa perlu diklik).
========================================= */

const TAU = Math.PI * 2;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

// Warna mengikuti tema web (biru-abu ExploreID + aksen pasir dan oranye).
const C = {
  white: "#ffffff",
  mist: "#eaf3f8",
  ice: "#cfe6f3",
  sky: "#7fa6bb",
  slate: "#456477",
  deep: "#2b4656",
  navy: "#0f2430",
  sand: "#f3c98b",
  orange: "#e8833a",
};

export type SceneText = {
  plane: string;
  ship: string;
  perahu: string;
  car: string;
  bus: string;
  motor: string;
};

const TEXT: Record<"English" | "Indonesia", SceneText> = {
  English: {
    plane: "Whoosh!",
    ship: "Toot toot!",
    perahu: "Ahoy!",
    car: "Beep beep!",
    bus: "Honk!",
    motor: "Vroom!",
  },
  Indonesia: {
    plane: "Wuuush!",
    ship: "Tuuut!",
    perahu: "Ahoy!",
    car: "Tin tin!",
    bus: "Pip pip!",
    motor: "Brrmm!",
  },
};

/* ---------- Gambar dasar ---------- */

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);

  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function polygon(ctx: CanvasRenderingContext2D, points: number[]) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);

  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);

  ctx.closePath();
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
}

function wheel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, spin: number) {
  ctx.fillStyle = C.navy;
  circle(ctx, x, y, r);
  ctx.fill();

  ctx.fillStyle = C.ice;
  circle(ctx, x, y, r * 0.52);
  ctx.fill();

  ctx.strokeStyle = C.navy;
  ctx.lineWidth = 1.6;

  for (let k = 0; k < 3; k++) {
    const angle = spin + (k * TAU) / 3;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * r * 0.5, y + Math.sin(angle) * r * 0.5);
    ctx.stroke();
  }

  ctx.fillStyle = C.navy;
  circle(ctx, x, y, r * 0.14);
  ctx.fill();
}

function groundShadow(ctx: CanvasRenderingContext2D, halfWidth: number) {
  ctx.fillStyle = "rgba(10, 25, 40, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 1, halfWidth, 4, 0, 0, TAU);
  ctx.fill();
}

/* ---------- Kendaraan (menghadap kanan, titik (0,0) = tanah / garis air) ---------- */

function drawPlane(ctx: CanvasRenderingContext2D) {
  // sayap jauh
  ctx.fillStyle = "#b9d3e2";
  polygon(ctx, [-2, -2, -26, -17, -14, -17, 16, -2]);
  ctx.fill();

  // sirip ekor
  ctx.fillStyle = C.slate;
  polygon(ctx, [-56, -6, -72, -31, -54, -31, -36, -6]);
  ctx.fill();
  ctx.fillStyle = C.orange;
  polygon(ctx, [-62, -15, -67, -24, -59, -24, -54, -15]);
  ctx.fill();

  // sirip datar ekor
  ctx.fillStyle = "#b9d3e2";
  polygon(ctx, [-54, -3, -70, -9, -60, -9, -42, -3]);
  ctx.fill();

  // badan
  ctx.fillStyle = C.white;
  roundRect(ctx, -62, -11, 126, 22, 11);
  ctx.fill();

  ctx.save();
  roundRect(ctx, -62, -11, 126, 22, 11);
  ctx.clip();
  ctx.fillStyle = C.ice;
  ctx.fillRect(-62, 3, 126, 9);
  ctx.fillStyle = C.slate;
  ctx.fillRect(-62, 1, 126, 2);
  ctx.restore();

  // kokpit dan jendela
  ctx.fillStyle = C.deep;
  polygon(ctx, [40, -6, 54, -6, 60, 0, 40, 0]);
  ctx.fill();

  ctx.fillStyle = C.sky;

  for (let i = 0; i < 8; i++) {
    circle(ctx, -40 + i * 9, -2.5, 2.3);
    ctx.fill();
  }

  // sayap dekat + mesin
  ctx.fillStyle = "#dbe9f2";
  polygon(ctx, [-8, 4, -34, 25, -20, 25, 16, 4]);
  ctx.fill();
  ctx.strokeStyle = "#9fbdd0";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = C.slate;
  roundRect(ctx, -16, 15, 18, 9, 4.5);
  ctx.fill();
  ctx.fillStyle = C.ice;
  roundRect(ctx, -17, 17, 4, 5, 2);
  ctx.fill();
}

function drawShip(ctx: CanvasRenderingContext2D) {
  // lambung
  ctx.fillStyle = "#1d3a4c";
  polygon(ctx, [-84, -18, 96, -18, 76, 6, -78, 6]);
  ctx.fill();

  ctx.fillStyle = C.ice;
  polygon(ctx, [-83, -11, 88, -11, 86, -8, -82, -8]);
  ctx.fill();

  // peti kemas di dek
  const boxes = [C.slate, C.sand, C.sky, C.orange, C.ice, C.slate];

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = boxes[i % boxes.length];
    roundRect(ctx, -14 + i * 22, -31, 20, 13, 1.5);
    ctx.fill();
  }

  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = boxes[(i + 2) % boxes.length];
    roundRect(ctx, -3 + i * 22, -44, 20, 13, 1.5);
    ctx.fill();
  }

  // bangunan kapal di buritan
  ctx.fillStyle = C.white;
  roundRect(ctx, -74, -40, 52, 22, 2);
  ctx.fill();
  roundRect(ctx, -66, -56, 36, 16, 2);
  ctx.fill();
  roundRect(ctx, -62, -64, 24, 8, 2);
  ctx.fill();

  ctx.fillStyle = C.deep;

  for (let i = 0; i < 5; i++) {
    roundRect(ctx, -69 + i * 10, -35, 7, 6, 1);
    ctx.fill();
  }

  for (let i = 0; i < 3; i++) {
    roundRect(ctx, -61 + i * 11, -51, 8, 6, 1);
    ctx.fill();
  }

  roundRect(ctx, -60, -62, 20, 4, 1);
  ctx.fill();

  // cerobong + tiang
  ctx.fillStyle = C.slate;
  roundRect(ctx, -50, -78, 14, 16, 2);
  ctx.fill();
  ctx.fillStyle = C.orange;
  ctx.fillRect(-50, -74, 14, 4);

  ctx.strokeStyle = C.navy;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-26, -64);
  ctx.lineTo(-26, -90);
  ctx.stroke();

  ctx.fillStyle = C.orange;
  polygon(ctx, [-26, -90, -14, -86, -26, -82]);
  ctx.fill();
}

function drawPerahu(ctx: CanvasRenderingContext2D) {
  // layar
  ctx.fillStyle = C.white;
  polygon(ctx, [-14, -76, -14, -13, 27, -15]);
  ctx.fill();
  ctx.fillStyle = C.sand;
  polygon(ctx, [22, -64, 22, -14, 54, -17]);
  ctx.fill();
  ctx.fillStyle = C.mist;
  polygon(ctx, [-14, -74, 60, -20, -14, -20]);
  ctx.globalAlpha = 0.55;
  ctx.fill();
  ctx.globalAlpha = 1;

  // tiang dan tali
  ctx.strokeStyle = C.navy;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(-14, -82);
  ctx.moveTo(22, -12);
  ctx.lineTo(22, -70);
  ctx.stroke();

  ctx.strokeStyle = "rgba(15, 36, 48, 0.45)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-14, -82);
  ctx.lineTo(62, -19);
  ctx.moveTo(-14, -82);
  ctx.lineTo(-48, -11);
  ctx.moveTo(22, -70);
  ctx.lineTo(60, -19);
  ctx.stroke();

  ctx.fillStyle = C.orange;
  polygon(ctx, [-14, -82, -4, -78, -14, -74]);
  ctx.fill();
  polygon(ctx, [22, -70, 31, -67, 22, -64]);
  ctx.fill();

  // lambung melengkung
  ctx.fillStyle = C.deep;
  ctx.beginPath();
  ctx.moveTo(-52, -13);
  ctx.lineTo(64, -19);
  ctx.quadraticCurveTo(50, 7, 12, 9);
  ctx.lineTo(-30, 9);
  ctx.quadraticCurveTo(-48, 7, -52, -13);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = C.sand;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-50, -9);
  ctx.quadraticCurveTo(4, -4, 60, -15);
  ctx.stroke();

  ctx.fillStyle = C.sand;
  roundRect(ctx, -44, -23, 18, 10, 2);
  ctx.fill();
  ctx.fillStyle = C.deep;
  roundRect(ctx, -41, -20, 5, 5, 1);
  ctx.fill();
}

function drawCar(ctx: CanvasRenderingContext2D, spin: number) {
  groundShadow(ctx, 42);

  ctx.fillStyle = C.slate;
  roundRect(ctx, -38, -24, 76, 17, 7);
  ctx.fill();

  ctx.fillStyle = "#5b7f94";
  polygon(ctx, [-24, -24, -15, -39, 15, -39, 28, -24]);
  ctx.fill();

  ctx.fillStyle = C.ice;
  polygon(ctx, [-20, -26, -13.5, -36, -2, -36, -2, -26]);
  ctx.fill();
  polygon(ctx, [1, -26, 1, -36, 13.5, -36, 23, -26]);
  ctx.fill();

  ctx.fillStyle = C.sand;
  roundRect(ctx, 33, -21, 5, 5, 1.5);
  ctx.fill();
  ctx.fillStyle = C.orange;
  roundRect(ctx, -38, -21, 4, 5, 1.5);
  ctx.fill();

  wheel(ctx, -22, -7, 8, spin);
  wheel(ctx, 22, -7, 8, spin);
}

function drawBus(ctx: CanvasRenderingContext2D, spin: number) {
  groundShadow(ctx, 56);

  ctx.fillStyle = C.white;
  roundRect(ctx, -54, -43, 108, 35, 7);
  ctx.fill();

  ctx.save();
  roundRect(ctx, -54, -43, 108, 35, 7);
  ctx.clip();
  ctx.fillStyle = C.slate;
  ctx.fillRect(-54, -22, 108, 10);
  ctx.fillStyle = C.orange;
  ctx.fillRect(-54, -13, 108, 2.4);
  ctx.restore();

  ctx.fillStyle = C.ice;

  for (let i = 0; i < 6; i++) {
    roundRect(ctx, -47 + i * 15, -38, 12, 11, 2);
    ctx.fill();
  }

  ctx.fillStyle = C.sky;
  roundRect(ctx, 38, -38, 12, 14, 2);
  ctx.fill();

  ctx.fillStyle = C.sand;
  roundRect(ctx, 50, -19, 4, 5, 1);
  ctx.fill();
  ctx.fillStyle = C.orange;
  roundRect(ctx, -54, -19, 3, 5, 1);
  ctx.fill();

  wheel(ctx, -34, -8, 8.5, spin);
  wheel(ctx, 34, -8, 8.5, spin);
}

function drawMotor(ctx: CanvasRenderingContext2D, spin: number) {
  groundShadow(ctx, 30);

  // roda (ban berupa cincin)
  for (const x of [-17, 17]) {
    ctx.strokeStyle = C.navy;
    ctx.lineWidth = 3.4;
    circle(ctx, x, -8, 7.4);
    ctx.stroke();

    ctx.strokeStyle = C.ice;
    ctx.lineWidth = 1.2;

    for (let k = 0; k < 3; k++) {
      const angle = spin + (k * TAU) / 3;

      ctx.beginPath();
      ctx.moveTo(x, -8);
      ctx.lineTo(x + Math.cos(angle) * 6, -8 + Math.sin(angle) * 6);
      ctx.stroke();
    }

    ctx.fillStyle = C.navy;
    circle(ctx, x, -8, 1.6);
    ctx.fill();
  }

  // rangka, garpu, setang
  ctx.strokeStyle = C.navy;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-17, -8);
  ctx.lineTo(-4, -19);
  ctx.lineTo(9, -19);
  ctx.moveTo(10, -28);
  ctx.lineTo(17, -8);
  ctx.moveTo(10, -28);
  ctx.lineTo(5, -31);
  ctx.stroke();

  // mesin, tangki, jok
  ctx.fillStyle = C.slate;
  roundRect(ctx, -4, -18, 12, 8, 2);
  ctx.fill();
  ctx.fillStyle = C.orange;
  roundRect(ctx, -8, -27, 21, 9, 4);
  ctx.fill();
  ctx.fillStyle = C.navy;
  roundRect(ctx, -19, -25, 13, 4, 2);
  ctx.fill();

  // pengendara
  ctx.strokeStyle = C.slate;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-9, -26);
  ctx.lineTo(2, -21);
  ctx.lineTo(2, -11);
  ctx.stroke();

  ctx.strokeStyle = C.mist;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-9, -27);
  ctx.lineTo(-4, -43);
  ctx.stroke();

  ctx.strokeStyle = C.mist;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-4, -42);
  ctx.lineTo(7, -31);
  ctx.stroke();

  ctx.fillStyle = C.white;
  circle(ctx, -2, -50, 6.6);
  ctx.fill();
  ctx.fillStyle = C.deep;
  ctx.beginPath();
  ctx.arc(-2, -50, 6.6, -0.55, 0.9);
  ctx.lineTo(-2, -50);
  ctx.fill();
  ctx.lineCap = "butt";
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, alpha: number) {
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  circle(ctx, x, y, 18 * size);
  ctx.fill();
  circle(ctx, x + 22 * size, y - 7 * size, 23 * size);
  ctx.fill();
  circle(ctx, x + 46 * size, y, 17 * size);
  ctx.fill();
  roundRect(ctx, x - 16 * size, y - 2 * size, 80 * size, 18 * size, 9 * size);
  ctx.fill();
}

/* ---------- Adegan ---------- */

type Kind = "plane" | "plane2" | "ship" | "perahu" | "car" | "bus" | "motor";

type Vehicle = {
  kind: Kind;
  x: number;
  y: number;
  baseY: number;
  vy: number;
  speed: number;
  dir: 1 | -1;
  scale: number;
  exc: number; // 0..1 seberapa "heboh" (kursor dekat)
  kick: number; // 0..1 sentakan setelah disentuh
  phase: number;
  spin: number;
  emit: number;
  bubbleStart: number;
  bubbleUntil: number;
  bubbleCooldown: number;
};

type Particle = { x: number; y: number; vx: number; vy: number; age: number; life: number; r0: number; r1: number; alpha: number; kind: "smoke" | "foam" | "trail" | "drop" };

type Cloud = { x: number; y: number; size: number; speed: number; alpha: number };

// Tinggi (px, skala 1) untuk posisi gelembung ucapan dan titik tengah deteksi kursor.
const HEIGHT: Record<Kind, number> = { plane: 44, plane2: 44, ship: 92, perahu: 86, car: 40, bus: 46, motor: 56 };

// Jangkauan reaksi terhadap kursor (px, skala 1) dan seberapa banyak kecepatan bertambah.
const REACH: Record<Kind, number> = { plane: 190, plane2: 150, ship: 170, perahu: 150, car: 120, bus: 130, motor: 110 };
const BOOST: Record<Kind, number> = { plane: 1.1, plane2: 0.8, ship: 1.6, perahu: 1.4, car: 1.1, bus: 0.9, motor: 1.3 };

// Selang waktu (detik) antar-partikel untuk tiap kendaraan.
const EMIT: Record<Kind, number> = { plane: 0.04, plane2: 0.06, ship: 0.14, perahu: 0.16, car: 0.18, bus: 0.2, motor: 0.1 };

export function createTravelScene(canvas: HTMLCanvasElement, getText: () => SceneText, reduced: boolean) {
  const parent = canvas.parentElement;
  const ctx = canvas.getContext("2d");

  if (!parent || !ctx) return () => undefined;

  let width = 0;
  let height = 0;
  let scale = 1;
  let seaTop = 0;
  let roadTop = 0;
  let seaHeight = 0;
  let backBase = 0;
  let shipLine = 0;
  let midBase = 0;
  let perahuLine = 0;
  let frontBase = 0;
  let time = 0;
  let frame = 0;
  let last = 0;
  let visible = false;
  let vehicles: Vehicle[] = [];
  let clouds: Cloud[] = [];
  let particles: Particle[] = [];

  const pointer = { x: -9999, y: -9999, active: false, water: 0, lastX: -9999 };
  let touchTimer = 0;

  /* ----- Tata letak ----- */

  const layout = () => {
    const sceneHeight = clamp(height * 0.42, 200, 340);
    const roadHeight = clamp(sceneHeight * 0.27, 56, 86);

    scale = clamp(width / 1250, 0.7, 1) * clamp(sceneHeight / 300, 0.78, 1.05);
    roadTop = height - roadHeight;
    seaTop = height - sceneHeight;
    seaHeight = roadTop - seaTop;
    backBase = seaTop + seaHeight * 0.1;
    shipLine = backBase + seaHeight * 0.34;
    midBase = shipLine - 3;
    perahuLine = midBase + seaHeight * 0.3;
    frontBase = perahuLine - 3;

    const lane1 = roadTop + roadHeight * 0.52;
    const lane2 = roadTop + roadHeight * 0.82;

    const make = (kind: Kind, dir: 1 | -1, speed: number, size: number, x: number, y: number): Vehicle => ({
      kind,
      x: width * x,
      y,
      baseY: y,
      vy: 0,
      speed,
      dir,
      scale: size * scale,
      exc: 0,
      kick: 0,
      phase: Math.random() * TAU,
      spin: 0,
      emit: Math.random() * 0.2,
      bubbleStart: 0,
      bubbleUntil: 0,
      bubbleCooldown: 0,
    });

    vehicles = [
      make("plane2", -1, 34, 0.62, 0.78, height * 0.13),
      make("plane", 1, 58, 1.15, 0.22, height * 0.22),
      make("ship", 1, 15, 1.08, 0.3, shipLine),
      make("perahu", -1, 21, 1, 0.72, perahuLine),
      make("bus", 1, 44, 0.9, 0.08, lane1),
      make("car", 1, 60, 0.92, 0.52, lane1),
      make("motor", -1, 84, 1.02, 0.86, lane2),
    ];

    clouds = Array.from({ length: 5 }, (_, i) => ({
      x: (width / 5) * i + Math.random() * 80,
      y: height * (0.1 + Math.random() * 0.22),
      size: (0.7 + Math.random() * 0.7) * scale,
      speed: 5 + Math.random() * 9,
      alpha: 0.32 + Math.random() * 0.22,
    }));

    particles = [];
  };

  /* ----- Partikel (asap, jejak, busa, percikan) ----- */

  const spawn = (particle: Particle) => {
    if (particles.length < 360) particles.push(particle);
  };

  const emitFor = (v: Vehicle) => {
    const s = v.scale;
    const behind = (distance: number) => v.x - v.dir * distance * s;

    if (v.kind === "plane" || v.kind === "plane2") {
      spawn({ x: behind(64), y: v.y + 2 * s, vx: 0, vy: 0, age: 0, life: 2.6, r0: 2.5 * s, r1: 12 * s, alpha: 0.6, kind: "trail" });
    } else if (v.kind === "ship") {
      spawn({ x: behind(86), y: shipLine + 2, vx: 0, vy: 0, age: 0, life: 1.9, r0: 4 * s, r1: 17 * s, alpha: 0.5, kind: "foam" });
      spawn({ x: behind(43), y: v.y - 80 * s, vx: -v.dir * 14, vy: -22, age: 0, life: 2, r0: 3 * s, r1: 11 * s, alpha: 0.45, kind: "smoke" });
    } else if (v.kind === "perahu") {
      spawn({ x: behind(52), y: perahuLine + 3, vx: 0, vy: 0, age: 0, life: 1.7, r0: 3 * s, r1: 13 * s, alpha: 0.5, kind: "foam" });
    } else {
      const rear = v.kind === "bus" ? 56 : v.kind === "car" ? 40 : 22;

      spawn({ x: behind(rear), y: v.y - 9 * s, vx: -v.dir * (16 + Math.random() * 14), vy: -(8 + Math.random() * 14), age: 0, life: 1.1, r0: 2.5 * s, r1: 8 * s, alpha: 0.42, kind: "smoke" });
    }
  };

  const splash = (x: number, y: number, count: number) => {
    for (let i = 0; i < count; i++) {
      spawn({
        x,
        y,
        vx: (Math.random() - 0.5) * 140,
        vy: -(90 + Math.random() * 130),
        age: 0,
        life: 0.8,
        r0: 1.6 + Math.random() * 1.8,
        r1: 1,
        alpha: 0.9,
        kind: "drop",
      });
    }
  };

  /* ----- Interaksi ----- */

  const centerY = (v: Vehicle) => v.y - (HEIGHT[v.kind] * v.scale) / 2;

  const say = (v: Vehicle, force: boolean) => {
    if (!force && time < v.bubbleCooldown) return;

    v.bubbleStart = time;
    v.bubbleUntil = time + 1.5;
    v.bubbleCooldown = time + 4.5;
  };

  const onPointerMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();

    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = pointer.x >= 0 && pointer.x <= rect.width && pointer.y >= -30 && pointer.y <= rect.height;

    // Percikan air saat kursor digerakkan di atas laut.
    if (pointer.active && pointer.y > seaTop - 6 && pointer.y < roadTop && Math.abs(pointer.x - pointer.lastX) > 7) {
      splash(pointer.x, pointer.y, 2);
    }

    pointer.lastX = pointer.x;

    if (event.pointerType === "touch") {
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(() => {
        pointer.active = false;
      }, 900);
    }

    start();
  };

  // Disentuh / diketuk: kendaraan terdekat langsung heboh dan "berbunyi".
  const onPointerDown = (event: PointerEvent) => {
    onPointerMove(event);

    if (!pointer.active) return;

    let nearest: Vehicle | null = null;
    let nearestDistance = 200 * scale;

    for (const v of vehicles) {
      const distance = Math.hypot(pointer.x - v.x, pointer.y - centerY(v));

      if (distance < nearestDistance) {
        nearest = v;
        nearestDistance = distance;
      }
    }

    if (nearest) {
      nearest.kick = 1;
      nearest.exc = 1;
      say(nearest, true);
    }

    if (pointer.y > seaTop && pointer.y < roadTop) splash(pointer.x, pointer.y, 14);
  };

  const onMouseOut = (event: MouseEvent) => {
    if (!event.relatedTarget) pointer.active = false;
  };

  /* ----- Pembaruan ----- */

  const update = (dt: number) => {
    time += dt;

    const inWater = pointer.active && pointer.y > seaTop - 6 && pointer.y < roadTop;

    pointer.water += ((inWater ? 1 : 0) - pointer.water) * Math.min(1, dt * 6);

    for (const cloud of clouds) {
      cloud.x += cloud.speed * dt;

      if (cloud.x > width + 120) cloud.x = -140;
    }

    for (const v of vehicles) {
      const distance = Math.hypot(pointer.x - v.x, pointer.y - centerY(v));
      const near = pointer.active && distance < REACH[v.kind] * scale;

      if (near && v.exc < 0.2) say(v, false);

      v.exc += ((near ? 1 : 0) - v.exc) * Math.min(1, dt * 4.5);
      v.kick = Math.max(0, v.kick - dt * 2.2);

      const boost = 1 + v.exc * BOOST[v.kind] + v.kick * 1.2;
      const travelled = v.speed * boost * dt;

      v.x += v.dir * travelled;
      v.spin += travelled / (8.5 * v.scale);

      const margin = 150 * v.scale;

      if (v.dir === 1 && v.x > width + margin) v.x = -margin;
      if (v.dir === -1 && v.x < -margin) v.x = width + margin;

      // Pesawat mengikuti kursor jika kursor ada di langit di dekatnya.
      if (v.kind === "plane") {
        const inSky = pointer.active && pointer.y < seaTop - 12 && Math.abs(pointer.x - v.x) < 300 * scale;
        const target = inSky ? clamp(pointer.y, height * 0.07, seaTop - 40) : v.baseY + Math.sin(time * 0.6 + v.phase) * 6 * scale;
        const before = v.y;

        v.y += (target - v.y) * Math.min(1, dt * 2.4);
        v.vy = (v.y - before) / Math.max(dt, 0.001);
      } else if (v.kind === "plane2") {
        v.y = v.baseY + Math.sin(time * 0.5 + v.phase) * 5 * scale;
      }

      v.emit -= dt;

      if (v.emit <= 0) {
        v.emit = EMIT[v.kind] / (1 + v.exc * 2.2 + v.kick * 3);
        emitFor(v);
      }
    }

    for (const particle of particles) {
      particle.age += dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;

      if (particle.kind === "drop") particle.vy += 520 * dt;
      if (particle.kind === "smoke") particle.vy -= 6 * dt;
    }

    particles = particles.filter((particle) => particle.age < particle.life);
  };

  /* ----- Gambar ----- */

  const waveY = (x: number, base: number, amplitude: number, length: number, speed: number, phase: number) => {
    let y =
      base +
      Math.sin((x / length) * TAU + time * speed + phase) * amplitude +
      Math.sin((x / (length * 0.47)) * TAU - time * speed * 1.3) * amplitude * 0.4;

    // Riak air di sekitar kursor.
    if (pointer.water > 0.01) {
      const d = (x - pointer.x) / (80 * scale);

      y += Math.exp(-d * d) * -15 * scale * pointer.water * Math.sin(time * 9 - Math.abs(x - pointer.x) * 0.06);
    }

    return y;
  };

  const drawWave = (base: number, amplitude: number, length: number, speed: number, phase: number, fill: string) => {
    const step = 6;

    ctx.beginPath();
    ctx.moveTo(0, height);

    for (let x = 0; x <= width + step; x += step) ctx.lineTo(x, waveY(x, base, amplitude * scale, length * scale, speed, phase));

    ctx.lineTo(width + step, height);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();

    ctx.beginPath();

    for (let x = 0; x <= width + step; x += step) {
      const y = waveY(x, base, amplitude * scale, length * scale, speed, phase);

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  };

  const drawMountain = (cx: number, widthPx: number, heightPx: number, fill: string) => {
    const base = backBase + 6;

    ctx.beginPath();
    ctx.moveTo(cx - widthPx / 2, base);
    ctx.quadraticCurveTo(cx - widthPx * 0.12, base - heightPx * 0.5, cx - widthPx * 0.04, base - heightPx);
    ctx.quadraticCurveTo(cx, base - heightPx * 1.05, cx + widthPx * 0.04, base - heightPx);
    ctx.quadraticCurveTo(cx + widthPx * 0.14, base - heightPx * 0.5, cx + widthPx / 2, base);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };

  const drawVehicle = (v: Vehicle) => {
    ctx.save();

    const rumble = Math.sin(time * 42 + v.phase) * 0.7 * v.exc * v.scale;
    const hop = -Math.sin(clamp(v.kick, 0, 1) * Math.PI) * 10 * v.scale;

    ctx.translate(v.x, v.y);
    ctx.scale(v.dir * v.scale, v.scale);

    if (v.kind === "plane" || v.kind === "plane2") {
      ctx.rotate(clamp(v.vy * 0.0032, -0.42, 0.42) + Math.sin(time * 0.9 + v.phase) * 0.02);
      drawPlane(ctx);
    } else if (v.kind === "ship") {
      ctx.rotate(Math.sin(time * 1.3 + v.phase) * (0.016 + 0.04 * v.exc));
      drawShip(ctx);
    } else if (v.kind === "perahu") {
      ctx.translate(0, Math.sin(time * 1.9 + v.phase) * 1.5);
      ctx.rotate(Math.sin(time * 1.7 + v.phase) * (0.03 + 0.07 * v.exc));
      drawPerahu(ctx);
    } else if (v.kind === "car") {
      ctx.translate(0, hop / v.scale + rumble);
      drawCar(ctx, v.spin);
    } else if (v.kind === "bus") {
      ctx.translate(0, hop / v.scale + rumble);
      drawBus(ctx, v.spin);
    } else {
      // Motor: berdiri di roda belakang (wheelie) saat dihampiri.
      const wheelie = clamp((v.exc - 0.45) / 0.55, 0, 1) * 0.3 + v.kick * 0.12;

      ctx.translate(-17, 0);
      ctx.rotate(-wheelie);
      ctx.translate(17, hop / v.scale + rumble);
      drawMotor(ctx, v.spin);
    }

    ctx.restore();
  };

  const drawBubble = (x: number, y: number, text: string, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "700 13px system-ui, -apple-system, sans-serif";

    const w = ctx.measureText(text).width + 24;
    const h = 27;
    const bx = clamp(x - w / 2, 8, width - w - 8);
    const by = y - h - 10 + (1 - alpha) * 8;

    ctx.fillStyle = C.white;
    ctx.shadowColor = "rgba(10, 25, 40, 0.28)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;
    roundRect(ctx, bx, by, w, h, 13.5);
    ctx.fill();

    ctx.shadowColor = "transparent";
    polygon(ctx, [x - 5, by + h - 1, x, by + h + 7, x + 5, by + h - 1]);
    ctx.fill();

    ctx.fillStyle = C.navy;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, bx + w / 2, by + h / 2 + 0.5);
    ctx.restore();
  };

  const render = () => {
    ctx.clearRect(0, 0, width, height);

    // awan
    for (const cloud of clouds) drawCloud(ctx, cloud.x, cloud.y, cloud.size, cloud.alpha);

    // jejak pesawat
    for (const p of particles) {
      if (p.kind !== "trail") continue;

      const t = p.age / p.life;

      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * (1 - t)})`;
      circle(ctx, p.x, p.y, p.r0 + (p.r1 - p.r0) * t);
      ctx.fill();
    }

    // pegunungan di cakrawala
    drawMountain(width * 0.1, width * 0.3, seaHeight * 0.62, "rgba(35, 98, 145, 0.34)");
    drawMountain(width * 0.9, width * 0.34, seaHeight * 0.7, "rgba(35, 98, 145, 0.3)");
    drawMountain(width * 0.52, width * 0.16, seaHeight * 0.26, "rgba(35, 98, 145, 0.24)");

    // laut: lapisan belakang -> kapal -> lapisan tengah -> perahu -> lapisan depan
    const sea = ctx.createLinearGradient(0, seaTop, 0, roadTop);

    sea.addColorStop(0, "rgba(110, 185, 225, 0.55)");
    sea.addColorStop(1, "rgba(30, 100, 150, 0.8)");
    ctx.fillStyle = sea;
    ctx.fillRect(0, backBase - 8, width, roadTop - backBase + 8);

    drawWave(backBase, 4, 170, 0.9, 0, "rgba(140, 205, 235, 0.45)");

    for (const v of vehicles) if (v.kind === "ship") drawVehicle(v);

    drawWave(midBase, 5, 125, 1.1, 1.7, "rgba(58, 138, 190, 0.62)");

    for (const v of vehicles) if (v.kind === "perahu") drawVehicle(v);

    drawWave(frontBase, 6, 95, 1.3, 3.1, "rgba(32, 103, 154, 0.85)");

    // busa jejak kapal & percikan air
    for (const p of particles) {
      if (p.kind !== "foam" && p.kind !== "drop") continue;

      const t = p.age / p.life;

      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * (1 - t)})`;
      circle(ctx, p.x, p.y, p.kind === "drop" ? p.r0 : p.r0 + (p.r1 - p.r0) * t);
      ctx.fill();
    }

    // jalan
    const roadHeight = height - roadTop;

    ctx.fillStyle = "#223846";
    ctx.fillRect(0, roadTop, width, roadHeight);
    ctx.fillStyle = "#5f8196";
    ctx.fillRect(0, roadTop, width, 3);
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";

    for (let x = -((time * 36) % 64); x < width; x += 64) ctx.fillRect(x, roadTop + roadHeight * 0.7, 30, 2.5);

    // kendaraan di jalan (jalur belakang dulu)
    const road = vehicles.filter((v) => v.kind === "bus" || v.kind === "car" || v.kind === "motor");

    road.sort((a, b) => a.y - b.y).forEach(drawVehicle);

    // asap (cerobong dan knalpot)
    for (const p of particles) {
      if (p.kind !== "smoke") continue;

      const t = p.age / p.life;

      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * (1 - t)})`;
      circle(ctx, p.x, p.y, p.r0 + (p.r1 - p.r0) * t);
      ctx.fill();
    }

    // pesawat paling atas
    for (const v of vehicles) if (v.kind === "plane" || v.kind === "plane2") drawVehicle(v);

    // gelembung ucapan
    const text = getText();

    for (const v of vehicles) {
      if (time >= v.bubbleUntil) continue;

      const alpha = clamp(Math.min((time - v.bubbleStart) * 7, (v.bubbleUntil - time) * 4, 1), 0, 1);
      const key = v.kind === "plane2" ? "plane" : v.kind;

      drawBubble(v.x, v.y - HEIGHT[v.kind] * v.scale, text[key], alpha);
    }
  };

  /* ----- Siklus hidup ----- */

  const resize = () => {
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const first = width === 0;

    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    layout();

    // Tanpa animasi: gambar satu adegan statis.
    if (reduced) {
      for (let i = 0; i < 30; i++) update(0.1);
    } else if (first) {
      for (let i = 0; i < 20; i++) update(0.1);
    }

    render();
    start();
  };

  const tick = (now: number) => {
    frame = 0;

    if (!visible) return;

    const dt = Math.min((now - last) / 1000, 0.05);

    last = now;
    update(dt);
    render();
    frame = requestAnimationFrame(tick);
  };

  function start() {
    if (reduced || frame || !visible) return;

    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;

    if (visible) start();
  });

  const resizeObserver = new ResizeObserver(resize);

  resize();
  resizeObserver.observe(parent);
  observer.observe(canvas);

  if (!reduced) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("mouseout", onMouseOut);
  }

  return () => {
    if (frame) cancelAnimationFrame(frame);

    window.clearTimeout(touchTimer);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("mouseout", onMouseOut);
    resizeObserver.disconnect();
    observer.disconnect();
  };
}

// Kanvas adegan; ditaruh di dalam penutup halaman (parent harus position: relative).
export default function TravelScene({ className = "" }: { className?: string }) {
  const { language } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textRef = useRef<SceneText>(TEXT[language]);

  useEffect(() => {
    textRef.current = TEXT[language];
  }, [language]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return undefined;

    return createTravelScene(canvas, () => textRef.current, prefersReducedMotion());
  }, []);

  return <canvas ref={canvasRef} className={`travel-scene ${className}`} aria-hidden="true" />;
}
