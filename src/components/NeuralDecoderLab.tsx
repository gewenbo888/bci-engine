"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLang } from "./lang";

/* ─────────────────────────────────────────────────────────────────────────────
   COLOUR PALETTE
───────────────────────────────────────────────────────────────────────────── */
const C = {
  flux:     "#3ad0ff",   // cyan — neural signal / input
  flux4:    "#8fe3ff",
  fluxDim:  "#1a6880",
  iris:     "#9b6cff",   // violet — ML model / decoder
  iris4:    "#c4abff",
  irisDim:  "#3d2b66",
  axon:     "#2dd4bf",   // teal — feature / spike
  axonDim:  "#124f49",
  gold:     "#f5c24d",   // amber — decoded output
  gold4:    "#ffd97a",
  goldDim:  "#5c480e",
  plasm:    "#ff5d8f",   // rose — caveats / limits
  plasmDim: "#5c1c30",
  ink50:    "#f5f6ff",
  ink300:   "#b0b5d8",
  ink500:   "#767ba2",
  void950:  "#04060f",
  void900:  "#080c1e",
  void800:  "#0d1430",
  void700:  "#141d44",
};

/* ─────────────────────────────────────────────────────────────────────────────
   DECODE TASKS
───────────────────────────────────────────────────────────────────────────── */
type TaskId = "motor" | "handwriting" | "speech" | "visual";

interface DecodeTask {
  id: TaskId;
  accent: string;
  accentDim: string;
  label: { en: string; zh: string };
  source: { en: string; zh: string };    // what the person does
  region: { en: string; zh: string };    // brain area recorded
  decoder: { en: string; zh: string };   // model type
  output: { en: string; zh: string };    // what comes out
  speed: { en: string; zh: string };     // concrete benchmark
  ref: { en: string; zh: string };       // paper / lab
  limitation: { en: string; zh: string };
  channels: number;    // raster rows
}

const TASKS: DecodeTask[] = [
  {
    id: "motor",
    accent:    C.flux,
    accentDim: C.fluxDim,
    label:  { en: "Motor / Cursor", zh: "运动 / 光标" },
    source: {
      en: "Person imagines moving their hand toward a target on screen",
      zh: "受试者想象将手移向屏幕上的目标",
    },
    region: {
      en: "Primary motor cortex (M1) — hand/arm area (Utah 96-ch array)",
      zh: "初级运动皮层（M1）——手/臂区域（犹他96通道阵列）",
    },
    decoder: {
      en: "Population vector algorithm or RNN regression: firing rates → velocity (Δx, Δy)",
      zh: "种群向量算法或RNN回归：放电率 → 速度（Δx, Δy）",
    },
    output: {
      en: "2-D cursor moves to target; demonstrated in tetraplegic patients (BrainGate)",
      zh: "二维光标移向目标；已在四肢瘫痪患者身上验证（BrainGate）",
    },
    speed: {
      en: "~3–5 bits/s, 90th-percentile Fitts task performance in paralysed users",
      zh: "约3–5 比特/秒，瘫痪用户在Fitts任务中达到90百分位水平",
    },
    ref:   { en: "BrainGate / Hochberg et al., Nature 2006 onward", zh: "BrainGate / Hochberg等，Nature 2006年起" },
    limitation: {
      en: "Decoder trained on each patient; signal drifts → needs recalibration over hours/days",
      zh: "解码器针对每位患者单独训练；信号随时间漂移，需要按小时/天重新校准",
    },
    channels: 16,
  },
  {
    id: "handwriting",
    accent:    C.axon,
    accentDim: C.axonDim,
    label:  { en: "Imagined Handwriting", zh: "想象手写" },
    source: {
      en: "Person imagines writing each letter with a pen — no actual movement occurs",
      zh: "受试者想象用笔书写每个字母——实际无肢体运动",
    },
    region: {
      en: "Hand-area motor cortex — fine-grained pen-stroke signals encoded in multi-unit activity",
      zh: "手部运动皮层——笔画信号以多单元活动形式编码",
    },
    decoder: {
      en: "RNN → probabilistic character recogniser (language model re-scoring)",
      zh: "RNN → 概率字符识别器（语言模型重打分）",
    },
    output: {
      en: "Letters transcribed in real time; continuous text typed character by character",
      zh: "字母实时转写；逐字符打出连续文本",
    },
    speed: {
      en: "~90 chars/min with >94% accuracy offline (Willett et al., Nature 2021)",
      zh: "离线约90字符/分钟，准确率>94%（Willett等，Nature 2021）",
    },
    ref:   { en: "Willett, Avansino, Hochberg et al., Nature 2021", zh: "Willett, Avansino, Hochberg等，Nature 2021" },
    limitation: {
      en: "Works for imagined pen strokes only; relies on stable hand-area implant (Utah array); English characters tested",
      zh: "仅适用于想象笔画；依赖稳定的手部区域植入体（犹他阵列）；目前仅测试英文字符",
    },
    channels: 12,
  },
  {
    id: "speech",
    accent:    C.iris,
    accentDim: C.irisDim,
    label:  { en: "Attempted Speech → Voice", zh: "尝试说话 → 语音" },
    source: {
      en: "Person attempts to speak — vocal cords paralysed, but speech-motor cortex still activates",
      zh: "受试者尝试说话——声带瘫痪，但语音运动皮层仍激活",
    },
    region: {
      en: "Speech motor cortex (ventral premotor + inferior frontal) — ECoG grid, 128–256 electrodes",
      zh: "语音运动皮层（腹侧前运动区+下额叶）——ECoG阵列，128–256电极",
    },
    decoder: {
      en: "Seq2seq RNN / transformer: high-gamma ECoG → phonemes → words → TTS synthesis",
      zh: "Seq2seq RNN / Transformer：高伽马ECoG → 音素 → 词语 → 语音合成",
    },
    output: {
      en: "Synthesised voice in real time; personalised voice cloning from pre-paralysis recordings",
      zh: "实时合成语音；利用瘫痪前录音进行个性化音色克隆",
    },
    speed: {
      en: "~78 words/min (Metzger et al., Nature 2023); word-error-rate improving toward conversation pace",
      zh: "约78词/分钟（Metzger等，Nature 2023）；词错误率向对话速度持续改进",
    },
    ref: { en: "Metzger, Littlejohn, Moses et al., Nature 2023", zh: "Metzger, Littlejohn, Moses等，Nature 2023" },
    limitation: {
      en: "Reads speech-motor intention only — not inner monologue. Requires implanted ECoG; personalised decoder.",
      zh: "仅读取语音运动意图——非内心独白。需要植入ECoG；需个性化解码器。",
    },
    channels: 20,
  },
  {
    id: "visual",
    accent:    C.gold,
    accentDim: C.goldDim,
    label:  { en: "Visual Reconstruction", zh: "视觉重建" },
    source: {
      en: "Person views or imagines an image — visual cortex activity recorded via fMRI / ECoG",
      zh: "受试者观看或想象图像——通过fMRI/ECoG记录视觉皮层活动",
    },
    region: {
      en: "Early visual areas V1–V4 + higher areas (IT cortex) — encodes oriented edges, colours, objects",
      zh: "初级视觉区V1–V4 + 高级区域（颞下皮层）——编码朝向边缘、颜色、物体",
    },
    decoder: {
      en: "Linear/DNN regression from voxel/electrode activity → latent space of generative image model",
      zh: "体素/电极活动的线性/DNN回归 → 生成式图像模型的潜在空间",
    },
    output: {
      en: "Blurry reconstruction of viewed image — coarse category/scene correct, fine detail lost",
      zh: "所视图像的模糊重建——粗略类别/场景正确，精细细节丢失",
    },
    speed: {
      en: "Offline reconstruction (fMRI ~2 s TR); not yet real-time; each decoder trained on thousands of images per person",
      zh: "离线重建（fMRI约2秒TR）；尚未实时；每位受试者需用数千张图像训练解码器",
    },
    ref: { en: "Takagi et al., CVPR 2023; Ozcelik & VanRullen 2023", zh: "Takagi等，CVPR 2023；Ozcelik & VanRullen 2023" },
    limitation: {
      en: "Reconstructs trained categories, not free imagination. Fine spatial detail cannot be recovered. NOT mind-reading — it's pattern-matching to known image statistics.",
      zh: "重建训练过的类别，而非自由想象。无法恢复精细空间细节。这不是读心术——是对已知图像统计的模式匹配。",
    },
    channels: 24,
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   DETERMINISTIC HELPERS  (no Math.random in render/init)
───────────────────────────────────────────────────────────────────────────── */
function seededNoise(t: number, seed: number): number {
  const x = Math.sin(seed * 127.1 + t * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// Returns a deterministic float in [lo, hi) for index i
function detRand(i: number, lo = 0, hi = 1): number {
  const x = Math.sin(i * 98.6193 + 13.7) * 43758.5453;
  const r = (x - Math.floor(x));
  return lo + r * (hi - lo);
}

/* ─────────────────────────────────────────────────────────────────────────────
   RASTER CANVAS  — animated spike raster representing neural population
   Rows = channels, ticks = time bins. Each row has a deterministic base rate
   that increases during "active" animation phase.
───────────────────────────────────────────────────────────────────────────── */
interface RasterProps {
  channels: number;
  accent: string;
  animPhase: number;   // 0–1: where the "active decode window" is
  active: boolean;
}

function RasterCanvas({ channels, accent, animPhase, active }: RasterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const phaseRef  = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const COLS = 80;
    const BINS = COLS;

    // Precompute deterministic spike matrix for each row/col
    // spike[r][c] = 1 if spike, 0 otherwise — pure deterministic
    const baseSpikes: boolean[][] = Array.from({ length: channels }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => {
        const rate = detRand(r * 100 + 7, 0.03, 0.18); // base rate
        return seededNoise(c * 0.71 + r * 0.31, r + c) < rate;
      })
    );
    // "Active" spikes: higher rate in the window 30%–70% of columns
    const activeSpikes: boolean[][] = Array.from({ length: channels }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => {
        const rate = detRand(r * 100 + 13, 0.25, 0.65);
        return seededNoise(c * 0.41 + r * 0.23, r * 7 + c * 3) < rate;
      })
    );

    function draw() {
      if (!canvas || !ctx) return;
      phaseRef.current += 0.008;
      const W = canvas.width;
      const H = canvas.height;
      const rowH = H / channels;
      const colW = W / BINS;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.void950;
      ctx.fillRect(0, 0, W, H);

      // Time cursor — a glowing vertical line sweeping left→right
      const cursor = (phaseRef.current % 1) * W;

      // Draw spikes row by row
      for (let r = 0; r < channels; r++) {
        const rowY = r * rowH;
        // Row label (left edge)
        ctx.fillStyle = `${C.ink500}55`;
        ctx.font = `${Math.max(7, rowH * 0.62)}px JetBrains Mono, monospace`;
        ctx.textAlign = "left";
        ctx.fillText(`ch${(r + 1).toString().padStart(2, "0")}`, 2, rowY + rowH * 0.72);

        for (let c = 0; c < BINS; c++) {
          const colX = c * colW + colW * 0.5;
          // Is this bin in the "active window"?
          const binRatio = c / BINS;
          const inWindow = binRatio > 0.28 && binRatio < 0.72;
          const useActive = inWindow && active;
          const isSpike = useActive ? activeSpikes[r][c] : baseSpikes[r][c];
          if (!isSpike) continue;

          // Color: active spikes glow with accent; baseline = ink
          const isLit = colX < cursor || !active;
          const col = useActive && isLit ? accent : (useActive ? `${accent}44` : `${C.ink500}55`);
          ctx.fillStyle = col;
          if (useActive && isLit) {
            ctx.shadowColor = accent;
            ctx.shadowBlur = 3;
          }
          ctx.fillRect(colX - 0.7, rowY + rowH * 0.1, 1.4, rowH * 0.8);
          ctx.shadowBlur = 0;
        }
      }

      // Time cursor line
      if (active) {
        ctx.strokeStyle = `${accent}88`;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.shadowColor = accent;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(cursor, 0);
        ctx.lineTo(cursor, H);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
      }

      // Window bracket
      if (active) {
        const wx1 = 0.28 * W, wx2 = 0.72 * W;
        ctx.strokeStyle = `${accent}40`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(wx1, 0); ctx.lineTo(wx1, H);
        ctx.moveTo(wx2, 0); ctx.lineTo(wx2, H);
        ctx.stroke();
        // label
        ctx.fillStyle = `${accent}70`;
        ctx.font = "8px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.fillText("decode window", (wx1 + wx2) / 2, 10);
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [channels, accent, active]);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={channels * 10}
      className="w-full h-full"
      aria-label="Animated neural spike raster"
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MODEL BOX  — animated weight matrix / transform
───────────────────────────────────────────────────────────────────────────── */
function ModelCanvas({ accent, active }: { accent: string; active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tRef      = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Layer sizes
    const layers = [6, 8, 8, 4, 2];
    // Deterministic connection strengths
    const weights: number[][][] = layers.slice(0, -1).map((na, li) =>
      Array.from({ length: na }, (_, a) =>
        Array.from({ length: layers[li + 1] }, (_, b) =>
          detRand(li * 1000 + a * 100 + b, -1, 1)
        )
      )
    );

    function draw() {
      if (!canvas || !ctx) return;
      tRef.current += 0.035;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.void950;
      ctx.fillRect(0, 0, W, H);

      const lx = layers.map((_, li) => W * 0.1 + li * (W * 0.8 / (layers.length - 1)));

      // Draw connections
      for (let li = 0; li < layers.length - 1; li++) {
        const na = layers[li], nb = layers[li + 1];
        for (let a = 0; a < na; a++) {
          for (let b = 0; b < nb; b++) {
            const ya = H * (0.12 + a * (0.76 / (na - 1 || 1)));
            const yb = H * (0.12 + b * (0.76 / (nb - 1 || 1)));
            const w = weights[li][a][b];
            const isPositive = w > 0;
            const alpha = Math.abs(w) * 0.55 + 0.05;
            const col = isPositive ? C.iris : C.axon;
            ctx.strokeStyle = active ? `${col}${Math.round(alpha * 255).toString(16).padStart(2, "0")}` : `${C.ink500}18`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(lx[li], ya);
            ctx.lineTo(lx[li + 1], yb);
            ctx.stroke();
          }
        }
      }

      // Animated activation pulse: a wave of highlighted nodes
      const wavePos = ((tRef.current * 0.4) % 1);

      // Draw nodes
      for (let li = 0; li < layers.length; li++) {
        const n = layers[li];
        for (let ni = 0; ni < n; ni++) {
          const nx = lx[li];
          const ny = H * (0.12 + ni * (0.76 / (n - 1 || 1)));
          // Node activation: wave front
          const relLi = li / (layers.length - 1);
          const inWave = active && Math.abs(relLi - wavePos) < 0.18;
          const nodeAlpha = inWave ? 1 : 0.3;
          const col = li === 0 ? C.flux : li === layers.length - 1 ? C.gold : C.iris;
          ctx.beginPath();
          ctx.arc(nx, ny, inWave ? 5 : 3.5, 0, Math.PI * 2);
          ctx.fillStyle = `${col}${Math.round(nodeAlpha * 0xcc).toString(16).padStart(2, "0")}`;
          if (inWave) {
            ctx.shadowColor = col;
            ctx.shadowBlur = 8;
          }
          ctx.fill();
          ctx.shadowBlur = 0;

          // Halo for active nodes
          if (inWave) {
            ctx.beginPath();
            ctx.arc(nx, ny, 9, 0, Math.PI * 2);
            ctx.strokeStyle = `${col}44`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Layer labels
      const labels = ["in", "h1", "h2", "h3", "out"];
      ctx.font = "8px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      for (let li = 0; li < layers.length; li++) {
        ctx.fillStyle = li === 0 ? `${C.flux}99` : li === layers.length - 1 ? `${C.gold}99` : `${C.iris}66`;
        ctx.fillText(labels[li], lx[li], H - 3);
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [accent, active]);

  return (
    <canvas
      ref={canvasRef}
      width={240}
      height={140}
      className="w-full h-full"
      aria-label="Animated neural decoder model"
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   OUTPUT VISUALISATIONS — one per task
───────────────────────────────────────────────────────────────────────────── */

/* Motor cursor output */
function MotorOutput({ active, accent }: { active: boolean; accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tRef      = useRef(0);
  // Deterministic target positions
  const targets = [
    { x: 0.75, y: 0.25 },
    { x: 0.25, y: 0.75 },
    { x: 0.80, y: 0.72 },
    { x: 0.15, y: 0.30 },
  ];
  const targetIdx = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cursorX = 0.5, cursorY = 0.5;
    let trailX: number[] = [], trailY: number[] = [];

    function draw() {
      if (!canvas || !ctx) return;
      tRef.current += 0.016;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.void950;
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = `${C.iris}15`;
      ctx.lineWidth = 0.5;
      for (let g = 0; g <= 4; g++) {
        const gx = (g / 4) * W, gy = (g / 4) * H;
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      if (active) {
        // Tuning curve overlay — cosine tuning (4 preferred directions)
        const prefDirs = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
        const cx0 = W / 2, cy0 = H / 2;
        prefDirs.forEach((pd, i) => {
          const r = 28 + i * 8;
          ctx.strokeStyle = `${accent}22`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2; a += 0.1) {
            const tuning = Math.max(0, Math.cos(a - pd));
            const rx = cx0 + Math.cos(a) * r * tuning * 0.9;
            const ry = cy0 + Math.sin(a) * r * tuning * 0.9;
            a === 0 ? ctx.moveTo(rx, ry) : ctx.lineTo(rx, ry);
          }
          ctx.stroke();
        });

        // Move cursor toward current target
        const tgt = targets[targetIdx.current % targets.length];
        const tx = tgt.x * W, ty = tgt.y * H;
        const dx = tx - cursorX * W, dy = ty - cursorY * H;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 6) {
          targetIdx.current = (targetIdx.current + 1) % targets.length;
        }
        cursorX += (dx / Math.max(dist, 1)) * 1.4 / W;
        cursorY += (dy / Math.max(dist, 1)) * 1.4 / H;

        trailX.push(cursorX); trailY.push(cursorY);
        if (trailX.length > 40) { trailX.shift(); trailY.shift(); }

        // Target circle
        ctx.beginPath();
        ctx.arc(tx, ty, 14, 0, Math.PI * 2);
        ctx.strokeStyle = `${accent}66`; ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(tx, ty, 5, 0, Math.PI * 2);
        ctx.fillStyle = `${accent}aa`; ctx.fill();

        // Trail
        if (trailX.length > 2) {
          ctx.beginPath();
          ctx.moveTo(trailX[0] * W, trailY[0] * H);
          for (let i = 1; i < trailX.length; i++) {
            ctx.lineTo(trailX[i] * W, trailY[i] * H);
          }
          ctx.strokeStyle = `${accent}55`; ctx.lineWidth = 1.5; ctx.stroke();
        }

        // Cursor
        ctx.beginPath();
        ctx.arc(cursorX * W, cursorY * H, 7, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.shadowColor = accent; ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Labels
      ctx.font = "9px JetBrains Mono, monospace";
      ctx.fillStyle = `${accent}88`;
      ctx.textAlign = "left";
      ctx.fillText("motor cursor", 4, 12);
      if (active) {
        ctx.textAlign = "right";
        ctx.fillStyle = `${accent}66`;
        ctx.fillText("tuning curves shown", W - 4, 12);
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, accent]);

  return (
    <canvas ref={canvasRef} width={240} height={150}
      className="w-full h-full" aria-label="Motor cursor output visualization" />
  );
}

/* Handwriting output — letters appearing one by one */
const HW_TEXT = "Hello world this is my brain";

function HandwritingOutput({ active, accent }: { active: boolean; accent: string }) {
  const [chars, setChars] = useState(0);
  const iRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (active) {
      setChars(0);
      iRef.current = setInterval(() => {
        setChars(c => {
          if (c >= HW_TEXT.length) {
            clearInterval(iRef.current!);
            setTimeout(() => setChars(0), 1600);
            return c;
          }
          return c + 1;
        });
      }, 680); // ~90 chars/min → 1 char per 667ms
    } else {
      if (iRef.current) clearInterval(iRef.current);
      setChars(0);
    }
    return () => { if (iRef.current) clearInterval(iRef.current); };
  }, [active]);

  return (
    <div
      className="w-full h-full flex flex-col justify-between p-3 rounded-lg"
      style={{ background: C.void950, minHeight: 150 }}
    >
      {/* Speed badge */}
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-[0.6rem] tracking-widest uppercase"
          style={{ color: `${accent}88` }}>imagined handwriting → text</span>
        <span className="font-mono text-[0.62rem] rounded-full border px-2 py-0.5"
          style={{ borderColor: `${accent}40`, color: accent, background: `${accent}10` }}>
          ~90 chars/min
        </span>
      </div>
      {/* Typewritten text area */}
      <div
        className="font-mono text-sm leading-relaxed flex-1 flex items-center px-2 py-2 rounded"
        style={{
          border: `1px solid ${accent}22`,
          background: C.void900,
          color: active ? accent : `${accent}44`,
          minHeight: 64,
          wordBreak: "break-all",
          letterSpacing: "0.08em",
        }}
      >
        {active ? (
          <>
            <span style={{ color: accent }}>{HW_TEXT.slice(0, chars)}</span>
            {chars < HW_TEXT.length && (
              <span
                className="inline-block w-[2px] h-4 ml-[1px] rounded-sm"
                style={{ background: accent, animation: "qpulse 0.7s ease-in-out infinite" }}
              />
            )}
          </>
        ) : (
          <span style={{ color: `${accent}33` }}>{'_ _ _ _ _ _ _ _ _ _ _ _ _'}</span>
        )}
      </div>
      <div className="mt-1">
        <div className="h-1 rounded-full overflow-hidden" style={{ background: `${accent}18` }}>
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${active ? (chars / HW_TEXT.length) * 100 : 0}%`,
              background: `linear-gradient(90deg, ${accent}88, ${accent})`,
            }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="font-mono text-[0.56rem]" style={{ color: `${accent}55` }}>0%</span>
          <span className="font-mono text-[0.56rem]" style={{ color: `${accent}55` }}>100%</span>
        </div>
      </div>
    </div>
  );
}

/* Speech output — waveform + word tokens appearing */
const SPEECH_WORDS = ["The", "patient", "said", "\"I", "want", "water\""];

function SpeechOutput({ active, accent }: { active: boolean; accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tRef      = useRef(0);
  const [wordIdx, setWordIdx] = useState(-1);
  const iRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (active) {
      setWordIdx(-1);
      let w = -1;
      iRef.current = setInterval(() => {
        w++;
        setWordIdx(w);
        if (w >= SPEECH_WORDS.length - 1) {
          clearInterval(iRef.current!);
          setTimeout(() => setWordIdx(-1), 2000);
        }
      }, 460);
    } else {
      if (iRef.current) clearInterval(iRef.current);
      setWordIdx(-1);
    }
    return () => { if (iRef.current) clearInterval(iRef.current); };
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function draw() {
      if (!canvas || !ctx) return;
      tRef.current += 0.045;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.void950;
      ctx.fillRect(0, 0, W, H);

      // TTS waveform
      const mid = H / 2;
      ctx.beginPath();
      for (let x = 0; x < W; x++) {
        const t = tRef.current + x * 0.065;
        const amp = active
          ? (Math.sin(t * 2.1) * 0.4 + Math.sin(t * 5.3) * 0.2 + Math.sin(t * 11.7) * 0.08) * H * 0.35
          : (Math.sin(t * 0.5) * 0.05 + seededNoise(t, x) * 0.04 - 0.02) * H * 0.18;
        const y = mid - amp;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = active ? accent : `${accent}33`;
      ctx.lineWidth = active ? 1.8 : 0.8;
      if (active) { ctx.shadowColor = accent; ctx.shadowBlur = 6; }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Mirror
      ctx.beginPath();
      for (let x = 0; x < W; x++) {
        const t = tRef.current + x * 0.065;
        const amp = active
          ? (Math.sin(t * 2.1) * 0.4 + Math.sin(t * 5.3) * 0.2 + Math.sin(t * 11.7) * 0.08) * H * 0.35
          : 0;
        const y = mid + amp;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `${accent}44`; ctx.lineWidth = 0.8; ctx.stroke();

      // "TTS" label
      ctx.font = "9px JetBrains Mono, monospace";
      ctx.fillStyle = `${accent}77`; ctx.textAlign = "left";
      ctx.fillText("synthesised voice", 4, 12);

      // Speed
      if (active) {
        ctx.textAlign = "right";
        ctx.fillStyle = `${accent}66`;
        ctx.fillText("~78 wpm", W - 4, 12);
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, accent]);

  return (
    <div className="w-full h-full flex flex-col" style={{ minHeight: 150 }}>
      <canvas ref={canvasRef} width={240} height={88}
        className="w-full rounded-t-lg" aria-label="Speech synthesis waveform" />
      {/* Word tokens */}
      <div
        className="flex flex-wrap gap-1.5 px-3 py-2 rounded-b-lg flex-1"
        style={{ background: C.void900, border: `1px solid ${accent}18`, borderTop: "none" }}
      >
        {SPEECH_WORDS.map((w, i) => (
          <span
            key={i}
            className="px-2 py-0.5 rounded font-mono text-xs transition-all duration-200"
            style={{
              background: i <= wordIdx && active ? `${accent}22` : `${accent}08`,
              color: i <= wordIdx && active ? accent : `${accent}44`,
              border: `1px solid ${i <= wordIdx && active ? `${accent}44` : `${accent}14`}`,
              boxShadow: i === wordIdx && active ? `0 0 8px ${accent}44` : "none",
            }}
          >
            {w}
          </span>
        ))}
      </div>
    </div>
  );
}

/* Visual reconstruction — blurry block reconstruction explicitly labelled approximate */
function VisualOutput({ active, accent }: { active: boolean; accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tRef      = useRef(0);

  // Deterministic "viewed" image: a simple face-like pattern
  const viewedPx: { r: number; g: number; b: number }[] = Array.from({ length: 8 * 8 }, (_, i) => {
    const row = Math.floor(i / 8), col = i % 8;
    // Simple face shape: background, oval head, eyes, mouth
    const inHead = ((col - 3.5) ** 2) / 9 + ((row - 3.5) ** 2) / 12 < 1;
    const leftEye = row === 2 && col === 2;
    const rightEye = row === 2 && col === 5;
    const mouth = row === 5 && col >= 2 && col <= 5;
    if (leftEye || rightEye) return { r: 20, g: 20, b: 40 };
    if (mouth) return { r: 40, g: 20, b: 30 };
    if (inHead) return { r: 80, g: 90, b: 130 };
    return { r: 10, g: 12, b: 25 };
  });

  // Decoded: same grid, pixelated/blurred — computed deterministically
  const decodedPx: { r: number; g: number; b: number }[] = viewedPx.map((px, i) => {
    const noise = (seededNoise(i * 0.37 + 1, i) - 0.5) * 60;
    // Blur effect: average with neighbours (simulated deterministically)
    const row = Math.floor(i / 8), col = i % 8;
    let avgR = 0, avgG = 0, avgB = 0, cnt = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = row + dr, nc = col + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const ni = nr * 8 + nc;
          avgR += viewedPx[ni].r; avgG += viewedPx[ni].g; avgB += viewedPx[ni].b; cnt++;
        }
      }
    }
    return {
      r: Math.max(0, Math.min(255, avgR / cnt + noise * 0.6)),
      g: Math.max(0, Math.min(255, avgG / cnt + noise * 0.4)),
      b: Math.max(0, Math.min(255, avgB / cnt + noise * 0.5)),
    };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function draw() {
      if (!canvas || !ctx) return;
      tRef.current += 0.012;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.void950;
      ctx.fillRect(0, 0, W, H);

      const pw = 14, ph = 14; // pixel block size
      const gridW = 8 * pw, gridH = 8 * ph;

      // LEFT: "viewed" image
      const lx = W * 0.08, ly = (H - gridH) / 2;
      ctx.strokeStyle = `${C.flux}55`; ctx.lineWidth = 1;
      ctx.strokeRect(lx - 1, ly - 1, gridW + 2, gridH + 2);
      ctx.font = "8px JetBrains Mono, monospace";
      ctx.fillStyle = `${C.flux}99`; ctx.textAlign = "center";
      ctx.fillText("viewed", lx + gridW / 2, ly - 5);

      for (let i = 0; i < 64; i++) {
        const r = Math.floor(i / 8), c = i % 8;
        const { r: pr, g: pg, b: pb } = viewedPx[i];
        ctx.fillStyle = `rgb(${pr},${pg},${pb})`;
        ctx.fillRect(lx + c * pw, ly + r * ph, pw, ph);
      }

      // ARROW
      const ax = lx + gridW + 12;
      ctx.strokeStyle = active ? `${accent}88` : `${accent}33`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ax, H / 2);
      ctx.lineTo(ax + 22, H / 2);
      ctx.lineTo(ax + 17, H / 2 - 5);
      ctx.moveTo(ax + 22, H / 2);
      ctx.lineTo(ax + 17, H / 2 + 5);
      ctx.stroke();
      ctx.font = "7px JetBrains Mono, monospace";
      ctx.fillStyle = active ? `${accent}88` : `${accent}33`;
      ctx.textAlign = "center";
      ctx.fillText("decode", ax + 11, H / 2 - 8);

      // RIGHT: decoded (blurry)
      const rx = ax + 28, ry = ly;

      // Blend factor: if active, show partial decode; else very dark
      const blend = active ? Math.min(1, tRef.current * 0.08 % 1 + 0.5) : 0.08;

      // Gaussian blur pass (simulate by drawing with reduced alpha)
      ctx.filter = "blur(3px)";
      for (let i = 0; i < 64; i++) {
        const r = Math.floor(i / 8), c = i % 8;
        const { r: pr, g: pg, b: pb } = decodedPx[i];
        const alpha = Math.round(blend * 255);
        ctx.fillStyle = `rgba(${pr},${pg},${pb},${blend})`;
        ctx.fillRect(rx + c * pw, ry + r * ph, pw, ph);
      }
      ctx.filter = "none";

      // Decoded box border
      ctx.strokeStyle = active ? `${accent}77` : `${accent}22`;
      ctx.lineWidth = 1;
      ctx.strokeRect(rx - 1, ry - 1, gridW + 2, gridH + 2);
      ctx.font = "8px JetBrains Mono, monospace";
      ctx.fillStyle = active ? `${accent}99` : `${accent}44`;
      ctx.textAlign = "center";
      ctx.fillText("reconstruction", rx + gridW / 2, ry - 5);

      // APPROXIMATE watermark on decoded
      if (active) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.font = "bold 9px JetBrains Mono, monospace";
        ctx.fillStyle = C.plasm;
        ctx.textAlign = "center";
        ctx.translate(rx + gridW / 2, ry + gridH / 2);
        ctx.rotate(-Math.PI / 6);
        ctx.fillText("APPROXIMATE", 0, 0);
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, accent]);

  return (
    <div className="w-full flex flex-col" style={{ minHeight: 150 }}>
      <canvas ref={canvasRef} width={280} height={140}
        className="w-full rounded-t-lg" aria-label="Visual reconstruction output" />
      <div
        className="px-3 py-1.5 rounded-b-lg font-mono text-[0.6rem] leading-snug"
        style={{
          background: `${C.plasm}10`,
          border: `1px solid ${C.plasm}22`, borderTop: "none",
          color: `${C.plasm}cc`,
        }}
      >
        {active
          ? "Reconstruction is blurry and approximate — coarse category/scene, not fine detail"
          : "Activate to see reconstruction"}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   OUTPUT ROUTER
───────────────────────────────────────────────────────────────────────────── */
function TaskOutput({ task, active }: { task: DecodeTask; active: boolean }) {
  switch (task.id) {
    case "motor":       return <MotorOutput       active={active} accent={task.accent} />;
    case "handwriting": return <HandwritingOutput active={active} accent={task.accent} />;
    case "speech":      return <SpeechOutput      active={active} accent={task.accent} />;
    case "visual":      return <VisualOutput      active={active} accent={task.accent} />;
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────────────────────── */
export default function NeuralDecoderLab() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const [selectedTask, setSelectedTask] = useState<number>(0);
  const [isRunning,    setIsRunning]    = useState(false);
  const [animPhase,    setAnimPhase]    = useState(0);
  const rafRef = useRef<number>(0);
  const tRef   = useRef(0);

  const task = TASKS[selectedTask];

  // Auto-start when task changes
  useEffect(() => {
    setIsRunning(true);
  }, [selectedTask]);

  // Animate phase
  useEffect(() => {
    if (!isRunning) return;
    function tick() {
      tRef.current += 0.008;
      setAnimPhase(tRef.current % 1);
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isRunning]);

  const handleToggle = useCallback(() => {
    setIsRunning(r => !r);
  }, []);

  return (
    <div className="w-full flex flex-col gap-10">

      {/* ── Section header ── */}
      <div className="flex flex-col gap-3">
        <div className="label-mono" style={{ color: C.iris }}>
          {L("System 03 · Neural Decoding & Digital Thought", "系统三 · 神经解码与数字思维")}
        </div>
        <h2 className={`display text-3xl md:text-4xl leading-tight spark-text ${lang === "zh" ? "zh" : ""}`}>
          {L("Neural Decoder Lab", "神经解码实验室")}
        </h2>
        <p
          className={`text-sm leading-relaxed max-w-2xl ${lang === "zh" ? "zh" : ""}`}
          style={{
            color: C.ink300,
            fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
          }}
        >
          {L(
            "A decoder is a statistical model trained to map raw neural activity onto what a person intends. It learns one person's neural dialect — the particular pattern in which their motor cortex, speech cortex, or visual cortex encodes a specific intention. Choose a task to watch the decode happen.",
            "解码器是一种统计模型，经训练后能将原始神经活动映射到个人意图。它学习的是某一特定人的神经「方言」——他们的运动皮层、语音皮层或视觉皮层编码特定意图的独特模式。选择一项任务，观察解码过程。"
          )}
        </p>
      </div>

      <div className="h-px rule-flux opacity-40 rounded-full" />

      {/* ── TASK SELECTOR ── */}
      <div className="flex flex-col gap-4">
        <div className="label-mono" style={{ color: C.flux }}>
          {L("Decode Task", "解码任务")}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TASKS.map((t, i) => (
            <button
              key={t.id}
              onClick={() => { setSelectedTask(i); setIsRunning(true); }}
              className="flex flex-col items-start gap-2 rounded-xl border p-3 transition-all duration-200 text-left focus:outline-none"
              style={{
                borderColor: selectedTask === i ? t.accent : `${t.accent}22`,
                background: selectedTask === i ? `${t.accent}10` : "transparent",
                boxShadow: selectedTask === i
                  ? `0 0 24px -8px ${t.accent}66, inset 0 0 14px -6px ${t.accent}18`
                  : undefined,
              }}
              aria-pressed={selectedTask === i}
            >
              <div
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  backgroundColor: selectedTask === i ? t.accent : `${t.accent}44`,
                  boxShadow: selectedTask === i ? `0 0 8px ${t.accent}` : "none",
                }}
              />
              <span
                className={`font-mono text-[0.68rem] font-bold leading-tight ${lang === "zh" ? "zh" : ""}`}
                style={{ color: selectedTask === i ? t.accent : `${t.accent}88` }}
              >
                {t.label[lang]}
              </span>
              <div
                className="h-0.5 w-full rounded-full transition-all duration-300"
                style={{
                  background: selectedTask === i
                    ? `linear-gradient(90deg, transparent, ${t.accent}, transparent)`
                    : `${t.accent}20`,
                }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* ── MAIN DECODER PIPELINE ── */}
      <div
        className="panel rounded-2xl border overflow-hidden transition-all duration-500"
        style={{
          borderColor: `${task.accent}30`,
          boxShadow: `0 0 48px -20px ${task.accent}44`,
        }}
      >
        {/* Header bar */}
        <div
          className="flex items-center justify-between px-5 py-3 border-b"
          style={{ borderColor: `${task.accent}20`, background: `${task.accent}08` }}
        >
          <div className="flex items-center gap-3">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: isRunning ? task.accent : `${task.accent}44`,
                boxShadow: isRunning ? `0 0 8px ${task.accent}` : "none",
                animation: isRunning ? "qpulse 1.8s ease-in-out infinite" : "none",
              }}
            />
            <span
              className={`display text-base font-bold ${lang === "zh" ? "zh" : ""}`}
              style={{ color: task.accent }}
            >
              {task.label[lang]}
            </span>
          </div>
          <button
            onClick={handleToggle}
            className="flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[0.65rem] tracking-widest uppercase transition-all hover:opacity-90"
            style={{
              borderColor: `${task.accent}40`,
              color: isRunning ? task.accent : C.ink500,
              background: isRunning ? `${task.accent}15` : "transparent",
            }}
          >
            {isRunning
              ? L("⏸ Pause decode", "⏸ 暂停解码")
              : L("▶ Run decode", "▶ 运行解码")}
          </button>
        </div>

        {/* Three-column pipeline: Neural Input → Model → Output */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 divide-y md:divide-y-0 md:divide-x"
          style={{ ["--tw-divide-color" as string]: `${task.accent}15` } as React.CSSProperties}>

          {/* ── COL 1: Neural Input ── */}
          <div className="flex flex-col gap-3 p-4">
            <div className="flex items-center gap-2">
              <span className="label-mono" style={{ color: C.flux }}>
                {L("Neural Input", "神经输入")}
              </span>
              <span className="font-mono text-[0.56rem] rounded-full px-2 py-0.5 border"
                style={{ borderColor: `${C.flux}30`, color: `${C.flux}88`, background: `${C.flux}0a` }}>
                {task.channels} {L("channels", "通道")}
              </span>
            </div>

            {/* Raster */}
            <div
              className="rounded-lg overflow-hidden"
              style={{
                background: C.void950,
                border: `1px solid ${C.flux}18`,
                height: Math.max(100, task.channels * 10),
                boxShadow: isRunning ? `inset 0 0 18px -8px ${C.flux}22` : undefined,
              }}
            >
              <RasterCanvas
                channels={task.channels}
                accent={C.flux}
                animPhase={animPhase}
                active={isRunning}
              />
            </div>

            {/* Source info */}
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[0.58rem] tracking-widest uppercase"
                style={{ color: `${C.flux}77` }}>
                {L("Source", "来源")}
              </span>
              <p className={`text-[0.7rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
                style={{ color: C.ink300 }}>
                {task.source[lang]}
              </p>
              <span className="font-mono text-[0.58rem] tracking-widest uppercase mt-1"
                style={{ color: `${C.flux}77` }}>
                {L("Recorded Region", "记录区域")}
              </span>
              <p className={`text-[0.7rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
                style={{ color: C.ink500 }}>
                {task.region[lang]}
              </p>
            </div>
          </div>

          {/* ── COL 2: Decoder Model ── */}
          <div className="flex flex-col gap-3 p-4">
            <div className="flex items-center gap-2">
              <span className="label-mono" style={{ color: C.iris }}>
                {L("Decoder Model", "解码模型")}
              </span>
            </div>

            {/* Neural net canvas */}
            <div
              className="rounded-lg overflow-hidden"
              style={{
                background: C.void950,
                border: `1px solid ${C.iris}18`,
                height: 140,
                boxShadow: isRunning ? `inset 0 0 18px -8px ${C.iris}22` : undefined,
              }}
            >
              <ModelCanvas accent={C.iris} active={isRunning} />
            </div>

            {/* Decoder description */}
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[0.58rem] tracking-widest uppercase"
                style={{ color: `${C.iris}77` }}>
                {L("Architecture", "架构")}
              </span>
              <p className={`text-[0.7rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
                style={{ color: C.ink300 }}>
                {task.decoder[lang]}
              </p>
            </div>

            {/* Tuning curve note for motor */}
            {task.id === "motor" && (
              <div
                className="rounded-lg p-2.5 flex flex-col gap-1"
                style={{ background: `${C.flux}0a`, border: `1px solid ${C.flux}18` }}
              >
                <span className="font-mono text-[0.58rem] tracking-widest uppercase"
                  style={{ color: `${C.flux}77` }}>
                  {L("Population Vector", "种群向量")}
                </span>
                <p className={`text-[0.65rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
                  style={{ color: C.ink500 }}>
                  {L(
                    "Each M1 neuron has a preferred direction — fires most for one movement direction. The population vector sums these preferred vectors weighted by each neuron's firing rate.",
                    "每个M1神经元都有偏好方向——对某一运动方向的响应最强。种群向量将这些偏好向量按各神经元放电率加权求和。"
                  )}
                </p>
              </div>
            )}
          </div>

          {/* ── COL 3: Decoded Output ── */}
          <div className="flex flex-col gap-3 p-4">
            <div className="flex items-center gap-2">
              <span className="label-mono" style={{ color: C.gold }}>
                {L("Decoded Output", "解码输出")}
              </span>
              {/* Speed badge */}
              <span className="font-mono text-[0.56rem] rounded-full px-2 py-0.5 border"
                style={{ borderColor: `${task.accent}30`, color: task.accent, background: `${task.accent}0a` }}>
                {task.id === "handwriting" ? "~90 ch/min"
                  : task.id === "speech" ? "~78 wpm"
                  : task.id === "motor" ? "3–5 bit/s"
                  : "offline"}
              </span>
            </div>

            {/* Output visualisation */}
            <div
              className="rounded-lg overflow-hidden"
              style={{
                background: C.void950,
                border: `1px solid ${task.accent}18`,
                boxShadow: isRunning ? `inset 0 0 18px -8px ${task.accent}18` : undefined,
              }}
            >
              <TaskOutput task={task} active={isRunning} />
            </div>

            {/* Output description */}
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[0.58rem] tracking-widest uppercase"
                style={{ color: `${task.accent}77` }}>
                {L("What comes out", "输出内容")}
              </span>
              <p className={`text-[0.7rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
                style={{ color: C.ink300 }}>
                {task.output[lang]}
              </p>
            </div>

            {/* Benchmark */}
            <div
              className="rounded-lg px-3 py-2"
              style={{ background: `${task.accent}0a`, border: `1px solid ${task.accent}18` }}
            >
              <span className="font-mono text-[0.56rem] tracking-widest uppercase block mb-0.5"
                style={{ color: `${task.accent}66` }}>
                {L("Benchmark", "性能基准")}
              </span>
              <p className={`text-[0.65rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
                style={{ color: C.ink500 }}>
                {task.speed[lang]}
              </p>
            </div>
          </div>
        </div>

        {/* Arrow connectors between columns (desktop) */}
        <div className="hidden md:flex items-center justify-around px-4 pb-3 pt-0 pointer-events-none"
          style={{ marginTop: -8 }}>
          {[0, 1].map(i => (
            <svg key={i} width="36" height="20" viewBox="0 0 36 20" fill="none" aria-hidden="true"
              style={{ opacity: isRunning ? 1 : 0.3 }}>
              <path d="M2 10 H28 M22 4 L28 10 L22 16"
                stroke={i === 0 ? C.iris : task.accent}
                strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              {isRunning && (
                <circle r="3" fill={i === 0 ? C.iris : task.accent} opacity="0.7">
                  <animateMotion dur={`${1.2 + i * 0.3}s`} repeatCount="indefinite"
                    path="M2 10 H28" />
                </circle>
              )}
            </svg>
          ))}
        </div>

        {/* Source reference footer */}
        <div className="px-5 py-2.5 border-t flex items-center gap-2 flex-wrap"
          style={{ borderColor: `${task.accent}15`, background: `${task.accent}05` }}>
          <span className="font-mono text-[0.58rem] tracking-widest uppercase"
            style={{ color: `${task.accent}55` }}>
            {L("Source", "来源")}
          </span>
          <span className={`font-mono text-[0.62rem] ${lang === "zh" ? "zh" : ""}`}
            style={{ color: `${task.accent}88` }}>
            {task.ref[lang]}
          </span>
        </div>
      </div>

      {/* ── COMMON PATTERN EXPLAINER ── */}
      <div className="flex flex-col gap-4">
        <div className="label-mono" style={{ color: C.axon }}>
          {L("The Common Pattern", "共同模式")}
        </div>
        <div
          className="panel rounded-xl p-5 border"
          style={{ borderColor: `${C.axon}25` }}
        >
          {/* Pipeline steps */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-0 justify-between mb-4">
            {[
              { label: L("Neural Activity", "神经活动"), sub: L("spike rates / LFP / gamma", "放电率/局部场电位/伽马"), col: C.flux },
              { label: L("Feature Vector", "特征向量"), sub: L("firing rates of N channels", "N通道放电率"), col: C.axon },
              { label: L("Statistical Model", "统计模型"), sub: L("trained on this person's data", "针对此人数据训练"), col: C.iris },
              { label: L("Intention / Output", "意图/输出"), sub: L("cursor · text · speech · image", "光标·文字·语音·图像"), col: C.gold },
            ].map((step, i, arr) => (
              <div key={i} className="flex sm:flex-col items-center gap-2 sm:gap-1 flex-1">
                <div
                  className="rounded-lg px-3 py-2 text-center min-w-[80px]"
                  style={{ background: `${step.col}10`, border: `1px solid ${step.col}30` }}
                >
                  <div className={`font-mono text-[0.65rem] font-bold ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: step.col }}>
                    {step.label}
                  </div>
                  <div className={`font-mono text-[0.55rem] mt-0.5 ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: `${step.col}88` }}>
                    {step.sub}
                  </div>
                </div>
                {i < arr.length - 1 && (
                  <>
                    <svg className="hidden sm:block flex-shrink-0" width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden>
                      <path d="M1 7 H14 M10 3 L14 7 L10 11" stroke={step.col}
                        strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <svg className="sm:hidden flex-shrink-0" width="14" height="20" viewBox="0 0 14 20" fill="none" aria-hidden>
                      <path d="M7 1 V14 M3 10 L7 14 L11 10" stroke={step.col}
                        strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </>
                )}
              </div>
            ))}
          </div>
          <p className={`text-[0.75rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
            style={{
              color: C.ink500,
              fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
            }}>
            {L(
              "Every decoder follows the same structure: record population activity from an electrode array, reduce it to a feature vector, pass through a statistical model whose weights were learned from this individual's brain, and read out the inferred intention. The decoder is not a general brain reader — it speaks one neural dialect, tuned over hours of calibration, and must be recalibrated as neurons drift.",
              "每个解码器都遵循相同的结构：从电极阵列记录神经元群体活动，将其压缩为特征向量，传入一个根据该个体大脑数据学习了权重的统计模型，读出推断的意图。解码器并非通用读脑器——它只说一种神经「方言」，经过数小时校准后调整完毕，并随神经元漂移需要重新校准。"
            )}
          </p>
        </div>
      </div>

      {/* ── CAVEATS PANEL ── */}
      <div className="flex flex-col gap-4">
        <div className="label-mono" style={{ color: C.plasm }}>
          {L("What Decoders Cannot Do — Honest Limits", "解码器的局限——诚实的边界")}
        </div>
        <div
          className="panel-plasm panel rounded-xl border overflow-hidden"
          style={{ borderColor: `${C.plasm}25` }}
        >
          {/* Caveat header */}
          <div
            className="px-5 py-3 border-b"
            style={{
              borderColor: `${C.plasm}18`,
              background: `${C.plasm}08`,
            }}
          >
            <p className={`text-sm leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{
                color: C.ink300,
                fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
              }}>
              {L(
                "\"Mind reading\" is the wrong metaphor. A BCI decoder is a translator of one person's neural dialect of what they are actively trying to express — not a window into private thought.",
                "「读心术」是一个错误的比喻。BCI解码器是某一个人正在主动表达的神经「方言」的翻译者——而非进入私密思想的窗口。"
              )}
            </p>
          </div>

          {/* Caveats grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-plasm/10"
            style={{ "--tw-divide-opacity": "0.1" } as React.CSSProperties}>
            {[
              {
                title: { en: "Person-specific", zh: "因人而异" },
                body: {
                  en: "Each decoder is trained on one person's neural data. Calibration data (~hours) is required before it works. There is no universal brain code.",
                  zh: "每个解码器针对单个人的神经数据训练。工作前需要数小时校准数据采集。不存在通用脑码。",
                },
              },
              {
                title: { en: "Drifts over time", zh: "随时间漂移" },
                body: {
                  en: "Signal quality changes over hours to months as neurons move relative to electrodes (invasive) or as brain state shifts. Regular recalibration is required.",
                  zh: "随着神经元相对于电极的移动（侵入式）或大脑状态变化，信号质量在数小时至数月内发生变化，需定期重新校准。",
                },
              },
              {
                title: { en: "Intention to act, not inner speech", zh: "读取动作意图，非内心独白" },
                body: {
                  en: "Speech BCIs decode the speech-motor cortex — the attempt to produce speech. They do not read passive inner monologue or involuntary thoughts.",
                  zh: "语音BCI解码语音运动皮层——即产生语音的尝试行为。它们不读取被动的内心独白或非自愿的思维。",
                },
              },
              {
                title: { en: "Trained categories only", zh: "仅限训练类别" },
                body: {
                  en: "Visual reconstruction models can only reconstruct images statistically similar to their training set. They cannot reconstruct an arbitrary or novel imagined scene.",
                  zh: "视觉重建模型只能重建与训练集统计相似的图像，无法重建任意或全新的想象场景。",
                },
              },
            ].map(({ title, body }) => (
              <div key={title.en} className="p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: C.plasm, boxShadow: `0 0 6px ${C.plasm}88` }}
                  />
                  <span className={`font-mono text-[0.68rem] font-bold ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: C.plasm }}>
                    {title[lang]}
                  </span>
                </div>
                <p className={`text-[0.71rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
                  style={{
                    color: C.ink500,
                    fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
                  }}>
                  {body[lang]}
                </p>
              </div>
            ))}
          </div>

          {/* Per-task limitation */}
          <div
            className="px-5 py-3 border-t"
            style={{ borderColor: `${C.plasm}18`, background: `${C.plasm}05` }}
          >
            <span className="font-mono text-[0.58rem] tracking-widest uppercase block mb-1.5"
              style={{ color: `${C.plasm}66` }}>
              {L(`${task.label.en} — specific limit`, `${task.label.zh} — 特定局限`)}
            </span>
            <p className={`text-[0.7rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
              style={{ color: `${C.plasm}cc` }}>
              {task.limitation[lang]}
            </p>
          </div>
        </div>
      </div>

      {/* ── Closing ── */}
      <div
        className={`rounded-xl border px-5 py-4 text-sm leading-relaxed ${lang === "zh" ? "zh" : ""}`}
        style={{
          borderColor: `${C.iris}18`,
          background: `${C.iris}04`,
          fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
          color: C.ink500,
        }}
      >
        {L(
          "The decoder is not a reader of minds — it is a reader of a mind trying to act. That narrow distinction is everything. It means BCIs restore lost agency; they do not expose private thought. The translation only works when the brain intends to speak.",
          "解码器不是读心者——而是读取一颗正在试图行动的心智的器械。这微小的区别，意义重大。它意味着BCI是在恢复失去的行动能力，而非暴露私密思想。这种翻译只在大脑意图表达时才起作用。"
        )}
      </div>
    </div>
  );
}
