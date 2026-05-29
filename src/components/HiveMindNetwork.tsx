"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useLang, T } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   HiveMindNetwork
   System 07 — Hive Minds, Collective Intelligence & Networked Consciousness

   THREE SCALE REGIMES (slider 2 → 64 brains):
     2   — "BrainNet" demonstrated link: decoded motor intention → TMS stimulus
     3–9 — small network: pooling noisy signals → emergent consensus accuracy
     10+ — planetary mesh speculation (dashed, amber "speculative" zone)

   Toggle: DEMONSTRATED (solid links, cyan) vs SPECULATIVE (dashed, amber/rose)
═══════════════════════════════════════════════════════════════════════════ */

/* ── colour palette (raw hex for canvas) ───────────────────────────────── */
const C = {
  void:      "#04060f",
  voidB:     "#080c1e",
  flux:      "#3ad0ff",   // links / transmission
  fluxDim:   "#8fe3ff",
  iris:      "#9b6cff",   // minds / cognition
  irisDim:   "#c4abff",
  axon:      "#2dd4bf",   // shared signal
  axonDim:   "#6ef0dd",
  gold:      "#ffd97a",   // emergent consensus
  plasm:     "#ff5d8f",   // speculative / dissolution
  plasmDim:  "#ff93b6",
  ink:       "#f5f6ff",
  ink3:      "#b0b5d8",
  ink5:      "#767ba2",
};

/* ── types ──────────────────────────────────────────────────────────────── */
interface Brain {
  /** Index used for deterministic seeding */
  idx: number;
  /** Canvas-fraction coordinates, computed from index */
  x: number;
  y: number;
  phase: number;     // offset for oscillation, seeded by idx
  role: "sender" | "receiver" | "peer" | "planet";
  vote: number;      // 0 or 1 — local "noisy" decision
  radius: number;
}

interface Pulse {
  from: number;
  to: number;
  progress: number;  // 0 → 1
  speed: number;
  color: string;
  alpha: number;
  speculative: boolean;
}

/* ── deterministic pseudo-random seeded by index ───────────────────────── */
function seededFloat(seed: number, salt: number = 0): number {
  const x = Math.sin(seed * 9301 + salt * 49297 + 233720) * 43758.5453;
  return x - Math.floor(x);
}

/* ── layout: place N brains on a canvas deterministically ──────────────── */
function layoutBrains(n: number, w: number, h: number): Brain[] {
  const out: Brain[] = [];

  if (n === 2) {
    // BrainNet: two brains face-to-face, horizontal
    const margin = w * 0.22;
    const cy = h * 0.5;
    out.push({ idx: 0, x: margin,     y: cy, phase: 0,    role: "sender",   vote: 1, radius: 32 });
    out.push({ idx: 1, x: w - margin, y: cy, phase: 1.57, role: "receiver", vote: 0, radius: 32 });
    return out;
  }

  if (n <= 9) {
    // small network: circle layout
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r  = Math.min(w, h) * 0.3;
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      out.push({
        idx:   i,
        x:     cx + Math.cos(angle) * r,
        y:     cy + Math.sin(angle) * r,
        phase: seededFloat(i) * Math.PI * 2,
        role:  "peer",
        vote:  seededFloat(i, 1) > 0.5 ? 1 : 0,
        radius: 22,
      });
    }
    return out;
  }

  // many brains: distributed across a stylised globe ellipse
  const cx = w * 0.5;
  const cy = h * 0.5;
  const rx = w * 0.42;
  const ry = h * 0.36;
  for (let i = 0; i < n; i++) {
    const frac = i / n;
    // Fibonacci-sphere-like spread on the ellipse
    const angle = frac * Math.PI * 2 * 2.618; // golden ratio
    const lat = Math.asin(2 * frac - 1) * 0.8;
    const cosLat = Math.cos(lat);
    out.push({
      idx:   i,
      x:     cx + rx * cosLat * Math.cos(angle),
      y:     cy + ry * Math.sin(lat),
      phase: seededFloat(i) * Math.PI * 2,
      role:  "planet",
      vote:  seededFloat(i, 1) > 0.5 ? 1 : 0,
      radius: 8 + seededFloat(i, 2) * 6,
    });
  }
  return out;
}

/* ── build link pairs for a given brain count ──────────────────────────── */
function buildLinks(n: number): Array<[number, number]> {
  if (n === 2) return [[0, 1]];
  if (n <= 9) {
    // ring + random mesh
    const links: Array<[number, number]> = [];
    for (let i = 0; i < n; i++) links.push([i, (i + 1) % n]);
    // a few extra chords
    for (let i = 0; i < n; i++) {
      const j = (i + Math.floor(n / 2)) % n;
      if (j !== i) links.push([i, j]);
    }
    return links;
  }
  // planet mesh: each node connects to 2–4 neighbours by proximity (deterministic)
  const links: Array<[number, number]> = [];
  const seen = new Set<string>();
  for (let i = 0; i < n; i++) {
    const degree = 2 + Math.floor(seededFloat(i, 3) * 3);
    for (let k = 0; k < degree; k++) {
      const j = Math.floor(seededFloat(i, k + 10) * n);
      if (j === i) continue;
      const key = [Math.min(i, j), Math.max(i, j)].join("-");
      if (!seen.has(key)) {
        seen.add(key);
        links.push([i, j]);
      }
    }
  }
  return links;
}

/* ── collective accuracy model (simple pooling) ─────────────────────────── */
function collectiveAccuracy(n: number, individualAcc = 0.65): number {
  // Law of large numbers: accuracy → 1 as n grows (simple majority vote)
  // analytical formula for majority rule on n Bernoulli(p) votes
  if (n <= 1) return individualAcc;
  let prob = 0;
  const majority = Math.floor(n / 2) + 1;
  // binomial CDF
  let choose = 1;
  for (let k = 0; k <= n; k++) {
    if (k > 0) choose = (choose * (n - k + 1)) / k;
    if (k >= majority) {
      prob += choose * Math.pow(individualAcc, k) * Math.pow(1 - individualAcc, n - k);
    }
  }
  return Math.min(prob, 0.9995);
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main component
═══════════════════════════════════════════════════════════════════════════ */
export default function HiveMindNetwork() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);

  /* ── state ────────────────────────────────────────────────────────────── */
  const [brainCount, setBrainCount] = useState(2);
  const [frame, setFrame]           = useState<"demonstrated" | "speculative">("demonstrated");
  const [consensus, setConsensus]   = useState(0); // 0..1 shared-decision progress
  const [question, setQuestion]     = useState(0); // rotates through philosophical ?s

  /* ── mutable refs for rAF loop ────────────────────────────────────────── */
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const rafRef       = useRef<number>(0);
  const tRef         = useRef<number>(0);
  const pulseRef     = useRef<Pulse[]>([]);
  const brainsRef    = useRef<Brain[]>([]);
  const linksRef     = useRef<Array<[number, number]>>([]);
  const countRef     = useRef(brainCount);
  const frameRef     = useRef(frame);
  const consensusRef = useRef(0);

  /* keep refs in sync */
  useEffect(() => { countRef.current  = brainCount; }, [brainCount]);
  useEffect(() => { frameRef.current  = frame;      }, [frame]);

  /* ── consensus animation: fires when brainCount > 2 ────────────────────── */
  const triggerConsensus = useCallback(() => {
    consensusRef.current = 0;
    setConsensus(0);
    const animate = () => {
      consensusRef.current = Math.min(consensusRef.current + 0.012, 1);
      setConsensus(consensusRef.current);
      if (consensusRef.current < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, []);

  /* ── rebuild layout when count changes ─────────────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width  || 640;
    const h = canvas.height || 400;
    brainsRef.current = layoutBrains(brainCount, w, h);
    linksRef.current  = buildLinks(brainCount);
    pulseRef.current  = [];
    if (brainCount > 2) triggerConsensus();
    else { consensusRef.current = 0; setConsensus(0); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brainCount]);

  /* ── main animation loop ─────────────────────────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      canvas!.width  = Math.floor(rect.width  * dpr);
      canvas!.height = Math.floor(rect.height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      // rebuild layout after resize
      const lw = rect.width;
      const lh = rect.height;
      brainsRef.current = layoutBrains(countRef.current, lw, lh);
      linksRef.current  = buildLinks(countRef.current);
    }
    resize();
    window.addEventListener("resize", resize);

    // --- pulse spawner: runs every N frames
    let spawnTimer = 0;

    function drawBackground(w: number, h: number) {
      const grad = ctx!.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      grad.addColorStop(0,   "rgba(12,10,34,0.9)");
      grad.addColorStop(0.5, "rgba(8,12,30,0.96)");
      grad.addColorStop(1,   "rgba(4,6,15,1)");
      ctx!.fillStyle = grad;
      ctx!.fillRect(0, 0, w, h);

      // starfield (deterministic)
      for (let i = 0; i < 55; i++) {
        const sx = seededFloat(i, 0) * w;
        const sy = seededFloat(i, 1) * h;
        const sr = 0.5 + seededFloat(i, 2) * 0.9;
        ctx!.beginPath();
        ctx!.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(176,181,216,${0.08 + seededFloat(i, 3) * 0.14})`;
        ctx!.fill();
      }
    }

    function drawGlobeEllipse(w: number, h: number, t: number) {
      if (countRef.current < 10) return;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rx = w * 0.42;
      const ry = h * 0.36;
      const isSpec = frameRef.current === "speculative";

      // outer glow ring
      ctx!.save();
      ctx!.globalAlpha = 0.14 + 0.06 * Math.sin(t * 0.4);
      ctx!.strokeStyle = isSpec ? C.plasm : C.flux;
      ctx!.lineWidth   = 1;
      ctx!.setLineDash(isSpec ? [4, 8] : []);
      ctx!.beginPath();
      ctx!.ellipse(cx, cy, rx * 1.06, ry * 1.06, 0, 0, Math.PI * 2);
      ctx!.stroke();
      ctx!.setLineDash([]);
      ctx!.restore();

      // latitude lines
      ctx!.save();
      ctx!.globalAlpha = 0.07;
      ctx!.strokeStyle = isSpec ? C.plasmDim : C.fluxDim;
      ctx!.lineWidth   = 0.8;
      ctx!.setLineDash([2, 6]);
      for (let lat = -60; lat <= 60; lat += 30) {
        const r = Math.cos((lat * Math.PI) / 180);
        ctx!.beginPath();
        ctx!.ellipse(cx, cy + ry * Math.sin((lat * Math.PI) / 180), rx * r, ry * 0.18 * r, 0, 0, Math.PI * 2);
        ctx!.stroke();
      }
      // meridian
      ctx!.beginPath();
      ctx!.ellipse(cx, cy, rx * 0.35, ry, 0, 0, Math.PI * 2);
      ctx!.stroke();
      ctx!.setLineDash([]);
      ctx!.restore();
    }

    function drawLinks(w: number, h: number, t: number) {
      const brains   = brainsRef.current;
      const links    = linksRef.current;
      const isSpec   = frameRef.current === "speculative";
      const isMesh   = countRef.current >= 10;
      const isSmall  = countRef.current > 2 && !isMesh;

      for (const [a, b] of links) {
        const ba = brains[a];
        const bb = brains[b];
        if (!ba || !bb) continue;

        const pulse = 0.4 + 0.18 * Math.sin(t * 0.7 + ba.phase);

        // color logic
        let color: string;
        if (isSpec) {
          color = isMesh ? C.plasm : C.axon;
        } else {
          color = isMesh ? `rgba(58,208,255,${pulse * 0.35})` : C.flux;
        }

        ctx!.save();
        ctx!.globalAlpha = isMesh ? (isSpec ? 0.25 : 0.18) : (isSpec ? 0.55 : 0.65);
        ctx!.strokeStyle = color;
        ctx!.lineWidth   = isMesh ? 0.8 : (isSmall ? 1.2 : 1.8);

        // speculative = dashed; demonstrated = solid
        if (isSpec) {
          ctx!.setLineDash([4, 7]);
        } else if (countRef.current === 2) {
          ctx!.setLineDash([]);
        } else {
          ctx!.setLineDash([6, 4]);
        }

        ctx!.beginPath();
        ctx!.moveTo(ba.x, ba.y);
        ctx!.lineTo(bb.x, bb.y);
        ctx!.stroke();
        ctx!.setLineDash([]);
        ctx!.restore();
      }
    }

    function drawBrain(b: Brain, t: number) {
      const isSpec = frameRef.current === "speculative";
      const n      = countRef.current;

      const pulse  = 0.55 + 0.45 * Math.sin(t * 1.8 + b.phase);
      const r      = b.radius;

      // role→color
      let nodeColor: string;
      if (b.role === "sender")   nodeColor = C.flux;
      else if (b.role === "receiver") nodeColor = C.axon;
      else if (b.role === "planet")   nodeColor = isSpec ? C.plasm : C.iris;
      else                             nodeColor = C.iris;

      // glow halo
      ctx!.save();
      const glow = ctx!.createRadialGradient(b.x, b.y, r * 0.2, b.x, b.y, r * 2.4);
      glow.addColorStop(0, nodeColor + "44");
      glow.addColorStop(1, nodeColor + "00");
      ctx!.fillStyle = glow;
      ctx!.globalAlpha = pulse * 0.6;
      ctx!.beginPath();
      ctx!.arc(b.x, b.y, r * 2.4, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.restore();

      // node body — stylised brain glyph (circle + inner folds)
      ctx!.save();
      ctx!.globalAlpha = 0.75 + 0.25 * pulse;

      // fill
      const bodyGrad = ctx!.createRadialGradient(
        b.x - r * 0.2, b.y - r * 0.2, 0,
        b.x, b.y, r
      );
      const alpha1 = Math.round((0.6 + 0.3 * pulse) * 255).toString(16).padStart(2, "0");
      const alpha2 = Math.round(0.18 * 255).toString(16).padStart(2, "0");
      bodyGrad.addColorStop(0, nodeColor + alpha1);
      bodyGrad.addColorStop(1, nodeColor + alpha2);
      ctx!.fillStyle = bodyGrad;
      ctx!.beginPath();
      ctx!.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx!.fill();

      // ring
      ctx!.strokeStyle = nodeColor + "cc";
      ctx!.lineWidth   = n >= 10 ? 0.8 : 1.4;
      ctx!.beginPath();
      ctx!.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx!.stroke();

      // inner fold lines (brain texture) — only for larger nodes
      if (r >= 16) {
        ctx!.globalAlpha = 0.3 * pulse;
        ctx!.strokeStyle = nodeColor;
        ctx!.lineWidth   = 0.8;
        // three gentle arcs suggesting brain folds
        for (let fi = 0; fi < 3; fi++) {
          const offset = (fi - 1) * r * 0.28;
          ctx!.beginPath();
          ctx!.arc(b.x + offset * 0.4, b.y - r * 0.1, r * 0.55, Math.PI + 0.3, Math.PI * 2 - 0.3);
          ctx!.stroke();
        }
      }

      ctx!.restore();

      // role label for n=2
      if (n === 2 && r >= 24) {
        ctx!.save();
        ctx!.font = '700 10px "JetBrains Mono", monospace';
        ctx!.fillStyle = nodeColor;
        ctx!.textAlign = "center";
        ctx!.globalAlpha = 0.85;
        const label = b.role === "sender"
          ? L("SENDER", "发送方")
          : L("RECEIVER", "接收方");
        ctx!.fillText(label, b.x, b.y + r + 14);
        ctx!.restore();
      }
    }

    function drawPulses(t: number) {
      const pulses = pulseRef.current;
      const brains = brainsRef.current;

      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.progress += p.speed;
        if (p.progress > 1.15) { pulses.splice(i, 1); continue; }

        const ba = brains[p.from];
        const bb = brains[p.to];
        if (!ba || !bb) continue;

        const prog = Math.min(p.progress, 1);
        const px   = ba.x + (bb.x - ba.x) * prog;
        const py   = ba.y + (bb.y - ba.y) * prog;

        ctx!.save();
        ctx!.globalAlpha = p.alpha * (1 - prog * 0.6);
        ctx!.fillStyle   = p.color;
        ctx!.shadowColor = p.color;
        ctx!.shadowBlur  = 8;
        const dotR = countRef.current >= 10 ? 2.5 : 4;
        ctx!.beginPath();
        ctx!.arc(px, py, dotR, 0, Math.PI * 2);
        ctx!.fill();

        // tail
        const tailLen = 0.08;
        const tailProg = Math.max(prog - tailLen, 0);
        const tx = ba.x + (bb.x - ba.x) * tailProg;
        const ty = ba.y + (bb.y - ba.y) * tailProg;
        const tailGrad = ctx!.createLinearGradient(px, py, tx, ty);
        tailGrad.addColorStop(0, p.color + "88");
        tailGrad.addColorStop(1, p.color + "00");
        ctx!.strokeStyle = tailGrad;
        ctx!.lineWidth   = dotR * 0.85;
        ctx!.shadowBlur  = 0;
        ctx!.beginPath();
        ctx!.moveTo(px, py);
        ctx!.lineTo(tx, ty);
        ctx!.stroke();

        ctx!.restore();
      }
    }

    function drawConsensusRing(w: number, h: number) {
      const n   = countRef.current;
      if (n <= 2) return;
      const acc = collectiveAccuracy(n);
      const cv  = consensusRef.current;
      if (cv < 0.05) return;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const r  = Math.min(w, h) * (n < 10 ? 0.13 : 0.12);

      ctx!.save();
      ctx!.globalAlpha = cv * 0.8;

      // arc showing accuracy
      const arcEnd = -Math.PI / 2 + acc * Math.PI * 2;
      ctx!.strokeStyle = C.gold;
      ctx!.lineWidth   = 3;
      ctx!.shadowColor = C.gold;
      ctx!.shadowBlur  = 14;
      ctx!.beginPath();
      ctx!.arc(cx, cy, r, -Math.PI / 2, arcEnd);
      ctx!.stroke();

      // track
      ctx!.globalAlpha = cv * 0.18;
      ctx!.strokeStyle = C.gold;
      ctx!.shadowBlur  = 0;
      ctx!.lineWidth   = 1;
      ctx!.beginPath();
      ctx!.arc(cx, cy, r, 0, Math.PI * 2);
      ctx!.stroke();

      // accuracy text
      ctx!.globalAlpha  = cv;
      ctx!.fillStyle    = C.gold;
      ctx!.font         = `700 ${n < 10 ? 14 : 11}px "JetBrains Mono", monospace`;
      ctx!.textAlign    = "center";
      ctx!.textBaseline = "middle";
      ctx!.shadowBlur   = 10;
      const pct = Math.round(acc * 100);
      ctx!.fillText(`${pct}%`, cx, cy - 4);
      ctx!.font = `400 ${n < 10 ? 8 : 6}px "JetBrains Mono", monospace`;
      ctx!.shadowBlur = 0;
      ctx!.fillStyle  = C.ink3;
      ctx!.fillText(lang === "zh" ? "集体准确率" : "collective", cx, cy + 10);

      ctx!.restore();
    }

    /* ── draw speculative zone marker ────────────────────────────────────── */
    function drawSpecLabel(w: number, h: number) {
      if (frameRef.current !== "speculative") return;
      ctx!.save();
      ctx!.font = '600 9px "JetBrains Mono", monospace';
      ctx!.fillStyle = C.plasm + "cc";
      ctx!.textAlign = "left";
      ctx!.fillText(lang === "zh" ? "◈ 推测性未来" : "◈ SPECULATIVE FUTURE", 12, h - 14);
      ctx!.restore();
    }

    /* ── 2-brain BrainNet annotation ─────────────────────────────────────── */
    function drawBrainNetAnnotation(w: number, h: number) {
      if (countRef.current !== 2) return;
      const cy = h * 0.5;

      ctx!.save();
      ctx!.globalAlpha = 0.7;
      ctx!.font = '400 9.5px "JetBrains Mono", monospace';
      ctx!.textAlign = "center";
      ctx!.fillStyle = C.fluxDim;
      const line1 = lang === "zh"
        ? "解码运动意图 → 经颅磁刺激"
        : "decoded motor intent → TMS stimulation";
      ctx!.fillText(line1, w * 0.5, cy - 52);
      ctx!.font = '400 8.5px "JetBrains Mono", monospace';
      ctx!.fillStyle = C.ink5;
      const line2 = lang === "zh"
        ? "BrainNet · 2019 · 华盛顿大学 / CMU"
        : "BrainNet · 2019 · UWash / CMU · crude but real";
      ctx!.fillText(line2, w * 0.5, cy - 38);
      ctx!.restore();

      // arrow between brains
      const x0 = w * 0.22 + 32;
      const x1 = w * 0.78 - 32;
      ctx!.save();
      ctx!.globalAlpha = 0.5 + 0.25 * Math.sin(tRef.current * 1.4);
      ctx!.strokeStyle = C.flux;
      ctx!.lineWidth   = 1.5;
      ctx!.beginPath();
      ctx!.moveTo(x0, cy);
      ctx!.lineTo(x1 - 10, cy);
      ctx!.stroke();
      // arrowhead
      ctx!.fillStyle = C.flux;
      ctx!.beginPath();
      ctx!.moveTo(x1, cy);
      ctx!.lineTo(x1 - 12, cy - 5);
      ctx!.lineTo(x1 - 12, cy + 5);
      ctx!.closePath();
      ctx!.fill();
      ctx!.restore();
    }

    let lastTs = 0;

    function tick(ts: number) {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      tRef.current += dt;
      const t = tRef.current;

      const rect = canvas!.getBoundingClientRect();
      const w    = rect.width;
      const h    = rect.height;

      ctx!.clearRect(0, 0, w, h);
      drawBackground(w, h);
      drawGlobeEllipse(w, h, t);
      drawLinks(w, h, t);

      // spawn pulses
      spawnTimer += dt;
      const spawnInterval = countRef.current >= 10 ? 0.12 : 0.35;
      if (spawnTimer > spawnInterval) {
        spawnTimer = 0;
        const links  = linksRef.current;
        const brains = brainsRef.current;
        const isSpec = frameRef.current === "speculative";
        const n      = countRef.current;

        if (links.length > 0) {
          const li = Math.floor(seededFloat(
            Math.floor(t * 7) % 1000, pulseRef.current.length % 13
          ) * links.length);
          const [a, b] = links[li % links.length];
          const dir    = seededFloat(li, 99) > 0.5 ? 1 : -1;
          const from   = dir === 1 ? a : b;
          const to     = dir === 1 ? b : a;
          if (brains[from] && brains[to]) {
            const color = isSpec
              ? (n >= 10 ? C.plasm   : C.axon)
              : (n >= 10 ? C.fluxDim : C.flux);
            pulseRef.current.push({
              from, to,
              progress: 0,
              speed:    n >= 10 ? 0.45 + seededFloat(li, 5) * 0.35 : 0.6 + seededFloat(li, 5) * 0.4,
              color,
              alpha:    0.7 + seededFloat(li, 6) * 0.3,
              speculative: isSpec,
            });
            // cap pool size
            if (pulseRef.current.length > 80) pulseRef.current.shift();
          }
        }
      }

      drawPulses(t);
      for (const b of brainsRef.current) drawBrain(b, t);
      drawConsensusRing(w, h);
      drawBrainNetAnnotation(w, h);
      drawSpecLabel(w, h);

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  /* ── UI data ─────────────────────────────────────────────────────────── */
  const QUESTIONS = [
    {
      en: "If your thoughts are transmitted into another brain, whose intention is it?",
      zh: "如果你的思想被传入另一个大脑，意图属于谁？",
    },
    {
      en: "Does a networked consciousness still contain individual selves, or dissolve them?",
      zh: "联网的意识是否仍包含个体自我，还是将其溶解？",
    },
    {
      en: "Language and markets are already a loose hive mind. A neural layer removes friction — but also privacy.",
      zh: "语言与市场已是松散的群体意识。神经层消除了摩擦——但也消除了隐私。",
    },
    {
      en: "Is civilisation already a kind of distributed mind — and BCI just increases the bandwidth?",
      zh: "文明是否已是某种分布式心智——脑机接口只是提升了带宽？",
    },
  ];

  const acc = collectiveAccuracy(brainCount);

  const scaleLabel =
    brainCount === 2
      ? L("2 Brains — Demonstrated Today", "2个大脑 — 当今已实证")
      : brainCount <= 9
      ? L(`${brainCount} Brains — Near-Future (plausible)`, `${brainCount}个大脑 — 近期未来（合理推测）`)
      : L(`${brainCount} Brains — Speculative Extrapolation`, `${brainCount}个大脑 — 推测性外推`);

  const isSpeculative = brainCount > 9 || frame === "speculative";

  return (
    <div className="w-full space-y-6">
      {/* ── header ───────────────────────────────────────────────────────── */}
      <div>
        <p className="label-mono mb-1">
          <T v={{ en: "System 07 · Most Speculative", zh: "系统 07 · 最具推测性" }} />
        </p>
        <h3 className="display text-2xl md:text-3xl leading-tight mb-2">
          <span className="spark-text">
            <T v={{ en: "Hive Minds & Networked Consciousness", zh: "群体思维与联网意识" }} />
          </span>
        </h3>
        <p className="text-ink-400 text-sm max-w-2xl leading-relaxed">
          <T v={{
            en: "Scaling from a crude two-brain link (real, demonstrated 2019) to planetary neural meshes (speculative extrapolation). Civilisation is already a loose hive mind via language, markets, and institutions — a neural layer removes friction, but also privacy.",
            zh: "从粗糙的双脑链路（真实，2019年已证明）扩展至行星级神经网格（推测性外推）。文明通过语言、市场与制度已是松散的群体意识——神经层消除摩擦，但也消除隐私。",
          }} />
        </p>
        <div className="rule-flux mt-3 h-px rounded" />
      </div>

      {/* ── two-column layout ────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">

        {/* ── canvas ──────────────────────────────────────────────────────── */}
        <div
          className="relative rounded-xl overflow-hidden border border-iris-500/20 bg-void-950"
          style={{ boxShadow: `0 0 60px -22px ${isSpeculative ? "rgba(255,93,143,0.28)" : "rgba(58,208,255,0.22)"}` }}
        >
          <canvas
            ref={canvasRef}
            className="block w-full"
            style={{ aspectRatio: "16/9", minHeight: 220 }}
            aria-label={L("Hive mind network visualisation", "群体思维网络可视化")}
          />

          {/* speculative zone overlay banner */}
          {isSpeculative && (
            <div
              className="absolute top-2 left-2 right-2 flex items-center gap-2 px-3 py-1.5 rounded-lg rise-in"
              style={{
                background: "rgba(255,93,143,0.10)",
                border:     "1px dashed rgba(255,93,143,0.45)",
              }}
            >
              <span style={{ color: "#ff93b6", fontSize: "0.6rem", letterSpacing: "0.2em", fontFamily: "JetBrains Mono, monospace", textTransform: "uppercase" }}>
                <T v={{ en: "⚠ Speculative zone — extrapolation beyond current science", zh: "⚠ 推测区域 — 超出现有科学的外推" }} />
              </span>
            </div>
          )}

          {/* demonstrated badge */}
          {!isSpeculative && brainCount === 2 && (
            <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full border border-flux-500/35 text-[0.6rem] font-mono text-flux-400/80 bg-void-950/80">
              <T v={{ en: "demonstrated · 2019", zh: "已证明 · 2019年" }} />
            </div>
          )}

          {/* collective accuracy badge */}
          {brainCount > 2 && (
            <div
              className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
              style={{ background: "rgba(4,6,15,0.82)", border: "1px solid rgba(255,217,122,0.3)" }}
            >
              <span style={{ color: C.gold, fontFamily: "JetBrains Mono, monospace", fontSize: "0.62rem", letterSpacing: "0.1em" }}>
                {Math.round(acc * 100)}%
              </span>
              <span style={{ color: "#767ba2", fontFamily: "JetBrains Mono, monospace", fontSize: "0.58rem" }}>
                <T v={{ en: "collective acc.", zh: "集体准确率" }} />
              </span>
            </div>
          )}
        </div>

        {/* ── controls panel ──────────────────────────────────────────────── */}
        <div className="flex flex-col gap-4">

          {/* scale slider */}
          <div className="panel rounded-xl p-5 flex flex-col gap-4">
            <p className="label-mono text-flux-400">
              <T v={{ en: "Scale", zh: "规模" }} />
            </p>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-ink-300">
                  <T v={{ en: "Brain count", zh: "大脑数量" }} />
                </span>
                <span className="text-xs font-mono text-flux-400">
                  {brainCount === 2 ? "2" : brainCount <= 9 ? brainCount : `${brainCount}`}
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={64}
                step={1}
                value={brainCount}
                onChange={(e) => setBrainCount(parseInt(e.target.value, 10))}
                className="w-full h-1 rounded"
                style={{ accentColor: isSpeculative ? C.plasm : C.flux }}
              />
              <div className="flex justify-between mt-1">
                <span className="text-[0.58rem] font-mono text-ink-500">2</span>
                <span className="text-[0.58rem] font-mono text-ink-500">64</span>
              </div>
              <p className="text-[0.62rem] font-mono mt-2 leading-relaxed"
                 style={{ color: isSpeculative ? C.plasmDim : C.axonDim }}>
                {scaleLabel}
              </p>
            </div>

            {/* frame toggle */}
            <div>
              <p className="text-xs font-mono text-ink-300 mb-2">
                <T v={{ en: "Framing", zh: "叙事框架" }} />
              </p>
              <div className="flex rounded-lg overflow-hidden border border-flux-500/20">
                <button
                  onClick={() => setFrame("demonstrated")}
                  className={`flex-1 py-1.5 text-[0.68rem] font-mono transition-all ${
                    frame === "demonstrated"
                      ? "bg-flux-500/20 text-flux-300 border-r border-flux-500/20"
                      : "text-ink-500 hover:text-flux-400 border-r border-flux-500/10"
                  }`}
                >
                  <T v={{ en: "Demonstrated", zh: "已实证" }} />
                </button>
                <button
                  onClick={() => setFrame("speculative")}
                  className={`flex-1 py-1.5 text-[0.68rem] font-mono transition-all ${
                    frame === "speculative"
                      ? "bg-plasm-500/20 text-plasm-300"
                      : "text-ink-500 hover:text-plasm-400"
                  }`}
                  style={frame === "speculative" ? { background: "rgba(255,93,143,0.12)", color: C.plasmDim } : {}}
                >
                  <T v={{ en: "Speculative", zh: "推测性" }} />
                </button>
              </div>
            </div>
          </div>

          {/* accuracy model */}
          {brainCount > 2 && (
            <div className="panel panel-gold rounded-xl p-4 flex flex-col gap-2 rise-in">
              <p className="label-mono" style={{ color: C.gold }}>
                <T v={{ en: "Emergence Model", zh: "涌现模型" }} />
              </p>
              <p className="text-[0.72rem] text-ink-400 leading-relaxed">
                <T v={{
                  en: `${brainCount} independent noisy brains (each ~65% accurate) pool via majority vote → ${Math.round(acc * 100)}% collective accuracy. Condorcet's jury theorem made neural.`,
                  zh: `${brainCount}个独立的噪声大脑（各约65%准确率）通过多数投票汇聚 → ${Math.round(acc * 100)}%集体准确率。康多塞陪审团定理的神经化版本。`,
                }} />
              </p>
              {/* accuracy bar */}
              <div className="relative w-full h-1.5 rounded-full bg-void-700 mt-1">
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.round(acc * 100)}%`,
                    background: `linear-gradient(90deg, ${C.axon}, ${C.gold})`,
                    boxShadow: `0 0 8px ${C.gold}66`,
                  }}
                />
              </div>
              <div className="flex justify-between text-[0.58rem] font-mono text-ink-500">
                <span>65% (individual)</span>
                <span>{Math.round(acc * 100)}%</span>
              </div>
            </div>
          )}

          {/* philosophical question rotator */}
          <div className="panel panel-plasm rounded-xl p-4 flex flex-col gap-3">
            <p className="label-mono" style={{ color: C.plasmDim }}>
              <T v={{ en: "Open Question", zh: "开放问题" }} />
            </p>
            <p className="text-[0.78rem] text-ink-300 leading-relaxed min-h-[56px] lang-fade"
               key={`q-${question}-${lang}`}>
              {QUESTIONS[question][lang === "zh" ? "zh" : "en"]}
            </p>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setQuestion((q) => (q - 1 + QUESTIONS.length) % QUESTIONS.length)}
                className="w-6 h-6 flex items-center justify-center rounded-full border border-plasm-500/30 text-ink-500 hover:text-plasm-300 hover:border-plasm-400/50 transition text-xs"
              >‹</button>
              <div className="flex gap-1.5">
                {QUESTIONS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setQuestion(i)}
                    className="w-1.5 h-1.5 rounded-full transition-all"
                    style={{
                      background: i === question ? C.plasm : "rgba(255,93,143,0.25)",
                      transform:  i === question ? "scale(1.25)" : "scale(1)",
                    }}
                    aria-label={`Question ${i + 1}`}
                  />
                ))}
              </div>
              <button
                onClick={() => setQuestion((q) => (q + 1) % QUESTIONS.length)}
                className="w-6 h-6 flex items-center justify-center rounded-full border border-plasm-500/30 text-ink-500 hover:text-plasm-300 hover:border-plasm-400/50 transition text-xs"
              >›</button>
            </div>
          </div>

        </div>
      </div>

      {/* ── three-tier explainer ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="panel rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: C.flux }} />
            <p className="label-mono text-flux-400 text-[0.62rem]">
              <T v={{ en: "Demonstrated Today", zh: "当今已实证" }} />
            </p>
          </div>
          <h4 className="display text-[0.9rem]" style={{ color: C.fluxDim }}>
            <T v={{ en: "BrainNet (2 brains)", zh: "BrainNet（双脑）" }} />
          </h4>
          <p className="text-ink-400 text-[0.75rem] leading-relaxed">
            <T v={{
              en: "UW/CMU 2019: EEG reads motor intention from Sender; algorithm extracts signal; TMS coil fires over Receiver's motor cortex. Crude, noisy, low-bandwidth — but brain-to-brain communication is real.",
              zh: "华盛顿大学/CMU 2019年：EEG读取发送方的运动意图；算法提取信号；经颅磁刺激线圈激活接收方运动皮层。粗糙、嘈杂、低带宽——但脑对脑通信是真实的。",
            }} />
          </p>
        </div>

        <div className="panel panel-axon rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: C.axon }} />
            <p className="label-mono text-[0.62rem]" style={{ color: C.axonDim }}>
              <T v={{ en: "Near-Future (Plausible)", zh: "近期未来（合理推测）" }} />
            </p>
          </div>
          <h4 className="display text-[0.9rem]" style={{ color: C.axonDim }}>
            <T v={{ en: "Small Network (3–9 brains)", zh: "小型网络（3–9个大脑）" }} />
          </h4>
          <p className="text-ink-400 text-[0.75rem] leading-relaxed">
            <T v={{
              en: "Pooling noisy individual signals boosts group accuracy beyond any single brain — Condorcet's jury theorem applied to neural decoding. Collective memory, shared spatial navigation, and joint creative tasks are plausible research targets within a decade.",
              zh: "汇聚嘈杂的个体信号可使群体准确率超越任何单一大脑——康多塞陪审团定理应用于神经解码。集体记忆、共享空间导航和联合创意任务是十年内合理的研究目标。",
            }} />
          </p>
        </div>

        <div className="panel panel-plasm rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: C.plasm }} />
            <p className="label-mono text-[0.62rem]" style={{ color: C.plasmDim }}>
              <T v={{ en: "Speculative Extrapolation", zh: "推测性外推" }} />
            </p>
          </div>
          <h4 className="display text-[0.9rem]" style={{ color: C.plasmDim }}>
            <T v={{ en: "Planetary Mesh (many brains)", zh: "行星级网格（多脑）" }} />
          </h4>
          <p className="text-ink-400 text-[0.75rem] leading-relaxed">
            <T v={{
              en: "A dense neural mesh connecting millions: collective memory written once, read by many. Requires solving bandwidth (current BCIs: bits/min), biocompatibility, latency, and consent at civilisational scale. No timeline can be honestly given.",
              zh: "连接数百万人的密集神经网格：集体记忆一次写入、多人读取。需要解决带宽（当前脑机接口：比特/分钟）、生物相容性、延迟及文明规模的同意问题。目前无法诚实地给出时间表。",
            }} />
          </p>
        </div>

      </div>

      {/* ── honest caveat ────────────────────────────────────────────────── */}
      <div
        className="rounded-xl p-4 flex gap-3"
        style={{
          background:    "rgba(255,93,143,0.05)",
          border:        "1px dashed rgba(255,93,143,0.3)",
        }}
      >
        <span className="text-[0.9rem] flex-shrink-0" style={{ color: C.plasm }}>◈</span>
        <p className="text-[0.73rem] text-ink-400 leading-relaxed">
          <T v={{
            en: "Honest note: everything beyond 3 brains in this visualisation is speculative extrapolation — we do not have the bandwidth, materials, or ethical frameworks for multi-brain networking at scale. The 2-brain BrainNet result is real but resembles telegraphy more than telepathy. We include the planetary scenario not as prediction but as a philosophical provocation: civilisation already is a kind of distributed cognition. BCIs would just change the substrate.",
            zh: "诚实说明：此可视化中超过3个大脑的一切均为推测性外推——我们目前尚不具备规模化多脑联网所需的带宽、材料或伦理框架。双脑BrainNet结果是真实的，但更像电报而非心灵感应。我们纳入行星场景并非作为预测，而是作为哲学性追问：文明已是某种分布式认知。脑机接口只是改变底层基底。",
          }} />
        </p>
      </div>
    </div>
  );
}
