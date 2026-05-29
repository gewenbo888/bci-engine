"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useLang } from "./lang";

/* ─── colour constants ─── */
const VOID    = "#04060f";
const VOID2   = "#080c1e";
const CYAN    = "#3ad0ff";
const CYAN_LT = "#8fe3ff";
const IRIS    = "#9b6cff";
const IRIS_LT = "#c4abff";
const AXON    = "#2dd4bf";
const AXON_LT = "#6ef0dd";
const GOLD    = "#ffd97a";
const PLASM   = "#ff5d8f";
const INK     = "#f5f6ff";
const INK_D   = "#b0b5d8";
const INK_DD  = "#767ba2";

/* ─── bilingual helper ─── */
const L = (en: string, zh: string, lang: "en" | "zh") => lang === "zh" ? zh : en;

/* ─────────────────────────────────────────────────────────────────────────────
   BRAIN REGIONS — precise anatomy + BCI relevance
──────────────────────────────────────────────────────────────────────────────*/
interface BrainRegion {
  id: string;
  label: { en: string; zh: string };
  color: string;
  /** SVG path for the hit/highlight zone — coordinates in 0..400 × 0..320 viewBox */
  path: string;
  /** approximate centroid for the label dot */
  cx: number;
  cy: number;
  function: { en: string; zh: string };
  bcirelevance: { en: string; zh: string };
  active: boolean; // currently targeted by commercial BCI
}

const REGIONS: BrainRegion[] = [
  {
    id: "prefrontal",
    label: { en: "Prefrontal Cortex", zh: "前额叶皮层" },
    color: IRIS,
    path: "M 120,38 C 128,22 148,14 168,16 C 186,18 198,28 200,44 C 202,58 192,68 178,70 C 162,72 140,68 128,60 Z",
    cx: 162, cy: 46,
    function: {
      en: "Executive planning, working memory, decision-making, inhibitory control, personality.",
      zh: "执行规划、工作记忆、决策制定、抑制控制、人格个性。",
    },
    bcirelevance: {
      en: "EEG P300 & SSVEP BCIs exploit prefrontal/frontal attention signals. fNIRS BCIs target the prefrontal for mental-workload decoding.",
      zh: "EEG P300与SSVEP脑机接口利用前额叶/额叶注意信号；fNIRS脑机接口读取前额叶心理负荷。",
    },
    active: true,
  },
  {
    id: "motor",
    label: { en: "Motor Cortex", zh: "运动皮层" },
    color: PLASM,
    path: "M 200,44 C 210,30 228,24 244,28 C 258,32 264,46 260,62 C 256,76 240,82 224,78 C 208,74 198,62 200,44 Z",
    cx: 234, cy: 56,
    function: {
      en: "Voluntary motor commands — each body part mapped somatotopically (motor homunculus).",
      zh: "随意运动指令——身体各部位按躯体定位图（运动侏儒）精确映射。",
    },
    bcirelevance: {
      en: "THE primary BCI target. Utah Array (BrainGate), ECoG, and EEG motor-imagery BCIs all decode firing patterns here to control cursors, prosthetics, and exoskeletons.",
      zh: "脑机接口最核心目标区域。犹他阵列（BrainGate）、ECoG及EEG运动想象系统均解码此区放电模式，驱动光标、假肢与外骨骼。",
    },
    active: true,
  },
  {
    id: "somatosensory",
    label: { en: "Somatosensory Cortex", zh: "躯体感觉皮层" },
    color: AXON,
    path: "M 260,62 C 268,50 280,44 292,48 C 304,52 308,66 304,80 C 300,92 286,96 274,90 C 260,84 252,74 260,62 Z",
    cx: 284, cy: 72,
    function: {
      en: "Touch, pressure, proprioception, pain — the sensory homunculus mirrors the motor map.",
      zh: "触觉、压力感、本体感觉、痛觉——感觉侏儒图与运动侏儒图对应镜像。",
    },
    bcirelevance: {
      en: "Bidirectional BCIs write sensory feedback here via intracortical microstimulation (ICMS), enabling prosthetic hands to 'feel' texture.",
      zh: "双向脑机接口通过皮层内微电刺激（ICMS）向此区写入感觉反馈，使假手能\"感受\"质地。",
    },
    active: true,
  },
  {
    id: "visual",
    label: { en: "Visual Cortex", zh: "视觉皮层" },
    color: CYAN,
    path: "M 310,162 C 322,150 340,148 352,158 C 364,168 362,188 350,196 C 338,202 320,198 312,188 C 304,178 302,172 310,162 Z",
    cx: 335, cy: 176,
    function: {
      en: "Primary (V1) and higher visual processing — orientation, motion, object recognition, spatial maps.",
      zh: "初级（V1）及高级视觉加工——朝向、运动、物体识别、空间地图。",
    },
    bcirelevance: {
      en: "Visual cortex BCIs (Orion, Neuralink V1 stimulation) can restore rudimentary sight by electrically writing phosphenes. SSVEP BCIs rely on flicker-responses in occipital EEG.",
      zh: "视觉皮层脑机接口（Orion、Neuralink V1刺激）通过电刺激写入光幻视，恢复基础视力；SSVEP系统依赖枕叶EEG闪烁响应。",
    },
    active: true,
  },
  {
    id: "auditory",
    label: { en: "Auditory Cortex", zh: "听觉皮层" },
    color: GOLD,
    path: "M 288,122 C 298,112 314,112 322,122 C 330,132 326,148 314,152 C 302,156 288,148 284,136 C 280,126 280,130 288,122 Z",
    cx: 305, cy: 134,
    function: {
      en: "Tonotopic processing of sound frequency, speech perception, auditory scene analysis.",
      zh: "声音频率的音调定位加工、语音感知、听觉场景分析。",
    },
    bcirelevance: {
      en: "Cochlear implants bypass damaged hair cells to stimulate the auditory nerve; future BCIs may stimulate auditory cortex directly for deeper hearing restoration.",
      zh: "人工耳蜗绕过受损毛细胞直接刺激听神经；未来脑机接口或将直接刺激听觉皮层以实现更深层听力修复。",
    },
    active: true,
  },
  {
    id: "broca",
    label: { en: "Broca's Area", zh: "布罗卡区" },
    color: IRIS_LT,
    path: "M 164,80 C 174,70 190,70 198,80 C 206,90 202,106 190,110 C 178,114 164,106 162,94 C 160,84 158,88 164,80 Z",
    cx: 182, cy: 92,
    function: {
      en: "Speech production, syntactic processing, verbal working memory — left-hemisphere dominant.",
      zh: "语言产出、句法加工、语言工作记忆——左半球优势区。",
    },
    bcirelevance: {
      en: "Speech BCIs (Chang Lab, Neuropixels) decode articulatory intentions from motor speech cortex including Broca's area to synthesise speech for paralysed patients.",
      zh: "语音脑机接口（张实验室、Neuropixels）从包含布罗卡区在内的运动语言皮层解码发音意图，为瘫痪患者合成语音。",
    },
    active: true,
  },
  {
    id: "wernicke",
    label: { en: "Wernicke's Area", zh: "韦尼克区" },
    color: AXON_LT,
    path: "M 274,104 C 284,96 298,96 306,106 C 314,116 310,132 298,136 C 286,138 274,130 270,118 C 267,108 268,110 274,104 Z",
    cx: 290, cy: 117,
    function: {
      en: "Language comprehension — decoding heard or read words into meaning.",
      zh: "语言理解——将听到或读到的词语解码为意义。",
    },
    bcirelevance: {
      en: "Decoding attempted speech and imagined language: next-gen BCIs record from Wernicke's area to infer intended words even when no movement occurs.",
      zh: "解码尝试性言语与想象语言：新一代脑机接口从韦尼克区记录信号，即使无任何动作也能推断意图词语。",
    },
    active: true,
  },
  {
    id: "hippocampus",
    label: { en: "Hippocampus", zh: "海马体" },
    color: CYAN_LT,
    path: "M 218,148 C 228,140 244,140 252,150 C 260,160 256,176 244,180 C 232,184 216,176 214,164 C 212,154 212,154 218,148 Z",
    cx: 235, cy: 163,
    function: {
      en: "Episodic memory formation, spatial navigation, memory consolidation from short to long term.",
      zh: "情节记忆形成、空间导航、记忆从短期向长期的巩固。",
    },
    bcirelevance: {
      en: "DARPA RAM programme stimulates hippocampus during memory encoding to boost recall. Theta-burst protocols show early promise for memory restoration after injury.",
      zh: "DARPA RAM项目在记忆编码期刺激海马体以增强记忆提取；θ波串刺激方案在损伤后记忆恢复方面显示初步前景。",
    },
    active: true,
  },
  {
    id: "cerebellum",
    label: { en: "Cerebellum", zh: "小脑" },
    color: INK_D,
    path: "M 218,222 C 228,208 252,204 268,212 C 284,220 286,242 274,252 C 260,260 234,256 222,244 C 212,234 212,232 218,222 Z",
    cx: 253, cy: 234,
    function: {
      en: "Motor coordination, balance, timing, procedural learning — 50 billion neurons, 80% of brain's total.",
      zh: "运动协调、平衡、时序控制、程序性学习——拥有500亿神经元，占全脑总量80%。",
    },
    bcirelevance: {
      en: "Cerebellar BCIs remain experimental; tDCS over cerebellum modulates motor learning. Deep brain stimulation for tremor (Parkinson's) targets cerebellar outflow tracts.",
      zh: "小脑脑机接口仍处于实验阶段；小脑经颅直流电刺激可调节运动学习；帕金森病震颤深部脑刺激靶向小脑传出通路。",
    },
    active: false,
  },
  {
    id: "brainstem",
    label: { en: "Brainstem", zh: "脑干" },
    color: INK_DD,
    path: "M 160,240 C 168,228 186,224 198,230 C 210,236 212,252 202,260 C 192,266 172,262 164,252 C 156,244 154,248 160,240 Z",
    cx: 184, cy: 246,
    function: {
      en: "Vital autonomics — breathing, heart rate, arousal, cranial nerve nuclei. Gateway for all cortical signals to body.",
      zh: "生命自主功能——呼吸、心率、觉醒、脑神经核团。所有皮层信号到达身体的门控通道。",
    },
    bcirelevance: {
      en: "Vagus nerve stimulation (VNS) and DBS of brainstem nuclei treat epilepsy, depression, and disorders of consciousness. Spinal cord stimulation extends below.",
      zh: "迷走神经刺激（VNS）及脑干核团深部脑刺激用于治疗癫痫、抑郁及意识障碍；脊髓刺激延伸至此以下。",
    },
    active: true,
  },
];

/* ─── Brain SVG side-profile ─── */
// The outer skull outline + CSF fill — abstract stylised left-hemisphere
const BRAIN_OUTLINE =
  "M 148,260 C 134,256 118,244 108,228 C 96,210 92,188 96,166 " +
  "C 100,144 108,126 118,110 C 128,94 136,80 144,68 " +
  "C 152,54 158,38 168,28 C 180,16 198,10 216,12 " +
  "C 236,14 254,22 268,34 C 282,46 290,64 294,82 " +
  "C 298,98 296,116 298,132 C 300,148 306,160 310,176 " +
  "C 314,192 314,210 308,226 C 302,240 290,252 276,260 " +
  "C 260,268 240,272 220,272 C 200,272 180,270 164,266 Z";

const BRAIN_FILL =
  "M 148,258 C 134,254 118,242 108,226 " +
  "C 96,208 93,186 97,164 " +
  "C 101,142 109,124 119,108 " +
  "C 129,92 137,78 145,66 " +
  "C 153,52 159,36 169,26 " +
  "C 181,14 199,8 217,10 " +
  "C 237,12 255,20 269,32 " +
  "C 283,44 291,62 295,80 " +
  "C 299,96 297,114 299,130 " +
  "C 301,146 307,158 311,174 " +
  "C 315,190 315,208 309,224 " +
  "C 303,238 291,250 277,258 " +
  "C 261,266 241,270 221,270 " +
  "C 201,270 181,268 165,264 Z";

/* sulci / surface texture lines for realism */
const SULCI = [
  // central sulcus (separates motor from somatosensory)
  "M 248,32 C 252,52 248,74 242,90 C 238,102 232,114 228,130",
  // lateral (Sylvian) fissure
  "M 148,110 C 164,118 184,122 206,122 C 226,122 252,118 274,108",
  // superior temporal sulcus
  "M 158,138 C 176,142 200,142 224,140 C 248,138 268,132 282,124",
  // parieto-occipital sulcus
  "M 304,106 C 310,128 314,152 314,172",
  // calcarine sulcus (visual cortex)
  "M 322,158 C 332,166 342,174 348,184",
  // frontal orbital sulcus
  "M 128,72 C 136,80 148,86 160,88",
];

/* ─────────────────────────────────────────────────────────────────────────────
   SVG BRAIN PANEL
──────────────────────────────────────────────────────────────────────────────*/
interface BrainSVGProps {
  activeId: string | null;
  onRegionClick: (id: string) => void;
  lang: "en" | "zh";
}

function BrainSVG({ activeId, onRegionClick, lang }: BrainSVGProps) {
  return (
    <svg
      viewBox="0 0 400 320"
      className="w-full h-full"
      aria-label={lang === "zh" ? "大脑功能区交互图" : "Interactive brain functional regions"}
    >
      <defs>
        <radialGradient id="brainBg" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#141d44" stopOpacity="0.9" />
          <stop offset="100%" stopColor={VOID} stopOpacity="1" />
        </radialGradient>
        {/* glow filters per region colour */}
        <filter id="glow-iris" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="glow-plasm" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="glow-axon" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="glow-cyan" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="glow-general" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <linearGradient id="sulciGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={CYAN} stopOpacity="0.25" />
          <stop offset="100%" stopColor={IRIS} stopOpacity="0.12" />
        </linearGradient>
        <radialGradient id="cortexFill" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#0d1430" stopOpacity="0.9" />
          <stop offset="70%" stopColor="#080c1e" stopOpacity="0.95" />
          <stop offset="100%" stopColor={VOID} stopOpacity="1" />
        </radialGradient>
      </defs>

      {/* brain fill */}
      <path d={BRAIN_FILL} fill="url(#cortexFill)" />

      {/* region highlight zones — inactive: low alpha, active: full glow */}
      {REGIONS.map((r) => {
        const isActive = r.id === activeId;
        return (
          <path
            key={r.id}
            d={r.path}
            fill={r.color}
            fillOpacity={isActive ? 0.35 : 0.08}
            stroke={r.color}
            strokeWidth={isActive ? 1.8 : 0.8}
            strokeOpacity={isActive ? 0.9 : 0.3}
            style={{
              cursor: "pointer",
              transition: "fill-opacity 0.3s, stroke-opacity 0.3s",
              filter: isActive ? `drop-shadow(0 0 8px ${r.color})` : "none",
            }}
            onClick={() => onRegionClick(r.id)}
            role="button"
            aria-label={r.label[lang]}
          />
        );
      })}

      {/* sulci — surface fold texture */}
      {SULCI.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="url(#sulciGrad)"
          strokeWidth="1.1"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
      ))}

      {/* brain outline — glowing border */}
      <path
        d={BRAIN_OUTLINE}
        fill="none"
        stroke={CYAN}
        strokeWidth="1.2"
        strokeOpacity="0.35"
      />
      <path
        d={BRAIN_OUTLINE}
        fill="none"
        stroke={IRIS}
        strokeWidth="0.5"
        strokeOpacity="0.2"
        strokeDasharray="6 10"
      />

      {/* region dot labels */}
      {REGIONS.map((r) => {
        const isActive = r.id === activeId;
        return (
          <g
            key={`label-${r.id}`}
            onClick={() => onRegionClick(r.id)}
            style={{ cursor: "pointer" }}
          >
            <circle
              cx={r.cx}
              cy={r.cy}
              r={isActive ? 5 : 3.5}
              fill={r.color}
              fillOpacity={isActive ? 1 : 0.7}
              style={{
                filter: isActive ? `drop-shadow(0 0 6px ${r.color})` : "none",
                transition: "r 0.2s, fill-opacity 0.2s",
              }}
            />
            {isActive && (
              <circle
                cx={r.cx}
                cy={r.cy}
                r={10}
                fill="none"
                stroke={r.color}
                strokeWidth="1"
                strokeOpacity="0.4"
                strokeDasharray="3 4"
              />
            )}
          </g>
        );
      })}

      {/* active BCI indicator — small lightning bolt icon at top-right of each active-BCI region */}
      {REGIONS.filter((r) => r.active).map((r) => (
        <text
          key={`bci-${r.id}`}
          x={r.cx + 8}
          y={r.cy - 5}
          fontSize="8"
          fill={GOLD}
          fillOpacity={r.id === activeId ? 1 : 0.45}
          fontFamily="monospace"
          style={{ pointerEvents: "none" }}
        >
          ⚡
        </text>
      ))}

      {/* legend corner — active BCI icon */}
      <g>
        <text x="14" y="296" fontSize="8" fill={GOLD} fillOpacity="0.7" fontFamily="monospace">⚡</text>
        <text x="26" y="296" fontSize="7.5" fill={INK_DD} fontFamily="monospace">
          {lang === "zh" ? "当前BCI靶区" : "active BCI target"}
        </text>
      </g>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   NEURON FIRING CANVAS
   Anatomy: dendrite tree → soma → axon hillock → myelinated axon → synapse
   Physics: integrate-and-fire; travelling spike glow; vesicle release
──────────────────────────────────────────────────────────────────────────────*/

interface NeuronState {
  /** 0..1 normalised membrane potential */
  potential: number;
  /** spike travelling position 0..1 along axon; -1 = no spike */
  spikePos: number;
  /** synapse flash intensity 0..1 */
  synapseFlash: number;
  /** spike train history: timestamps in seconds */
  spikeTrain: number[];
  /** time in seconds */
  time: number;
}

function drawNeuron(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  state: NeuronState,
) {
  ctx.clearRect(0, 0, W, H);

  // background
  ctx.fillStyle = VOID2;
  ctx.fillRect(0, 0, W, H);

  // subtle grid
  ctx.save();
  ctx.strokeStyle = `${CYAN}12`;
  ctx.lineWidth = 0.5;
  for (let x = 0; x <= W; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.restore();

  const { potential, spikePos, synapseFlash } = state;
  const isFiring = spikePos >= 0;

  // ── layout constants ──
  // dendrite tree spans the left third; soma at ~34% width; axon runs to ~80%; synapse at ~88%
  const somaX = W * 0.34;
  const somaY = H * 0.5;
  const somaR = Math.min(W, H) * 0.09;
  const axonStartX = somaX + somaR;
  const axonEndX   = W * 0.80;
  const axonY      = somaY;
  const synapseX   = W * 0.88;
  const synapseY   = somaY;

  // ── 1. Dendrite tree ──
  const dendriteBases: Array<[number, number, number, number]> = [
    // [tipX, tipY, midX, midY] — 5 dendrites feeding soma
    [W * 0.04, H * 0.18, W * 0.14, H * 0.28],
    [W * 0.06, H * 0.38, W * 0.16, H * 0.42],
    [W * 0.04, H * 0.58, W * 0.14, H * 0.56],
    [W * 0.08, H * 0.74, W * 0.18, H * 0.66],
    [W * 0.12, H * 0.86, W * 0.22, H * 0.74],
  ];

  // Input excitation signals — each dendrite fires at slightly different phase
  const excitationPhases = [0, 0.4, 0.8, 1.2, 1.6];
  const PERIOD = 3.0; // seconds per input cycle

  ctx.save();
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  dendriteBases.forEach(([tx, ty, mx, my], i) => {
    const phase = state.time / PERIOD + excitationPhases[i];
    const exc = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2));
    const col = exc > 0.6 ? AXON : `${AXON}88`;
    ctx.strokeStyle = col;
    ctx.shadowColor = AXON;
    ctx.shadowBlur = exc > 0.6 ? 8 : 2;
    // branch
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(mx, my, somaX - somaR * 0.7, somaY + (my - somaY) * 0.25);
    ctx.stroke();
    // dendritic spine dots
    ctx.fillStyle = col;
    ctx.shadowBlur = exc > 0.6 ? 10 : 2;
    const spineX = (tx + mx) * 0.5 + (Math.sin(i * 2.4) * W * 0.02);
    const spineY = (ty + my) * 0.5 + (Math.cos(i * 1.7) * H * 0.02);
    ctx.beginPath(); ctx.arc(spineX, spineY, 2.5, 0, Math.PI * 2); ctx.fill();
    // tip dot
    ctx.beginPath(); ctx.arc(tx, ty, 2, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();

  // ── 2. Soma ──
  const potentialColor = potential < 0.5
    ? AXON_LT
    : potential < 0.85
    ? GOLD
    : PLASM;

  // outer glow ring scales with potential
  ctx.save();
  const somaGlow = ctx.createRadialGradient(somaX, somaY, 0, somaX, somaY, somaR * 2.8);
  somaGlow.addColorStop(0, `${potentialColor}00`);
  somaGlow.addColorStop(0.35, `${potentialColor}${Math.round(potential * 80).toString(16).padStart(2, "0")}`);
  somaGlow.addColorStop(1, `${potentialColor}00`);
  ctx.fillStyle = somaGlow;
  ctx.beginPath(); ctx.arc(somaX, somaY, somaR * 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // soma body
  const somaGrad = ctx.createRadialGradient(somaX - somaR * 0.3, somaY - somaR * 0.3, 0, somaX, somaY, somaR);
  somaGrad.addColorStop(0, `${potentialColor}cc`);
  somaGrad.addColorStop(0.5, `${potentialColor}66`);
  somaGrad.addColorStop(1, `${potentialColor}18`);
  ctx.save();
  ctx.fillStyle = somaGrad;
  ctx.strokeStyle = potentialColor;
  ctx.lineWidth = 1.5;
  ctx.shadowColor = potentialColor;
  ctx.shadowBlur = 12 + potential * 18;
  ctx.beginPath(); ctx.arc(somaX, somaY, somaR, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  // nucleus
  ctx.save();
  ctx.fillStyle = `${IRIS}88`;
  ctx.strokeStyle = `${IRIS_LT}66`;
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.arc(somaX, somaY, somaR * 0.4, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  // ── 3. Axon hillock + myelinated axon ──
  const hillockEndX = axonStartX + (axonEndX - axonStartX) * 0.08;

  // hillock (tapers from soma to axon)
  ctx.save();
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.strokeStyle = `${AXON}88`;
  ctx.beginPath();
  ctx.moveTo(axonStartX, axonY);
  ctx.lineTo(hillockEndX, axonY);
  ctx.stroke();
  ctx.restore();

  // myelin sheaths — draw as alternating segments with Ranvier nodes
  const axonLen = axonEndX - hillockEndX;
  const MYELIN_SEGS = 6;
  const segLen = axonLen / MYELIN_SEGS;
  const nodeR = 2.5;

  for (let seg = 0; seg < MYELIN_SEGS; seg++) {
    const segX0 = hillockEndX + seg * segLen;
    const segX1 = segX0 + segLen * 0.82; // myelin stretch
    const nodeX = segX0 + segLen; // node of Ranvier at end of segment

    // how much of the spike has passed this segment
    const segFrac = (hillockEndX + seg * segLen) / axonEndX;
    const segBright = isFiring && spikePos > segFrac ? 1 : 0;

    // myelin segment — thick translucent iris
    ctx.save();
    ctx.lineWidth = 5;
    ctx.lineCap = "butt";
    ctx.strokeStyle = `${IRIS}${segBright ? "55" : "28"}`;
    ctx.beginPath();
    ctx.moveTo(segX0, axonY);
    ctx.lineTo(segX1, axonY);
    ctx.stroke();

    // core axon fibre
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = segBright ? AXON : `${AXON}60`;
    ctx.shadowColor = AXON;
    ctx.shadowBlur = segBright ? 10 : 2;
    ctx.beginPath();
    ctx.moveTo(segX0, axonY);
    ctx.lineTo(segX1, axonY);
    ctx.stroke();
    ctx.restore();

    // node of Ranvier — gap in myelin, site of saltatory conduction
    if (seg < MYELIN_SEGS - 1) {
      ctx.save();
      ctx.fillStyle = segBright ? GOLD : `${GOLD}55`;
      ctx.shadowColor = GOLD;
      ctx.shadowBlur = segBright ? 12 : 3;
      ctx.beginPath(); ctx.arc(nodeX, axonY, nodeR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // ── 4. Travelling spike glow ──
  if (isFiring) {
    const spikePxX = hillockEndX + spikePos * (axonEndX - hillockEndX);
    const spikeGrad = ctx.createRadialGradient(spikePxX, axonY, 0, spikePxX, axonY, 22);
    spikeGrad.addColorStop(0, `${GOLD}ee`);
    spikeGrad.addColorStop(0.3, `${PLASM}88`);
    spikeGrad.addColorStop(1, `${PLASM}00`);
    ctx.save();
    ctx.fillStyle = spikeGrad;
    ctx.beginPath(); ctx.arc(spikePxX, axonY, 22, 0, Math.PI * 2); ctx.fill();
    // bright core
    ctx.fillStyle = INK;
    ctx.shadowColor = GOLD;
    ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.arc(spikePxX, axonY, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ── 5. Axon terminal + synapse ──
  // terminal bouton
  ctx.save();
  ctx.fillStyle = synapseFlash > 0.1 ? AXON : `${AXON}55`;
  ctx.shadowColor = AXON;
  ctx.shadowBlur = synapseFlash > 0.1 ? 16 : 4;
  ctx.strokeStyle = synapseFlash > 0.1 ? AXON_LT : `${AXON_LT}55`;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(axonEndX, axonY, 6, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  // synaptic cleft gap
  const cleftGap = W * 0.035;
  ctx.save();
  ctx.strokeStyle = `${IRIS}40`;
  ctx.lineWidth = 0.7;
  ctx.setLineDash([2, 3]);
  ctx.beginPath();
  ctx.moveTo(axonEndX + 7, somaY - H * 0.08);
  ctx.lineTo(axonEndX + 7, somaY + H * 0.08);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // neurotransmitter vesicles — only appear during synapseFlash
  if (synapseFlash > 0.05) {
    const numVesicles = 5;
    for (let v = 0; v < numVesicles; v++) {
      // deterministic spread from index
      const angle = (v / numVesicles) * Math.PI - Math.PI * 0.5;
      const dist = synapseFlash * cleftGap * 1.6;
      const vx = axonEndX + 8 + Math.cos(angle) * dist * 0.6;
      const vy = axonY + Math.sin(angle) * dist * 1.4;
      const alpha = synapseFlash * 0.9;
      ctx.save();
      ctx.fillStyle = AXON_LT;
      ctx.globalAlpha = alpha;
      ctx.shadowColor = AXON;
      ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(vx, vy, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // postsynaptic membrane
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.strokeStyle = synapseFlash > 0.1 ? IRIS_LT : `${IRIS_LT}55`;
  ctx.shadowColor = IRIS;
  ctx.shadowBlur = synapseFlash > 0.1 ? 12 : 2;
  ctx.beginPath();
  ctx.moveTo(synapseX, synapseY - H * 0.09);
  ctx.lineTo(synapseX, synapseY + H * 0.09);
  ctx.stroke();
  ctx.restore();

  // ── 6. Membrane potential bar (Vm) ──
  const barX = W - 26;
  const barH = H * 0.55;
  const barY0 = H * 0.72;
  const barY1 = barY0 - barH;
  const fillH = barH * potential;
  const fillY = barY0 - fillH;

  // track
  ctx.save();
  ctx.strokeStyle = `${IRIS}33`;
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, barY1, 12, barH);
  // fill
  const barGrad = ctx.createLinearGradient(0, barY0, 0, barY1);
  barGrad.addColorStop(0, `${AXON_LT}cc`);
  barGrad.addColorStop(0.55, GOLD);
  barGrad.addColorStop(0.85, PLASM);
  barGrad.addColorStop(1, `${PLASM}cc`);
  ctx.fillStyle = barGrad;
  ctx.fillRect(barX, fillY, 12, fillH);
  // threshold line
  const threshY = barY0 - barH * 0.72;
  ctx.strokeStyle = PLASM;
  ctx.lineWidth = 0.8;
  ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.moveTo(barX - 4, threshY); ctx.lineTo(barX + 16, threshY); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Vm label
  ctx.save();
  ctx.font = "7px 'JetBrains Mono', monospace";
  ctx.fillStyle = INK_DD;
  ctx.textAlign = "center";
  ctx.fillText("Vm", barX + 6, barY1 - 4);
  ctx.fillText("θ", barX - 8, threshY + 2.5);
  ctx.restore();

  // ── 7. Spike raster — tiny dots timeline at bottom ──
  const rasterY = H - 12;
  const rasterW = axonEndX - (somaX - somaR * 2);
  const rasterX0 = somaX - somaR * 2;
  const timeWindow = 8; // seconds shown
  ctx.save();
  ctx.strokeStyle = `${INK_DD}30`;
  ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(rasterX0, rasterY); ctx.lineTo(rasterX0 + rasterW, rasterY); ctx.stroke();
  // label
  ctx.font = "6.5px 'JetBrains Mono', monospace";
  ctx.fillStyle = INK_DD;
  ctx.globalAlpha = 0.45;
  ctx.fillText("spikes", rasterX0, rasterY - 3);
  // dots
  ctx.globalAlpha = 1;
  state.spikeTrain.forEach((t) => {
    const age = state.time - t;
    if (age > timeWindow) return;
    const rx = rasterX0 + rasterW * (1 - age / timeWindow);
    ctx.fillStyle = GOLD;
    ctx.shadowColor = GOLD;
    ctx.shadowBlur = 5;
    ctx.fillRect(rx, rasterY - 5, 1.5, 5);
  });
  ctx.restore();

  // ── labels ──
  ctx.save();
  ctx.font = "7.5px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = `${AXON_LT}99`;
  ctx.fillText("dendrites", W * 0.12, H * 0.95);
  ctx.fillText("soma", somaX, somaY + somaR + 14);
  ctx.fillText("axon", (hillockEndX + axonEndX) / 2, axonY - 16);
  ctx.fillStyle = `${IRIS_LT}99`;
  ctx.fillText("synapse", synapseX + 8, synapseY + 16);
  ctx.restore();
}

/* ─── NeuronCanvas component ─── */
function NeuronCanvas({ lang }: { lang: "en" | "zh" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const stateRef  = useRef<NeuronState>({
    potential: 0.18,
    spikePos: -1,
    synapseFlash: 0,
    spikeTrain: [],
    time: 0,
  });
  const lastTsRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // resize once + on ResizeObserver
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width  = rect.width  * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(dpr, dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const THRESHOLD  = 0.72;
    const DECAY      = 0.18;   // potential decay rate per second
    const DRIVE      = 0.52;   // average drive (so neuron fires ~1–2 Hz)
    const SPIKE_SPEED = 1.4;   // axon traversal speed (1 = 1 second)
    const REFRACTORY = 0.6;    // seconds post-spike with no drive
    let refractoryTimer = 0;

    const loop = (ts: number) => {
      if (!lastTsRef.current) lastTsRef.current = ts;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.05);
      lastTsRef.current = ts;

      const s = stateRef.current;
      s.time += dt;

      // integrate potential (leaky integrate-and-fire)
      if (refractoryTimer > 0) {
        refractoryTimer -= dt;
        s.potential = Math.max(0, s.potential - DECAY * dt * 3);
      } else {
        // deterministic sinusoidal drive so no Math.random
        const drive = DRIVE + 0.28 * Math.sin(s.time * 1.47) + 0.12 * Math.sin(s.time * 3.1);
        s.potential = Math.min(1, s.potential + drive * dt - DECAY * dt * s.potential);
      }

      // fire?
      if (s.potential >= THRESHOLD && s.spikePos < 0 && refractoryTimer <= 0) {
        s.spikePos = 0;
        s.potential = 0.08; // reset
        s.spikeTrain.push(s.time);
        if (s.spikeTrain.length > 40) s.spikeTrain.shift();
        refractoryTimer = REFRACTORY;
      }

      // advance spike
      if (s.spikePos >= 0) {
        s.spikePos += SPIKE_SPEED * dt;
        if (s.spikePos >= 1) {
          s.spikePos = -1;
          s.synapseFlash = 1;
        }
      }

      // decay synapse flash
      if (s.synapseFlash > 0) {
        s.synapseFlash = Math.max(0, s.synapseFlash - 2.2 * dt);
      }

      // draw
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        drawNeuron(ctx, rect.width, rect.height, s);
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
      aria-label={lang === "zh"
        ? "神经元动作电位动画：树突→胞体→轴突→突触"
        : "Neuron action potential animation: dendrites → soma → axon → synapse"}
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN COMPONENT
──────────────────────────────────────────────────────────────────────────────*/
export default function BrainCore() {
  const { lang } = useLang();
  const [activeId, setActiveId] = useState<string | null>("motor");

  const activeRegion = REGIONS.find((r) => r.id === activeId) ?? null;

  const handleRegionClick = useCallback((id: string) => {
    setActiveId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <div className="w-full flex flex-col gap-6">

      {/* ── Section header ── */}
      <div>
        <div className="label-mono text-iris-400/70 mb-1">
          {L("System 01 · Biological Computation", "系统01 · 生物计算", lang)}
        </div>
        <h3 className={`display text-2xl text-ink-50 mb-2 ${lang === "zh" ? "zh" : ""}`}>
          {L("Brain as Computer", "大脑即计算机", lang)}
        </h3>
        <p className={`text-sm text-ink-300/80 leading-relaxed max-w-2xl ${lang === "zh" ? "zh" : ""}`}>
          {L(
            "The human brain runs on ~86 billion neurons forming ~100 trillion synapses. " +
            "Click any region to explore its function and its role in brain-computer interfaces.",
            "人类大脑由约860亿个神经元组成，形成约100万亿个突触连接。" +
            "点击任意区域探索其功能及其在脑机接口中的作用。",
            lang,
          )}
        </p>
      </div>

      <div className="h-px rule-flux opacity-40" />

      {/* ── Main two-panel layout ── */}
      <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-6 items-start">

        {/* ─ Left: brain SVG + info card ─ */}
        <div className="flex flex-col gap-4">

          {/* Brain SVG */}
          <div
            className="relative rounded-2xl overflow-hidden border border-iris-500/20"
            style={{
              background: `linear-gradient(160deg, ${VOID2} 0%, ${VOID} 100%)`,
              boxShadow: `0 0 80px -30px rgba(155,108,255,0.3)`,
            }}
          >
            {/* corner label */}
            <div className="absolute top-3 left-4 label-mono opacity-50 text-flux-400 text-[0.6rem] z-10">
              {L("LATERAL VIEW · HOMO SAPIENS", "外侧面 · 智人", lang)}
            </div>
            <div className="aspect-[400/320] w-full">
              <BrainSVG
                activeId={activeId}
                onRegionClick={handleRegionClick}
                lang={lang}
              />
            </div>
            {/* hint */}
            <div className="absolute bottom-0 inset-x-0 px-4 py-2 bg-gradient-to-t from-void-950/90 to-transparent">
              <p className="text-[0.6rem] font-mono text-ink-500/50 text-center">
                {L("click a region to explore", "点击区域以探索", lang)}
              </p>
            </div>
          </div>

          {/* Region info card */}
          <div
            className="panel rounded-2xl p-5 min-h-[140px] transition-all duration-300"
            style={{
              borderColor: activeRegion ? `${activeRegion.color}40` : "rgba(58,208,255,0.10)",
              boxShadow: activeRegion ? `0 0 48px -20px ${activeRegion.color}55` : "none",
            }}
          >
            {activeRegion ? (
              <div key={activeId} className="lang-fade flex flex-col gap-3">
                {/* region name + active badge */}
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="label-mono mb-1" style={{ color: activeRegion.color }}>
                      {L("REGION", "区域", lang)}
                    </div>
                    <h4
                      className={`display text-lg ${lang === "zh" ? "zh" : ""}`}
                      style={{ color: activeRegion.color }}
                    >
                      {activeRegion.label[lang]}
                    </h4>
                  </div>
                  {activeRegion.active && (
                    <span
                      className="shrink-0 text-[0.62rem] font-mono px-2.5 py-1 rounded-full border"
                      style={{
                        color: GOLD,
                        borderColor: `${GOLD}50`,
                        background: `${GOLD}12`,
                      }}
                    >
                      {L("⚡ BCI TARGET", "⚡ BCI靶区", lang)}
                    </span>
                  )}
                </div>

                {/* two info blocks */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <div className="label-mono text-axon-400 text-[0.6rem] mb-1.5">
                      {L("FUNCTION", "功能", lang)}
                    </div>
                    <p className={`text-[0.82rem] leading-relaxed text-ink-100/85 ${lang === "zh" ? "zh" : ""}`}>
                      {activeRegion.function[lang]}
                    </p>
                  </div>
                  <div>
                    <div className="label-mono text-gold-400 text-[0.6rem] mb-1.5">
                      {L("BCI RELEVANCE", "BCI关联", lang)}
                    </div>
                    <p className={`text-[0.82rem] leading-relaxed text-ink-300/80 ${lang === "zh" ? "zh" : ""}`}>
                      {activeRegion.bcirelevance[lang]}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-ink-500/50 text-sm font-mono">
                {L("select a region →", "选择一个区域 →", lang)}
              </div>
            )}
          </div>

          {/* Region chip grid — quick nav */}
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                onClick={() => handleRegionClick(r.id)}
                className="text-[0.68rem] font-mono px-2.5 py-1 rounded-full border transition-all duration-200"
                style={{
                  borderColor: r.id === activeId ? `${r.color}80` : `${r.color}30`,
                  color: r.id === activeId ? r.color : INK_DD,
                  background: r.id === activeId ? `${r.color}18` : "transparent",
                }}
              >
                {r.label[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* ─ Right: Neuron firing visualization ─ */}
        <div className="flex flex-col gap-4">
          {/* Header */}
          <div>
            <div className="label-mono text-axon-400/70 mb-1">
              {L("Neural Signal · Unit", "神经信号 · 单元", lang)}
            </div>
            <h3 className={`display text-xl text-ink-50 ${lang === "zh" ? "zh" : ""}`}>
              {L("Action Potential", "动作电位", lang)}
            </h3>
          </div>

          {/* Canvas panel */}
          <div
            className="relative rounded-2xl overflow-hidden border border-axon-500/20"
            style={{
              background: VOID2,
              boxShadow: `0 0 60px -24px rgba(45,212,191,0.25)`,
            }}
          >
            <div className="aspect-[3/2] w-full min-h-[200px]">
              <NeuronCanvas lang={lang} />
            </div>

            {/* legend overlay — top right */}
            <div className="absolute top-3 right-3 flex flex-col gap-1 text-right">
              <div className="flex items-center justify-end gap-1.5">
                <span className={`text-[0.58rem] font-mono ${lang === "zh" ? "zh" : ""}`} style={{ color: `${AXON_LT}90` }}>
                  {L("dendrite input", "树突输入", lang)}
                </span>
                <span className="w-2 h-2 rounded-full" style={{ background: AXON_LT }} />
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <span className={`text-[0.58rem] font-mono ${lang === "zh" ? "zh" : ""}`} style={{ color: `${GOLD}90` }}>
                  {L("spike / AP", "锋电位/AP", lang)}
                </span>
                <span className="w-2 h-2 rounded-full" style={{ background: GOLD }} />
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <span className={`text-[0.58rem] font-mono ${lang === "zh" ? "zh" : ""}`} style={{ color: `${IRIS_LT}90` }}>
                  {L("synapse", "突触", lang)}
                </span>
                <span className="w-2 h-2 rounded-full" style={{ background: IRIS_LT }} />
              </div>
            </div>

            {/* bottom axis label */}
            <div className="absolute bottom-3 left-4 label-mono text-[0.55rem] opacity-40">
              {L("INTEGRATE → THRESHOLD → FIRE → RESET", "整合→阈值→发放→复位", lang)}
            </div>
          </div>

          {/* Explainer cards — three steps of the action potential */}
          <div className="flex flex-col gap-2">
            {[
              {
                step: "01",
                color: AXON,
                title: { en: "Integration", zh: "整合" },
                body: {
                  en: "Dendrites sum ~10,000 synaptic inputs. Excitatory (EPSP) and inhibitory (IPSP) currents compete at the soma — the neuron is a biological weighted sum.",
                  zh: "树突对约10,000个突触输入进行求和。兴奋性（EPSP）与抑制性（IPSP）电流在胞体竞争——神经元是生物加权求和器。",
                },
              },
              {
                step: "02",
                color: GOLD,
                title: { en: "Threshold & Spike", zh: "阈值与锋电位" },
                body: {
                  en: "When membrane potential (Vm) crosses ~−55 mV, voltage-gated Na⁺ channels avalanche open — an all-or-nothing action potential (~1 ms) fires and propagates at up to 120 m/s via saltatory conduction.",
                  zh: "当膜电位（Vm）超过约−55 mV时，电压门控Na⁺通道雪崩式开放——产生全或无动作电位（约1毫秒），经跳跃传导以高达120 m/s的速度传播。",
                },
              },
              {
                step: "03",
                color: IRIS_LT,
                title: { en: "Synaptic Release", zh: "突触释放" },
                body: {
                  en: "The spike triggers Ca²⁺ influx at the terminal bouton, releasing neurotransmitter vesicles into the synaptic cleft. The pattern of spikes — not just their rate — encodes information. BCIs read or write exactly this code.",
                  zh: "锋电位触发末梢小体Ca²⁺内流，释放神经递质囊泡至突触间隙。锋电位的模式——不仅是频率——编码信息。脑机接口正是读取或写入这套编码。",
                },
              },
            ].map(({ step, color, title, body }) => (
              <div
                key={step}
                className="panel rounded-xl p-3.5 flex gap-3"
                style={{ borderColor: `${color}25` }}
              >
                <div
                  className="shrink-0 label-mono text-[0.62rem] w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: `${color}18`, color, border: `1px solid ${color}40` }}
                >
                  {step}
                </div>
                <div>
                  <div
                    className={`text-[0.72rem] font-semibold mb-0.5 ${lang === "zh" ? "zh" : ""}`}
                    style={{ color }}
                  >
                    {title[lang]}
                  </div>
                  <p className={`text-[0.75rem] leading-relaxed text-ink-300/75 ${lang === "zh" ? "zh" : ""}`}>
                    {body[lang]}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Neural code note */}
          <div className="panel panel-iris rounded-xl p-4">
            <div className="label-mono text-iris-400 text-[0.6rem] mb-2">
              {L("NEURAL CODE · BCI INTERFACE POINT", "神经编码 · 脑机接口切入点", lang)}
            </div>
            <p className={`text-[0.78rem] leading-relaxed text-ink-300/80 ${lang === "zh" ? "zh" : ""}`}>
              {L(
                "BCIs intercept this code. Invasive probes (Utah Array, Neuropixels) record individual spikes; EEG reads the aggregate field potential of millions of neurons. Decoding algorithms translate patterns into intent — movement, speech, or emotion.",
                "脑机接口拦截这套编码。侵入性探针（犹他阵列、Neuropixels）记录单个锋电位；EEG读取数百万神经元的场电位总和。解码算法将放电模式转化为意图——运动、语音或情感。",
                lang,
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
