"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useLang } from "./lang";

/* ═══════════════════════════════ BCI DIAL ═══════════════════════════════
   Three-lens interactive control panel for the Brain-Computer Interface Engine.
     A · Interface Depth  — EEG → fNIRS → ECoG → Intracortical
     B · Decode Target    — cursor / arm / handwriting / speech / vision
     C · Bandwidth        — 1 → 1M+ channels, capabilities unlocking
   ════════════════════════════════════════════════════════════════════════ */

/* ─── helpers ─── */
function L(en: string, zh: string, lang: string) {
  return lang === "zh" ? zh : en;
}

/* ════════════════════════════════════════════════════════════════════════
   LENS A — Interface Depth
   ════════════════════════════════════════════════════════════════════════ */

type DepthLevel = {
  id: string;
  name: { en: string; zh: string };
  placement: { en: string; zh: string };
  spatialRes: { en: string; zh: string };
  bandwidth: { en: string; zh: string };
  risk: { en: string; zh: string };
  riskScore: number; // 0–4
  longevity: { en: string; zh: string };
  typical: { en: string; zh: string };
  color: string;
  waveStyle: "noisy" | "blurry" | "sharper" | "spikes";
};

const DEPTHS: DepthLevel[] = [
  {
    id: "eeg",
    name: { en: "EEG", zh: "脑电图" },
    placement: { en: "Scalp surface (non-invasive)", zh: "头皮表面（非侵入式）" },
    spatialRes: { en: "~10–50 mm (volume of thousands of neurons)", zh: "约 10–50 毫米（数千神经元的体积平均）" },
    bandwidth: { en: "Low — 64–256 channels, ~1–2 bits/min practical", zh: "低——64–256 通道，实用约 1–2 比特/分钟" },
    risk: { en: "None — no surgery, no implant", zh: "无——无需手术，无需植入" },
    riskScore: 0,
    longevity: { en: "Unlimited; re-applicable at any time", zh: "无限次；随时可重新佩戴" },
    typical: { en: "P300 spellers, SSVEP cursor control, meditation feedback, seizure monitoring", zh: "P300拼写器、稳态视觉诱发电位光标控制、冥想反馈、癫痫监测" },
    color: "#3ad0ff",
    waveStyle: "noisy",
  },
  {
    id: "fnirs",
    name: { en: "fNIRS / dry-EEG hybrid", zh: "功能性近红外光谱 / 干式脑电混合" },
    placement: { en: "Scalp — near-infrared light or dry gel-free electrodes", zh: "头皮——近红外光或免凝胶干式电极" },
    spatialRes: { en: "~5–10 mm (hemodynamic) or ~5 mm (dry EEG)", zh: "约 5–10 毫米（血流动力学）或约 5 毫米（干式脑电）" },
    bandwidth: { en: "Low-medium — improved electrode contact, limited latency", zh: "中低——电极接触改善，但延迟有限" },
    risk: { en: "Minimal — no skin penetration", zh: "极低——无皮肤穿透" },
    riskScore: 1,
    longevity: { en: "Days to weeks with same gel-free cap; re-applicable", zh: "同一免凝胶帽可用数日至数周；可重复佩戴" },
    typical: { en: "Ambulatory BCI, wearable neurofeedback, hybrid P300+motor imagery, fatigue detection", zh: "便携式脑机接口、可穿戴神经反馈、混合P300+运动想象、疲劳检测" },
    color: "#9b6cff",
    waveStyle: "blurry",
  },
  {
    id: "ecog",
    name: { en: "ECoG (subdural grid)", zh: "皮层脑电图（硬膜下电极网格）" },
    placement: { en: "Cortical surface beneath skull — requires craniotomy", zh: "颅骨之下的皮层表面——需要开颅手术" },
    spatialRes: { en: "~1–5 mm — resolves cortical columns, local field potentials", zh: "约 1–5 毫米——可分辨皮层柱、局部场电位" },
    bandwidth: { en: "Medium-high — hundreds of channels, 10–100 bits/min demonstrated", zh: "中高——数百通道，已证明 10–100 比特/分钟" },
    risk: { en: "Significant — major surgery, infection risk, but no penetration of cortex", zh: "显著——大型手术，感染风险，但不穿透皮层" },
    riskScore: 2,
    longevity: { en: "Months to ~2 years before signal degradation; some chronic implants >5 yrs", zh: "数月至约 2 年信号退化前；部分慢性植入物超 5 年" },
    typical: { en: "High-bandwidth speech decoding (Chang lab, ~78 words/min), fine motor control, epilepsy surgery", zh: "高带宽语音解码（张实验室，约 78 词/分钟）、精细运动控制、癫痫手术" },
    color: "#f5c24d",
    waveStyle: "sharper",
  },
  {
    id: "intra",
    name: { en: "Intracortical array", zh: "皮层内阵列" },
    placement: { en: "Penetrating electrodes inside cortical tissue — Utah array, Neuralink threads, Neuropixels", zh: "穿透性电极深入皮层组织——犹他阵列、Neuralink线束、Neuropixels探针" },
    spatialRes: { en: "Single-neuron resolution — individual action potentials detectable at ~25 µm", zh: "单神经元分辨率——约 25 微米处可检测单个动作电位" },
    bandwidth: { en: "High — 96–1024 channels, 40–90 bits/min (BrainGate), improving fast", zh: "高——96–1024 通道，40–90 比特/分钟（BrainGate），仍快速提升" },
    risk: { en: "High — neurosurgery, infection, tissue damage, foreign body response", zh: "高——神经外科手术、感染、组织损伤、异物反应" },
    riskScore: 4,
    longevity: { en: "Signal drift over months; chronic recording >1 yr is still a hard problem", zh: "信号在数月内漂移；超 1 年的慢性记录仍是难题" },
    typical: { en: "BrainGate cursor/robotic arm (ALS, SCI), imagined handwriting → text (Willett et al. 2021), Neuralink N1 motor BCI", zh: "BrainGate光标/机械臂（ALS、脊髓损伤）、想象手写→文字（Willett等，2021年）、Neuralink N1运动脑机接口" },
    color: "#ff5d8f",
    waveStyle: "spikes",
  },
];

/* ── signal trace canvas ── */
function SignalTrace({ waveStyle, color }: { waveStyle: DepthLevel["waveStyle"]; color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);
  const tRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const CY = H / 2;

    // deterministic pseudo-noise — no Math.random() in render
    const noise = Array.from({ length: 256 }, (_, i) => {
      const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return (x - Math.floor(x)) * 2 - 1;
    });
    const n = (idx: number) => noise[((idx % 256) + 256) % 256];

    function draw(t: number) {
      ctx!.clearRect(0, 0, W, H);

      if (waveStyle === "noisy") {
        // EEG: broad, chaotic, low-frequency blobs with lots of noise
        ctx!.beginPath();
        for (let x = 0; x <= W; x++) {
          const phase = (x / W) * Math.PI * 6 + t * 0.8;
          const base = Math.sin(phase) * 0.28 + Math.sin(phase * 2.3 + 1.1) * 0.18;
          const noiseVal = n(Math.floor(x / 3) + Math.floor(t * 12)) * 0.48
                         + n(Math.floor(x / 5) + Math.floor(t * 8) + 30) * 0.22;
          const y = CY + (base + noiseVal) * H * 0.38;
          x === 0 ? ctx!.moveTo(x, y) : ctx!.lineTo(x, y);
        }
        ctx!.strokeStyle = color + "99";
        ctx!.lineWidth = 1.5;
        ctx!.stroke();

      } else if (waveStyle === "blurry") {
        // fNIRS: smoother but with medium noise
        ctx!.beginPath();
        for (let x = 0; x <= W; x++) {
          const phase = (x / W) * Math.PI * 5 + t * 0.7;
          const base = Math.sin(phase) * 0.32 + Math.sin(phase * 1.7 + 0.8) * 0.15;
          const noiseVal = n(Math.floor(x / 6) + Math.floor(t * 10)) * 0.22;
          const y = CY + (base + noiseVal) * H * 0.34;
          x === 0 ? ctx!.moveTo(x, y) : ctx!.lineTo(x, y);
        }
        ctx!.strokeStyle = color + "b0";
        ctx!.lineWidth = 1.8;
        ctx!.stroke();

      } else if (waveStyle === "sharper") {
        // ECoG: cleaner, gamma oscillations visible, light noise
        ctx!.beginPath();
        for (let x = 0; x <= W; x++) {
          const phase = (x / W) * Math.PI * 8 + t * 1.1;
          const base = Math.sin(phase) * 0.26 + Math.sin(phase * 3.1 + 0.4) * 0.12
                     + Math.sin(phase * 5.7 + 1.9) * 0.06;
          const noiseVal = n(Math.floor(x / 8) + Math.floor(t * 14)) * 0.08;
          const y = CY + (base + noiseVal) * H * 0.34;
          x === 0 ? ctx!.moveTo(x, y) : ctx!.lineTo(x, y);
        }
        ctx!.strokeStyle = color + "cc";
        ctx!.lineWidth = 1.4;
        ctx!.stroke();

      } else {
        // Intracortical: quiet baseline with sharp spike trains
        ctx!.beginPath();
        const baseline = CY + Math.sin(t * 0.3) * H * 0.04;
        for (let x = 0; x <= W; x++) {
          const noiseVal = n(Math.floor(x / 10) + Math.floor(t * 6)) * 0.04;
          const y = baseline + noiseVal * H;
          x === 0 ? ctx!.moveTo(x, y) : ctx!.lineTo(x, y);
        }
        ctx!.strokeStyle = color + "55";
        ctx!.lineWidth = 1;
        ctx!.stroke();

        // spike trains — 4 distinct units at fixed positions
        const units = [0.12, 0.31, 0.57, 0.78];
        units.forEach((u, ui) => {
          const spikeT = (t * 2.8 + ui * 1.7) % 1;
          const jitter = (n(ui * 37 + Math.floor(t * 3)) * 0.5 + 0.5) * 0.08;
          const baseX = (u + jitter) * W;
          const spikeH = H * (0.5 + n(ui * 11) * 0.12);
          const alpha = Math.max(0, 1 - spikeT * 8);
          if (alpha > 0.01) {
            ctx!.beginPath();
            ctx!.moveTo(baseX, CY + H * 0.15);
            ctx!.lineTo(baseX, CY - spikeH * alpha);
            ctx!.strokeStyle = color + Math.round(alpha * 255).toString(16).padStart(2, "0");
            ctx!.lineWidth = 1.5;
            ctx!.stroke();
          }
          // residual repolarisation
          const repol = Math.max(0, 1 - spikeT * 4 - 0.15);
          if (repol > 0.01) {
            ctx!.beginPath();
            ctx!.moveTo(baseX, CY + H * 0.15);
            ctx!.lineTo(baseX, CY + H * 0.25 * repol);
            ctx!.strokeStyle = color + "44";
            ctx!.lineWidth = 1;
            ctx!.stroke();
          }
        });
      }
    }

    let prev = 0;
    function step(ts: number) {
      const dt = (ts - prev) / 1000;
      prev = ts;
      tRef.current += dt;
      draw(tRef.current);
      frameRef.current = requestAnimationFrame(step);
    }
    frameRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameRef.current);
  }, [waveStyle, color]);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={72}
      className="w-full rounded-lg"
      style={{ background: "rgba(4,6,15,0.7)" }}
    />
  );
}

/* ── risk bar ── */
function RiskBar({ score }: { score: number }) {
  const segments = [
    { label: "None", labelZh: "无", color: "#3ad0ff" },
    { label: "Minimal", labelZh: "极低", color: "#9b6cff" },
    { label: "Moderate", labelZh: "中等", color: "#f5c24d" },
    { label: "Significant", labelZh: "显著", color: "#ff7a40" },
    { label: "High", labelZh: "高", color: "#ff5d8f" },
  ];
  return (
    <div className="flex gap-1">
      {segments.map((s, i) => (
        <div
          key={i}
          className="h-2 flex-1 rounded-sm transition-all duration-500"
          style={{
            background: i <= score ? s.color : "rgba(255,255,255,0.07)",
            boxShadow: i === score ? `0 0 8px ${s.color}88` : "none",
          }}
        />
      ))}
    </div>
  );
}

function DepthLens({ lang }: { lang: string }) {
  const [idx, setIdx] = useState(0);
  const d = DEPTHS[idx];

  return (
    <div className="space-y-6">
      {/* tab strip */}
      <div className="flex flex-wrap gap-2">
        {DEPTHS.map((dep, i) => (
          <button
            key={dep.id}
            onClick={() => setIdx(i)}
            className={`rounded-lg border px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.18em] transition-all duration-300 ${
              i === idx
                ? "border-flux-500/60 bg-void-800/80 text-ink-50"
                : "border-ink-100/10 text-ink-500 hover:border-flux-500/30 hover:text-ink-300"
            }`}
            style={i === idx ? { borderColor: dep.color + "80", color: dep.color } : {}}
          >
            {L(dep.name.en, dep.name.zh, lang)}
          </button>
        ))}
      </div>

      {/* slider */}
      <div>
        <div className="flex items-center justify-between font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ink-500">
          <span>{L("Non-invasive", "非侵入式", lang)}</span>
          <span style={{ color: d.color }} className="text-[0.72rem]">
            {L(d.name.en, d.name.zh, lang)}
          </span>
          <span>{L("Invasive", "侵入式", lang)}</span>
        </div>
        <input
          type="range" min={0} max={3} step={1} value={idx}
          onChange={(e) => setIdx(Number(e.target.value))}
          className="mt-2 w-full accent-flux-400"
        />
        {/* depth track visual */}
        <div className="relative mt-1 flex h-1 w-full gap-0.5 overflow-hidden rounded-full">
          {DEPTHS.map((dep, i) => (
            <div
              key={dep.id}
              className="flex-1 rounded-sm transition-all duration-500"
              style={{
                background: i <= idx ? dep.color : "rgba(255,255,255,0.07)",
                opacity: i <= idx ? (0.4 + i * 0.15) : 0.15,
              }}
            />
          ))}
        </div>
      </div>

      {/* live signal trace */}
      <div>
        <div className="mb-2 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-ink-500">
          {L("Signal trace", "信号波形", lang)}
        </div>
        <SignalTrace waveStyle={d.waveStyle} color={d.color} />
        <div className="mt-1 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-ink-500">
          {L(
            d.waveStyle === "noisy" ? "← high noise · broad spatial average" :
            d.waveStyle === "blurry" ? "← moderate noise · mesoscale activity" :
            d.waveStyle === "sharper" ? "← low noise · cortical columns visible" :
            "← quiet baseline · single action potentials",
            d.waveStyle === "noisy" ? "← 高噪声 · 宽空间平均" :
            d.waveStyle === "blurry" ? "← 中等噪声 · 中尺度活动" :
            d.waveStyle === "sharper" ? "← 低噪声 · 皮层柱可见" :
            "← 安静基线 · 单个动作电位",
            lang
          )}
        </div>
      </div>

      {/* stat grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2">
        {[
          {
            label: { en: "Spatial resolution", zh: "空间分辨率" },
            value: d.spatialRes,
            accent: d.color,
          },
          {
            label: { en: "Bandwidth", zh: "带宽" },
            value: d.bandwidth,
            accent: "#9b6cff",
          },
          {
            label: { en: "Longevity", zh: "持续时间" },
            value: d.longevity,
            accent: "#2dd4bf",
          },
          {
            label: { en: "Typical use today", zh: "当前典型用途" },
            value: d.typical,
            accent: "#ffd97a",
          },
        ].map((row, i) => (
          <div
            key={i}
            className="rounded-xl border border-ink-100/8 bg-void-900/60 p-3"
          >
            <div className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-ink-500">
              {L(row.label.en, row.label.zh, lang)}
            </div>
            <div className="mt-1.5 text-xs leading-relaxed text-ink-200">
              {L(row.value.en, row.value.zh, lang)}
            </div>
          </div>
        ))}
      </div>

      {/* invasiveness risk */}
      <div className="rounded-xl border border-plasm-500/20 bg-void-900/50 p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-ink-500">
            {L("Surgical risk", "手术风险", lang)}
          </div>
          <div
            className="rounded px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.15em]"
            style={{ color: d.color, background: d.color + "18", border: `1px solid ${d.color}40` }}
          >
            {L(d.risk.en, d.risk.zh, lang)}
          </div>
        </div>
        <RiskBar score={d.riskScore} />
        <div className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.15em] text-ink-500">
          {L("none — minimal — moderate — significant — high", "无 — 极低 — 中等 — 显著 — 高", lang)}
        </div>
      </div>

      {/* placement */}
      <div className="rounded-xl border border-ink-100/10 bg-void-900/40 p-4">
        <div className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-ink-500 mb-1">
          {L("Electrode placement", "电极位置", lang)}
        </div>
        <p className="text-sm leading-relaxed text-ink-200">{L(d.placement.en, d.placement.zh, lang)}</p>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   LENS B — Decode Target
   ════════════════════════════════════════════════════════════════════════ */

type DecodeTarget = {
  id: string;
  label: { en: string; zh: string };
  region: { en: string; zh: string };
  today: { en: string; zh: string };
  frontier: { en: string; zh: string };
  color: string;
  icon: string;
};

const DECODE_TARGETS: DecodeTarget[] = [
  {
    id: "cursor",
    label: { en: "Cursor / pointer", zh: "光标 / 指针" },
    region: { en: "Primary motor cortex (M1), supplementary motor area", zh: "初级运动皮层（M1）、辅助运动区" },
    today: {
      en: "Well-established. BrainGate participants navigate a computer, type emails, and control tablets using M1 population vectors. Orsborn lab: >12 h/day continuous use. Stable enough for home use.",
      zh: "已成熟。BrainGate参与者使用M1群向量控制电脑、发送邮件、操作平板。Orsborn实验室：每天超12小时持续使用，稳定到足以在家中使用。",
    },
    frontier: {
      en: "Closed-loop recalibration (decoder adapts to neural drift without user interruption). Wireless, fully-implanted systems already in clinical trials.",
      zh: "闭环重新校准（解码器在不打断用户的情况下适应神经漂移）。无线全植入系统已在临床试验中。",
    },
    color: "#3ad0ff",
    icon: "⊕",
  },
  {
    id: "arm",
    label: { en: "Robotic arm (reach & grasp)", zh: "机械臂（伸展与抓握）" },
    region: { en: "M1 arm/hand area, posterior parietal cortex (reach planning)", zh: "M1手臂/手部区域，后顶叶皮层（伸展规划）" },
    today: {
      en: "Demonstrated: tetraplegic patients feed themselves, lift cups, shake hands using Utah-array-decoded 7 DoF arms (BrainGate2, Pittsburgh). Also bidirectional — somatosensory cortex stimulation returns grip-force feedback.",
      zh: "已证实：四肢瘫痪患者使用犹他阵列解码的7自由度机械臂自主进食、举杯、握手（BrainGate2，匹兹堡）。也实现双向——体感皮层刺激反馈握力感觉。",
    },
    frontier: {
      en: "Smooth, multi-joint dexterous manipulation (like folding paper) requires cortical + spinal integration. Active research area.",
      zh: "流畅的多关节灵巧操作（如折纸）需要皮层与脊髓的整合。正是活跃的研究领域。",
    },
    color: "#9b6cff",
    icon: "⊞",
  },
  {
    id: "handwriting",
    label: { en: "Imagined handwriting → text", zh: "想象手写 → 文字" },
    region: { en: "Hand knob area of M1 (motor imagery of finger/pen movements)", zh: "M1手旋钮区域（手指/笔运动的运动想象）" },
    today: {
      en: "Willett et al. 2021 (Nature): 94 characters/min, 94.1% accuracy offline, using RNN decoder trained on imagined cursive handwriting. Patient had C1 SCI. Real-time ~40 chars/min. This is the fastest text-entry BCI as of writing.",
      zh: "Willett等2021年（《自然》）：94字符/分钟，离线94.1%准确率，使用RNN解码器训练想象草书手写。患者为C1脊髓损伤。实时约40字符/分钟。截至本文时，这是最快的文字输入脑机接口。",
    },
    frontier: {
      en: "Generalising to untrained characters / languages. Porting decoder across users (neural manifold alignment). Wireless operation.",
      zh: "推广到未训练字符/语种。跨用户迁移解码器（神经流形对齐）。无线操作。",
    },
    color: "#2dd4bf",
    icon: "✎",
  },
  {
    id: "speech",
    label: { en: "Attempted speech → voice", zh: "尝试说话 → 声音" },
    region: { en: "Broca's area (BA44/45), ventral premotor cortex, primary motor speech cortex", zh: "布罗卡区（BA44/45）、腹侧运动前皮层、初级运动语音皮层" },
    today: {
      en: "Chang lab (UCSF) 2023: ECoG decoder synthesising ~78 words/min from paralysed patient's attempted speech, 25-word vocabulary expandable. Sentence synthesis with near-natural prosody. Neuroprosthesis restores communicative voice to ALS and locked-in patients.",
      zh: "张实验室（加州大学旧金山分校）2023年：ECoG解码器从瘫痪患者尝试说话中合成约78词/分钟，25词词汇可扩展。句子合成具有接近自然的语调。神经假体为ALS和闭锁综合征患者恢复交流声音。",
    },
    frontier: {
      en: "Open vocabulary (>1000 words), sub-vocalization (mouthing only), Mandarin/tonal languages. All current decoders are trained on the specific speaker.",
      zh: "开放词汇（>1000词）、亚发声（仅嘴形）、普通话/声调语言。当前所有解码器均针对特定说话者训练。",
    },
    color: "#f5c24d",
    icon: "◎",
  },
  {
    id: "vision",
    label: { en: "Visual image reconstruction", zh: "视觉图像重建" },
    region: { en: "Early visual cortex V1–V4, ventral stream (object recognition)", zh: "初级视觉皮层V1–V4，腹侧通路（物体识别）" },
    today: {
      en: "fMRI + deep-learning: 70–80% correct category reconstruction of seen images. EEG: rough category (face/object/scene) at 50–70% accuracy. No implant required for category-level decoding — but fMRI is not portable. Shen et al. 2019, MindEye 2023.",
      zh: "fMRI+深度学习：已观看图像的类别重建正确率70–80%。EEG：粗略类别（面孔/物体/场景）准确率50–70%。类别级解码无需植入——但fMRI不便携。Shen等2019年，MindEye 2023年。",
    },
    frontier: {
      en: "Pixel-accurate reconstruction of imagined (not just seen) images — not yet achieved. Implanted visual cortex stimulators (Orion, Second Sight) restore low-res phosphene vision to the blind.",
      zh: "想象（而非仅仅已看）图像的像素级精确重建——尚未实现。植入视觉皮层刺激器（Orion，Second Sight）为盲人恢复低分辨率光幻视视觉。",
    },
    color: "#ff93b6",
    icon: "◈",
  },
];

const PIPELINE_STAGES = [
  { id: "acquire", en: "Acquire", zh: "采集" },
  { id: "filter", en: "Filter", zh: "滤波" },
  { id: "features", en: "Extract features", zh: "提取特征" },
  { id: "decode", en: "Decode (ML)", zh: "解码（ML）" },
  { id: "act", en: "Act", zh: "执行" },
];

function PipelineViz({ activeStage, color, lang }: { activeStage: number; color: string; lang: string }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {PIPELINE_STAGES.map((s, i) => {
        const isActive = i === activeStage;
        const isPast = i < activeStage;
        return (
          <div key={s.id} className="flex items-center gap-1.5">
            <div
              className={`rounded-lg border px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.15em] transition-all duration-500`}
              style={{
                borderColor: isActive ? color + "cc" : isPast ? color + "44" : "rgba(255,255,255,0.08)",
                background: isActive ? color + "22" : isPast ? color + "0d" : "transparent",
                color: isActive ? color : isPast ? color + "99" : "#767ba2",
                boxShadow: isActive ? `0 0 16px -4px ${color}88` : "none",
              }}
            >
              {L(s.en, s.zh, lang)}
            </div>
            {i < PIPELINE_STAGES.length - 1 && (
              <svg width="16" height="10" viewBox="0 0 16 10" className="flex-shrink-0">
                <line
                  x1="0" y1="5" x2="12" y2="5"
                  stroke={isPast ? color + "66" : "rgba(255,255,255,0.12)"}
                  strokeWidth="1.5"
                  className={isPast ? "flow" : ""}
                />
                <path d="M10 2 L14 5 L10 8" fill="none" stroke={isPast ? color + "66" : "rgba(255,255,255,0.12)"} strokeWidth="1.5" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}

function DecodeLens({ lang }: { lang: string }) {
  const [targetIdx, setTargetIdx] = useState(0);
  const [pipeStage, setPipeStage] = useState(0);
  const target = DECODE_TARGETS[targetIdx];

  // auto-advance pipeline
  useEffect(() => {
    setPipeStage(0);
    const id = setInterval(() => {
      setPipeStage((s) => (s + 1) % PIPELINE_STAGES.length);
    }, 900);
    return () => clearInterval(id);
  }, [targetIdx]);

  return (
    <div className="space-y-6">
      {/* target selector */}
      <div className="flex flex-wrap gap-2">
        {DECODE_TARGETS.map((t, i) => (
          <button
            key={t.id}
            onClick={() => setTargetIdx(i)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.15em] transition-all duration-300 ${
              i === targetIdx
                ? "border-flux-500/50 bg-void-800/70 text-ink-50"
                : "border-ink-100/10 text-ink-500 hover:border-flux-500/30"
            }`}
            style={i === targetIdx ? { borderColor: t.color + "80", color: t.color } : {}}
          >
            <span className="text-base leading-none">{t.icon}</span>
            <span>{L(t.label.en, t.label.zh, lang)}</span>
          </button>
        ))}
      </div>

      {/* pipeline animation */}
      <div className="rounded-xl border border-ink-100/8 bg-void-900/50 p-4">
        <div className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-ink-500">
          {L("5-stage BCI pipeline", "5级脑机接口流水线", lang)}
        </div>
        <PipelineViz activeStage={pipeStage} color={target.color} lang={lang} />
      </div>

      {/* brain region */}
      <div className="rounded-xl border border-ink-100/8 bg-void-900/50 p-4">
        <div className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-ink-500 mb-2">
          {L("Brain region read", "读取的脑区", lang)}
        </div>
        <div
          className="font-mono text-[0.72rem] uppercase tracking-[0.15em]"
          style={{ color: target.color }}
        >
          {L(target.region.en, target.region.zh, lang)}
        </div>
      </div>

      {/* today vs frontier */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-axon-500/20 bg-void-900/50 p-4">
          <div className="mb-2 flex items-center gap-2">
            <div
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "#2dd4bf", boxShadow: "0 0 6px #2dd4bf" }}
            />
            <div className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-axon-400">
              {L("Works today", "当前可用", lang)}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-ink-200">
            {L(target.today.en, target.today.zh, lang)}
          </p>
        </div>
        <div className="rounded-xl border border-gold-500/20 bg-void-900/50 p-4">
          <div className="mb-2 flex items-center gap-2">
            <div
              className="h-1.5 w-1.5 rounded-full pulse"
              style={{ background: "#f5c24d", boxShadow: "0 0 6px #f5c24d" }}
            />
            <div className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-gold-400">
              {L("Frontier", "前沿", lang)}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-ink-200">
            {L(target.frontier.en, target.frontier.zh, lang)}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   LENS C — Bandwidth → Capability
   ════════════════════════════════════════════════════════════════════════ */

type Capability = {
  id: string;
  label: { en: string; zh: string };
  threshold: number; // log10(channels)
  speculative: boolean;
  color: string;
  note: { en: string; zh: string };
};

// thresholds: 0=1ch, 1=10ch, 2=100ch, 3=1k, 4=10k, 5=100k, 6=1M+
const CAPABILITIES: Capability[] = [
  {
    id: "basic",
    label: { en: "Basic on/off control", zh: "基本开关控制" },
    threshold: 0,
    speculative: false,
    color: "#3ad0ff",
    note: { en: "Single-channel EEG P300 or motor imagery — proven in clinical use since the 1990s.", zh: "单通道EEG P300或运动想象——1990年代起已在临床中证实。" },
  },
  {
    id: "cursor",
    label: { en: "2D cursor & menu navigation", zh: "2D光标与菜单导航" },
    threshold: 1,
    speculative: false,
    color: "#3ad0ff",
    note: { en: "64–256 EEG channels or 16–96 intracortical channels sufficient for stable 2D continuous control.", zh: "64–256个EEG通道或16–96个皮层内通道足以实现稳定的2D连续控制。" },
  },
  {
    id: "typing",
    label: { en: "Fluent text entry (>40 chars/min)", zh: "流畅文字输入（>40字符/分钟）" },
    threshold: 2,
    speculative: false,
    color: "#9b6cff",
    note: { en: "Requires ~100+ well-isolated channels or dense ECoG. Willett 2021 achieved 94 chars/min with Utah array (192 electrodes).", zh: "需要约100+个分离良好的通道或密集ECoG。Willett 2021年使用犹他阵列（192电极）实现了94字符/分钟。" },
  },
  {
    id: "speech",
    label: { en: "Restored speech (natural prosody)", zh: "恢复言语（自然韵律）" },
    threshold: 2,
    speculative: false,
    color: "#f5c24d",
    note: { en: "ECoG grids over speech cortex (256–4096 channels): Chang lab demonstrated near-natural synthesised speech in 2023.", zh: "语音皮层上的ECoG网格（256–4096通道）：张实验室2023年展示了接近自然的合成语音。" },
  },
  {
    id: "sensory",
    label: { en: "Rich sensory feedback (bidirectional)", zh: "丰富感觉反馈（双向）" },
    threshold: 3,
    speculative: false,
    color: "#2dd4bf",
    note: { en: "Bidirectional BCIs: Somatosensory cortex microstimulation restores grip-force sensation. Demonstrated in BrainGate and Flesher et al. 2021 with ~1000-channel arrays.", zh: "双向脑机接口：体感皮层微刺激恢复握力感觉。BrainGate和Flesher等2021年使用约1000通道阵列证实。" },
  },
  {
    id: "dexterous",
    label: { en: "Dexterous robotic hand (all fingers)", zh: "灵巧机械手（全手指）" },
    threshold: 3,
    speculative: false,
    color: "#9b6cff",
    note: { en: "Full 20+ DoF control needs ~1000+ independent channels from M1 hand area. Active frontier — partially demonstrated.", zh: "完整20+自由度控制需要来自M1手部区域约1000+个独立通道。活跃前沿——已部分证实。" },
  },
  {
    id: "memory",
    label: { en: "Memory augmentation (hippocampal prosthesis)", zh: "记忆增强（海马假体）" },
    threshold: 4,
    speculative: false,
    color: "#ff93b6",
    note: { en: "Berger & Deadwyler: DARPA-funded hippocampal prosthesis improved memory encoding by 35% in human trials. Requires dense recording + stimulation of CA1/CA3. Operational scale still requires ~10k+ electrodes.", zh: "Berger & Deadwyler：DARPA资助的海马假体在人体试验中将记忆编码提高了35%。需要对CA1/CA3的密集记录+刺激。操作规模仍需约10k+电极。" },
  },
  {
    id: "highfidelity",
    label: { en: "High-fidelity parallel I/O (10+ streams)", zh: "高保真并行I/O（10+数据流）" },
    threshold: 5,
    speculative: true,
    color: "#ffd97a",
    note: { en: "SPECULATIVE: 100k+ channels would in principle support simultaneous multiple motor limbs, rich sensation, and perception augmentation. No current system is close.", zh: "推测性：原则上100k+通道可支持同时多个运动肢体、丰富感觉和感知增强。当前没有任何系统接近。" },
  },
  {
    id: "imagedecode",
    label: { en: "Visual thought reconstruction", zh: "视觉思维重建" },
    threshold: 5,
    speculative: true,
    color: "#ff93b6",
    note: { en: "SPECULATIVE: Pixel-accurate reconstruction of freely imagined images would require recording a substantial fraction of V1–V4 (~50 million neurons). Not on a near-term engineering roadmap.", zh: "推测性：自由想象图像的像素级精确重建需要记录V1–V4相当大部分（约5000万神经元）。不在近期工程路线图上。" },
  },
  {
    id: "thoughtlink",
    label: { en: "\"Thought-grade\" link — inner monologue", zh: "\"思维级\"链接——内心独白" },
    threshold: 6,
    speculative: true,
    color: "#c4abff",
    note: { en: "SPECULATIVE: Reading silent, spontaneous inner speech or abstract thought (not just motor intent) would require resolving population codes across prefrontal and association areas — millions of channels, algorithmic breakthroughs not yet conceived.", zh: "推测性：读取沉默的、自发的内心语言或抽象思维（而非只是运动意图）需要解析前额叶和联合区的群体编码——数百万通道，尚未构想的算法突破。" },
  },
];

// log-scale channel values for slider steps
const CHANNEL_STEPS = [
  { value: 0, label: "1", labelZh: "1通道", display: "1 ch" },
  { value: 1, label: "10", labelZh: "10通道", display: "10 ch" },
  { value: 2, label: "100", labelZh: "100通道", display: "100 ch" },
  { value: 3, label: "1k", labelZh: "1千通道", display: "1,000 ch" },
  { value: 4, label: "10k", labelZh: "1万通道", display: "10,000 ch" },
  { value: 5, label: "100k", labelZh: "10万通道", display: "100,000 ch" },
  { value: 6, label: "1M+", labelZh: "100万+通道", display: "1M+ ch" },
];

// where "today" sits — best clinical intracortical arrays
const TODAY_MARK = 3; // ~1024 channels (Utah array / Neuralink N1)

function BandwidthLens({ lang }: { lang: string }) {
  const [bwIdx, setBwIdx] = useState(3);
  const step = CHANNEL_STEPS[bwIdx];

  const unlocked = CAPABILITIES.filter((c) => c.threshold <= bwIdx);
  const locked = CAPABILITIES.filter((c) => c.threshold > bwIdx);

  return (
    <div className="space-y-6">
      {/* slider */}
      <div>
        <div className="flex items-center justify-between font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ink-500">
          <span>1 ch</span>
          <span className="text-iris-400 text-[0.75rem]">{step.display}</span>
          <span>1M+ ch</span>
        </div>
        <input
          type="range" min={0} max={6} step={1} value={bwIdx}
          onChange={(e) => setBwIdx(Number(e.target.value))}
          className="mt-2 w-full accent-iris-400"
        />
        {/* today marker track */}
        <div className="relative mt-1 flex h-1.5 w-full gap-0.5">
          {CHANNEL_STEPS.map((s, i) => (
            <div
              key={s.value}
              className="flex-1 rounded-sm transition-all duration-400"
              style={{
                background: i <= bwIdx
                  ? i <= TODAY_MARK ? "#3ad0ff" : "#9b6cff"
                  : "rgba(255,255,255,0.07)",
                opacity: i <= bwIdx ? 0.7 : 0.2,
              }}
            />
          ))}
        </div>
        <div className="mt-1 flex font-mono text-[0.54rem] uppercase tracking-[0.1em] text-ink-500">
          {CHANNEL_STEPS.map((s, i) => (
            <div key={s.value} className="flex-1 text-center">
              {i === TODAY_MARK && (
                <span className="text-flux-400">▲ {L("today", "当今", lang)}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* capability grid */}
      <div>
        <div className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-ink-500">
          {L("Capabilities unlocked at this bandwidth", "此带宽下解锁的能力", lang)}
        </div>
        <div className="space-y-2">
          {unlocked.map((cap) => (
            <div
              key={cap.id}
              className="rounded-xl border p-3 transition-all duration-500"
              style={{
                borderColor: cap.color + "55",
                background: cap.color + "0d",
              }}
            >
              <div className="flex items-start gap-2">
                <div
                  className={`mt-0.5 h-2 w-2 flex-shrink-0 rounded-full ${!cap.speculative ? "pulse" : "breathe"}`}
                  style={{ background: cap.color, boxShadow: `0 0 8px ${cap.color}88` }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em]" style={{ color: cap.color }}>
                      {L(cap.label.en, cap.label.zh, lang)}
                    </div>
                    {cap.speculative && (
                      <span className="rounded border border-plasm-500/50 bg-plasm-500/10 px-1.5 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-plasm-400">
                        {L("Speculative", "推测性", lang)}
                      </span>
                    )}
                    {!cap.speculative && cap.threshold === TODAY_MARK && (
                      <span className="rounded border border-flux-500/50 bg-flux-500/10 px-1.5 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-flux-400">
                        {L("Today's frontier", "当今前沿", lang)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-300">
                    {L(cap.note.en, cap.note.zh, lang)}
                  </p>
                </div>
              </div>
            </div>
          ))}
          {locked.length > 0 && (
            <div className="rounded-xl border border-ink-100/5 bg-void-900/30 p-3 opacity-50">
              <div className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-ink-500">
                {L(`+${locked.length} capabilities locked — increase bandwidth`, `+${locked.length} 项能力已锁定——提升带宽以解锁`, lang)}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {locked.map((cap) => (
                  <div
                    key={cap.id}
                    className="rounded border border-ink-100/10 bg-void-900/50 px-2 py-1 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink-500"
                  >
                    {L(cap.label.en, cap.label.zh, lang)}
                    {cap.speculative && (
                      <span className="ml-1 text-plasm-500/70">*</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* legend */}
      <div className="rounded-xl border border-ink-100/8 bg-void-900/40 p-4">
        <div className="flex flex-wrap gap-4 font-mono text-[0.6rem] uppercase tracking-[0.15em]">
          <div className="flex items-center gap-2 text-axon-400">
            <div className="h-2 w-2 rounded-full pulse" style={{ background: "#2dd4bf" }} />
            {L("Demonstrated in humans", "已在人体中证实", lang)}
          </div>
          <div className="flex items-center gap-2 text-plasm-400">
            <div className="h-2 w-2 rounded-full breathe" style={{ background: "#ff5d8f" }} />
            {L("Speculative — beyond current science", "推测性——超出当前科学", lang)}
          </div>
          <div className="flex items-center gap-2 text-flux-400">
            <div className="h-2 w-2 rounded-full" style={{ background: "#3ad0ff" }} />
            {L("▲ marks today's best systems", "▲ 标记当今最佳系统", lang)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   LENS METADATA
   ════════════════════════════════════════════════════════════════════════ */

type LensInfo = {
  id: string;
  index: string;
  name: { en: string; zh: string };
  poleA: { en: string; zh: string };
  poleB: { en: string; zh: string };
  intro: { en: string; zh: string };
  accent: string;
};

const BCI_LENSES: LensInfo[] = [
  {
    id: "depth",
    index: "A",
    name: { en: "Interface Depth", zh: "接口深度" },
    poleA: { en: "Scalp", zh: "头皮" },
    poleB: { en: "Neuron", zh: "神经元" },
    intro: {
      en: "Every BCI makes a trade-off: the closer the electrode to the neuron, the sharper the signal — and the higher the surgical cost. Move the slider from EEG's safe scalp recording through semi-invasive ECoG grids to the crisp, individual spike trains of intracortical arrays. Watch the signal trace sharpen as depth increases.",
      zh: "每一个脑机接口都在做一笔交易：电极越靠近神经元，信号越清晰——手术代价也越高。从EEG安全的头皮记录，经过半侵入性ECoG网格，一直到皮层内阵列清晰的单个动作电位尖峰。随着深度增加，观察信号波形如何清晰起来。",
    },
    accent: "#3ad0ff",
  },
  {
    id: "decode",
    index: "B",
    name: { en: "Decode Target", zh: "解码目标" },
    poleA: { en: "Motor", zh: "运动" },
    poleB: { en: "Perception", zh: "感知" },
    intro: {
      en: "What can BCIs decode today — and what remains at the frontier? Select a target (cursor, robotic arm, handwriting, speech, or vision), see which brain region is read, and watch the five-stage acquisition pipeline glow in sequence: Acquire → Filter → Extract features → Decode → Act.",
      zh: "脑机接口今天能解码什么——什么仍在前沿？选择一个目标（光标、机械臂、手写、语音或视觉），查看读取的脑区，并观察五阶段采集流水线依次发光：采集→滤波→提取特征→解码→执行。",
    },
    accent: "#9b6cff",
  },
  {
    id: "bandwidth",
    index: "C",
    name: { en: "Bandwidth → Capability", zh: "带宽 → 能力" },
    poleA: { en: "1 channel", zh: "1通道" },
    poleB: { en: "1M+ channels", zh: "100万+通道" },
    intro: {
      en: "More electrodes means more information — but which capabilities does bandwidth actually unlock? Drag the log-scale slider from a single channel to one million and watch capabilities light up. The blue marker shows where today's best clinical systems sit. Speculative capabilities are labelled — the engineering hasn't caught up yet.",
      zh: "更多电极意味着更多信息——但带宽究竟解锁了哪些能力？将对数刻度滑块从单通道拖到一百万，观察能力如何逐步解锁。蓝色标记显示当今最佳临床系统所处的位置。推测性能力已标注——工程技术尚未跟上。",
    },
    accent: "#2dd4bf",
  },
];

/* ════════════════════════════════════════════════════════════════════════
   COMPOSITE COMPONENT
   ════════════════════════════════════════════════════════════════════════ */

export default function BCIDial() {
  const { lang } = useLang();
  const [activeId, setActiveId] = useState<string>("depth");
  const lens = BCI_LENSES.find((l) => l.id === activeId) ?? BCI_LENSES[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      {/* ── Lens selector column ── */}
      <div className="space-y-3">
        {BCI_LENSES.map((l) => {
          const isActive = l.id === activeId;
          return (
            <button
              key={l.id}
              onClick={() => setActiveId(l.id)}
              className={`block w-full rounded-xl border p-4 text-left transition-all duration-300 ${
                isActive
                  ? "border-flux-500/60 bg-void-800/60"
                  : "border-ink-100/10 bg-void-900/30 hover:border-flux-500/30"
              }`}
              style={isActive ? { borderColor: l.accent + "90", boxShadow: `0 0 28px -12px ${l.accent}55` } : {}}
            >
              <div className="font-mono text-[0.58rem] uppercase tracking-[0.3em]" style={{ color: l.accent }}>
                {L("Lens", "视角", lang)} {l.index}
              </div>
              <div className="display mt-1 text-sm text-ink-50">
                {L(l.name.en, l.name.zh, lang)}
              </div>
              <div className="mt-2 flex justify-between font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink-500">
                <span>{L(l.poleA.en, l.poleA.zh, lang)}</span>
                <span>→</span>
                <span>{L(l.poleB.en, l.poleB.zh, lang)}</span>
              </div>
            </button>
          );
        })}

        {/* micro-legend */}
        <div className="rounded-xl border border-ink-100/6 bg-void-950/60 p-3">
          <div className="font-mono text-[0.56rem] uppercase tracking-[0.22em] text-ink-500 mb-2">
            {L("Interface types", "接口类型", lang)}
          </div>
          {DEPTHS.map((d) => (
            <div key={d.id} className="flex items-center gap-2 py-0.5">
              <div className="h-1 w-3 rounded-full flex-shrink-0" style={{ background: d.color }} />
              <div className="font-mono text-[0.58rem] text-ink-500 truncate">
                {L(d.name.en, d.name.zh, lang)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Active lens panel ── */}
      <div className="rounded-2xl border border-ink-100/10 bg-void-900/40 p-5 md:p-7">
        <div className="label-mono" style={{ color: lens.accent }}>
          {L(lens.name.en, lens.name.zh, lang)}
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-300">
          {L(lens.intro.en, lens.intro.zh, lang)}
        </p>
        <div className="mt-5 h-px rule-flux opacity-40" />
        <div className="mt-5">
          {activeId === "depth" && <DepthLens lang={lang} />}
          {activeId === "decode" && <DecodeLens lang={lang} />}
          {activeId === "bandwidth" && <BandwidthLens lang={lang} />}
        </div>
      </div>
    </div>
  );
}
