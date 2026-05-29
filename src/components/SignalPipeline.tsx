"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLang } from "./lang";

/* ─────────────────────────────────────────────────────────────────────────────
   COLOUR PALETTE  (in-file constants so canvas/SVG can reference them)
───────────────────────────────────────────────────────────────────────────── */
const C = {
  flux:   "#3ad0ff",   // cyan — acquire / signal
  fluxDim:"#1a6880",
  iris:   "#9b6cff",   // violet — decode / ML
  irisDim:"#3d2b66",
  axon:   "#2dd4bf",   // teal — feature extraction
  axonDim:"#124f49",
  gold:   "#f5c24d",   // amber — act / output
  goldDim:"#5c480e",
  plasm:  "#ff5d8f",   // rose — risk / invasive
  plasmDim:"#5c1c30",
  ink50:  "#f5f6ff",
  ink300: "#b0b5d8",
  ink500: "#767ba2",
  void900:"#080c1e",
  void800:"#0d1430",
  void700:"#141d44",
};

/* ─────────────────────────────────────────────────────────────────────────────
   INTERFACE FAMILY DATA
───────────────────────────────────────────────────────────────────────────── */
interface IFace {
  id: "noninvasive" | "semi" | "invasive";
  accent: string;
  accentDim: string;
  label: { en: string; zh: string };
  tech: { en: string; zh: string };
  placement: { en: string; zh: string };
  resolution: { en: string; zh: string };
  bandwidth: { en: string; zh: string };
  risk: { en: string; zh: string };
  example: { en: string; zh: string };
  capability: { en: string; zh: string };
  snr: number;   // 0–1 signal quality for waveform rendering
}

const FACES: IFace[] = [
  {
    id: "noninvasive",
    accent:    C.flux,
    accentDim: C.fluxDim,
    label: { en: "Non-invasive", zh: "非侵入式" },
    tech:  { en: "EEG · MEG · fNIRS", zh: "脑电图 · 脑磁图 · 功能性近红外" },
    placement: {
      en: "Sensors on scalp surface, outside skull",
      zh: "传感器位于头皮表面，颅骨之外",
    },
    resolution: {
      en: "~1 cm spatial · ~10 ms temporal",
      zh: "~1 厘米空间分辨率 · ~10 毫秒时间分辨率",
    },
    bandwidth: {
      en: "1–40 Hz (EEG), up to ~300 Hz (MEG)",
      zh: "1–40 Hz（脑电图），最高约 300 Hz（脑磁图）",
    },
    risk: {
      en: "No surgery · fully reversible · ambulatory",
      zh: "无需手术 · 完全可逆 · 可在日常环境中使用",
    },
    example: {
      en: "EEG-based P300 speller, SSVEP cursor",
      zh: "基于脑电图的 P300 拼写器、SSVEP 光标控制",
    },
    capability: {
      en: "Motor imagery, BCI spellers, seizure detection, neurofeedback",
      zh: "运动想象、BCI 拼写、癫痫检测、神经反馈",
    },
    snr: 0.22,
  },
  {
    id: "semi",
    accent:    C.axon,
    accentDim: C.axonDim,
    label: { en: "Semi-invasive", zh: "半侵入式" },
    tech:  { en: "ECoG (electrocorticography)", zh: "皮层脑电图（ECoG）" },
    placement: {
      en: "Electrode grid on cortical surface, beneath the skull",
      zh: "电极阵列贴于皮层表面，颅骨之下",
    },
    resolution: {
      en: "~1 mm spatial · ~1 ms temporal",
      zh: "~1 毫米空间分辨率 · ~1 毫秒时间分辨率",
    },
    bandwidth: {
      en: "Up to 8 kHz sampled · high-gamma 70–150 Hz rich",
      zh: "采样频率高达 8 kHz · 高伽马频段 70–150 Hz 信号丰富",
    },
    risk: {
      en: "Craniotomy required · dura intact · stable long-term",
      zh: "需开颅手术 · 硬脑膜保持完整 · 长期稳定性较好",
    },
    example: {
      en: "Speech BCIs (Chang lab), high-BW motor cortex decoding",
      zh: "语音脑机接口（张实验室）、高带宽运动皮层解码",
    },
    capability: {
      en: "Speech synthesis, precise motor decoding, high-gamma mapping",
      zh: "语音合成、精确运动解码、高伽马频段脑区定位",
    },
    snr: 0.62,
  },
  {
    id: "invasive",
    accent:    C.plasm,
    accentDim: C.plasmDim,
    label: { en: "Invasive", zh: "侵入式" },
    tech:  { en: "Intracortical microelectrode arrays", zh: "皮层内微电极阵列" },
    placement: {
      en: "Electrodes penetrate cortical tissue, 1–2 mm depth",
      zh: "电极穿入皮层组织，深度 1–2 毫米",
    },
    resolution: {
      en: "Single-neuron (< 50 µm) · sub-ms temporal",
      zh: "单神经元精度（< 50 微米）· 亚毫秒时间分辨率",
    },
    bandwidth: {
      en: "~30 kHz · resolves individual action potentials",
      zh: "~30 kHz · 可分辨单个动作电位",
    },
    risk: {
      en: "Neurosurgery · glial scarring · signal drift over months",
      zh: "需神经外科手术 · 胶质瘢痕反应 · 信号可能随时间漂移",
    },
    example: {
      en: "BrainGate Utah array, Neuralink N1 threads",
      zh: "BrainGate 犹他阵列、Neuralink N1 线束",
    },
    capability: {
      en: "96+ channel spike sorting, imagined handwriting → text, arm prosthetics",
      zh: "96+ 通道尖峰分选、想象手写→文字、假肢控制",
    },
    snr: 0.92,
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   CROSS-SECTION SVG DIAGRAMS
   Layers (bottom to top): neurons → cortex → skull → scalp → (air)
   Electrode position changes per family.
───────────────────────────────────────────────────────────────────────────── */
function CrossSection({ face, accent }: { face: IFace; accent: string }) {
  const W = 260, H = 220;
  // Layer geometry
  const scalp =   { y: 10,  h: 20, fill: "#1e1635", stroke: "#4a3a6a" };
  const skull =   { y: 30,  h: 22, fill: "#141030", stroke: "#2a2060" };
  const dura =    { y: 52,  h:  8, fill: "#0d1428", stroke: "#1e2a44" };
  const cortex =  { y: 60,  h: 50, fill: "#0d1830", stroke: C.flux,  strokeO: 0.2 };
  const wm =      { y: 110, h: 40, fill: "#080c1e", stroke: C.iris,   strokeO: 0.12 };
  const deep =    { y: 150, h: 70, fill: "#040610", stroke: C.void800, strokeO: 0.08 };

  // Neuron dots in the cortex + WM region
  const neuronPts: [number, number][] = [];
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 8; col++)
      neuronPts.push([28 + col * 30, 65 + row * 11 + (col % 2) * 4]);

  // Firing neurons: deterministic subset (odd indices)
  const firingNeurons = neuronPts.filter((_, i) => i % 3 === 1);

  // Electrode positioning
  const elecX = [60, 100, 140, 180, 220] as const;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-full"
      aria-label="Brain cross-section showing electrode placement"
    >
      <defs>
        <filter id="sn-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="sn-softglow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="sn-cortex-glow" cx="50%" cy="30%" r="50%">
          <stop offset="0%"   stopColor={accent} stopOpacity="0.12" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ── Background layers ── */}
      {/* Deep white matter */}
      <rect x="0" y={deep.y} width={W} height={deep.h} fill={deep.fill} />
      {/* White matter */}
      <rect x="0" y={wm.y} width={W} height={wm.h} fill={wm.fill} />
      {/* Cortex (grey matter) */}
      <rect x="0" y={cortex.y} width={W} height={cortex.h} fill={cortex.fill} />
      {/* Cortex glow overlay */}
      <rect x="0" y={cortex.y} width={W} height={cortex.h + wm.h} fill="url(#sn-cortex-glow)" />
      {/* Dura mater */}
      <rect x="0" y={dura.y} width={W} height={dura.h} fill={dura.fill} />
      {/* Skull */}
      <rect x="0" y={skull.y} width={W} height={skull.h} fill={skull.fill} />
      {/* Scalp */}
      <rect x="0" y={scalp.y} width={W} height={scalp.h} fill={scalp.fill} />

      {/* Layer dividers */}
      <line x1="0" y1={scalp.y + scalp.h} x2={W} y2={scalp.y + scalp.h}
        stroke="#3a2860" strokeWidth="1" opacity="0.8" />
      <line x1="0" y1={skull.y + skull.h} x2={W} y2={skull.y + skull.h}
        stroke="#24196a" strokeWidth="1" opacity="0.7" />
      <line x1="0" y1={dura.y + dura.h} x2={W} y2={dura.y + dura.h}
        stroke={C.flux} strokeWidth="0.6" opacity="0.2" />
      <line x1="0" y1={cortex.y + cortex.h} x2={W} y2={cortex.y + cortex.h}
        stroke={C.iris} strokeWidth="0.6" opacity="0.18" />

      {/* ── Layer labels (right margin) ── */}
      {[
        { y: scalp.y + 13,  label: "scalp",   col: "#6a5590" },
        { y: skull.y + 14,  label: "skull",   col: "#4a3d80" },
        { y: dura.y + 5,    label: "dura",    col: "#3a4060" },
        { y: cortex.y + 28, label: "cortex",  col: C.flux,   o: "0.5" },
        { y: wm.y + 22,     label: "WM",      col: C.iris,   o: "0.35" },
      ].map(({ y, label, col, o }) => (
        <text key={label} x={W - 5} y={y}
          textAnchor="end"
          fill={col}
          opacity={o ?? "0.65"}
          fontSize="7.5"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.08em"
        >
          {label}
        </text>
      ))}

      {/* ── Neurons ── */}
      {neuronPts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2"
          fill={i % 3 === 1 ? accent : C.ink500}
          opacity={i % 3 === 1 ? 0.75 : 0.25}
          filter={i % 3 === 1 ? "url(#sn-softglow)" : undefined}
        />
      ))}

      {/* Axon connections between adjacent firing neurons */}
      {firingNeurons.slice(0, 4).map(([x, y], i) => {
        const next = firingNeurons[(i + 1) % firingNeurons.length];
        return (
          <line key={i} x1={x} y1={y} x2={next[0]} y2={next[1]}
            stroke={accent} strokeWidth="0.7" opacity="0.3"
            strokeDasharray="2 4"
          />
        );
      })}

      {/* ── Electrodes: non-invasive (on scalp) ── */}
      {face.id === "noninvasive" && elecX.map((x, i) => (
        <g key={i} filter="url(#sn-glow)">
          {/* electrode cap disc */}
          <ellipse cx={x} cy={scalp.y + 2} rx="9" ry="5"
            fill={C.void900} stroke={accent} strokeWidth="1.2" opacity="0.9" />
          <ellipse cx={x} cy={scalp.y + 2} rx="4" ry="2.5"
            fill={accent} opacity="0.5" />
          {/* squiggly signal lead up */}
          <path
            d={`M ${x} ${scalp.y - 2} Q ${x + 4} ${scalp.y - 8} ${x} ${scalp.y - 14}`}
            fill="none" stroke={accent} strokeWidth="0.8" opacity="0.5"
            strokeDasharray="2 2"
          />
        </g>
      ))}

      {/* ── Electrodes: semi-invasive (on cortex surface, beneath skull) ── */}
      {face.id === "semi" && elecX.map((x, i) => (
        <g key={i} filter="url(#sn-glow)">
          {/* flat grid pad on cortex surface */}
          <rect x={x - 8} y={dura.y + dura.h - 2} width="16" height="5" rx="1.5"
            fill={C.void800} stroke={accent} strokeWidth="1.1" opacity="0.9" />
          <rect x={x - 3} y={dura.y + dura.h} width="6" height="3" rx="0.5"
            fill={accent} opacity="0.5" />
          {/* connector through dura */}
          <line x1={x} y1={dura.y} x2={x} y2={dura.y + dura.h - 2}
            stroke={accent} strokeWidth="0.8" opacity="0.6" strokeDasharray="1.5 1.5" />
        </g>
      ))}

      {/* ── Electrodes: invasive (penetrating into cortex tissue) ── */}
      {face.id === "invasive" && elecX.map((x, i) => {
        const depth = 10 + (i % 3) * 6; // varying depths
        return (
          <g key={i} filter="url(#sn-glow)">
            {/* shank penetrating cortex */}
            <line
              x1={x} y1={dura.y + dura.h}
              x2={x} y2={cortex.y + depth}
              stroke={accent} strokeWidth="1.4" opacity="0.9"
            />
            {/* tip recording site */}
            <circle cx={x} cy={cortex.y + depth} r="2.5"
              fill={accent} opacity="0.9" />
            {/* halo around tip */}
            <circle cx={x} cy={cortex.y + depth} r="6"
              fill="none" stroke={accent} strokeWidth="0.8" opacity="0.35" />
            {/* base anchor on skull */}
            <rect x={x - 5} y={skull.y + skull.h} width="10" height="8" rx="1"
              fill={C.void800} stroke={accent} strokeWidth="0.9" opacity="0.75" />
          </g>
        );
      })}

      {/* ── Signal field: faint glowing arc showing detected region ── */}
      {face.id === "noninvasive" && (
        <ellipse cx={W / 2} cy={cortex.y + 30} rx="120" ry="60"
          fill="none" stroke={accent} strokeWidth="0.7" opacity="0.1"
          strokeDasharray="4 6" />
      )}
      {face.id === "semi" && (
        <rect x="30" y={cortex.y} width={W - 60} height="20" rx="3"
          fill={accent} opacity="0.06" />
      )}
      {face.id === "invasive" && (
        <>
          {elecX.map((x, i) => (
            <circle key={i} cx={x} cy={cortex.y + 10 + (i % 3) * 6} r="14"
              fill={accent} opacity="0.04" />
          ))}
        </>
      )}
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   ANIMATED SIGNAL PIPELINE
   5 stages, each rendered as a canvas strip. A travelling pulse lights stages.
   Signal waveform transforms: noisy → cleaner → spectral bars → command → icon.
───────────────────────────────────────────────────────────────────────────── */

type StageId = "acquire" | "filter" | "features" | "decode" | "act";

interface Stage {
  id: StageId;
  color: string;
  label: { en: string; zh: string };
  sub: { en: string; zh: string };
  icon: string; // small SVG path
}

const STAGES: Stage[] = [
  {
    id: "acquire",
    color: C.flux,
    label: { en: "Acquire", zh: "采集" },
    sub:   { en: "Raw neural signal", zh: "原始神经信号" },
    icon: "M4 12 Q6 4 8 12 Q10 20 12 12 Q14 4 16 12",
  },
  {
    id: "filter",
    color: C.axon,
    label: { en: "Pre-process", zh: "预处理" },
    sub:   { en: "Remove noise & artifacts", zh: "去噪与伪迹消除" },
    icon: "M2 12 Q4 8 6 12 Q8 16 10 12 Q12 8 14 12 Q16 16 18 12",
  },
  {
    id: "features",
    color: C.axon,
    label: { en: "Extract", zh: "特征提取" },
    sub:   { en: "Frequency bands & spikes", zh: "频段与尖峰特征" },
    icon: "M3 16 L3 9 M7 16 L7 5 M11 16 L11 11 M15 16 L15 7 M19 16 L19 12",
  },
  {
    id: "decode",
    color: C.iris,
    label: { en: "Decode", zh: "解码" },
    sub:   { en: "ML maps features → intent", zh: "机器学习映射特征→意图" },
    icon: "M4 8 L10 14 L16 6 M10 14 L10 18",
  },
  {
    id: "act",
    color: C.gold,
    label: { en: "Act", zh: "执行" },
    sub:   { en: "Cursor · Arm · Speech · Stim", zh: "光标 · 机械臂 · 语音 · 刺激" },
    icon: "M8 4 L14 12 L8 20 M14 12 L20 12",
  },
];

/* ─── deterministic "seeded" waveform generator ─── */
function deterministicNoise(t: number, seed: number): number {
  // Cheap seeded LCG-ish noise — deterministic, no Math.random
  const x = Math.sin(seed * 127.1 + t * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function generateWave(
  stage: StageId,
  snr: number,
  phase: number,
  width: number,
  height: number
): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  const cx = height / 2;
  const amp = height * 0.38;
  const nAmp = height * 0.25 * (1 - snr);   // noise amplitude decreases with snr

  for (let i = 0; i <= width; i += 2) {
    const t = (i / width) * Math.PI * 6 + phase;
    let signal = 0;

    if (stage === "acquire") {
      // Raw: multi-frequency sine mix + heavy noise
      signal =
        Math.sin(t) * amp * 0.6 +
        Math.sin(t * 2.3) * amp * 0.25 +
        Math.sin(t * 5.7) * amp * 0.15 +
        (deterministicNoise(t, 1) - 0.5) * nAmp * 2.5;
    } else if (stage === "filter") {
      // Cleaner: still complex but noise reduced
      signal =
        Math.sin(t) * amp * 0.75 +
        Math.sin(t * 2.3) * amp * 0.2 +
        (deterministicNoise(t, 2) - 0.5) * nAmp * 0.9;
    } else if (stage === "features") {
      // Spectral bars drawn separately — show simplified envelope
      signal =
        Math.sin(t * 0.8) * amp * 0.5 *
        (1 + 0.4 * Math.sin(t * 3)) +
        (deterministicNoise(t, 3) - 0.5) * nAmp * 0.3;
    } else if (stage === "decode") {
      // Smooth sigmoid-like curve transitioning to flat intent signal
      const s = (i / width);
      signal = amp * 0.6 * Math.tanh((s - 0.5) * 6) * Math.sin(t * 0.5);
    } else {
      // Act: clean square-ish pulses (digital command)
      const sq = Math.sign(Math.sin(t * 0.7));
      signal = sq * amp * 0.55 + (deterministicNoise(t, 5) - 0.5) * nAmp * 0.1;
    }

    pts.push({ x: i, y: cx - signal });
  }
  return pts;
}

function WaveCanvas({
  stage,
  snr,
  color,
  active,
  phaseRef,
}: {
  stage: StageId;
  snr: number;
  color: string;
  active: boolean;
  phaseRef: React.MutableRefObject<number>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf: number;
    function draw() {
      if (!canvas || !ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = C.void900;
      ctx.fillRect(0, 0, W, H);

      // Grid lines
      ctx.strokeStyle = active ? `${color}22` : "#ffffff08";
      ctx.lineWidth = 0.5;
      for (let g = 0; g <= 4; g++) {
        const y = (g / 4) * H;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      const pts = generateWave(stage, snr, phaseRef.current, W, H);

      // Glow pass (wider, semi-transparent)
      if (active) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (const p of pts) ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = color + "55";
        ctx.lineWidth = 4;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Feature-stage special: draw vertical bars instead
      if (stage === "features") {
        const bands = [
          { x: 0.10, h: 0.45 * snr + 0.15, label: "δ" },
          { x: 0.24, h: 0.60 * snr + 0.10, label: "θ" },
          { x: 0.40, h: 0.80 * snr + 0.10, label: "α" },
          { x: 0.57, h: 0.70 * snr + 0.12, label: "β" },
          { x: 0.73, h: 0.55 * snr + 0.15, label: "γ" },
          { x: 0.88, h: 0.40 * snr + 0.10, label: "hγ" },
        ];
        const bw = W * 0.09;
        for (const b of bands) {
          const bx = b.x * W - bw / 2;
          const bh = b.h * H * 0.7;
          const by = H - bh - 4;
          const grad = ctx.createLinearGradient(0, by, 0, by + bh);
          grad.addColorStop(0, active ? color + "ff" : color + "55");
          grad.addColorStop(1, active ? color + "44" : color + "18");
          ctx.fillStyle = grad;
          ctx.fillRect(bx, by, bw, bh);
          if (active) {
            ctx.fillStyle = color + "cc";
            ctx.font = "8px JetBrains Mono, monospace";
            ctx.textAlign = "center";
            ctx.fillText(b.label, bx + bw / 2, H - 1);
          }
        }
        return;
      }

      // Decode stage: show neural net layer dots
      if (stage === "decode") {
        const layers = [3, 5, 4, 2];
        const lx = [W * 0.15, W * 0.38, W * 0.62, W * 0.85];
        // draw connections
        for (let li = 0; li < layers.length - 1; li++) {
          const na = layers[li], nb = layers[li + 1];
          for (let a = 0; a < na; a++)
            for (let b = 0; b < nb; b++) {
              const ya = H * (0.15 + a * (0.7 / (na - 1 || 1)));
              const yb = H * (0.15 + b * (0.7 / (nb - 1 || 1)));
              ctx.beginPath();
              ctx.moveTo(lx[li], ya);
              ctx.lineTo(lx[li + 1], yb);
              ctx.strokeStyle = active ? color + "30" : "#ffffff0a";
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
        }
        // draw nodes
        for (let li = 0; li < layers.length; li++) {
          const n = layers[li];
          for (let ni = 0; ni < n; ni++) {
            const ny = H * (0.15 + ni * (0.7 / (n - 1 || 1)));
            ctx.beginPath();
            ctx.arc(lx[li], ny, 4, 0, Math.PI * 2);
            ctx.fillStyle = active ? color + "cc" : color + "44";
            if (active) {
              ctx.shadowColor = color;
              ctx.shadowBlur = 6;
            }
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
        return;
      }

      // Act stage: icon-like pulses
      if (stage === "act") {
        // Draw a simple arrow / action icon
        const mx = W / 2, my = H / 2;
        const ar = Math.min(W, H) * 0.28;
        ctx.strokeStyle = active ? color : color + "44";
        ctx.lineWidth = active ? 2 : 1;
        if (active) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 8;
        }
        ctx.beginPath();
        ctx.arc(mx, my, ar, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        // Arrow pointing right
        ctx.beginPath();
        ctx.moveTo(mx - ar * 0.45, my);
        ctx.lineTo(mx + ar * 0.35, my);
        ctx.lineTo(mx + ar * 0.1, my - ar * 0.3);
        ctx.moveTo(mx + ar * 0.35, my);
        ctx.lineTo(mx + ar * 0.1, my + ar * 0.3);
        ctx.strokeStyle = active ? color : color + "44";
        ctx.lineWidth = active ? 2 : 1;
        ctx.stroke();
        return;
      }

      // Standard line waveform (acquire / filter)
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (const p of pts) ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = active ? color : color + "55";
      ctx.lineWidth = active ? 1.8 : 1;
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [stage, snr, color, active, phaseRef]);

  return (
    <canvas
      ref={canvasRef}
      width={120}
      height={64}
      className="w-full h-full"
      aria-hidden="true"
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PIPELINE ANIMATION — advancing pulse
───────────────────────────────────────────────────────────────────────────── */
function usePulse(): [number, () => void] {
  const [active, setActive] = useState(0);
  const runRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const advance = useCallback(() => {
    if (runRef.current) return;
    runRef.current = true;
    let idx = 0;
    const step = () => {
      setActive(idx);
      idx++;
      if (idx < STAGES.length) {
        timerRef.current = setTimeout(step, 700);
      } else {
        setTimeout(() => {
          runRef.current = false;
          setActive(-1);
        }, 900);
      }
    };
    step();
  }, []);

  // auto-loop
  useEffect(() => {
    const loop = setInterval(() => {
      if (!runRef.current) advance();
    }, 4200);
    advance();
    return () => {
      clearInterval(loop);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [active, advance];
}

/* ─────────────────────────────────────────────────────────────────────────────
   INTERFACE FAMILY CARD
───────────────────────────────────────────────────────────────────────────── */
function FaceCard({
  face,
  selected,
  onSelect,
  lang,
}: {
  face: IFace;
  selected: boolean;
  onSelect: () => void;
  lang: "en" | "zh";
}) {
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);
  return (
    <button
      onClick={onSelect}
      className={`panel flex flex-col gap-0 rounded-xl border transition-all duration-300 text-left overflow-hidden focus:outline-none focus:ring-2 w-full ${
        selected ? "ring-2" : ""
      }`}
      style={{
        borderColor: selected ? face.accent : `${face.accent}22`,
        boxShadow: selected ? `0 0 32px -10px ${face.accent}88, inset 0 0 20px -10px ${face.accent}22` : undefined,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ["--tw-ring-color" as any]: face.accent,
      }}
      aria-pressed={selected}
    >
      {/* Header accent bar */}
      <div
        className="w-full h-1 flex-shrink-0"
        style={{
          background: selected
            ? `linear-gradient(90deg, transparent, ${face.accent}, transparent)`
            : `linear-gradient(90deg, transparent, ${face.accent}44, transparent)`,
        }}
      />

      <div className="flex flex-col gap-3 p-4">
        {/* Title row */}
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0 transition-all"
            style={{
              backgroundColor: selected ? face.accent : `${face.accent}55`,
              boxShadow: selected ? `0 0 8px ${face.accent}` : "none",
            }}
          />
          <span
            className={`font-mono text-xs tracking-widest uppercase font-bold ${lang === "zh" ? "zh" : ""}`}
            style={{ color: face.accent }}
          >
            {face.label[lang]}
          </span>
        </div>

        {/* Technology names */}
        <div
          className={`text-[0.72rem] leading-snug font-bold ${lang === "zh" ? "zh" : ""}`}
          style={{ color: selected ? face.accent : `${face.accent}99` }}
        >
          {face.tech[lang]}
        </div>

        {/* Cross-section diagram */}
        <div
          className="rounded-lg overflow-hidden"
          style={{
            background: C.void900,
            height: 160,
            border: `1px solid ${face.accent}20`,
            boxShadow: selected ? `inset 0 0 20px -8px ${face.accent}44` : undefined,
          }}
        >
          <CrossSection face={face} accent={selected ? face.accent : `${face.accent}66`} />
        </div>

        {/* Stats grid */}
        <div className="flex flex-col gap-1.5 mt-1">
          {[
            { label: L("Placement", "放置位置"), val: face.placement },
            { label: L("Resolution", "分辨率"), val: face.resolution },
            { label: L("Bandwidth", "带宽"), val: face.bandwidth },
            { label: L("Risk / Surgery", "风险/手术"), val: face.risk },
            { label: L("Example", "典型示例"), val: face.example },
            { label: L("Can do", "可实现功能"), val: face.capability },
          ].map(({ label, val }) => (
            <div key={label} className="flex flex-col gap-0.5">
              <span
                className="font-mono text-[0.58rem] tracking-widest uppercase"
                style={{ color: `${face.accent}88` }}
              >
                {label}
              </span>
              <span
                className={`text-[0.7rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
                style={{ color: selected ? "#d4d8f0" : "#808099" }}
              >
                {val[lang]}
              </span>
            </div>
          ))}
        </div>

        {/* SNR indicator */}
        <div className="flex flex-col gap-1 mt-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[0.58rem] tracking-widest uppercase"
              style={{ color: `${face.accent}88` }}>
              {L("Signal quality", "信号质量")}
            </span>
            <span className="font-mono text-[0.62rem]"
              style={{ color: face.accent }}>
              {Math.round(face.snr * 100)}%
            </span>
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ background: `${face.accent}22` }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${face.snr * 100}%`,
                background: `linear-gradient(90deg, ${face.accent}88, ${face.accent})`,
                boxShadow: selected ? `0 0 6px ${face.accent}` : undefined,
              }}
            />
          </div>
        </div>
      </div>
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PIPELINE STAGE CELL
───────────────────────────────────────────────────────────────────────────── */
function StageCell({
  stage,
  index,
  active,
  snr,
  phaseRef,
  lang,
}: {
  stage: Stage;
  index: number;
  active: number;
  snr: number;
  phaseRef: React.MutableRefObject<number>;
  lang: "en" | "zh";
}) {
  const isActive = index === active;
  const isPast = index < active;
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);

  return (
    <div className="flex flex-col items-center gap-1 min-w-0 flex-1">
      {/* Connector arrow (not on last) */}
      <div className="flex items-center w-full gap-0">
        {/* Stage box */}
        <div
          className="flex flex-col gap-2 rounded-xl border p-3 transition-all duration-300 w-full"
          style={{
            borderColor: isActive
              ? stage.color
              : isPast
              ? `${stage.color}44`
              : `${stage.color}18`,
            background: isActive
              ? `${stage.color}14`
              : isPast
              ? `${stage.color}07`
              : "transparent",
            boxShadow: isActive ? `0 0 20px -6px ${stage.color}88` : undefined,
          }}
        >
          {/* Stage number + label */}
          <div className="flex items-center gap-2">
            <span
              className="flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[0.6rem] font-bold transition-all"
              style={{
                borderColor: isActive ? stage.color : `${stage.color}44`,
                backgroundColor: isActive ? `${stage.color}22` : "transparent",
                color: isActive ? stage.color : `${stage.color}55`,
                boxShadow: isActive ? `0 0 8px ${stage.color}` : "none",
              }}
            >
              {index + 1}
            </span>
            <span
              className={`font-bold text-[0.72rem] tracking-wide leading-none ${lang === "zh" ? "zh" : "display"}`}
              style={{
                color: isActive ? stage.color : isPast ? `${stage.color}88` : `${stage.color}44`,
              }}
            >
              {stage.label[lang]}
            </span>
          </div>

          {/* Wave canvas */}
          <div
            className="rounded overflow-hidden"
            style={{
              height: 64,
              background: C.void900,
              border: `1px solid ${stage.color}15`,
              boxShadow: isActive ? `inset 0 0 16px -6px ${stage.color}33` : undefined,
            }}
          >
            <WaveCanvas
              stage={stage.id}
              snr={snr}
              color={stage.color}
              active={isActive || isPast}
              phaseRef={phaseRef}
            />
          </div>

          {/* Sub-label */}
          <span
            className={`text-[0.63rem] leading-tight ${lang === "zh" ? "zh" : ""}`}
            style={{ color: isActive ? "#a0a8cc" : "#505070" }}
          >
            {L(stage.sub.en, stage.sub.zh)}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────────────────────── */
export default function SignalPipeline() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);
  const [selectedFace, setSelectedFace] = useState<number>(0);
  const [pulseActive, advance] = usePulse();

  // Shared phase ref — incremented in rAF for smooth waveform animation
  const phaseRef = useRef(0);
  useEffect(() => {
    let raf: number;
    const tick = () => {
      phaseRef.current += 0.04;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const face = FACES[selectedFace];

  return (
    <div className="w-full flex flex-col gap-10">

      {/* ── Section header ── */}
      <div className="flex flex-col gap-3">
        <div className="label-mono" style={{ color: C.flux }}>
          {L("System II · the bridge", "系统二 · 那座桥")}
        </div>
        <h2
          className={`display text-3xl md:text-4xl leading-tight spark-text ${lang === "zh" ? "zh" : ""}`}
        >
          {L("Signal Pipeline & Interface Families", "信号流水线与接口家族")}
        </h2>
        <p
          className={`text-sm text-ink-300 max-w-2xl leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "Every BCI runs the same five-stage pipeline — acquire, pre-process, extract features, decode, act. What changes between the three interface families is how close the electrodes get to the neurons, and how cleanly the signal arrives.",
            "每一个脑机接口都运行着相同的五阶段流水线——采集、预处理、特征提取、解码、执行。三大接口家族之间的区别，在于电极与神经元的距离，以及信号到达时的清晰程度。"
          )}
        </p>
      </div>

      <div className="h-px rule-flux opacity-40 rounded-full" />

      {/* ── PART 1: Interface Family Cards ── */}
      <div className="flex flex-col gap-4">
        <div className="label-mono" style={{ color: C.axon }}>
          {L("Part 1 · Interface Families", "第一部分 · 接口家族")}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {FACES.map((f, i) => (
            <FaceCard
              key={f.id}
              face={f}
              selected={selectedFace === i}
              onSelect={() => setSelectedFace(i)}
              lang={lang}
            />
          ))}
        </div>
      </div>

      {/* ── Selected family detail strip ── */}
      <div
        className="panel rounded-xl p-5 flex flex-col gap-4 border transition-all duration-500"
        style={{
          borderColor: `${face.accent}30`,
          boxShadow: `0 0 40px -18px ${face.accent}66`,
        }}
      >
        <div className="flex items-center gap-3 flex-wrap">
          <span
            className={`display text-xl font-bold ${lang === "zh" ? "zh" : ""}`}
            style={{ color: face.accent }}
          >
            {face.label[lang]}
          </span>
          <span className="label-mono" style={{ color: `${face.accent}77` }}>
            {face.tech[lang]}
          </span>
          {/* SNR chip */}
          <span
            className="ml-auto flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[0.65rem]"
            style={{
              borderColor: `${face.accent}33`,
              color: face.accent,
              background: `${face.accent}11`,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: face.accent }}
            />
            {L("Signal quality", "信号质量")}: {Math.round(face.snr * 100)}%
          </span>
        </div>
        <p
          className={`text-sm leading-relaxed text-ink-300 ${lang === "zh" ? "zh" : ""}`}
          style={{ fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {face.placement[lang]}
          {" — "}
          {face.capability[lang]}
        </p>
      </div>

      <div className="h-px rule-flux opacity-25 rounded-full" />

      {/* ── PART 2: Signal Pipeline ── */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="label-mono" style={{ color: C.iris }}>
            {L("Part 2 · Signal Pipeline", "第二部分 · 信号流水线")}
          </div>
          <button
            onClick={advance}
            className="flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[0.65rem] tracking-widest uppercase transition-all hover:border-iris-500/60 hover:text-iris-400"
            style={{
              borderColor: "rgba(155,108,255,0.25)",
              color: "#767ba2",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: C.iris,
                boxShadow: pulseActive >= 0 ? `0 0 6px ${C.iris}` : "none",
              }}
            />
            {L("Run pipeline", "运行流水线")}
          </button>
        </div>

        {/* Pipeline grid — horizontal on ≥md, vertical stack on mobile */}
        <div className="relative">
          {/* Connector line behind stages */}
          <div
            className="absolute top-[52px] left-0 right-0 h-px hidden md:block"
            style={{
              background: `linear-gradient(90deg, transparent 4%, ${C.fluxDim}44 14%, ${C.irisDim}44 56%, ${C.goldDim}44 86%, transparent 96%)`,
            }}
          />

          <div className="flex flex-col md:flex-row gap-3 md:gap-2">
            {STAGES.map((stage, i) => (
              <div key={stage.id} className="flex md:flex-col flex-row items-start md:items-center flex-1 gap-2 md:gap-0">
                <StageCell
                  stage={stage}
                  index={i}
                  active={pulseActive}
                  snr={face.snr}
                  phaseRef={phaseRef}
                  lang={lang}
                />
                {/* Arrow connector — horizontal on desktop, vertical on mobile */}
                {i < STAGES.length - 1 && (
                  <>
                    {/* Desktop: right arrow */}
                    <div
                      className="hidden md:flex items-center justify-center flex-shrink-0"
                      style={{ marginTop: "-24px", paddingLeft: "2px", paddingRight: "2px" }}
                    >
                      <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
                        <path
                          d="M1 7 H14 M10 3 L14 7 L10 11"
                          stroke={i < pulseActive ? STAGES[i].color : "#2a2845"}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    {/* Mobile: down arrow */}
                    <div className="md:hidden flex justify-center w-6 mt-1">
                      <svg width="12" height="18" viewBox="0 0 12 18" fill="none" aria-hidden="true">
                        <path
                          d="M6 1 V14 M2 10 L6 14 L10 10"
                          stroke={i < pulseActive ? STAGES[i].color : "#2a2845"}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline legend */}
        <div className="flex flex-wrap gap-3 mt-2">
          {STAGES.map((s) => (
            <div key={s.id} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: s.color }}
              />
              <span
                className={`text-[0.65rem] font-mono ${lang === "zh" ? "zh" : ""}`}
                style={{ color: s.color + "aa" }}
              >
                {s.label[lang]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Interface comparison table ── */}
      <div className="panel rounded-xl overflow-hidden border border-flux-500/10">
        <div className="px-5 py-3 border-b border-flux-500/10">
          <span className="label-mono" style={{ color: C.flux }}>
            {L("Interface Comparison", "接口对比")}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[0.72rem]" style={{ minWidth: 480 }}>
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-4 py-3 font-mono text-ink-500 uppercase tracking-widest text-[0.6rem]">
                  {L("Property", "属性")}
                </th>
                {FACES.map((f) => (
                  <th
                    key={f.id}
                    className="text-left px-4 py-3 font-mono uppercase tracking-widest text-[0.6rem]"
                    style={{ color: f.accent }}
                  >
                    {f.label[lang]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { key: "tech",      label: L("Technology", "技术") },
                { key: "resolution",label: L("Resolution", "分辨率") },
                { key: "bandwidth", label: L("Bandwidth", "带宽") },
                { key: "risk",      label: L("Risk / Surgery", "风险/手术") },
                { key: "example",   label: L("Example system", "典型系统") },
              ].map(({ key, label }, ri) => (
                <tr
                  key={key}
                  className="border-b border-white/5 transition-colors hover:bg-white/[0.02]"
                >
                  <td
                    className="px-4 py-2.5 font-mono text-ink-500 uppercase tracking-widest text-[0.6rem] whitespace-nowrap"
                  >
                    {label}
                  </td>
                  {FACES.map((f) => (
                    <td
                      key={f.id}
                      className={`px-4 py-2.5 leading-snug ${lang === "zh" ? "zh" : ""}`}
                      style={{
                        color: selectedFace === FACES.indexOf(f) ? "#d4d8f0" : "#606080",
                        background: selectedFace === FACES.indexOf(f) ? `${f.accent}08` : undefined,
                      }}
                    >
                      {(f[key as keyof IFace] as { en: string; zh: string })[lang]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Closing observation ── */}
      <div
        className={`rounded-xl border px-5 py-4 text-sm leading-relaxed ${lang === "zh" ? "zh" : ""}`}
        style={{
          borderColor: "rgba(58,208,255,0.1)",
          background: "rgba(58,208,255,0.03)",
          fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
          color: "#9094b8",
        }}
      >
        {L(
          "The pipeline is the same at every depth. What changes is the fidelity of the first stage. An EEG hears a crowd chanting; an intracortical array hears a single voice in that crowd. The brain, being plastic, adapts to each as its new output channel — the boundary of the body quietly redraws itself.",
          "流水线在每一层深度都是相同的。变化的，是第一阶段的保真度。脑电图听见的是人群的合声；皮层内阵列听见的是那人群中的一个单独的声音。大脑，因其可塑，会把每一种接口都当作新的输出通道来适应——身体的边界，悄然地重新划定。"
        )}
      </div>
    </div>
  );
}
