"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useLang, T } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   PostBiologicalSim
   System 09 — Post-Biological Civilisation & Digital Consciousness
   A staged, interactive walk through the logic (and hard limits) of
   whole-brain emulation:  Scan → Map → Simulate → ?
   Frankly speculative. Does not assert answers.
═══════════════════════════════════════════════════════════════════════════ */

/* ─── colour palette (matches globals.css tokens) ─── */
const C = {
  flux:  "#3ad0ff",
  flux4: "#8fe3ff",
  iris:  "#9b6cff",
  iris4: "#c4abff",
  axon:  "#2dd4bf",
  axon4: "#6ef0dd",
  gold:  "#f5c24d",
  gold4: "#ffd97a",
  plasm: "#ff5d8f",
  plasm4:"#ff93b6",
  ink50: "#f5f6ff",
  ink3:  "#b0b5d8",
  ink5:  "#767ba2",
  void:  "#04060f",
  void9: "#080c1e",
  void8: "#0d1430",
} as const;

/* ─── stepper stages ─── */
type Stage = 0 | 1 | 2 | 3;

/* ─── complexity scale data ─── */
const ORGANISMS = [
  {
    id: "elegans",
    en: "C. elegans",
    zh: "秀丽隐杆线虫",
    neurons: 302,
    synapses: 7_000,
    status: "mapped",
    statusEn: "Fully mapped (1986 + 2019)",
    statusZh: "已完整测绘（1986 + 2019）",
    color: C.axon,
  },
  {
    id: "larva",
    en: "Fruit-fly larva",
    zh: "果蝇幼虫",
    neurons: 3_016,
    synapses: 548_000,
    status: "mapped",
    statusEn: "Fully mapped (2023)",
    statusZh: "已完整测绘（2023）",
    color: C.flux,
  },
  {
    id: "mouse",
    en: "Mouse",
    zh: "小鼠",
    neurons: 71_000_000,
    synapses: 100_000_000_000,
    status: "partial",
    statusEn: "Partial (mm³ sections)",
    statusZh: "局部（立方毫米切片）",
    color: C.gold,
  },
  {
    id: "human",
    en: "Human",
    zh: "人类",
    neurons: 86_000_000_000,
    synapses: 100_000_000_000_000,
    status: "none",
    statusEn: "Not mapped",
    statusZh: "尚未测绘",
    color: C.plasm,
  },
] as const;

/* ─── open questions ─── */
const QUESTIONS = [
  {
    id: "zombie",
    icon: "◈",
    en_q: "Is the upload conscious — or a philosophical zombie?",
    zh_q: "上传的意识是真实的，还是哲学意义上的「僵尸」？",
    en_a:
      "A digital process may replicate every measurable behaviour of a mind without any inner experience. We have no test that distinguishes the two.",
    zh_a:
      "一个数字过程可以复现心智的一切可测量行为，却不一定有任何内在体验。目前没有任何测试能区分两者。",
    color: C.iris,
  },
  {
    id: "identity",
    icon: "⑁",
    en_q: "If copied, which one is you?",
    zh_q: "如果被复制，哪一个才是你？",
    en_a:
      "At the moment of the copy both instances share identical memories. Ten seconds later they diverge. There is no third entity that is \"the real you\" — or perhaps there is no fact of the matter.",
    zh_a:
      "复制瞬间，两个实例拥有完全相同的记忆。十秒后，它们开始分岔。不存在第三个「真正的你」——或许这个问题根本没有确定的答案。",
    color: C.gold,
  },
  {
    id: "death",
    icon: "⌗",
    en_q: "Does the original's death still matter?",
    zh_q: "原始身体的死亡还重要吗？",
    en_a:
      "If personal identity is pattern-continuity, a perfect copy that runs on while the biological substrate decays might be \"you\" surviving. If identity requires causal continuity, you died. The copy is merely your successor.",
    zh_a:
      "如果人格同一性是模式的延续，那么当生物基底衰亡、数字复本继续运行，也许「你」确实存活了。但如果同一性需要因果连续性，那么你已死去，复本只是你的继承者。",
    color: C.plasm,
  },
  {
    id: "human",
    icon: "⌬",
    en_q: "Would a fast, copyable, backed-up civilisation still be human?",
    zh_q: "一个可快速运行、可复制、可备份的文明，仍然是「人类」文明吗？",
    en_a:
      "Subjective time, mortality, scarcity of self — these aren't bugs of biology, they are load-bearing walls of every human meaning system. A civilisation without them might be sublime, alien, or both.",
    zh_a:
      "主观时间感、死亡、自我的稀缺性——这些不是生物学的缺陷，而是人类一切意义体系的承重墙。没有这些的文明，可能是崇高的，可能是陌生的，也可能两者皆是。",
    color: C.axon,
  },
] as const;

/* ═══════════════════════════════════════════════════════════════════
   CANVAS DRAWERS (one per stage, pure functions, no random)
═══════════════════════════════════════════════════════════════════ */

/** Stage 0 — biological brain scan ripple */
function drawScan(
  ctx: CanvasRenderingContext2D,
  w: number, h: number, frame: number
) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2;
  const R = Math.min(w, h) * 0.36;
  const t = frame * 0.018;

  // outer glow
  const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.5);
  glow.addColorStop(0, "rgba(45,212,191,0.0)");
  glow.addColorStop(0.5, "rgba(45,212,191,0.06)");
  glow.addColorStop(1, "rgba(45,212,191,0.0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, cy, R * 1.5, 0, Math.PI * 2); ctx.fill();

  // brain silhouette (two lobes, stylised)
  ctx.save();
  ctx.translate(cx, cy);

  // brain body — left hemisphere
  ctx.beginPath();
  ctx.ellipse(-R * 0.22, 0, R * 0.54, R * 0.72, -0.08, 0, Math.PI * 2);
  const bodyGradL = ctx.createRadialGradient(-R * 0.22, -R * 0.1, 0, -R * 0.22, 0, R * 0.6);
  bodyGradL.addColorStop(0, "rgba(45,212,191,0.18)");
  bodyGradL.addColorStop(0.6, "rgba(13,20,48,0.85)");
  bodyGradL.addColorStop(1, "rgba(8,12,30,0.95)");
  ctx.fillStyle = bodyGradL;
  ctx.fill();
  ctx.strokeStyle = "rgba(45,212,191,0.42)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // right hemisphere
  ctx.beginPath();
  ctx.ellipse(R * 0.22, 0, R * 0.54, R * 0.72, 0.08, 0, Math.PI * 2);
  const bodyGradR = ctx.createRadialGradient(R * 0.22, -R * 0.1, 0, R * 0.22, 0, R * 0.6);
  bodyGradR.addColorStop(0, "rgba(58,208,255,0.14)");
  bodyGradR.addColorStop(0.6, "rgba(13,20,48,0.85)");
  bodyGradR.addColorStop(1, "rgba(8,12,30,0.95)");
  ctx.fillStyle = bodyGradR;
  ctx.fill();
  ctx.strokeStyle = "rgba(58,208,255,0.36)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // cortical fold lines (deterministic)
  const folds = [
    { a: -0.9, b: 0.3, side: -1 }, { a: -0.5, b: 0.6, side: -1 },
    { a: -0.1, b: 0.8, side: -1 }, { a: 0.9, b: -0.3, side: 1 },
    { a: 0.5, b: -0.6, side: 1 }, { a: 0.1, b: -0.8, side: 1 },
    { a: -0.6, b: -0.2, side: -1 }, { a: 0.6, b: 0.2, side: 1 },
  ];
  for (const f of folds) {
    const x0 = f.side * R * 0.08 + f.a * R * 0.42;
    const y0 = f.b * R * 0.55;
    const x1 = f.side * R * 0.12 + f.a * R * 0.28;
    const y1 = f.b * R * 0.35;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(f.side * R * 0.2, (y0 + y1) / 2, x1, y1);
    ctx.strokeStyle = "rgba(110,240,221,0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // scan sweep line
  const sweepY = Math.sin(t) * R * 0.82;
  const sweepGrad = ctx.createLinearGradient(-R, sweepY, R, sweepY);
  sweepGrad.addColorStop(0, "rgba(58,208,255,0.0)");
  sweepGrad.addColorStop(0.2, "rgba(58,208,255,0.0)");
  sweepGrad.addColorStop(0.5, "rgba(58,208,255,0.55)");
  sweepGrad.addColorStop(0.8, "rgba(58,208,255,0.0)");
  sweepGrad.addColorStop(1, "rgba(58,208,255,0.0)");
  ctx.strokeStyle = sweepGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-R * 0.92, sweepY);
  ctx.lineTo(R * 0.92, sweepY);
  ctx.stroke();

  // firing nodes along sweep
  for (let i = 0; i < 9; i++) {
    const nx = (((i * 137) % 100) / 100 - 0.5) * R * 1.2;
    const ny = (((i * 73 + 31) % 100) / 100 - 0.5) * R * 1.1;
    const dist = Math.abs(ny - sweepY);
    if (dist > R * 0.2) continue;
    const brightness = Math.max(0, 1 - dist / (R * 0.2));
    ctx.fillStyle = `rgba(143,227,255,${brightness * 0.85})`;
    ctx.beginPath();
    ctx.arc(nx, ny, 2.5 * brightness, 0, Math.PI * 2);
    ctx.fill();
    // halo
    const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, 12 * brightness);
    ng.addColorStop(0, `rgba(58,208,255,${brightness * 0.4})`);
    ng.addColorStop(1, "rgba(58,208,255,0)");
    ctx.fillStyle = ng;
    ctx.beginPath(); ctx.arc(nx, ny, 12 * brightness, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();

  // measurement grid overlay
  const GRID = 8;
  ctx.strokeStyle = "rgba(58,208,255,0.05)";
  ctx.lineWidth = 0.6;
  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath(); ctx.moveTo(i * w / GRID, 0); ctx.lineTo(i * w / GRID, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * h / GRID); ctx.lineTo(w, i * h / GRID); ctx.stroke();
  }
}

/** Stage 1 — connectome graph */
function drawMap(
  ctx: CanvasRenderingContext2D,
  w: number, h: number, frame: number
) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2;
  const R = Math.min(w, h) * 0.40;
  const t = frame * 0.009;

  // deterministic node positions — 48 nodes by index-based Sunflower
  const NODES = 48;
  const PHI = (1 + Math.sqrt(5)) / 2;
  const nodes: { x: number; y: number; phase: number; color: string }[] = [];
  const colors = [C.flux, C.iris, C.axon, C.gold];
  for (let i = 0; i < NODES; i++) {
    const angle = i * 2 * Math.PI / PHI;
    const rad = R * 0.85 * Math.sqrt(i / NODES);
    nodes.push({
      x: cx + Math.cos(angle) * rad,
      y: cy + Math.sin(angle) * rad,
      phase: (i * 37 % NODES) / NODES * Math.PI * 2,
      color: colors[i % 4],
    });
  }

  // edges — connect nearby nodes deterministically
  ctx.lineWidth = 0.7;
  for (let i = 0; i < NODES; i++) {
    for (let j = i + 1; j < NODES; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > R * 0.42) continue;
      const alpha = 0.05 + 0.12 * (1 - dist / (R * 0.42));
      // pulse along some edges
      const isPulse = (i + j) % 7 === 0;
      if (isPulse) {
        const p = ((t + (i * 0.31)) % 1);
        const px = nodes[i].x + (nodes[j].x - nodes[i].x) * p;
        const py = nodes[i].y + (nodes[j].y - nodes[i].y) * p;
        ctx.strokeStyle = `rgba(58,208,255,${alpha * 1.8})`;
        ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
        // travelling signal
        const sg = ctx.createRadialGradient(px, py, 0, px, py, 5);
        sg.addColorStop(0, "rgba(143,227,255,0.8)"); sg.addColorStop(1, "rgba(58,208,255,0)");
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = `rgba(155,108,255,${alpha})`;
        ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
      }
    }
  }

  // nodes
  for (let i = 0; i < NODES; i++) {
    const { x, y, phase, color } = nodes[i];
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.8 + phase);
    const r = 2.5 + pulse * 2;
    ctx.fillStyle = color + Math.round((0.5 + 0.5 * pulse) * 255).toString(16).padStart(2, "0");
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    // glow
    const ng = ctx.createRadialGradient(x, y, 0, x, y, r * 3.5);
    ng.addColorStop(0, color + "33"); ng.addColorStop(1, color + "00");
    ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(x, y, r * 3.5, 0, Math.PI * 2); ctx.fill();
  }

  // centre hub — "origin / self"
  const hubR = 8;
  const hubGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, hubR * 2.5);
  hubGrad.addColorStop(0, "rgba(255,93,143,0.9)");
  hubGrad.addColorStop(0.4, "rgba(155,108,255,0.4)");
  hubGrad.addColorStop(1, "rgba(155,108,255,0)");
  ctx.fillStyle = hubGrad;
  ctx.beginPath(); ctx.arc(cx, cy, hubR * 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.plasm;
  ctx.beginPath(); ctx.arc(cx, cy, hubR, 0, Math.PI * 2); ctx.fill();
}

/** Stage 2 — substrate emulation (glowing digital lattice) */
function drawSimulate(
  ctx: CanvasRenderingContext2D,
  w: number, h: number, frame: number
) {
  ctx.clearRect(0, 0, w, h);
  const t = frame * 0.016;
  const COLS = 16, ROWS = 10;
  const cellW = w / COLS, cellH = h / ROWS;

  // background circuit texture
  ctx.strokeStyle = "rgba(45,212,191,0.06)";
  ctx.lineWidth = 0.8;
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath(); ctx.moveTo(0, r * cellH); ctx.lineTo(w, r * cellH); ctx.stroke();
  }
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath(); ctx.moveTo(c * cellW, 0); ctx.lineTo(c * cellW, h); ctx.stroke();
  }

  // neural activity wave propagation — deterministic
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cx = c * cellW + cellW / 2;
      const cy = r * cellH + cellH / 2;
      // deterministic activation by (c+r) wave
      const phase = ((c * 0.62 + r * 0.83) % 1) * Math.PI * 2;
      const activity = 0.5 + 0.5 * Math.sin(t + phase);
      const colorIdx = ((c * 3 + r * 7) % 4);
      const nodeColor = [C.flux, C.iris, C.axon, C.gold][colorIdx];
      const alpha = 0.15 + activity * 0.75;
      const nodeR = 3 + activity * 4;

      ctx.fillStyle = nodeColor + Math.round(alpha * 255).toString(16).padStart(2, "0");
      ctx.beginPath(); ctx.arc(cx, cy, nodeR, 0, Math.PI * 2); ctx.fill();

      if (activity > 0.7) {
        const ng = ctx.createRadialGradient(cx, cy, 0, cx, cy, nodeR * 4);
        ng.addColorStop(0, nodeColor + "44"); ng.addColorStop(1, nodeColor + "00");
        ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(cx, cy, nodeR * 4, 0, Math.PI * 2); ctx.fill();
        // horizontal signal burst
        if (c < COLS - 1) {
          const nx = (c + 1) * cellW + cellW / 2;
          const lineGrad = ctx.createLinearGradient(cx, cy, nx, cy);
          lineGrad.addColorStop(0, nodeColor + "99"); lineGrad.addColorStop(1, nodeColor + "00");
          ctx.strokeStyle = lineGrad; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, cy); ctx.stroke();
        }
      }
    }
  }

  // substrate label bar at bottom
  const barH = 18;
  const barGrad = ctx.createLinearGradient(0, h - barH, 0, h);
  barGrad.addColorStop(0, "rgba(13,20,48,0)");
  barGrad.addColorStop(1, "rgba(8,12,30,0.9)");
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, h - barH, w, barH);
}

/* ═══════════════════════════════════════════════════════════════════
   SCALE BAR subcomponent
═══════════════════════════════════════════════════════════════════ */
function ScaleBar({ lang }: { lang: "en" | "zh" }) {
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;
  const maxLog = Math.log10(ORGANISMS[3].synapses);

  return (
    <div className="panel rounded-xl p-5 space-y-4">
      <div className="flex items-baseline justify-between">
        <span className="label-mono text-axon-400" style={{ color: C.axon4 }}>
          {L("Connectome Scale", "连接组规模")}
        </span>
        <span className="text-ink-500 font-mono text-[0.62rem]" style={{ color: C.ink5 }}>
          {L("synapses (log scale)", "突触数（对数刻度）")}
        </span>
      </div>
      <div className="space-y-3">
        {ORGANISMS.map((org) => {
          const logV = Math.log10(org.synapses);
          const pct = (logV / maxLog) * 100;
          const isMapped = org.status === "mapped";
          return (
            <div key={org.id} className="space-y-1">
              <div className="flex justify-between items-baseline">
                <span className={`text-[0.8rem] font-semibold ${lang === "zh" ? "zh" : ""}`} style={{ color: org.color }}>
                  {org[lang === "zh" ? "zh" : "en"]}
                </span>
                <span className="font-mono text-[0.62rem]" style={{ color: isMapped ? C.axon : C.ink5 }}>
                  {isMapped ? "●" : "○"}&nbsp;
                  {org[lang === "zh" ? "statusZh" : "statusEn"]}
                </span>
              </div>
              <div className="relative h-[6px] rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    background: isMapped
                      ? `linear-gradient(90deg, ${org.color}66, ${org.color})`
                      : `linear-gradient(90deg, ${org.color}33, ${org.color}55)`,
                    boxShadow: isMapped ? `0 0 8px 0 ${org.color}88` : undefined,
                  }}
                />
              </div>
              <div className="flex justify-between font-mono text-[0.58rem]" style={{ color: C.ink5 }}>
                <span>{org.synapses.toLocaleString()}&nbsp;{L("synapses", "突触")}</span>
                <span>{org.neurons.toLocaleString()}&nbsp;{L("neurons", "神经元")}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="pt-1 border-t" style={{ borderColor: "rgba(58,208,255,0.10)" }}>
        <p className="text-[0.68rem] leading-relaxed" style={{ color: C.ink5 }}>
          {L(
            "Human connectome is ~100,000× more complex than the fruit-fly larva, which itself took 12 years to map. The time and data-storage requirements for a human-scale scan are, as of 2025, entirely speculative.",
            "人类连接组的复杂度约为果蝇幼虫的10万倍。仅果蝇幼虫的测绘工作就耗时12年。在2025年，人类规模的扫描所需时间与数据存储需求，仍完全属于推测。"
          )}
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   COPY ANIMATION subcomponent (identity question)
═══════════════════════════════════════════════════════════════════ */
function CopyAnimation({ lang }: { lang: "en" | "zh" }) {
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const frameRef = useRef<number>(0);
  const [copied, setCopied] = useState(false);
  const copiedRef = useRef(false);

  const triggerCopy = useCallback(() => {
    copiedRef.current = true;
    setCopied(true);
    setTimeout(() => {
      copiedRef.current = false;
      setCopied(false);
    }, 4000);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    // draw a simple "mind pattern" — a small graph of ~12 nodes
    const MIND_NODES = 12;
    const mindNodes = Array.from({ length: MIND_NODES }, (_, i) => {
      const a = (i / MIND_NODES) * Math.PI * 2;
      const r = 0.28 + (i % 3) * 0.1;
      return { fx: Math.cos(a) * r, fy: Math.sin(a) * r };
    });
    const mindEdges: [number, number][] = [];
    for (let i = 0; i < MIND_NODES; i++) {
      for (let j = i + 1; j < MIND_NODES; j++) {
        if ((i * 3 + j) % 5 < 2) mindEdges.push([i, j]);
      }
    }

    function drawMind(
      lctx: CanvasRenderingContext2D,
      ox: number, oy: number, radius: number,
      t: number, alpha: number, tint: string
    ) {
      lctx.save();
      lctx.globalAlpha = alpha;
      for (const [i, j] of mindEdges) {
        const x0 = ox + mindNodes[i].fx * radius;
        const y0 = oy + mindNodes[i].fy * radius;
        const x1 = ox + mindNodes[j].fx * radius;
        const y1 = oy + mindNodes[j].fy * radius;
        lctx.strokeStyle = `${tint}44`; lctx.lineWidth = 0.8;
        lctx.beginPath(); lctx.moveTo(x0, y0); lctx.lineTo(x1, y1); lctx.stroke();
      }
      for (let i = 0; i < MIND_NODES; i++) {
        const x = ox + mindNodes[i].fx * radius;
        const y = oy + mindNodes[i].fy * radius;
        const phase = (i * 37 % MIND_NODES) / MIND_NODES * Math.PI * 2;
        const pulse = 0.55 + 0.45 * Math.sin(t * 1.6 + phase);
        lctx.fillStyle = tint + Math.round(pulse * 255).toString(16).padStart(2, "0");
        lctx.beginPath(); lctx.arc(x, y, 2.8, 0, Math.PI * 2); lctx.fill();
      }
      lctx.restore();
    }

    const loop = () => {
      if (!ctx || !canvas) return;
      frameRef.current += 1;
      const t = frameRef.current * 0.016;
      ctx.clearRect(0, 0, w, h);

      const isCopied = copiedRef.current;
      const copyProgress = isCopied
        ? Math.min(1, (frameRef.current % 300) / 60)
        : 0;

      const cx = w / 2, cy = h / 2;
      const R = Math.min(w, h) * 0.32;

      if (!isCopied) {
        // single centered mind
        drawMind(ctx, cx, cy, R, t, 1, C.iris);
      } else {
        // slide original left, copy slides right
        const offset = copyProgress * w * 0.28;
        const copyAlpha = Math.min(1, copyProgress * 1.5);
        drawMind(ctx, cx - offset, cy, R * 0.85, t, 1, C.iris);
        drawMind(ctx, cx + offset, cy, R * 0.85, t, copyAlpha, C.flux);
        // fission flash
        if (copyProgress < 0.35) {
          const flashAlpha = 0.5 * (1 - copyProgress / 0.35);
          const flashGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5);
          flashGrad.addColorStop(0, `rgba(245,194,77,${flashAlpha})`);
          flashGrad.addColorStop(1, "rgba(245,194,77,0)");
          ctx.fillStyle = flashGrad;
          ctx.beginPath(); ctx.arc(cx, cy, R * 0.5, 0, Math.PI * 2); ctx.fill();
        }
        // label "?" between them
        if (copyProgress > 0.6) {
          const labelAlpha = (copyProgress - 0.6) / 0.4;
          ctx.save();
          ctx.globalAlpha = labelAlpha;
          ctx.font = `bold ${Math.round(R * 0.35)}px Sora, sans-serif`;
          ctx.fillStyle = C.plasm;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("?", cx, cy);
          ctx.restore();
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="panel panel-iris rounded-xl overflow-hidden">
      <div className="relative" style={{ height: "180px" }}>
        <canvas ref={canvasRef} className="w-full h-full" />
        <div className="absolute bottom-3 left-0 right-0 flex justify-center pointer-events-none">
          {copied ? (
            <span className={`label-mono rise-in px-3 py-1 rounded-full text-[0.6rem] ${lang === "zh" ? "zh" : ""}`}
              style={{ background: "rgba(8,12,30,0.88)", color: C.plasm4 }}>
              {L("Which instance is you?", "哪一个才是你？")}
            </span>
          ) : (
            <span className="label-mono px-3 py-1 rounded-full text-[0.6rem]"
              style={{ background: "rgba(8,12,30,0.75)", color: C.iris4 }}>
              {L("a mind as a pattern", "心智作为一种模式")}
            </span>
          )}
        </div>
      </div>
      <div className="px-5 py-4 flex items-center justify-between gap-4 border-t" style={{ borderColor: "rgba(155,108,255,0.15)" }}>
        <p className={`text-[0.78rem] leading-relaxed flex-1 ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink3 }}>
          {L(
            "If a mind is a pattern of information, a perfect copy is indistinguishable from the original — from the inside.",
            "如果心智是信息的模式，那么从内部来看，一个完美的复本与原本无法区分。"
          )}
        </p>
        <button
          onClick={triggerCopy}
          disabled={copied}
          className="shrink-0 px-4 py-2 rounded-full border text-[0.72rem] font-mono uppercase tracking-widest transition"
          style={{
            borderColor: copied ? `${C.plasm}55` : `${C.iris}55`,
            color: copied ? C.plasm4 : C.iris4,
            background: copied ? "rgba(255,93,143,0.08)" : "transparent",
            cursor: copied ? "default" : "pointer",
          }}
        >
          {L("Copy", "复制")}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   OPEN QUESTION CARD
═══════════════════════════════════════════════════════════════════ */
function QuestionCard({
  q,
  lang,
  open,
  onToggle,
}: {
  q: (typeof QUESTIONS)[number];
  lang: "en" | "zh";
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={`panel rounded-xl overflow-hidden cursor-pointer transition-all duration-300 ${open ? "" : "hover:scale-[1.01]"}`}
      style={{ borderColor: open ? q.color + "55" : undefined, boxShadow: open ? `0 0 32px -12px ${q.color}66` : undefined }}
      onClick={onToggle}
      role="button"
      aria-expanded={open}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onToggle()}
    >
      <div className="flex items-start gap-4 p-5">
        <span className="text-[1.4rem] leading-none shrink-0 mt-0.5" style={{ color: q.color }}>{q.icon}</span>
        <div className="flex-1 min-w-0">
          <p className={`text-[0.86rem] font-semibold leading-snug ${lang === "zh" ? "zh" : ""}`} style={{ color: q.color }}>
            {lang === "zh" ? q.zh_q : q.en_q}
          </p>
        </div>
        <span
          className="label-mono shrink-0 text-[0.58rem] mt-1 transition-transform duration-300"
          style={{ color: q.color, transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        >
          ▾
        </span>
      </div>
      {open && (
        <div className="px-5 pb-5 rise-in">
          <div className="h-px mb-4" style={{ background: q.color + "30" }} />
          <p className={`text-[0.82rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink3 }}>
            {lang === "zh" ? q.zh_a : q.en_a}
          </p>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN CANVAS (changes per stage)
═══════════════════════════════════════════════════════════════════ */
function StageCanvas({ stage }: { stage: Stage }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const frameRef = useRef<number>(0);
  const stageRef = useRef<Stage>(stage);

  useEffect(() => { stageRef.current = stage; frameRef.current = 0; }, [stage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = () => {
      frameRef.current += 1;
      const s = stageRef.current;
      if (s === 0) drawScan(ctx!, w, h, frameRef.current);
      else if (s === 1) drawMap(ctx!, w, h, frameRef.current);
      else if (s === 2) drawSimulate(ctx!, w, h, frameRef.current);
      else {
        ctx!.clearRect(0, 0, w, h);
        // stage 3: dim version of simulate to suggest background substrate
        ctx!.globalAlpha = 0.28;
        drawSimulate(ctx!, w, h, frameRef.current);
        ctx!.globalAlpha = 1;
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      aria-hidden
    />
  );
}

/* ═══════════════════════════════════════════════════════════════════
   STEPPER CONTROLS
═══════════════════════════════════════════════════════════════════ */
const STAGES: Array<{ en: string; zh: string; color: string; tag: string }> = [
  { en: "Scan",     zh: "扫描",   color: C.axon,  tag: "01" },
  { en: "Map",      zh: "测绘",   color: C.flux,  tag: "02" },
  { en: "Simulate", zh: "模拟",   color: C.iris,  tag: "03" },
  { en: "?",        zh: "？",     color: C.plasm, tag: "04" },
];

const STAGE_DESC = [
  {
    en: "Non-destructive neural imaging: fMRI, electron microscopy, X-ray tomography. Each neuron, each synapse, measured in place. The data volumes are staggering — 1 mm³ of human cortex at synaptic resolution requires ~1 petabyte.",
    zh: "无损神经成像：功能磁共振、电子显微镜、X射线断层扫描。每一个神经元、每一个突触，就地测量。数据量极为庞大——1立方毫米人类皮层的突触分辨率扫描，需约1拍字节的存储。",
  },
  {
    en: "From raw images, reconstruct the wiring diagram: who connects to whom, with what strength, via what neurotransmitter. This is the connectome. Real progress: C. elegans (302 neurons) in 1986, the fruit-fly larva (3,016 neurons) in 2023. Human: ~86 billion neurons.",
    zh: "从原始图像重建布线图：谁与谁相连，连接强度如何，通过什么神经递质传导——这就是连接组。真实进展：1986年完成秀丽隐杆线虫（302个神经元），2023年完成果蝇幼虫（3,016个神经元）。人类：约860亿个神经元。",
  },
  {
    en: "Run the captured graph on a non-biological substrate — silicon, photonics, quantum hardware. The emulation fires, signals propagate, patterns emerge. Whether any of this constitutes experience is an open question with no agreed test.",
    zh: "在非生物基底——硅、光子、量子硬件——上运行捕获的图谱。模拟开始激发，信号传播，模式涌现。这一切是否构成「体验」，目前没有公认的检验方法，是一个开放问题。",
  },
  {
    en: "Even if the mechanics work, the hard questions remain. These are not engineering problems. They are philosophical ones — and the honest answer is that we do not know.",
    zh: "即使机制可行，根本问题依然悬而未决。这些不是工程问题，而是哲学问题——诚实的答案是：我们不知道。",
  },
];

/* ═══════════════════════════════════════════════════════════════════
   ROOT COMPONENT
═══════════════════════════════════════════════════════════════════ */
export default function PostBiologicalSim() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const [stage, setStage] = useState<Stage>(0);
  const [openQ, setOpenQ] = useState<number | null>(null);

  const goNext = useCallback(() => setStage((s) => Math.min(3, s + 1) as Stage), []);
  const goPrev = useCallback(() => setStage((s) => Math.max(0, s - 1) as Stage), []);

  return (
    <section className="w-full space-y-10 py-2">
      {/* ── header ─────────────────────────────────────────────────────── */}
      <div className="space-y-3">
        <p className="label-mono" style={{ color: C.axon4 }}>
          <T v={{ en: "System 09 · Post-Biological Civilisation", zh: "系统09 · 后生物文明" }} />
        </p>
        <h2 className="display text-2xl md:text-3xl spark-text">
          <T v={{ en: "Whole Brain Emulation", zh: "全脑仿真" }} />
        </h2>
        <p className={`text-ink-400 text-sm max-w-2xl leading-relaxed ${lang === "zh" ? "zh" : ""}`}>
          {L(
            "If a mind is a pattern of information in a network, could the pattern outlive the tissue? The logic is seductive. The evidence base is thin, the philosophical problems are unresolved, and the engineering challenges are, for now, immense.",
            "如果心智是网络中信息的模式，这个模式能否比组织活得更久？这一逻辑极具吸引力。但证据基础薄弱，哲学问题悬而未决，工程挑战目前也难以逾越。"
          )}
        </p>
        {/* speculative caveat */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border"
          style={{ borderColor: `${C.gold}44`, background: "rgba(245,194,77,0.06)" }}>
          <span className="text-[0.7rem]" style={{ color: C.gold }}>◈</span>
          <span className="label-mono text-[0.6rem]" style={{ color: C.gold4 }}>
            {L("Frankly speculative — honest answers are questions", "坦率而言是推测性的——诚实的答案是问题本身")}
          </span>
        </div>
      </div>

      {/* ── staged canvas + stepper ────────────────────────────────────── */}
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-6">
        {/* canvas */}
        <div className="flex flex-col gap-3">
          <div
            className="relative rounded-2xl overflow-hidden panel"
            style={{ height: "320px", borderColor: `${STAGES[stage].color}33` }}
          >
            <StageCanvas stage={stage} />
            {/* stage badge */}
            <div className="pointer-events-none absolute top-3 left-4 flex items-center gap-2">
              <span className="label-mono text-[0.6rem]" style={{ color: STAGES[stage].color }}>
                {STAGES[stage].tag}
              </span>
              <span className="h-px w-8 rounded" style={{ background: STAGES[stage].color + "55" }} />
              <span className={`text-[0.78rem] font-semibold ${lang === "zh" ? "zh" : ""}`}
                style={{ color: STAGES[stage].color }}>
                {lang === "zh" ? STAGES[stage].zh : STAGES[stage].en}
              </span>
            </div>
            {/* nav */}
            <div className="absolute bottom-3 right-4 flex items-center gap-2">
              <button
                onClick={goPrev}
                disabled={stage === 0}
                className="w-7 h-7 rounded-full border flex items-center justify-center text-sm transition hover:bg-white/5 disabled:opacity-25"
                style={{ borderColor: `${STAGES[stage].color}44`, color: STAGES[stage].color }}
                aria-label="Previous stage"
              >‹</button>
              <span className="label-mono text-[0.58rem]" style={{ color: C.ink5 }}>
                {stage + 1}&nbsp;/&nbsp;4
              </span>
              <button
                onClick={goNext}
                disabled={stage === 3}
                className="w-7 h-7 rounded-full border flex items-center justify-center text-sm transition hover:bg-white/5 disabled:opacity-25"
                style={{ borderColor: `${STAGES[stage].color}44`, color: STAGES[stage].color }}
                aria-label="Next stage"
              >›</button>
            </div>
          </div>

          {/* stage description */}
          <div key={stage} className="panel rounded-xl p-5 rise-in"
            style={{ borderColor: `${STAGES[stage].color}25` }}>
            <p className={`text-[0.84rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink3 }}>
              {STAGE_DESC[stage][lang === "zh" ? "zh" : "en"]}
            </p>
          </div>

          {/* stepper dots */}
          <div className="flex items-center justify-center gap-3 py-1">
            {STAGES.map((s, i) => (
              <button
                key={i}
                onClick={() => setStage(i as Stage)}
                className="flex items-center gap-2 transition"
                aria-label={lang === "zh" ? s.zh : s.en}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full transition-all duration-300"
                  style={{
                    background: i === stage ? s.color : "rgba(255,255,255,0.12)",
                    boxShadow: i === stage ? `0 0 10px 2px ${s.color}88` : undefined,
                    transform: i === stage ? "scale(1.25)" : "scale(1)",
                  }}
                />
                <span
                  className={`text-[0.68rem] font-mono transition-all ${lang === "zh" ? "zh" : ""}`}
                  style={{ color: i === stage ? s.color : C.ink5 }}
                >
                  {lang === "zh" ? s.zh : s.en}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* right column */}
        <div className="flex flex-col gap-5">
          {/* scale bar — always visible */}
          <ScaleBar lang={lang} />

          {/* copy animation — visible at stage ≥ 1 */}
          {stage >= 1 && (
            <div className="rise-in">
              <CopyAnimation lang={lang} />
            </div>
          )}
        </div>
      </div>

      {/* ── rule ─────────────────────────────────────────────────────────── */}
      <div className="w-full h-px rule-flux rounded" />

      {/* ── open questions section ──────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="label-mono" style={{ color: C.plasm4 }}>
            {L("Open Questions", "开放问题")}
          </p>
          <h3 className="display text-xl" style={{ color: C.ink50 }}>
            {L("What we cannot answer", "我们无法回答的问题")}
          </h3>
          <p className={`text-[0.82rem] max-w-xl leading-relaxed ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink5 }}>
            {L(
              "These are not engineering challenges awaiting better hardware. They are questions about the nature of identity, consciousness, and what it means to be.",
              "这些不是等待更好硬件来解决的工程挑战，而是关于身份认同、意识本质以及「存在」意味着什么的根本问题。"
            )}
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          {QUESTIONS.map((q, i) => (
            <QuestionCard
              key={q.id}
              q={q}
              lang={lang}
              open={openQ === i}
              onToggle={() => setOpenQ(openQ === i ? null : i)}
            />
          ))}
        </div>
      </div>

      {/* ── closing note ─────────────────────────────────────────────────── */}
      <div className="panel panel-plasm rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-3">
          <span style={{ color: C.plasm4 }}>◈</span>
          <span className="label-mono text-[0.62rem]" style={{ color: C.plasm4 }}>
            {L("On Speculation", "关于推测")}
          </span>
        </div>
        <p className={`text-[0.84rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink3 }}>
          {L(
            "The organisms whose connectomes have been mapped — C. elegans at 302 neurons, the fruit-fly larva at 3,016 — have taught us that even \"simple\" nervous systems are architecturally intricate beyond expectation. The human brain is approximately 100,000 times more complex. The gap between what has been done and what whole-brain emulation would require is not merely technical. We do not yet have agreement on what we would need to faithfully capture, let alone capture it.",
            "迄今已完整测绘连接组的生物——302个神经元的秀丽隐杆线虫、3,016个神经元的果蝇幼虫——已告诉我们：即便是「简单」的神经系统，其架构复杂程度也远超预期。人类大脑约比这复杂10万倍。已实现的成就与全脑仿真所需之间的差距，不仅仅是技术层面的——我们甚至还没有就需要忠实捕获什么达成共识，更遑论实际捕获。"
          )}
        </p>
        <div className="h-px" style={{ background: `${C.plasm}22` }} />
        <p className={`text-[0.76rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink5 }}>
          {L(
            "The logic of post-biological existence is explored here as intellectual territory, not as a roadmap. Whether any of it is desirable is a separate question — one that belongs to civilisations, not to engineers.",
            "后生物存在的逻辑在此作为思想领域进行探索，而非路线图。这是否是值得追求的，是一个独立的问题——属于文明，而非工程师。"
          )}
        </p>
      </div>
    </section>
  );
}
