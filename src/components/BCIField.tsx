"use client";

import { useEffect, useRef } from "react";

/* BCIField — full-bleed animated hero background.
   A living neural network field: glowing neuron nodes connected by faint
   synaptic fibres, with action-potential pulses that periodically travel
   along edges. Atmospheric, cinematic, never busy. ~80–120 nodes.
   Palette: void #04060f · synapse cyan #3ad0ff · cognition violet #9b6cff
            firing teal #2dd4bf · signal amber #ffd97a                      */

/* ── types ─────────────────────────────────────────────────────────────── */
interface Node {
  x: number; y: number;
  vx: number; vy: number;
  r: number;           // base radius
  phase: number;       // twinkle phase
  tw: number;          // twinkle speed
  col: string;         // base color hex
  firing: number;      // 0..1 flash brightness, decays
}

interface Edge { a: number; b: number; len: number }

interface Pulse {
  edge: number;        // index into edges[]
  t: number;           // 0..1 progress along edge
  speed: number;
  col: string;
}

/* ── deterministic LCG seeded from a constant ───────────────────────────── */
function makeLCG(seed: number) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

/* ── palette ────────────────────────────────────────────────────────────── */
const C_FLUX  = "#3ad0ff";
const C_IRIS  = "#9b6cff";
const C_AXON  = "#2dd4bf";
const C_AMBER = "#ffd97a";
const NODE_COLS = [C_FLUX, C_IRIS, C_AXON, C_AMBER];
const PULSE_COLS = [C_FLUX, C_AXON, C_IRIS];

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/* ── component ──────────────────────────────────────────────────────────── */
export default function BCIField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0, h = 0;

    /* node + edge state — built inside resize so positions scale */
    let nodes: Node[] = [];
    let edges: Edge[] = [];
    let pulses: Pulse[] = [];

    /* ── resize + reinit ─────────────────────────────────────────────── */
    function resize() {
      const rect = canvas!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas!.width  = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    }

    function init() {
      const rand = makeLCG(0xbec1f);
      const count = w < 640 ? 60 : w < 1200 ? 90 : 115;

      nodes = [];
      for (let i = 0; i < count; i++) {
        const col = NODE_COLS[Math.floor(rand() * NODE_COLS.length)];
        nodes.push({
          x: rand() * w,
          y: rand() * h,
          vx: (rand() - 0.5) * 0.22,
          vy: (rand() - 0.5) * 0.18,
          r: rand() * 2.4 + 1.1,
          phase: rand() * Math.PI * 2,
          tw: 0.6 + rand() * 1.6,
          col,
          firing: 0,
        });
      }

      /* connect each node to its 2–4 nearest neighbours */
      const MAX_CONN = 4;
      const MAX_DIST = Math.min(w, h) * 0.26;
      edges = [];
      const edgeSet = new Set<string>();
      for (let i = 0; i < nodes.length; i++) {
        const dists: { j: number; d: number }[] = [];
        for (let j = 0; j < nodes.length; j++) {
          if (i === j) continue;
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < MAX_DIST) dists.push({ j, d });
        }
        dists.sort((a, b) => a.d - b.d);
        const take = Math.min(MAX_CONN, dists.length);
        for (let k = 0; k < take; k++) {
          const key = [Math.min(i, dists[k].j), Math.max(i, dists[k].j)].join(",");
          if (!edgeSet.has(key)) {
            edgeSet.add(key);
            edges.push({ a: i, b: dists[k].j, len: dists[k].d });
          }
        }
      }

      pulses = [];
    }

    resize();

    /* ── pulse spawner ───────────────────────────────────────────────── */
    let tickSincePulse = 0;
    // Deterministic-ish spawn cadence using a counter — no Math.random in loop
    const lcgPulse = makeLCG(0xdeadba);

    function maybeSpawnPulse() {
      tickSincePulse++;
      // spawn roughly every 18–38 frames
      const interval = 18 + Math.floor(lcgPulse() * 20);
      if (tickSincePulse < interval) return;
      tickSincePulse = 0;
      if (edges.length === 0) return;
      const ei = Math.floor(lcgPulse() * edges.length);
      const col = PULSE_COLS[Math.floor(lcgPulse() * PULSE_COLS.length)];
      const speed = 0.004 + lcgPulse() * 0.006;
      pulses.push({ edge: ei, t: 0, speed, col });
      // fire the source node
      nodes[edges[ei].a].firing = 1.0;
    }

    /* ── draw helpers ────────────────────────────────────────────────── */
    function drawNodeGlow(n: Node, alpha: number) {
      const [r, g, b] = hexToRgb(n.col);
      const R = n.r * (2.6 + alpha * 6);
      const grd = ctx!.createRadialGradient(n.x, n.y, 0, n.x, n.y, R);
      grd.addColorStop(0,   `rgba(${r},${g},${b},${(0.55 + alpha * 0.45).toFixed(2)})`);
      grd.addColorStop(0.5, `rgba(${r},${g},${b},${(0.10 + alpha * 0.15).toFixed(2)})`);
      grd.addColorStop(1,   `rgba(${r},${g},${b},0)`);
      ctx!.fillStyle = grd;
      ctx!.beginPath();
      ctx!.arc(n.x, n.y, R, 0, Math.PI * 2);
      ctx!.fill();

      // crisp core dot
      ctx!.fillStyle = `rgba(${r},${g},${b},${(0.7 + alpha * 0.3).toFixed(2)})`;
      ctx!.beginPath();
      ctx!.arc(n.x, n.y, n.r * (0.8 + alpha * 0.5), 0, Math.PI * 2);
      ctx!.fill();
    }

    function drawEdge(a: Node, b: Node, alpha: number) {
      ctx!.beginPath();
      ctx!.moveTo(a.x, a.y);
      ctx!.lineTo(b.x, b.y);
      ctx!.strokeStyle = `rgba(58,208,255,${alpha.toFixed(3)})`;
      ctx!.lineWidth = 0.6;
      ctx!.stroke();
    }

    function drawPulse(p: Pulse) {
      const e = edges[p.edge];
      if (!e) return;
      const na = nodes[e.a], nb = nodes[e.b];
      const px = na.x + (nb.x - na.x) * p.t;
      const py = na.y + (nb.y - na.y) * p.t;
      const [r, g, b] = hexToRgb(p.col);

      // glow halo
      const R = 10;
      const grd = ctx!.createRadialGradient(px, py, 0, px, py, R);
      grd.addColorStop(0,   `rgba(${r},${g},${b},0.85)`);
      grd.addColorStop(0.4, `rgba(${r},${g},${b},0.35)`);
      grd.addColorStop(1,   `rgba(${r},${g},${b},0)`);
      ctx!.fillStyle = grd;
      ctx!.beginPath();
      ctx!.arc(px, py, R, 0, Math.PI * 2);
      ctx!.fill();

      // bright core bead
      ctx!.fillStyle = `rgba(${r},${g},${b},0.95)`;
      ctx!.beginPath();
      ctx!.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx!.fill();
    }

    /* ── parallax drift ──────────────────────────────────────────────── */
    let mx = 0, my = 0;
    const onMove = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth  - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove);

    /* ── main loop ───────────────────────────────────────────────────── */
    let t = 0;
    function frame() {
      t++;
      ctx!.clearRect(0, 0, w, h);

      maybeSpawnPulse();

      /* move nodes — gentle drift with mild parallax */
      for (const n of nodes) {
        n.x += n.vx + mx * 0.12;
        n.y += n.vy + my * 0.09;
        // wrap around edges
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;
        // decay firing flash
        if (n.firing > 0) n.firing = Math.max(0, n.firing - 0.04);
      }

      /* edges — faint synaptic lines */
      for (const e of edges) {
        const na = nodes[e.a], nb = nodes[e.b];
        const dx = na.x - nb.x, dy = na.y - nb.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        // fade by distance: near = more visible
        const alpha = Math.max(0, 0.10 - (d / e.len) * 0.04) * 0.8;
        if (alpha < 0.003) continue;
        // slight distance-based alpha — also give violet edges to iris nodes
        const useIris = na.col === C_IRIS || nb.col === C_IRIS;
        if (useIris) {
          ctx!.beginPath();
          ctx!.moveTo(na.x, na.y);
          ctx!.lineTo(nb.x, nb.y);
          ctx!.strokeStyle = `rgba(155,108,255,${(alpha * 0.9).toFixed(3)})`;
          ctx!.lineWidth = 0.55;
          ctx!.stroke();
        } else {
          drawEdge(na, nb, alpha);
        }
      }

      /* nodes */
      ctx!.globalCompositeOperation = "lighter";
      for (const n of nodes) {
        const twinkle = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * 0.012 * n.tw + n.phase));
        const total   = Math.min(1, twinkle + n.firing * 1.1);
        drawNodeGlow(n, total * 0.7);
      }
      ctx!.globalCompositeOperation = "source-over";

      /* pulses — action potentials */
      ctx!.globalCompositeOperation = "lighter";
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t >= 1) {
          // fire destination node
          const e = edges[p.edge];
          if (e) nodes[e.b].firing = 1.0;
          pulses.splice(i, 1);
          continue;
        }
        drawPulse(p);
      }
      ctx!.globalCompositeOperation = "source-over";

      if (!reduce) raf = requestAnimationFrame(frame);
    }

    frame();
    if (reduce) {
      /* static snapshot for prefers-reduced-motion */
      for (let i = 0; i < 3; i++) frame();
    }

    const onResize = () => { resize(); };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="h-full w-full" aria-hidden />;
}
