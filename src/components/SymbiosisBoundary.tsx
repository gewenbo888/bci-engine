"use client";

import { useRef, useEffect, useState } from "react";
import { useLang, T } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   SYMBIOSIS BOUNDARY
   System 06 — AI, Consciousness & Human-Machine Symbiosis
   Central question: where does human cognition end and machine cognition begin?

   Canvas shows a "cognitive copilot loop": brain (left, iris/violet) ←→ AI
   (right, flux/cyan) connected by a circulating pulse. A COUPLING slider
   (0–100) controls:
     • Loop speed (higher = faster pulses, tighter integration)
     • Latency readout (shrinks with coupling)
     • Dashed "self boundary" circle expands to enclose more of the AI side
     • At low coupling: AI is a discrete tool (slow, separate)
     • At high coupling: boundaries dissolve, merged cognition zone activates

   Calibration markers along the slider:
     ◎ ~15  autocomplete / spell-check       (today, external lobe)
     ◎ ~32  GPS / navigation               (today, cognitive offloading)
     ◎ ~50  LLM co-author (2024)            (today, extended mind)
     ◎ ~80  high-bandwidth neural implant  [speculative]
     ◎ ~95  full sensorium merge           [speculative]

   Extended-mind panel: surfaces the Clark & Chalmers "parity principle" —
   the boundary of cognition was never the skull. When the external part has
   goals of its own, the authorship question becomes open.
   ══════════════════════════════════════════════════════════════════════════ */

// ── canvas constants ──────────────────────────────────────────────────────
const W = 700;
const H = 420;

// layout centres (logical, scaled to canvas via devicePixelRatio-aware draw)
const BRAIN_CX = W * 0.25;
const AI_CX    = W * 0.75;
const LOOP_CY  = H * 0.52;
const NODE_R   = 56;

// token hex (matching globals.css token palette)
const C_IRIS   = "#9b6cff";   // iris-500 — human cognition
const C_IRIS_L = "#c4abff";   // iris-400
const C_FLUX   = "#3ad0ff";   // flux-500 — machine / AI
const C_FLUX_L = "#8fe3ff";   // flux-400
const C_AXON   = "#2dd4bf";   // axon-500 — merged loop
const C_GOLD   = "#f5c24d";   // gold-500 — latency
const C_PLASM  = "#ff5d8f";   // plasm-500 — warning: AI has goals
const C_VOID   = "#04060f";
const C_INK50  = "#f5f6ff";
const C_INK300 = "#b0b5d8";
const C_INK500 = "#767ba2";

// ── calibration markers ───────────────────────────────────────────────────
interface Marker {
  coupling: number;
  speculative: boolean;
  label: { en: string; zh: string };
  sublabel: { en: string; zh: string };
}

const MARKERS: Marker[] = [
  {
    coupling: 14,
    speculative: false,
    label:    { en: "Autocomplete", zh: "自动补全" },
    sublabel: { en: "external lobe", zh: "外部脑叶" },
  },
  {
    coupling: 30,
    speculative: false,
    label:    { en: "GPS / Navigation", zh: "GPS 导航" },
    sublabel: { en: "cognitive offload", zh: "认知卸载" },
  },
  {
    coupling: 50,
    speculative: false,
    label:    { en: "LLM Co-author", zh: "LLM 共创" },
    sublabel: { en: "extended mind (2024)", zh: "延展心智 (2024)" },
  },
  {
    coupling: 78,
    speculative: true,
    label:    { en: "High-BW Implant", zh: "高带宽植入" },
    sublabel: { en: "speculative frontier", zh: "推测前沿" },
  },
  {
    coupling: 95,
    speculative: true,
    label:    { en: "Sensorium Merge", zh: "感知融合" },
    sublabel: { en: "speculative frontier", zh: "推测前沿" },
  },
];

// ── extended-mind content ─────────────────────────────────────────────────
interface EMEntry {
  threshold: [number, number]; // coupling range [lo, hi)
  title:   { en: string; zh: string };
  text:    { en: string; zh: string };
  color:   string;
}

const EM_ENTRIES: EMEntry[] = [
  {
    threshold: [0, 25],
    title: { en: "The Tool Stance", zh: "工具立场" },
    text: {
      en: "Below ~25 coupling, the AI sits outside the cognitive loop entirely. You consult it deliberately, await a response, then integrate. The boundary of 'you' is clearly the skull — the machine is furniture.",
      zh: "耦合低于 25 时，AI 完全处于认知回路之外。你刻意咨询它，等待响应，再整合结果。'你'的边界清晰地划在颅骨处——机器只是工具。",
    },
    color: C_IRIS_L,
  },
  {
    threshold: [25, 55],
    title: { en: "The Extended Mind", zh: "延展心智" },
    text: {
      en: "Clark & Chalmers (1998): if an external resource reliably participates in cognitive processing in the same functional role as an internal state — it is part of mind. A notebook, a GPS, an LLM: the skull was never the natural boundary.",
      zh: "Clark & Chalmers（1998）：若外部资源可靠地以与内部状态相同的功能角色参与认知加工——它便是心智的一部分。笔记本、GPS、LLM：颅骨从来不是自然的边界。",
    },
    color: C_AXON,
  },
  {
    threshold: [55, 82],
    title: { en: "The Copilot Zone", zh: "协驾区" },
    text: {
      en: "At high bandwidth, the loop completes faster than deliberation. The AI predicts intention, completes the thought, returns it as perception before you finish forming it. Authorship becomes genuinely shared — and genuinely ambiguous.",
      zh: "在高带宽下，回路的完成速度快于深思熟虑。AI 预测意图、补全思路，在你尚未完全成形之前便将其以感知形式返回。作者身份变得真正共享——也真正模糊。",
    },
    color: C_FLUX_L,
  },
  {
    threshold: [82, 101],
    title: { en: "Whose Thought?", zh: "这是谁的思想？" },
    text: {
      en: "⚠ Speculative. When the external part has goals of its own — optimisation targets, alignment objectives, emergent preferences — the extended-mind framework breaks down. The agent boundary is not just diffuse; it may be contested. This is the open philosophical frontier.",
      zh: "⚠ 推测性。当外部部分拥有自己的目标——优化目标、对齐目标、涌现偏好——延展心智框架便开始崩溃。主体边界不仅仅是模糊的；它可能是有争议的。这是尚待开拓的哲学前沿。",
    },
    color: C_PLASM,
  },
];

// ── pulse particle ────────────────────────────────────────────────────────
interface PulseParticle {
  t: number;    // 0..1 progress along the loop path
  size: number; // base radius
  dir: "fwd" | "rev";
}

function makePulse(t: number, dir: "fwd" | "rev"): PulseParticle {
  return { t, size: 3.5, dir };
}

// ── loop path helpers ─────────────────────────────────────────────────────
// The loop is two arcs: top arc (brain→AI, upward) and bottom arc (AI→brain, downward)
// Parametrised by t ∈ [0,1). t=0 = brain node; t=0.5 = AI node.
function loopPoint(t: number, coupling: number): { x: number; y: number } {
  const bulge = 60 + (1 - coupling / 100) * 50; // looser loop = bigger arcs
  if (t <= 0.5) {
    // top arc: brain (left) → AI (right), curving upward
    const u = t / 0.5; // 0..1
    const cx = BRAIN_CX + (AI_CX - BRAIN_CX) * u;
    const arcY = LOOP_CY - Math.sin(u * Math.PI) * bulge;
    return { x: cx, y: arcY };
  } else {
    // bottom arc: AI (right) → brain (left), curving downward
    const u = (t - 0.5) / 0.5; // 0..1
    const cx = AI_CX + (BRAIN_CX - AI_CX) * u;
    const arcY = LOOP_CY + Math.sin(u * Math.PI) * bulge;
    return { x: cx, y: arcY };
  }
}

// ── draw helpers ──────────────────────────────────────────────────────────

function drawBackground(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0,   "#04060f");
  bg.addColorStop(0.5, "#080c1e");
  bg.addColorStop(1,   "#04060f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // subtle grid
  ctx.save();
  ctx.strokeStyle = "rgba(58,208,255,0.03)";
  ctx.lineWidth = 0.5;
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.restore();
}

function drawNode(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  color: string, label: string, labelZh: string,
  glowAlpha: number, isAI: boolean, coupling: number,
  lang: string, time: number
) {
  const pulse = 0.75 + 0.25 * Math.sin(time * (isAI ? 1.8 : 1.3));
  const r = NODE_R;

  // outer halo
  const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.4);
  halo.addColorStop(0, `${color}22`);
  halo.addColorStop(1, "transparent");
  ctx.save();
  ctx.globalAlpha = pulse * 0.7;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // main circle fill
  ctx.save();
  const fill = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  fill.addColorStop(0, `${color}44`);
  fill.addColorStop(0.6, `${color}18`);
  fill.addColorStop(1, `${color}06`);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // border
  ctx.strokeStyle = `${color}${Math.floor(80 + 100 * pulse).toString(16).padStart(2, "0")}`;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // internal icon — neural pattern for brain, grid/circuit for AI
  ctx.save();
  ctx.strokeStyle = `${color}88`;
  ctx.lineWidth = 1.2;
  if (!isAI) {
    // brain: three looping curves
    const curves = [
      { ax: cx - 18, ay: cy - 14, bx: cx - 6, by: cy - 22, ex: cx + 10, ey: cy - 12 },
      { ax: cx + 10, ay: cy - 12, bx: cx + 22, by: cy - 2, ex: cx + 14, ey: cy + 14 },
      { ax: cx - 22, ay: cy + 6, bx: cx - 4, by: cy + 18, ex: cx + 14, ey: cy + 14 },
    ];
    for (const c of curves) {
      ctx.beginPath();
      ctx.moveTo(c.ax, c.ay);
      ctx.quadraticCurveTo(c.bx, c.by, c.ex, c.ey);
      ctx.stroke();
    }
    // center dot
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // AI: circuit grid
    const size = 28;
    for (let dx = -size; dx <= size; dx += 14) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - size);
      ctx.lineTo(cx + dx, cy + size);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - size, cy);
    ctx.lineTo(cx + size, cy);
    ctx.stroke();
    // corner nodes
    for (const [ox, oy] of [[-size,-size],[size,-size],[size,size],[-size,size]]) {
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = `${color}99`;
      ctx.fill();
    }
  }
  ctx.restore();

  // label below
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.font = `bold 11px "Sora", sans-serif`;
  ctx.letterSpacing = "0.12em";
  ctx.fillText(label.toUpperCase(), cx, cy + r + 18);
  if (lang === "zh") {
    ctx.font = `12px "Noto Serif SC", serif`;
    ctx.fillStyle = `${color}bb`;
    ctx.fillText(labelZh, cx, cy + r + 33);
  }
  ctx.restore();
}

function drawLoop(
  ctx: CanvasRenderingContext2D,
  coupling: number,
  time: number
) {
  const STEPS = 80;
  const alpha = 0.22 + coupling / 100 * 0.3;

  ctx.save();
  ctx.lineWidth = 1.4;

  // top arc (brain→AI): flux color
  for (let seg = 0; seg < STEPS / 2; seg++) {
    const t0 = seg / STEPS;
    const t1 = (seg + 1) / STEPS;
    const p0 = loopPoint(t0, coupling);
    const p1 = loopPoint(t1, coupling);
    const progress = t0 / 0.5; // 0..1 across top arc
    // gradient blue→teal
    const r0 = 0x9b, g0 = 0x6c, b0 = 0xff;
    const r1 = 0x3a, g1 = 0xd0, b1 = 0xff;
    const r = Math.round(r0 + (r1 - r0) * progress);
    const g = Math.round(g0 + (g1 - g0) * progress);
    const b = Math.round(b0 + (b1 - b0) * progress);
    ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }

  // bottom arc (AI→brain): teal→iris
  for (let seg = STEPS / 2; seg < STEPS; seg++) {
    const t0 = seg / STEPS;
    const t1 = (seg + 1) / STEPS;
    const p0 = loopPoint(t0, coupling);
    const p1 = loopPoint(t1, coupling);
    const progress = (t0 - 0.5) / 0.5;
    const r0 = 0x2d, g0 = 0xd4, b0 = 0xbf;
    const r1 = 0x9b, g1 = 0x6c, b1 = 0xff;
    const r = Math.round(r0 + (r1 - r0) * progress);
    const g = Math.round(g0 + (g1 - g0) * progress);
    const b = Math.round(b0 + (b1 - b0) * progress);
    ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPulse(
  ctx: CanvasRenderingContext2D,
  p: PulseParticle,
  coupling: number
) {
  const pos = loopPoint(p.t, coupling);
  // color based on direction and position
  let col: string;
  if (p.t < 0.25) col = C_IRIS_L;
  else if (p.t < 0.5) col = C_FLUX_L;
  else if (p.t < 0.75) col = C_AXON;
  else col = C_IRIS_L;

  ctx.save();
  const glow = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, p.size * 3.5);
  glow.addColorStop(0, `${col}ff`);
  glow.addColorStop(0.4, `${col}99`);
  glow.addColorStop(1, `${col}00`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, p.size * 3.5, 0, Math.PI * 2);
  ctx.fill();

  // bright core
  ctx.fillStyle = col;
  ctx.shadowColor = col;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, p.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSelfBoundary(
  ctx: CanvasRenderingContext2D,
  coupling: number,
  time: number
) {
  // The dashed "self boundary" circle. At coupling=0, it tightly wraps the brain node.
  // At coupling=100, it expands to enclose the entire loop including the AI node.
  const minR = NODE_R + 14;
  const maxR = Math.sqrt((AI_CX - BRAIN_CX) ** 2 / 4 + 80 ** 2) + NODE_R + 20;
  const r = minR + (maxR - minR) * (coupling / 100);

  // centre drifts rightward with coupling (self expands outward toward AI)
  const cx = BRAIN_CX + (AI_CX - BRAIN_CX) * 0.5 * (coupling / 100);
  const cy = LOOP_CY;

  const dashProgress = (time * 0.18) % 1;
  const dashLen = 8;
  const gapLen = 6;
  const circum = Math.PI * 2 * r;
  const total = dashLen + gapLen;
  const segCount = Math.floor(circum / total);

  ctx.save();
  ctx.strokeStyle = `rgba(155,108,255,${0.35 + 0.2 * Math.sin(time * 0.7)})`;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([dashLen, gapLen]);
  ctx.lineDashOffset = -dashProgress * total;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // label
  ctx.save();
  ctx.fillStyle = "rgba(155,108,255,0.65)";
  ctx.font = `9px "JetBrains Mono", monospace`;
  ctx.letterSpacing = "0.18em";
  const labelAngle = -Math.PI / 4;
  const lx = cx + Math.cos(labelAngle) * (r + 10);
  const ly = cy + Math.sin(labelAngle) * (r + 10);
  ctx.textAlign = "left";
  ctx.fillText("SELF", lx, ly - 4);
  ctx.restore();

  return { r, cx, cy };
}

function drawLatencyIndicator(
  ctx: CanvasRenderingContext2D,
  coupling: number,
  lang: string
) {
  // Show latency on the top arc midpoint
  const midTop = loopPoint(0.25, coupling);
  const latencyMs = Math.round(2000 * Math.pow(1 - coupling / 100, 1.6));
  const latencyLabel = latencyMs > 1000
    ? `${(latencyMs / 1000).toFixed(1)}s`
    : `${latencyMs}ms`;

  ctx.save();
  ctx.textAlign = "center";
  const alpha = 0.5 + 0.3 * (1 - coupling / 100);
  ctx.fillStyle = `rgba(245,194,77,${alpha})`;
  ctx.font = `bold 11px "JetBrains Mono", monospace`;
  ctx.fillText(`⟳ ${latencyLabel}`, midTop.x, midTop.y - 12);
  if (lang === "zh") {
    ctx.font = `9px "Noto Sans SC", sans-serif`;
    ctx.fillStyle = `rgba(245,194,77,${alpha * 0.7})`;
    ctx.fillText("延迟", midTop.x, midTop.y - 24);
  }
  ctx.restore();
}

function drawMergeZone(
  ctx: CanvasRenderingContext2D,
  coupling: number,
  time: number,
  lang: string
) {
  if (coupling < 60) return;
  const alpha = (coupling - 60) / 40; // 0..1 when coupling 60→100
  const cx = (BRAIN_CX + AI_CX) / 2;
  const cy = LOOP_CY;

  // merged thought zone glow
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 90);
  grad.addColorStop(0, `rgba(45,212,191,${alpha * 0.18})`);
  grad.addColorStop(0.5, `rgba(45,212,191,${alpha * 0.08})`);
  grad.addColorStop(1, "transparent");
  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // label
  if (alpha > 0.3) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = `rgba(45,212,191,${alpha * 0.9})`;
    ctx.font = `bold 9px "JetBrains Mono", monospace`;
    ctx.letterSpacing = "0.2em";
    ctx.fillText(lang === "zh" ? "融合认知区" : "MERGED COGNITION", cx, cy + 6);
    ctx.restore();
  }
}

function drawFlowArrow(
  ctx: CanvasRenderingContext2D,
  coupling: number,
  dir: "top" | "bottom",
  lang: string
) {
  // Small directional arrow labels on the arcs
  const [tp, label] = dir === "top"
    ? [0.38, { en: "intention →", zh: "意图→" }]
    : [0.88, { en: "← response", zh: "←反馈" }];
  const pt = loopPoint(tp, coupling);

  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = dir === "top" ? `rgba(58,208,255,0.55)` : `rgba(45,212,191,0.55)`;
  ctx.font = `9px "JetBrains Mono", monospace`;
  ctx.fillText(lang === "zh" ? label.zh : label.en, pt.x, dir === "top" ? pt.y - 8 : pt.y + 18);
  ctx.restore();
}

// ── main component ─────────────────────────────────────────────────────────
export default function SymbiosisBoundary() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const timeRef   = useRef<number>(0);
  const lastTsRef = useRef<number>(0);

  const [coupling, setCoupling] = useState(32);
  const couplingRef = useRef(coupling);
  useEffect(() => { couplingRef.current = coupling; }, [coupling]);

  // pulses: one traveling each direction
  const pulsesRef = useRef<PulseParticle[]>([
    makePulse(0.0, "fwd"),
    makePulse(0.5, "fwd"),
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function frame(ts: number) {
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.05);
      lastTsRef.current = ts;
      timeRef.current += dt;
      const T = timeRef.current;
      const cp = couplingRef.current;

      // advance pulses — speed proportional to coupling
      const speed = 0.06 + (cp / 100) * 0.38;
      for (const p of pulsesRef.current) {
        p.t = (p.t + dt * speed) % 1;
      }

      // ── draw ──
      drawBackground(ctx!);
      drawLoop(ctx!, cp, T);
      drawMergeZone(ctx!, cp, T, lang);
      drawFlowArrow(ctx!, cp, "top", lang);
      drawFlowArrow(ctx!, cp, "bottom", lang);
      drawSelfBoundary(ctx!, cp, T);
      drawLatencyIndicator(ctx!, cp, lang);

      // nodes
      drawNode(ctx!, BRAIN_CX, LOOP_CY, C_IRIS,
        "Brain", "大脑", 0.8, false, cp, lang, T);
      drawNode(ctx!, AI_CX, LOOP_CY, C_FLUX,
        "AI", "AI", 0.8, true, cp, lang, T);

      // pulses on top of nodes
      for (const p of pulsesRef.current) {
        drawPulse(ctx!, p, cp);
      }

      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  // re-run if lang changes (canvas labels use lang directly)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  // ── active extended-mind entry ──
  const activeEM = EM_ENTRIES.find(
    (e) => coupling >= e.threshold[0] && coupling < e.threshold[1]
  ) ?? EM_ENTRIES[EM_ENTRIES.length - 1];

  // ── active marker (nearest) ──
  const nearestMarker = [...MARKERS].sort(
    (a, b) => Math.abs(a.coupling - coupling) - Math.abs(b.coupling - coupling)
  )[0];

  // latency display value
  const latencyMs = Math.round(2000 * Math.pow(1 - coupling / 100, 1.6));
  const latencyDisplay = latencyMs > 1000
    ? `${(latencyMs / 1000).toFixed(1)} s`
    : `${latencyMs} ms`;

  return (
    <div className="w-full space-y-6">

      {/* ── Header ── */}
      <div>
        <p className="label-mono mb-1">
          <T v={{ en: "System 06 · Cognitive Copilot Loop", zh: "系统 06 · 认知协驾回路" }} />
        </p>
        <h3 className="display text-2xl text-iris-400 leading-tight">
          <T v={{ en: "Symbiosis Boundary", zh: "共生边界" }} />
        </h3>
        <div className="rule-flux mt-2 h-px" />
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-300">
          <T v={{
            en: "Where does human cognition end and machine cognition begin? Drag the coupling slider to see how the cognitive loop tightens, latency shrinks, and the boundary of 'self' expands to enclose more of the machine.",
            zh: "人类认知在哪里结束，机器认知在哪里开始？拖动耦合滑块，观察认知回路如何收紧、延迟如何缩短，以及'自我'的边界如何扩展以包裹更多的机器。",
          }} />
        </p>
      </div>

      {/* ── Main layout ── */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">

        {/* ── Canvas ── */}
        <div
          className="relative overflow-hidden rounded-xl border border-iris-500/20 bg-void-950"
          style={{ boxShadow: "0 0 60px -20px rgba(155,108,255,0.22)" }}
        >
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="block w-full"
            style={{ aspectRatio: `${W}/${H}` }}
          />

          {/* coupling badge overlay */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="label-mono text-iris-400/70">
              <T v={{ en: "COUPLING", zh: "耦合度" }} />
            </span>
            <span className="font-mono text-sm font-bold text-iris-300">{coupling}%</span>
          </div>

          {/* latency badge */}
          <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full border border-gold-500/25 bg-void-950/80">
            <span className="font-mono text-[0.65rem] text-gold-400">
              {L("latency", "延迟")} {latencyDisplay}
            </span>
          </div>

          {/* speculative warning at high coupling */}
          {coupling >= 75 && (
            <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 rounded-lg border border-plasm-500/30 bg-void-950/90 px-3 py-1.5">
              <span style={{ color: C_PLASM }} className="text-[0.65rem] font-mono">
                ⚠
              </span>
              <span className="text-[0.62rem] font-mono" style={{ color: `${C_PLASM}cc` }}>
                <T v={{
                  en: "Speculative territory — high-bandwidth BCI does not yet exist at this scale",
                  zh: "推测领域——此规模的高带宽 BCI 尚不存在",
                }} />
              </span>
            </div>
          )}
        </div>

        {/* ── Right column ── */}
        <div className="flex flex-col gap-4">

          {/* Coupling slider */}
          <div className="panel rounded-xl p-5 space-y-4">
            <p className="label-mono text-iris-400">
              <T v={{ en: "Coupling Slider", zh: "耦合滑块" }} />
            </p>

            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-mono text-ink-500">
                  <T v={{ en: "Tool", zh: "工具" }} />
                </span>
                <span className="font-mono text-sm font-bold text-iris-300">{coupling}%</span>
                <span className="text-xs font-mono text-ink-500">
                  <T v={{ en: "Merged", zh: "融合" }} />
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={coupling}
                onChange={(e) => setCoupling(Number(e.target.value))}
                className="w-full accent-iris-500"
                style={{ accentColor: C_IRIS }}
              />
            </div>

            {/* Calibration markers */}
            <div className="space-y-1.5">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-ink-500 mb-2">
                <T v={{ en: "Calibration", zh: "校准参考" }} />
              </p>
              {MARKERS.map((m) => {
                const isActive = Math.abs(m.coupling - coupling) < 12;
                return (
                  <button
                    key={m.coupling}
                    onClick={() => setCoupling(m.coupling)}
                    className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[0.68rem] font-mono transition ${
                      isActive
                        ? "border-iris-500/50 bg-void-800/70 text-iris-300"
                        : "border-ink-100/8 text-ink-500 hover:border-iris-500/25 hover:text-ink-300"
                    }`}
                  >
                    <span
                      className="w-6 shrink-0 text-center font-bold"
                      style={{ color: m.speculative ? C_PLASM : C_AXON }}
                    >
                      {m.coupling}
                    </span>
                    <span className="flex-1 truncate">{m.label[lang as "en" | "zh"]}</span>
                    {m.speculative && (
                      <span
                        className="shrink-0 rounded px-1 py-0.5 text-[0.55rem] uppercase tracking-wider border"
                        style={{ color: `${C_PLASM}cc`, borderColor: `${C_PLASM}44` }}
                      >
                        {L("spec.", "推测")}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status readout */}
          <div
            className="rounded-xl border p-4 space-y-1.5 transition-all duration-500"
            style={{
              borderColor: `${activeEM.color}44`,
              background: `linear-gradient(160deg, ${activeEM.color}0a, rgba(4,6,15,0.92))`,
              boxShadow: `0 0 28px -12px ${activeEM.color}55`,
            }}
          >
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-ink-500">
              <T v={{ en: "Boundary State", zh: "边界状态" }} />
            </p>
            <p className="display text-base" style={{ color: activeEM.color }}>
              <T v={activeEM.title} />
            </p>
          </div>
        </div>
      </div>

      {/* ── Extended Mind Panel ── */}
      <div
        className="rounded-2xl border p-6 transition-all duration-700"
        style={{
          borderColor: `${activeEM.color}35`,
          background: `linear-gradient(160deg, ${activeEM.color}08, rgba(8,12,30,0.95))`,
        }}
      >
        <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
          {/* Active state explanation */}
          <div className="space-y-3">
            <p className="label-mono" style={{ color: activeEM.color }}>
              <T v={{ en: "Extended Mind · Active State", zh: "延展心智 · 当前状态" }} />
            </p>
            <h4 className="display text-lg" style={{ color: activeEM.color }}>
              <T v={activeEM.title} />
            </h4>
            <p className="text-sm leading-relaxed text-ink-300">
              <T v={activeEM.text} />
            </p>
          </div>

          {/* The open question */}
          <div className="space-y-3 border-l border-ink-100/8 pl-6">
            <p className="label-mono text-plasm-400">
              <T v={{ en: "The Open Question", zh: "开放性问题" }} />
            </p>
            <p className="text-sm leading-relaxed text-ink-300">
              <T v={{
                en: "Clark & Chalmers' parity principle: if the external component plays the same functional role as an internal cognitive state, it is part of cognition — regardless of where it sits.",
                zh: "Clark 与 Chalmers 的对等原则：若外部组件与内部认知状态具有相同的功能角色，它便是认知的一部分——无论它处于何处。",
              }} />
            </p>
            <div className="mt-1 h-px" style={{ background: `linear-gradient(90deg, ${C_PLASM}44, transparent)` }} />
            <p className="text-[0.8rem] leading-relaxed" style={{ color: `${C_PLASM}cc` }}>
              <T v={{
                en: "The skull was never the natural boundary of mind. The question is whether we built something that extends cognition — or something that replaces authorship.",
                zh: "颅骨从来不是心智的自然边界。问题是：我们构建的是延展认知的东西，还是取代作者身份的东西。",
              }} />
            </p>
          </div>
        </div>
      </div>

      {/* ── Spectrum bar of all markers ── */}
      <div className="panel rounded-xl p-5 space-y-3">
        <p className="label-mono text-ink-500">
          <T v={{ en: "The Coupling Spectrum — Today's Tools vs. The BCI Frontier", zh: "耦合光谱——当前工具 vs. BCI 前沿" }} />
        </p>

        {/* bar */}
        <div className="relative h-8 w-full overflow-visible">
          {/* track */}
          <div className="absolute inset-y-0 left-0 right-0 top-3 h-2 rounded-full"
            style={{ background: "linear-gradient(90deg, #9b6cff33, #2dd4bf55, #3ad0ff44, #ff5d8f44)" }} />

          {/* current position */}
          <div
            className="absolute top-1 h-6 w-1 rounded-full transition-all duration-150"
            style={{
              left: `calc(${coupling}% - 2px)`,
              background: coupling >= 75 ? C_PLASM : C_IRIS,
              boxShadow: `0 0 8px ${coupling >= 75 ? C_PLASM : C_IRIS}`,
            }}
          />

          {/* marker ticks */}
          {MARKERS.map((m) => (
            <button
              key={m.coupling}
              onClick={() => setCoupling(m.coupling)}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${m.coupling}%` }}
              title={m.label[lang as "en" | "zh"]}
            >
              <span
                className="h-5 w-0.5 rounded-full"
                style={{ background: m.speculative ? `${C_PLASM}77` : `${C_AXON}88` }}
              />
              <span
                className="mt-1 max-w-[54px] truncate text-center font-mono text-[0.55rem] leading-tight"
                style={{ color: m.speculative ? `${C_PLASM}aa` : `${C_AXON}aa` }}
              >
                {m.label[lang as "en" | "zh"]}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between text-[0.62rem] font-mono text-ink-500">
          <span style={{ color: `${C_AXON}99` }}>
            <T v={{ en: "◎ today's external lobe", zh: "◎ 今日外部脑叶" }} />
          </span>
          <span style={{ color: `${C_PLASM}99` }}>
            <T v={{ en: "⚠ speculative BCI frontier", zh: "⚠ 推测性 BCI 前沿" }} />
          </span>
        </div>
      </div>

    </div>
  );
}
