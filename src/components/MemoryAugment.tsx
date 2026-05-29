"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useLang, T } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   MemoryAugment — System 04 · Memory, Learning & Cognitive Augmentation

   Memory is not a recording but a reconstruction held in changing synaptic
   strengths. Augmentation works by acting on that physical substrate.

   Two modes:
   • NATURAL — click a concept node → activation spreads through strongest
     edges; weaker paths fade (forgetting). Consolidation slider sharpens/
     blurs the reconstructed pattern.
   • AUGMENTED — external interface node attaches; a hippocampal prosthetic
     bridges a damaged encoding edge; an external KB enables near-instant
     retrieval. Biological vs augmented pathways are visually distinct.
═══════════════════════════════════════════════════════════════════════════ */

// ── colour palette (raw hex matching design tokens) ──────────────────────
const C = {
  void:    "#04060f",
  void900: "#080c1e",
  void800: "#0d1430",
  iris:    "#9b6cff",   // cognition / violet
  iris4:   "#c4abff",
  axon:    "#2dd4bf",   // biological memory / teal
  axon4:   "#6ef0dd",
  flux:    "#3ad0ff",   // external / digital / cyan
  flux4:   "#8fe3ff",
  gold:    "#f5c24d",   // active recall / amber
  gold4:   "#ffd97a",
  plasm:   "#ff5d8f",   // damage / forgetting
  ink50:   "#f5f6ff",
  ink300:  "#b0b5d8",
  ink500:  "#767ba2",
};

// ── network topology (deterministic) ─────────────────────────────────────

type NodeId = number;

interface MemNode {
  id: NodeId;
  label: { en: string; zh: string };
  // polar layout — placed by index, no Math.random
  angle: number;    // radians, set from index
  radius: number;   // 0..1 of half-canvas
  // runtime state (mutated in rAF)
  activation: number;  // 0..1
  glow: number;        // smoothed activation
}

interface MemEdge {
  a: NodeId;
  b: NodeId;
  weight: number;   // base synaptic weight 0..1
  damaged?: boolean;
  augmented?: boolean; // external / prosthetic link
}

// Concept nodes (7 biological + 1 external)
const BASE_NODES: Omit<MemNode, "activation" | "glow">[] = [
  { id: 0, label: { en: "Hippocampus",  zh: "海马体"   }, angle: 0,                          radius: 0.35 },
  { id: 1, label: { en: "Episode A",    zh: "情景记忆A" }, angle: (Math.PI * 2) / 7,          radius: 0.72 },
  { id: 2, label: { en: "Emotion",      zh: "情绪"     }, angle: (Math.PI * 2 * 2) / 7,      radius: 0.68 },
  { id: 3, label: { en: "Context",      zh: "情境"     }, angle: (Math.PI * 2 * 3) / 7,      radius: 0.75 },
  { id: 4, label: { en: "Semantic",     zh: "语义记忆"  }, angle: (Math.PI * 2 * 4) / 7,      radius: 0.70 },
  { id: 5, label: { en: "Skill",        zh: "技能"     }, angle: (Math.PI * 2 * 5) / 7,      radius: 0.66 },
  { id: 6, label: { en: "Working Mem",  zh: "工作记忆"  }, angle: (Math.PI * 2 * 6) / 7,      radius: 0.60 },
  // external node (visible only in augmented mode)
  { id: 7, label: { en: "Ext. KB",      zh: "外部知识库" }, angle: 0,                          radius: 0.0 },
];

// Edges: [a, b, weight, damaged?]
const BASE_EDGES: Omit<MemEdge, "augmented">[] = [
  { a: 0, b: 1, weight: 0.88 },
  { a: 0, b: 2, weight: 0.72 },
  { a: 0, b: 3, weight: 0.60 },
  { a: 0, b: 4, weight: 0.50 },
  { a: 0, b: 5, weight: 0.40 },
  { a: 0, b: 6, weight: 0.82 },
  { a: 1, b: 2, weight: 0.65 },
  { a: 1, b: 3, weight: 0.55 },
  { a: 2, b: 6, weight: 0.48 },
  { a: 3, b: 4, weight: 0.44 },
  { a: 4, b: 5, weight: 0.38 },
  { a: 5, b: 6, weight: 0.42 },
  // damaged edge (hippocampus → Episodic A encoding broken)
  { a: 0, b: 1, weight: 0.05, damaged: true },
];

type Mode = "natural" | "augmented";

// ── helpers ───────────────────────────────────────────────────────────────

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

function hexAlpha(hex: string, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha));
  const h = Math.round(a * 255).toString(16).padStart(2, "0");
  return hex + h;
}

// Build node positions from layout spec, clamped to canvas rect
function layoutNodes(
  nodes: Omit<MemNode, "activation" | "glow">[],
  cx: number,
  cy: number,
  halfR: number
): { x: number; y: number }[] {
  return nodes.map((n) => ({
    x: cx + Math.cos(n.angle) * n.radius * halfR,
    y: cy + Math.sin(n.angle) * n.radius * halfR,
  }));
}

// ── component ─────────────────────────────────────────────────────────────

export default function MemoryAugment() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tRef      = useRef<number>(0);

  // mode toggle
  const [mode, setMode] = useState<Mode>("natural");
  const modeRef = useRef<Mode>("natural");

  // consolidation strength (0=fragile 1=consolidated)
  const [consolidation, setConsolidation] = useState(0.6);
  const consolidationRef = useRef(0.6);

  // clicked node
  const [activeNode, setActiveNode] = useState<NodeId | null>(null);
  const activeNodeRef = useRef<NodeId | null>(null);

  // activation values live in a ref array to avoid React render-loop
  const activationRef = useRef<number[]>(BASE_NODES.map(() => 0));
  const glowRef       = useRef<number[]>(BASE_NODES.map(() => 0));

  // keep refs in sync
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { consolidationRef.current = consolidation; }, [consolidation]);
  useEffect(() => { activeNodeRef.current = activeNode; }, [activeNode]);

  // ── hit-test: find closest node to click ─────────────────────────────
  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect  = canvas.getBoundingClientRect();
    const scaleX = canvas.width  / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left)  * scaleX;
    const my = (e.clientY - rect.top)   * scaleY;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const halfR = Math.min(w, h) * 0.39;
    const pos = layoutNodes(BASE_NODES, cx, cy, halfR);

    let best: NodeId | null = null;
    let bestD = Infinity;
    const nodeCount = modeRef.current === "augmented" ? BASE_NODES.length : BASE_NODES.length - 1;
    for (let i = 0; i < nodeCount; i++) {
      // skip external node placement in natural mode
      if (i === 7 && modeRef.current === "natural") continue;
      const dx = mx - pos[i].x;
      const dy = my - pos[i].y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < bestD && d < 38) { bestD = d; best = i; }
    }

    if (best !== null) {
      const next = activeNodeRef.current === best ? null : best;
      setActiveNode(next);
      activeNodeRef.current = next;

      if (next !== null) {
        // seed activation on clicked node
        activationRef.current = BASE_NODES.map((n) => (n.id === next ? 1.0 : 0.0));
      } else {
        activationRef.current = BASE_NODES.map(() => 0);
      }
    }
  }, []);

  // ── main animation loop ──────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr    = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      w = Math.floor(rect.width  * dpr);
      h = Math.floor(rect.height * dpr);
      canvas!.width  = w;
      canvas!.height = h;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      w = rect.width;
      h = rect.height;
    }
    resize();
    window.addEventListener("resize", resize);

    const act  = activationRef.current;
    const glow = glowRef.current;

    function frame() {
      tRef.current += 1;
      const t     = tRef.current;
      const m     = modeRef.current;
      const cons  = consolidationRef.current;
      const srcId = activeNodeRef.current;

      ctx!.clearRect(0, 0, w, h);

      const cx    = w * 0.5;
      const cy    = h * 0.5;
      const halfR = Math.min(w, h) * 0.39;

      // external node sits at top-right corner in augmented mode
      const EXT_ANGLE = -Math.PI * 0.28;
      const EXT_RADIUS = 0.96;
      const extNode = { ...BASE_NODES[7], angle: EXT_ANGLE, radius: EXT_RADIUS };
      const layoutSrc = [...BASE_NODES.slice(0, 7), extNode];
      const pos = layoutNodes(layoutSrc, cx, cy, halfR);

      // ── propagate activation ─────────────────────────────────────────
      if (srcId !== null) {
        const next = [...act];
        // decay
        for (let i = 0; i < 7; i++) next[i] *= 0.975;

        // spread along edges
        for (const e of BASE_EDGES) {
          if (e.damaged) continue; // damaged edge skipped in natural propagation
          const effW = e.weight * cons; // consolidation scales recall strength
          if (act[e.a] > 0.05) next[e.b] = Math.min(1, next[e.b] + act[e.a] * effW * 0.06);
          if (act[e.b] > 0.05) next[e.a] = Math.min(1, next[e.a] + act[e.b] * effW * 0.06);
        }

        // in augmented mode: prosthetic bridges 0↔1 directly and external boosts
        if (m === "augmented") {
          const prostheticW = 0.82;
          if (act[0] > 0.05) next[1] = Math.min(1, next[1] + act[0] * prostheticW * 0.10);
          if (act[1] > 0.05) next[0] = Math.min(1, next[0] + act[1] * prostheticW * 0.10);
          // external KB near-instant retrieval
          if (srcId !== null && act[srcId] > 0.5) next[7] = Math.min(1, next[7] + 0.08);
          else next[7] *= 0.96;
        } else {
          next[7] *= 0.96;
        }

        for (let i = 0; i < next.length; i++) act[i] = next[i];
      } else {
        // idle — slow ambient pulse on all nodes
        for (let i = 0; i < 7; i++) {
          act[i]  = 0.08 + 0.04 * Math.sin(t * 0.015 + (i * 1.37));
          glow[i] = act[i];
        }
        act[7]  = 0;
        glow[7] = 0;
      }

      // smooth glow
      for (let i = 0; i < 8; i++) glow[i] = lerp(glow[i], act[i], 0.12);

      // ── background field ─────────────────────────────────────────────
      const bgGrad = ctx!.createRadialGradient(cx, cy, 0, cx, cy, halfR * 1.4);
      bgGrad.addColorStop(0,   hexAlpha(C.void800, 0.0));
      bgGrad.addColorStop(0.6, hexAlpha(C.void900, 0.18));
      bgGrad.addColorStop(1,   hexAlpha(C.void,    0.0));
      ctx!.fillStyle = bgGrad;
      ctx!.beginPath();
      ctx!.arc(cx, cy, halfR * 1.4, 0, Math.PI * 2);
      ctx!.fill();

      // ── edges ────────────────────────────────────────────────────────
      for (const e of BASE_EDGES) {
        const pa = pos[e.a];
        const pb = pos[e.b];

        // decide if this edge is in the "damaged" slot
        const isDamaged   = !!e.damaged;
        const isProsthetic = isDamaged && m === "augmented";

        if (isDamaged && m === "natural") {
          // draw broken / faded edge
          const avgAct = (glow[e.a] + glow[e.b]) * 0.5;
          ctx!.save();
          ctx!.setLineDash([3, 7]);
          ctx!.strokeStyle = hexAlpha(C.plasm, 0.18 + avgAct * 0.15);
          ctx!.lineWidth   = 1;
          ctx!.beginPath();
          ctx!.moveTo(pa.x, pa.y);
          ctx!.lineTo(pb.x, pb.y);
          ctx!.stroke();
          ctx!.restore();
          continue;
        }

        if (isDamaged && isProsthetic) {
          // prosthetic bridge — bright flux/cyan, animated dash flow
          const avgAct = (glow[0] + glow[1]) * 0.5;
          ctx!.save();
          const dashOff = -(t * 1.2) % 24;
          ctx!.setLineDash([6, 6]);
          ctx!.lineDashOffset = dashOff;
          ctx!.strokeStyle = hexAlpha(C.flux, 0.5 + avgAct * 0.4);
          ctx!.lineWidth   = 2.5;
          ctx!.shadowColor = C.flux;
          ctx!.shadowBlur  = 10;
          ctx!.beginPath();
          ctx!.moveTo(pa.x, pa.y);
          ctx!.lineTo(pb.x, pb.y);
          ctx!.stroke();
          ctx!.restore();
          continue;
        }

        // normal biological edge
        const avgAct = (glow[e.a] + glow[e.b]) * 0.5;
        const effW   = e.weight * cons;
        const alpha  = 0.08 + effW * 0.28 + avgAct * 0.45;
        const col    = avgAct > 0.25 ? C.gold : C.axon;
        ctx!.strokeStyle = hexAlpha(col, alpha);
        ctx!.lineWidth   = 0.8 + effW * 1.4 + avgAct * 1.5;
        ctx!.beginPath();
        ctx!.moveTo(pa.x, pa.y);
        ctx!.lineTo(pb.x, pb.y);
        ctx!.stroke();

        // travelling activation spark along active edges
        if (glow[e.a] > 0.25 || glow[e.b] > 0.25) {
          const sparkT = ((t * 0.022) % 1);
          const sx = lerp(pa.x, pb.x, sparkT);
          const sy = lerp(pa.y, pb.y, sparkT);
          const sg = ctx!.createRadialGradient(sx, sy, 0, sx, sy, 5);
          sg.addColorStop(0, hexAlpha(C.gold, 0.9));
          sg.addColorStop(1, hexAlpha(C.gold, 0));
          ctx!.fillStyle = sg;
          ctx!.beginPath();
          ctx!.arc(sx, sy, 5, 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      // ── augmented: external KB links ─────────────────────────────────
      if (m === "augmented") {
        const extPos = pos[7];
        // draw lines from external KB to hippocampus and semantic nodes
        const kbTargets: NodeId[] = [0, 4, 5];
        for (const tgt of kbTargets) {
          const tp    = pos[tgt];
          const aAct  = glow[7];
          const dashO = -(t * 1.8) % 20;
          ctx!.save();
          ctx!.setLineDash([4, 6]);
          ctx!.lineDashOffset = dashO;
          ctx!.strokeStyle = hexAlpha(C.flux, 0.22 + aAct * 0.55);
          ctx!.lineWidth   = 1.5 + aAct * 2;
          ctx!.shadowColor = C.flux;
          ctx!.shadowBlur  = aAct > 0.3 ? 14 : 0;
          ctx!.beginPath();
          ctx!.moveTo(extPos.x, extPos.y);
          ctx!.lineTo(tp.x, tp.y);
          ctx!.stroke();
          ctx!.restore();
        }
      }

      // ── nodes ────────────────────────────────────────────────────────
      const nodeCount = m === "augmented" ? 8 : 7;

      for (let i = 0; i < nodeCount; i++) {
        const p   = pos[i];
        const a   = glow[i];
        const isActive   = activeNodeRef.current === i;
        const isExternal = i === 7;
        const isDamaged0 = false; // nodes not damaged, only edges

        // base colour
        const baseCol = isExternal ? C.flux
          : (i === 0 ? C.iris : C.axon);

        const r = isExternal ? 9
          : (i === 0 ? 11 : 8); // hippocampus slightly larger

        // outer glow ring
        const glowR = r * (1.8 + a * 2.2);
        const radGrad = ctx!.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, glowR);
        radGrad.addColorStop(0,   hexAlpha(baseCol, 0.35 + a * 0.45));
        radGrad.addColorStop(0.5, hexAlpha(baseCol, 0.10 + a * 0.15));
        radGrad.addColorStop(1,   hexAlpha(baseCol, 0));
        ctx!.fillStyle = radGrad;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx!.fill();

        // node body
        const bodyGrad = ctx!.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, 0, p.x, p.y, r);
        bodyGrad.addColorStop(0,   hexAlpha(baseCol, 0.9));
        bodyGrad.addColorStop(0.6, hexAlpha(baseCol, 0.6 + a * 0.3));
        bodyGrad.addColorStop(1,   hexAlpha(baseCol, 0.3 + a * 0.2));
        ctx!.fillStyle = bodyGrad;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx!.fill();

        // active ring
        if (isActive || a > 0.5) {
          ctx!.strokeStyle = hexAlpha(C.gold, 0.7 + a * 0.3);
          ctx!.lineWidth   = 1.8;
          ctx!.shadowColor = C.gold;
          ctx!.shadowBlur  = 12;
          ctx!.beginPath();
          ctx!.arc(p.x, p.y, r + 4, 0, Math.PI * 2);
          ctx!.stroke();
          ctx!.shadowBlur = 0;
        }

        // node border
        ctx!.strokeStyle = hexAlpha(baseCol, 0.5 + a * 0.4);
        ctx!.lineWidth   = 1.2;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx!.stroke();

        // external node: draw square-ish icon suggesting "database"
        if (isExternal) {
          ctx!.strokeStyle = hexAlpha(C.flux4, 0.7 + a * 0.25);
          ctx!.lineWidth   = 1;
          const s = r * 0.55;
          ctx!.strokeRect(p.x - s, p.y - s, s * 2, s * 2);
        }
      }

      // ── damage overlay (natural mode): show plasm X on broken edge ──
      if (m === "natural") {
        const pa = pos[0];
        const pb = pos[1];
        const mx2 = (pa.x + pb.x) * 0.5;
        const my2 = (pa.y + pb.y) * 0.5;
        const sz  = 7;
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.04);
        ctx!.strokeStyle = hexAlpha(C.plasm, 0.55 + pulse * 0.35);
        ctx!.lineWidth   = 2;
        ctx!.beginPath();
        ctx!.moveTo(mx2 - sz, my2 - sz); ctx!.lineTo(mx2 + sz, my2 + sz);
        ctx!.moveTo(mx2 + sz, my2 - sz); ctx!.lineTo(mx2 - sz, my2 + sz);
        ctx!.stroke();
      }

      // ── node labels ──────────────────────────────────────────────────
      ctx!.textAlign    = "center";
      ctx!.textBaseline = "middle";
      const fontSize = Math.max(9, Math.min(11, w * 0.022));
      ctx!.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < nodeCount; i++) {
        const p      = pos[i];
        const n      = layoutSrc[i];
        const a      = glow[i];
        const isExt  = i === 7;
        const lbl    = n.label[lang as "en" | "zh"];
        const col    = isExt ? C.flux4 : (i === 0 ? C.iris4 : C.axon4);

        // offset label outside the node
        const ang  = n.angle === 0 && n.radius === 0 ? 0 : n.angle;
        const dist = (isExt ? 16 : 14) + (i === 0 ? 2 : 0);
        let lx = p.x + Math.cos(ang) * dist;
        let ly = p.y + Math.sin(ang) * dist;

        // centre node label below
        if (i === 0) { lx = p.x; ly = p.y + 20; }

        ctx!.fillStyle = hexAlpha(col, 0.55 + a * 0.40);
        ctx!.fillText(lbl, lx, ly);
      }

      rafRef.current = requestAnimationFrame(frame);
    }

    frame();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []); // reads everything via refs

  // ── handle mode switch: reset activations ────────────────────────────
  const switchMode = useCallback((m: Mode) => {
    setMode(m);
    modeRef.current = m;
    setActiveNode(null);
    activeNodeRef.current = null;
    activationRef.current = BASE_NODES.map(() => 0);
    glowRef.current       = BASE_NODES.map(() => 0);
  }, []);

  return (
    <section className="w-full space-y-8 py-2">

      {/* ── header ─────────────────────────────────────────────────────── */}
      <div className="space-y-2">
        <p className="label-mono">
          <T v={{ en: "System 04 · Synaptic Substrate", zh: "系统 04 · 突触基底" }} />
        </p>
        <h2 className="display text-2xl md:text-3xl spark-text">
          {L("Memory, Learning & Cognitive Augmentation", "记忆、学习与认知增强")}
        </h2>
        <p className={`text-ink-300 text-sm max-w-2xl leading-relaxed ${lang === "zh" ? "zh" : ""}`}>
          {L(
            "Memory is not a recording but a reconstruction — held in changing synaptic weights across a distributed network. Augmentation works by acting on that physical substrate.",
            "记忆不是录像，而是一种重构——保存在分布式网络中不断变化的突触权重里。认知增强正是通过作用于这一物理基底来实现的。"
          )}
        </p>
      </div>

      {/* ── mode toggle ────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => switchMode("natural")}
          className={`px-5 py-2 rounded-full text-[0.78rem] font-mono uppercase tracking-widest border transition-all
            ${mode === "natural"
              ? "bg-axon/15 border-axon/60 text-axon-400 shadow-[0_0_18px_-6px_#2dd4bf]"
              : "border-ink-500/20 text-ink-500 hover:border-axon/40 hover:text-axon-400"
            }`}
        >
          {L("Natural Recall", "自然回忆")}
        </button>
        <button
          onClick={() => switchMode("augmented")}
          className={`px-5 py-2 rounded-full text-[0.78rem] font-mono uppercase tracking-widest border transition-all
            ${mode === "augmented"
              ? "bg-flux/15 border-flux/60 text-flux-400 shadow-[0_0_18px_-6px_#3ad0ff]"
              : "border-ink-500/20 text-ink-500 hover:border-flux/40 hover:text-flux-400"
            }`}
        >
          {L("Augmented", "增强模式")}
        </button>
      </div>

      {/* ── main canvas + legend layout ────────────────────────────────── */}
      <div className="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-6">

        {/* canvas */}
        <div
          className="relative rounded-2xl overflow-hidden panel"
          style={{ minHeight: 340, maxHeight: 480, aspectRatio: "4/3" }}
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full cursor-pointer"
            onClick={handleCanvasClick}
            aria-label={L(
              "Associative memory network — click a node to trigger recall",
              "联想记忆网络——点击节点触发回忆"
            )}
          />

          {/* mode hint overlay */}
          <div className="pointer-events-none absolute top-3 left-3">
            <span
              className="label-mono px-3 py-1 rounded-full"
              style={{ background: "rgba(4,6,15,0.80)", color: mode === "augmented" ? C.flux4 : C.axon4, fontSize: "0.58rem" }}
            >
              {mode === "natural"
                ? L("Click a node to recall", "点击节点触发回忆")
                : L("Augmented mode active", "增强模式已激活")}
            </span>
          </div>

          {/* damage legend */}
          {mode === "natural" && (
            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2">
              <span style={{ color: C.plasm, fontSize: "0.7rem" }}>✕</span>
              <span
                className="text-[0.62rem] font-mono"
                style={{ color: C.plasm + "cc" }}
              >
                {L("Damaged encoding pathway", "受损的编码通路")}
              </span>
            </div>
          )}

          {/* augmented badge */}
          {mode === "augmented" && (
            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2">
              <span
                className="label-mono px-2 py-0.5 rounded"
                style={{ background: hexAlpha(C.flux, 0.12), color: C.flux4, border: `1px solid ${hexAlpha(C.flux, 0.3)}`, fontSize: "0.55rem" }}
              >
                {L("Prosthetic bridge active", "记忆修复桥接已激活")}
              </span>
            </div>
          )}
        </div>

        {/* right panel: controls + legend */}
        <div className="flex flex-col gap-4">

          {/* consolidation slider */}
          <div className="panel rounded-xl p-4 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="label-mono text-axon-400">
                {L("Consolidation", "记忆巩固度")}
              </span>
              <span className="font-mono text-[0.72rem] text-ink-300">
                {Math.round(consolidation * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0} max={1} step={0.01}
              value={consolidation}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setConsolidation(v);
                consolidationRef.current = v;
              }}
              className="w-full cursor-pointer accent-axon-500"
              aria-label="Synaptic consolidation level"
            />
            <div className="flex justify-between text-[0.6rem] text-ink-500/50 font-mono">
              <span>{L("Fragile", "脆弱")}</span>
              <span>{L("Consolidated", "已巩固")}</span>
            </div>
            <p className={`text-[0.7rem] text-ink-500 leading-snug ${lang === "zh" ? "zh" : ""}`}>
              {L(
                "Scales synaptic weights — low = lossy recall, high = sharp pattern completion.",
                "调节突触权重强度——低值导致失真回忆，高值实现清晰的模式补全。"
              )}
            </p>
          </div>

          {/* legend */}
          <div className="panel panel-axon rounded-xl p-4 space-y-3">
            <p className="label-mono text-axon-400">{L("Legend", "图例")}</p>
            <div className="space-y-2 text-[0.75rem]">
              <LegendRow color={C.iris} label={L("Hippocampus — memory hub", "海马体——记忆中枢")} />
              <LegendRow color={C.axon} label={L("Biological memory nodes", "生物记忆节点")} />
              <LegendRow color={C.gold} label={L("Active recall / signal", "活跃回忆/信号")} />
              <LegendRow color={C.plasm} label={L("Damaged / forgotten pathway", "受损/遗忘通路")} />
              {mode === "augmented" && (
                <>
                  <LegendRow color={C.flux} label={L("External knowledge base", "外部知识库")} />
                  <LegendRow color={C.flux4} label={L("Prosthetic bridge (cyan dashes)", "记忆假体桥接（青色虚线）")} />
                </>
              )}
            </div>
          </div>

          {/* insight */}
          <div className={`panel panel-iris rounded-xl p-4 space-y-2 ${mode === "augmented" ? "" : "opacity-60"}`}>
            <p className="label-mono" style={{ color: C.iris4 }}>
              {mode === "augmented" ? L("Augmentation Layer", "增强层") : L("Natural Mode", "自然模式")}
            </p>
            <p className={`text-[0.76rem] text-ink-300 leading-relaxed ${lang === "zh" ? "zh" : ""}`}>
              {mode === "natural"
                ? L(
                    "Recall reconstructs a pattern from partial cues — edges with low synaptic weight (low consolidation) drop out, producing lossy retrieval. Forgetting is the fading of these weights, not deletion of a file.",
                    "回忆通过部分线索重建模式——突触权重低的边（巩固度低）会脱落，产生失真检索。遗忘是权重的衰减，而非文件的删除。"
                  )
                : L(
                    "A hippocampal prosthetic bridges a damaged encoding step — restoring, not uploading. The external KB allows retrieval to bypass reconstruction entirely. This blurs the seam between remembering and looking up.",
                    "海马体假体桥接受损编码步骤——是修复，而非上传。外部知识库允许检索完全绕过重构过程，这模糊了「记起」与「查询」之间的界限。"
                  )
              }
            </p>
          </div>
        </div>
      </div>

      {/* ── divider ────────────────────────────────────────────────────── */}
      <div className="w-full h-px rule-flux rounded" />

      {/* ── key mechanisms ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {MECHANISMS.map((m, i) => (
          <div key={i} className={`panel rounded-xl p-5 space-y-2 ${m.panelClass}`}>
            <div className="flex items-center gap-2">
              <span style={{ color: m.color, fontSize: "0.75rem" }} className="font-mono">{m.icon}</span>
              <h3 className="display text-[0.9rem] leading-snug" style={{ color: m.color }}>
                {m.title[lang as "en" | "zh"]}
              </h3>
            </div>
            <p className={`text-ink-400 text-[0.78rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}>
              {m.body[lang as "en" | "zh"]}
            </p>
            {m.speculative && (
              <p className="text-[0.62rem] font-mono" style={{ color: C.gold + "aa" }}>
                ◈ {L("Speculative / early research", "推测性 / 早期研究")}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* ── honest caption ─────────────────────────────────────────────── */}
      <div className="panel rounded-xl p-5 space-y-2 border-plasm/20">
        <p className="label-mono" style={{ color: C.plasm + "cc" }}>
          {L("Scientific Honesty", "科学诚实性")}
        </p>
        <p className={`text-ink-400 text-[0.8rem] leading-relaxed max-w-3xl ${lang === "zh" ? "zh" : ""}`}>
          {L(
            "Memory prosthetics (e.g. Berger et al., USC) restore damaged encoding steps in animal models — they do not 'upload' facts or create new memories wholesale. Query-augmentation (retrieval-augmented cognition) blurs the seam between remembering and retrieving from an external store, but the cognitive and phenomenological consequences of this are not yet well understood. Both fields are active and early.",
            "记忆假体（如 Berger 等人，南加州大学）在动物模型中修复受损的编码步骤——它们不会「上传」事实或凭空创造新记忆。查询增强（检索增强认知）模糊了「记起」与从外部存储「检索」之间的界限，但其认知与现象学后果尚不完全清楚。两个领域均处于活跃探索的早期阶段。"
          )}
        </p>
      </div>

    </section>
  );
}

// ── small helpers ─────────────────────────────────────────────────────────

function LegendRow({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="inline-block w-3 h-3 rounded-full flex-shrink-0"
        style={{ background: color + "99", border: `1.5px solid ${color}` }}
      />
      <span className="text-ink-400">{label}</span>
    </div>
  );
}

// ── static content ────────────────────────────────────────────────────────

const MECHANISMS: {
  title: { en: string; zh: string };
  body:  { en: string; zh: string };
  color: string;
  icon: string;
  panelClass: string;
  speculative?: boolean;
}[] = [
  {
    title: { en: "Synaptic Reconstruction", zh: "突触重构" },
    body:  {
      en: "Each recall is a fresh synthesis — the brain reactivates distributed patterns across cortex and hippocampus. Weights change with every retrieval (reconsolidation), making memory inherently dynamic.",
      zh: "每次回忆都是一次全新合成——大脑在皮层和海马体中重新激活分布式模式。每次检索都会改变突触权重（再巩固），使记忆本质上是动态的。",
    },
    color: C.axon,
    icon:  "◎",
    panelClass: "panel-axon",
  },
  {
    title: { en: "Hippocampal Prosthetics", zh: "海马体假体" },
    body:  {
      en: "Implanted multi-electrode arrays can record and re-stimulate the CA3→CA1 encoding step, partially restoring impaired episodic memory in rodents and primates. Human trials are ongoing.",
      zh: "植入式多电极阵列可记录并重新刺激 CA3→CA1 编码步骤，在啮齿动物和灵长类动物中部分恢复受损的情景记忆。人类试验正在进行中。",
    },
    color: C.flux,
    icon:  "⟁",
    panelClass: "",
    speculative: true,
  },
  {
    title: { en: "External Knowledge Coupling", zh: "外部知识耦合" },
    body:  {
      en: "BCI-linked retrieval systems could surface relevant information before a user consciously formulates a query — effectively extending working memory into an external store. The boundary between 'recall' and 'lookup' dissolves.",
      zh: "BCI 链接的检索系统可在用户有意识地提出查询之前呈现相关信息——有效地将工作记忆扩展到外部存储。「记起」与「查询」之间的边界逐渐消融。",
    },
    color: C.iris,
    icon:  "◈",
    panelClass: "panel-iris",
    speculative: true,
  },
];
