"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useLang, T } from "./lang";
import type { Bi } from "./lang";

/* ══════════════════════════════════════════════════════════════════
   RecursiveBCIEngine — The Recursive Cognition-Escape Engine
   System 10 closer: steps through 10 epochs of intelligence
   escaping the isolated biological brain. Each epoch lowers the
   cost of moving thought between minds. The final two epochs are
   speculative and rendered in amber/rose.
══════════════════════════════════════════════════════════════════ */

/* ── palette (raw hex for canvas / SVG) ── */
const HEX = {
  flux:    "#3ad0ff",
  flux4:   "#8fe3ff",
  iris:    "#9b6cff",
  iris4:   "#c4abff",
  axon:    "#2dd4bf",
  gold:    "#f5c24d",
  gold4:   "#ffd97a",
  plasm:   "#ff5d8f",
  plasm4:  "#ff93b6",
  void9:   "#080c1e",
  void8:   "#0d1430",
  void7:   "#141d44",
  ink3:    "#b0b5d8",
  ink5:    "#767ba2",
} as const;

/* ── epoch definitions ── */
interface Epoch {
  id: string;
  num: number;
  era: Bi;
  name: Bi;
  externalised: Bi; // what left the skull
  leap: Bi;         // the enabling leap
  speculative?: true;
}

const EPOCHS: Epoch[] = [
  {
    id: "isolated",
    num: 1,
    era: { en: "Deep prehistory", zh: "远古" },
    name: { en: "The Isolated Brain", zh: "孤立的大脑" },
    externalised: { en: "Nothing — cognition is trapped in one skull", zh: "无——认知被囚禁在一颗颅骨之内" },
    leap: { en: "The baseline: a mind sealed inside biology, alone", zh: "起点：一个被密封于生物体内的孤立心灵" },
  },
  {
    id: "speech",
    num: 2,
    era: { en: "c. 300,000 BCE", zh: "约 30 万年前" },
    name: { en: "Speech", zh: "言语" },
    externalised: { en: "Thought — it leaves one head and enters another", zh: "思想——它离开一颗头颅，进入另一颗" },
    leap: { en: "Cost of moving thought: one spoken moment, one willing ear", zh: "转移思想的代价：一个说出口的瞬间，一只愿意倾听的耳朵" },
  },
  {
    id: "writing",
    num: 3,
    era: { en: "c. 3,200 BCE", zh: "约公元前 3200 年" },
    name: { en: "Writing", zh: "文字" },
    externalised: { en: "Memory — thought outlives the speaker; the first external hard drive", zh: "记忆——思想比说话者活得更久；第一块外置硬盘" },
    leap: { en: "Decoupled thought from its author; time no longer erases it", zh: "把思想与其作者解耦；时间不再将其抹去" },
  },
  {
    id: "printing",
    num: 4,
    era: { en: "c. 1440 CE", zh: "约 1440 年" },
    name: { en: "Printing", zh: "印刷" },
    externalised: { en: "Copying cost — one mind's insight becomes ten thousand copies", zh: "复制的代价——一个心灵的洞见，变成一万份副本" },
    leap: { en: "Mass shared mind: same words read by millions simultaneously", zh: "大规模共享的心灵：同一段文字被数百万人同时阅读" },
  },
  {
    id: "telecom",
    num: 5,
    era: { en: "1840s – 1960s", zh: "1840 年代至 1960 年代" },
    name: { en: "Telecommunications", zh: "电信" },
    externalised: { en: "Distance — thought now travels at the speed of light", zh: "距离——思想现在以光速传播" },
    leap: { en: "Geography dissolves; the planet becomes a single room", zh: "地理消融；整个星球成为一个单一的房间" },
  },
  {
    id: "internet",
    num: 6,
    era: { en: "1990s –", zh: "1990 年代至今" },
    name: { en: "The Internet", zh: "互联网" },
    externalised: { en: "Recall — thought pooled into a planetary external memory", zh: "回忆——思想汇入一个行星级的外部记忆库" },
    leap: { en: "Lookup cost approaches zero; the library lives inside every palm", zh: "检索代价趋近于零；图书馆住在每一个掌心" },
  },
  {
    id: "ai",
    num: 7,
    era: { en: "2020s –", zh: "2020 年代至今" },
    name: { en: "AI Augmentation", zh: "AI 增强" },
    externalised: { en: "Reasoning — an external lobe that can think, draft and decide", zh: "推理——一片可以思考、起草、决策的外部脑叶" },
    leap: { en: "The copilot arrives: cognition gains a partner that never sleeps", zh: "副驾驾到：认知获得了一个永不入睡的伙伴" },
  },
  {
    id: "neural",
    num: 8,
    era: { en: "2010s – present frontier", zh: "2010 年代至今日前沿" },
    name: { en: "The Neural Interface", zh: "神经接口" },
    externalised: { en: "The bottleneck itself — the gap between mind and outside narrows", zh: "瓶颈本身——心灵与外界之间的间隙开始收窄" },
    leap: { en: "Today: restoring lost function. Frontier: dissolving the bandwidth ceiling", zh: "今日：复原失去的功能。前沿：消解带宽的天花板" },
  },
  {
    id: "networked",
    num: 9,
    era: { en: "Speculative — near future", zh: "推测性——近未来" },
    name: { en: "Networked Minds", zh: "网络化的心灵" },
    externalised: { en: "Isolation — direct mind-to-mind; collective cognition without translation", zh: "孤立——直接的心灵对心灵；无需翻译的集体认知" },
    leap: { en: "The seam between my thought and yours begins to blur ⚠ speculative", zh: "我的思想与你的思想之间的那道缝，开始模糊 ⚠ 推测性" },
    speculative: true,
  },
  {
    id: "substrate",
    num: 10,
    era: { en: "Speculative — open horizon", zh: "推测性——开放的地平线" },
    name: { en: "Cognitive Infrastructure", zh: "认知基础设施" },
    externalised: { en: "The self — intelligence as a shared planetary substrate", zh: "自我——智能作为共享的行星级基底" },
    leap: { en: "The open question: is what emerges still us, or a successor wearing our memories? ⚠ speculative", zh: "那个悬而未决的问题：浮现之物，是否仍是我们——还是披着我们记忆的继任者？⚠ 推测性" },
    speculative: true,
  },
];

/* ── engine states keyed on epoch index ── */
interface EngineState { min: number; title: Bi; body: Bi; }
const ENGINE_STATES: EngineState[] = [
  {
    min: 0,
    title: { en: "The sealed mind", zh: "封印的心灵" },
    body: {
      en: "Cognition lives entirely inside one skull. No thought has yet escaped. Intelligence is profound but invisible, locked in biology, unreachable to any other.",
      zh: "认知完全活在一颗颅骨之内。没有一个思想尚已逃脱。智能深邃，却不可见，被生物体锁住，任何他者都无从触及。",
    },
  },
  {
    min: 0.15,
    title: { en: "Thought crosses the gap", zh: "思想跨越间隙" },
    body: {
      en: "Speech and writing have begun the escape. Thought can now outlive its author and travel between minds — slowly, lossily, but really. External memory is born.",
      zh: "言语与文字已开始那场逃脱。思想现在可以比其作者活得更久，并在心灵之间旅行——缓慢、有损，却是真实的。外部记忆就此诞生。",
    },
  },
  {
    min: 0.35,
    title: { en: "Speed and scale", zh: "速度与规模" },
    body: {
      en: "Printing and telecommunications collapse distance and copying cost. Ideas spread at civilisation scale. The planet grows a shared memory and a shared now.",
      zh: "印刷与电信折叠了距离与复制的代价。理念以文明的规模传播。这颗星球长出了共享的记忆，与共享的当下。",
    },
  },
  {
    min: 0.55,
    title: { en: "The external lobe", zh: "外部脑叶" },
    body: {
      en: "The internet pools memory; AI adds reasoning. Human cognition has acquired a partner that never forgets, never tires, and can draft a thought faster than it can be spoken.",
      zh: "互联网将记忆汇成一池；AI 又添上推理。人类认知获得了一个从不遗忘、从不疲倦、起草思想快过言语的伙伴。",
    },
  },
  {
    min: 0.75,
    title: { en: "The bottleneck narrows", zh: "瓶颈收窄" },
    body: {
      en: "The neural interface begins dissolving the last barrier — the skull itself. Intention moves between biology and machine without fingers or voice. The body's bandwidth expands.",
      zh: "神经接口开始消解最后那道屏障——颅骨本身。意图不借助手指或声音，便在生物体与机器之间流动。身体的带宽扩展了。",
    },
  },
  {
    min: 0.90,
    title: { en: "The open question", zh: "那个悬而未决的问题" },
    body: {
      en: "Networked minds and cognitive infrastructure are speculation — but the arc is clear. Intelligence has been escaping the isolated brain for three hundred thousand years. The question is no longer whether — it is whether the self survives the exit.",
      zh: "网络化的心灵与认知基础设施，皆属推测——但那道弧线是清晰的。智能已用了三十万年逃离那座孤立的大脑。问题不再是『是否』——而是『自我，能否在这场出走中幸存』。",
    },
  },
];

/* ── canvas dimensions ── */
const W = 440;
const H = 340;

/* deterministic seeded noise for axon fibres */
function seededNoise(x: number, seed: number): number {
  const s = Math.sin(x * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/* draw the bandwidth arc visualisation on a canvas element */
function drawArc(
  ctx: CanvasRenderingContext2D,
  epochIdx: number,   // 0–9
  progress: number,   // 0..1 within the current epoch
  tick: number,       // monotonic integer for animation phase
): void {
  const n = EPOCHS.length; // 10
  const filled = epochIdx + progress; // 0..10
  const frac = filled / n;
  const specStart = 8; // epoch index where speculative begins

  ctx.clearRect(0, 0, W, H);

  /* ── background micro-grid ── */
  ctx.strokeStyle = "rgba(58,208,255,0.04)";
  ctx.lineWidth = 0.5;
  for (let x = 0; x < W; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  /* ── bandwidth fill bands (one per epoch, bottom-up) ── */
  const leftPad = 48;
  const rightPad = 16;
  const topPad = 18;
  const botPad = 38;
  const bw = W - leftPad - rightPad;
  const bh = H - topPad - botPad;

  for (let i = 0; i < n; i++) {
    const isSpec = i >= specStart;
    const bandH = bh / n;
    const by = topPad + (n - 1 - i) * bandH;
    // how much of this band is filled
    let fill = 0;
    if (i < epochIdx) fill = 1;
    else if (i === epochIdx) fill = progress;

    if (fill <= 0) continue;

    const col = isSpec
      ? i === 9
        ? HEX.plasm
        : HEX.gold
      : i < 2
      ? HEX.flux
      : i < 5
      ? HEX.axon
      : HEX.iris;

    const hex = col;
    // gradient left→right fading
    const grad = ctx.createLinearGradient(leftPad, 0, leftPad + bw * fill, 0);
    grad.addColorStop(0, hex + "55");
    grad.addColorStop(0.6, hex + "cc");
    grad.addColorStop(1, hex + "ff");
    ctx.fillStyle = grad;
    ctx.fillRect(leftPad, by + 2, bw * fill, bandH - 4);

    // leading edge glow
    if (i === epochIdx && fill > 0.02) {
      const ex = leftPad + bw * fill;
      const eglow = ctx.createLinearGradient(ex - 18, 0, ex + 6, 0);
      eglow.addColorStop(0, hex + "00");
      eglow.addColorStop(1, hex + "ff");
      ctx.fillStyle = eglow;
      ctx.fillRect(ex - 18, by + 2, 24, bandH - 4);
    }

    // flowing dashes for active epoch
    if (i === epochIdx && fill > 0.05) {
      const phase = (tick * 0.4) % 26;
      ctx.setLineDash([5, 8]);
      ctx.lineDashOffset = -phase;
      ctx.strokeStyle = hex + "88";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(leftPad, by + bandH / 2);
      ctx.lineTo(leftPad + bw * fill, by + bandH / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  /* ── y-axis epoch labels ── */
  ctx.font = "10px 'JetBrains Mono', monospace";
  ctx.textAlign = "right";
  for (let i = 0; i < n; i++) {
    const bandH = bh / n;
    const cy = topPad + (n - 1 - i) * bandH + bandH / 2 + 3.5;
    const active = i <= epochIdx;
    ctx.fillStyle = active
      ? i >= specStart
        ? i === 9 ? HEX.plasm4 : HEX.gold4
        : HEX.flux4
      : HEX.ink5;
    ctx.fillText(`${i + 1}`, leftPad - 6, cy);
  }

  /* ── x-axis label ── */
  ctx.textAlign = "left";
  ctx.fillStyle = HEX.ink5;
  ctx.font = "9px 'JetBrains Mono', monospace";
  ctx.fillText("BANDWIDTH →", leftPad, H - 10);

  /* ── top label ── */
  ctx.textAlign = "center";
  ctx.fillStyle = HEX.flux4 + "aa";
  ctx.font = "9px 'JetBrains Mono', monospace";
  ctx.fillText("COGNITION ESCAPE ARC", W / 2, 11);

  /* ── animated neural sparks on the active band ── */
  if (epochIdx < n) {
    const isSpec = epochIdx >= specStart;
    const sparkcol = isSpec ? (epochIdx === 9 ? HEX.plasm : HEX.gold) : HEX.flux;
    const bandH = bh / n;
    const by = topPad + (n - 1 - epochIdx) * bandH;
    const maxX = leftPad + bw * Math.max(0.05, progress);
    for (let s = 0; s < 5; s++) {
      const t = (tick + s * 7) % 60;
      const sx = leftPad + (t / 60) * (maxX - leftPad);
      const sy = by + bandH / 2 + (seededNoise(s, tick * 0.01) - 0.5) * (bandH * 0.55);
      const r = 1.4 + seededNoise(s + 3, tick * 0.02) * 2;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = sparkcol + "cc";
      ctx.fill();
    }
  }

  /* ── speculative zone marker ── */
  const specBandTop = topPad + (n - 1 - (specStart - 1)) * (bh / n);
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = HEX.gold + "55";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftPad, specBandTop);
  ctx.lineTo(leftPad + bw, specBandTop);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "right";
  ctx.fillStyle = HEX.gold + "aa";
  ctx.font = "8px 'JetBrains Mono', monospace";
  ctx.fillText("▲ SPECULATIVE", leftPad + bw, specBandTop - 3);
}

/* ─────────────────────────────────────────────────────────────────
   Component
───────────────────────────────────────────────────────────────── */
export default function RecursiveBCIEngine() {
  const { lang } = useLang();

  /* which epoch is highlighted (0–9) */
  const [epochIdx, setEpochIdx] = useState(0);
  /* 0..1 sweep within the current epoch */
  const [sweepProg, setSweepProg] = useState(0);
  /* whether auto-advance is running */
  const [running, setRunning] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const tickRef = useRef(0);
  const runRef = useRef(false);
  /* stable refs for sweep state so RAF closure reads fresh values */
  const epochRef = useRef(epochIdx);
  const sweepRef = useRef(sweepProg);

  epochRef.current = epochIdx;
  sweepRef.current = sweepProg;

  /* derive mastery: filled epochs / total epochs, plus partial current */
  const totalEpochs = EPOCHS.length;
  const mastery = (epochIdx + sweepProg) / totalEpochs;

  let engineState = ENGINE_STATES[0];
  for (const s of ENGINE_STATES) if (mastery >= s.min) engineState = s;

  /* canvas draw loop */
  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    tickRef.current += 1;
    drawArc(ctx, epochRef.current, sweepRef.current, tickRef.current);
    rafRef.current = requestAnimationFrame(renderFrame);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(renderFrame);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [renderFrame]);

  /* auto-advance: sweep through all epochs */
  const startRun = useCallback(() => {
    if (runRef.current) return;
    runRef.current = true;
    setRunning(true);

    let startEpoch = epochRef.current;
    let startSweep = sweepRef.current;
    // restart from beginning if already at end
    if (startEpoch >= totalEpochs - 1 && startSweep >= 0.99) {
      startEpoch = 0;
      startSweep = 0;
      setEpochIdx(0);
      setSweepProg(0);
    }

    const epochDurMs = 340; // ms per epoch sweep
    const totalMs = epochDurMs * (totalEpochs - startEpoch - startSweep);
    const startT = performance.now();

    const step = (now: number) => {
      if (!runRef.current) return;
      const elapsed = now - startT;
      const totalProgress = startSweep + elapsed / epochDurMs;
      const clampedTotal = Math.min(totalProgress, totalEpochs - startEpoch);
      const newEpoch = Math.min(
        totalEpochs - 1,
        startEpoch + Math.floor(clampedTotal),
      );
      const newSweep =
        newEpoch < totalEpochs - 1
          ? clampedTotal - Math.floor(clampedTotal)
          : 1;

      setEpochIdx(newEpoch);
      setSweepProg(newSweep);

      if (elapsed < totalMs - epochDurMs * startSweep) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setEpochIdx(totalEpochs - 1);
        setSweepProg(1);
        runRef.current = false;
        setRunning(false);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [totalEpochs]);

  /* step forward / backward */
  const stepEpoch = useCallback(
    (dir: 1 | -1) => {
      if (runRef.current) { runRef.current = false; setRunning(false); }
      setEpochIdx((prev) => {
        const next = Math.max(0, Math.min(totalEpochs - 1, prev + dir));
        setSweepProg(dir > 0 ? 1 : 0);
        return next;
      });
    },
    [totalEpochs],
  );

  const resetAll = useCallback(() => {
    runRef.current = false;
    setRunning(false);
    setEpochIdx(0);
    setSweepProg(0);
  }, []);

  const currentEpoch = EPOCHS[epochIdx];
  const isSpeculative = !!currentEpoch.speculative;

  /* pill colour for current epoch */
  const epochColor = isSpeculative
    ? epochIdx === 9 ? "plasm" : "gold"
    : epochIdx < 2 ? "flux" : epochIdx < 5 ? "axon" : "iris";

  const epochBorderCls =
    epochColor === "plasm"
      ? "border-plasm-500/40 bg-plasm-500/[0.07]"
      : epochColor === "gold"
      ? "border-gold-500/40 bg-gold-500/[0.07]"
      : epochColor === "axon"
      ? "border-axon-500/30 bg-axon-500/[0.07]"
      : epochColor === "iris"
      ? "border-iris-500/30 bg-iris-500/[0.07]"
      : "border-flux-500/30 bg-flux-500/[0.08]";

  const epochTextCls =
    epochColor === "plasm"
      ? "plasm-text"
      : epochColor === "gold"
      ? "gold-text"
      : epochColor === "axon"
      ? "axon-text"
      : epochColor === "iris"
      ? "iris-text"
      : "flux-glow";

  return (
    <div className="panel rounded-2xl p-5 md:p-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-center">

        {/* ── canvas visualisation ── */}
        <div className="relative mx-auto w-full max-w-[440px]">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="w-full rounded-lg"
            style={{ background: HEX.void9 }}
            aria-label={lang === "zh" ? "认知逃脱弧线图" : "cognition escape arc"}
          />

          {/* epoch pill overlay at top-left */}
          <div className="pointer-events-none absolute left-2 top-2">
            <div
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.58rem] uppercase tracking-[0.13em] backdrop-blur-sm ${epochBorderCls} ${epochTextCls}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  epochColor === "plasm"
                    ? "bg-plasm-500"
                    : epochColor === "gold"
                    ? "bg-gold-500"
                    : epochColor === "axon"
                    ? "bg-axon-500"
                    : epochColor === "iris"
                    ? "bg-iris-500"
                    : "bg-flux-500"
                } pulse`}
              />
              <span key={`ep-${epochIdx}-${lang}`} className={`lang-fade ${lang === "zh" ? "zh" : ""}`}>
                {lang === "zh" ? `第 ${currentEpoch.num} 纪元` : `Epoch ${currentEpoch.num} / ${totalEpochs}`}
              </span>
            </div>
          </div>
        </div>

        {/* ── right panel ── */}
        <div>

          {/* progress bar */}
          <div className="flex items-center justify-between">
            <div className="label-mono">
              {lang === "zh" ? "认知逃脱进度" : "cognition escape"}
            </div>
            <div className="display text-3xl flux-glow">
              {Math.round(mastery * 100)}%
            </div>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-void-700">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${mastery * 100}%`,
                background:
                  "linear-gradient(90deg,#3ad0ff,#2dd4bf,#9b6cff,#f5c24d,#ff5d8f)",
              }}
            />
          </div>

          {/* current epoch card */}
          <div
            key={`ec-${epochIdx}-${lang}`}
            className={`mt-5 rounded-xl border p-5 lang-fade ${epochBorderCls}`}
          >
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <div className={`display text-xl ${epochTextCls}`}>
                <span key={`en-${epochIdx}-${lang}`} className={`lang-fade ${lang === "zh" ? "zh" : ""}`}>
                  <T v={currentEpoch.name} />
                </span>
              </div>
              <div className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink-500 shrink-0">
                <T v={currentEpoch.era} />
              </div>
            </div>

            {isSpeculative && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-gold-500/10 px-2 py-0.5">
                <span className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-gold-400">
                  {lang === "zh" ? "⚠ 推测性" : "⚠ speculative"}
                </span>
              </div>
            )}

            <div className="mt-3 space-y-2">
              <div className="flex gap-2 text-sm leading-snug">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink-500 shrink-0 mt-0.5">
                  {lang === "zh" ? "外部化" : "externalised"}
                </span>
                <span className={`text-ink-300 ${lang === "zh" ? "zh" : ""}`}>
                  <T v={currentEpoch.externalised} />
                </span>
              </div>
              <div className="flex gap-2 text-sm leading-snug">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink-500 shrink-0 mt-0.5">
                  {lang === "zh" ? "跃迁" : "leap"}
                </span>
                <span className={`${epochTextCls} text-sm leading-snug ${lang === "zh" ? "zh" : ""}`}>
                  <T v={currentEpoch.leap} />
                </span>
              </div>
            </div>
          </div>

          {/* engine state */}
          <div
            key={`es-${engineState.title.en}-${lang}`}
            className="mt-4 rounded-xl border border-void-600 bg-void-800/50 p-4 lang-fade"
          >
            <div className="display text-base text-ink-300">
              <T v={engineState.title} />
            </div>
            <p className={`mt-1.5 text-sm leading-relaxed text-ink-500 ${lang === "zh" ? "zh" : ""}`}>
              <T v={engineState.body} />
            </p>
          </div>

          {/* epoch stepper */}
          <div className="mt-5">
            <div className="flex items-center justify-between font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ink-500 mb-2">
              <span>{lang === "zh" ? "选择纪元" : "epoch"}</span>
              <span className={epochTextCls}>{epochIdx + 1} / {totalEpochs}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EPOCHS.map((ep, i) => {
                const isS = !!ep.speculative;
                const isCur = i === epochIdx;
                return (
                  <button
                    key={ep.id}
                    onClick={() => {
                      if (runRef.current) { runRef.current = false; setRunning(false); }
                      setEpochIdx(i);
                      setSweepProg(1);
                    }}
                    className={`h-7 w-7 rounded font-mono text-[0.62rem] transition
                      ${isCur
                        ? isS
                          ? i === 9
                            ? "bg-plasm-500/25 border border-plasm-500/60 text-plasm-400"
                            : "bg-gold-500/25 border border-gold-500/60 text-gold-400"
                          : "bg-flux-500/20 border border-flux-500/60 text-flux-400"
                        : isS
                          ? "border border-dashed border-gold-500/30 text-ink-500 hover:border-gold-500/60 hover:text-gold-400"
                          : "border border-void-600 text-ink-500 hover:border-flux-500/40 hover:text-flux-400"
                      }`}
                    aria-label={`Epoch ${i + 1}`}
                    aria-pressed={isCur}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* controls */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={startRun}
              disabled={running}
              className="rounded-full border border-flux-500/50 bg-flux-500/10 px-5 py-2 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-flux-400 transition hover:bg-flux-500/20 disabled:opacity-40"
            >
              {running
                ? lang === "zh" ? "运行中…" : "running…"
                : lang === "zh" ? "▶ 运行引擎" : "▶ run engine"}
            </button>
            <button
              onClick={() => stepEpoch(-1)}
              disabled={epochIdx === 0}
              className="rounded-full border border-ink-100/15 px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-400 transition hover:text-flux-400 disabled:opacity-30"
            >
              ‹ {lang === "zh" ? "上一纪元" : "prev"}
            </button>
            <button
              onClick={() => stepEpoch(1)}
              disabled={epochIdx === totalEpochs - 1}
              className="rounded-full border border-ink-100/15 px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-400 transition hover:text-flux-400 disabled:opacity-30"
            >
              {lang === "zh" ? "下一纪元" : "next"} ›
            </button>
            <button
              onClick={resetAll}
              className="rounded-full border border-ink-100/15 px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-400 transition hover:text-flux-400"
            >
              {lang === "zh" ? "重置" : "reset"}
            </button>
          </div>

          {/* closing question */}
          <div className="mt-5 border-t border-void-700 pt-4">
            <p className={`text-xs leading-relaxed text-ink-500 italic ${lang === "zh" ? "zh" : ""}`}>
              {lang === "zh"
                ? "那整台引擎所环绕的问题：浮现之物，是否仍是我们——众多心灵，彼此更相连——还是某种披着我们记忆的、崭新之物？"
                : "The question the whole engine circles: is what emerges still us — many minds, more connected — or something new wearing our memories?"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
