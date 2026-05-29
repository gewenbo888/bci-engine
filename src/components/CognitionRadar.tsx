"use client";

import { useState } from "react";
import { useLang, T } from "./lang";
import type { Bi } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════════
   CognitionRadar — 8-axis meta-model radar for the Brain-Computer Interface Engine
   "Cognitive Civilisation = Biological Intelligence + Neural Connectivity +
    AI Augmentation + Information Exchange + Memory Systems +
    Collective Coordination + Consciousness Expansion + Digital Infrastructure"

   Six selectable presets morph the polygon; any two can be overlaid for comparison.
   ═══════════════════════════════════════════════════════════════════════════════ */

// ─────────────────────────────────── axes ────────────────────────────────────

const AXES: Bi[] = [
  { en: "Biological\nIntelligence", zh: "生物\n智能" },
  { en: "Neural\nConnectivity", zh: "神经\n连接" },
  { en: "AI\nAugmentation", zh: "AI\n增强" },
  { en: "Information\nExchange", zh: "信息\n交换" },
  { en: "Memory\nSystems", zh: "记忆\n系统" },
  { en: "Collective\nCoordination", zh: "集体\n协调" },
  { en: "Consciousness\nExpansion", zh: "意识\n扩展" },
  { en: "Digital\nInfrastructure", zh: "数字\n基础设施" },
];

const AXIS_NOTES: Bi[] = [
  {
    en: "The raw processing power of biological neurons — evolution's 600-million-year investment in electrochemical computation. Fully present at every stage; only the other axes change around it.",
    zh: "生物神经元的原始算力——进化对电化学计算六亿年的投入。在每个时代都充分存在；改变的只是环绕它的其他各轴。",
  },
  {
    en: "The bandwidth and directness of brain-to-machine (or brain-to-brain) links. Near-zero in pre-BCI eras; the axis BCIs literally define. Today's clinical interfaces score low; speculative futures push this high.",
    zh: "脑机（或脑脑）连接的带宽与直接程度。前脑机接口时代近乎为零；脑机接口从字面上定义了这个轴。当今的临床接口得分较低；推测性的未来则把它推向高处。",
  },
  {
    en: "How much of cognition is offloaded to or enhanced by artificial systems — from pocket calculators to large language models to speculative neural co-processors.",
    zh: "认知被卸载给人工系统或被其增强的程度——从口袋里的计算器，到大型语言模型，再到推测性的神经协处理器。",
  },
  {
    en: "The speed and richness with which ideas, data and knowledge move between minds — spoken word, writing, printing, telegraph, internet, and beyond.",
    zh: "想法、数据与知识在心灵之间流动的速度与丰富程度——从口语，到书写、印刷、电报、互联网，乃至更远。",
  },
  {
    en: "How far memory extends beyond the individual skull: oral tradition, written records, cloud storage, and — speculatively — direct neural archives accessible as fast as recall.",
    zh: "记忆延伸至个体颅骨之外的程度：口述传统、文字记录、云存储，以及推测性的、可如同回忆一样快速检索的直接神经档案。",
  },
  {
    en: "The precision and speed with which many minds act in concert — language, markets, institutions, networked AI, and finally speculative direct-neural consensus.",
    zh: "多个心灵协同行动的精度与速度——语言、市场、制度、联网的 AI，乃至最终推测性的直接神经共识。",
  },
  {
    en: "The richness and controllability of inner experience — today this is natural, fixed, private. BCIs open the possibility of deliberately altered, shared, or expanded states of awareness.",
    zh: "内在体验的丰富性与可控性——今日它是自然的、固定的、私密的。脑机接口开启了刻意改变、共享或扩展意识状态的可能性。",
  },
  {
    en: "The density of computing, networking and storage infrastructure that underpins every other axis — from clay tablets to semiconductor fabs to (speculatively) substrate-independent compute for minds.",
    zh: "支撑所有其他轴的计算、网络与存储基础设施的密度——从泥板，到半导体晶圆厂，再到推测性的、为心灵提供的底层无关算力。",
  },
];

// ─────────────────────────────────── presets ─────────────────────────────────

interface Preset {
  name: Bi;
  note: Bi;
  scores: [number, number, number, number, number, number, number, number];
  color: string;
  speculative?: boolean;
}

/* Scores: [BiologicalIntelligence, NeuralConnectivity, AIAugmentation,
            InformationExchange, MemorySystems, CollectiveCoordination,
            ConsciousnessExpansion, DigitalInfrastructure] */
const PRESETS: Preset[] = [
  {
    name: { en: "The Isolated Brain", zh: "孤立的大脑" },
    note: {
      en: "Pre-language: full biological intelligence, near-zero external channels.",
      zh: "前语言时代：生物智能完整存在，外部通道近乎为零。",
    },
    scores: [0.92, 0.05, 0.02, 0.04, 0.08, 0.05, 0.18, 0.01],
    color: "#2dd4bf", // axon teal
  },
  {
    name: { en: "The Literate Society", zh: "识字的社会" },
    note: {
      en: "Writing and printing unlock information exchange and durable external memory.",
      zh: "书写与印刷开启了信息交换与持久的外部记忆。",
    },
    scores: [0.92, 0.05, 0.06, 0.55, 0.58, 0.45, 0.22, 0.12],
    color: "#f5c24d", // gold amber
  },
  {
    name: { en: "The Networked Present", zh: "网络化的当下" },
    note: {
      en: "Internet, smartphones and early AI: peak info exchange, growing augmentation.",
      zh: "互联网、智能手机与早期 AI：信息交换达到峰值，增强效应日益增长。",
    },
    scores: [0.92, 0.10, 0.48, 0.92, 0.78, 0.70, 0.28, 0.82],
    color: "#3ad0ff", // flux cyan
  },
  {
    name: { en: "Early BCI / Medical", zh: "早期脑机接口" },
    note: {
      en: "Direct neural connectivity appears in restorative clinical settings — modest but real.",
      zh: "直接神经连接出现于恢复性临床环境中——规模有限，但真实存在。",
    },
    scores: [0.92, 0.28, 0.52, 0.92, 0.80, 0.72, 0.34, 0.85],
    color: "#9b6cff", // iris violet
  },
  {
    name: { en: "AI-Symbiotic Mind", zh: "AI 共生心智" },
    note: {
      en: "Speculative: tight human-AI cognitive loop; consciousness expansion becomes deliberate.",
      zh: "推测性：紧密的人机认知回路；意识扩展变得可以刻意为之。",
    },
    scores: [0.88, 0.60, 0.90, 0.96, 0.92, 0.85, 0.72, 0.95],
    color: "#8fe3ff", // flux-400
    speculative: true,
  },
  {
    name: { en: "Networked Minds", zh: "网络化的心灵" },
    note: {
      en: "Highly speculative: high neural connectivity + collective coordination; the group acts as one.",
      zh: "高度推测性：高神经连接与集体协调；群体作为单一认知主体行动。",
    },
    scores: [0.85, 0.88, 0.85, 0.96, 0.92, 0.96, 0.88, 0.94],
    color: "#ff5d8f", // plasm rose
    speculative: true,
  },
];

// ─────────────────────────────── geometry ────────────────────────────────────

const SIZE = 460;
const C = SIZE / 2;
const R = SIZE * 0.36;
const N = AXES.length;

function pt(i: number, frac: number): [number, number] {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
  return [C + Math.cos(a) * R * frac, C + Math.sin(a) * R * frac];
}

function polyPoints(scores: readonly number[]): string {
  return scores.map((s, i) => pt(i, s).join(",")).join(" ");
}

// ─────────────────────────────── component ───────────────────────────────────

export default function CognitionRadar() {
  const { lang } = useLang();

  // primary selected preset (always shown)
  const [primary, setPrimary] = useState<number>(2); // default: The Networked Present
  // optional compare overlay (null = off)
  const [compare, setCompare] = useState<number | null>(null);
  // hovered axis for tooltip
  const [axis, setAxis] = useState<number | null>(null);
  // hover on a preset button to dim others
  const [hover, setHover] = useState<number | null>(null);

  const primaryPreset = PRESETS[primary];
  const comparePreset = compare !== null ? PRESETS[compare] : null;

  function handlePresetClick(idx: number) {
    if (idx === primary) return;
    if (compare === idx) {
      // clicking compare preset again clears comparison
      setCompare(null);
      return;
    }
    if (compare === null) {
      // first click on a non-primary: set as primary
      setPrimary(idx);
    } else {
      // already comparing: replace primary, keep compare unless same
      if (idx === compare) {
        setCompare(null);
      } else {
        setPrimary(idx);
      }
    }
  }

  function handleCompareToggle(idx: number) {
    if (idx === primary) return; // can't compare with self
    setCompare((c) => (c === idx ? null : idx));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      {/* ─── Radar SVG ─── */}
      <div className="relative mx-auto w-full max-w-[540px]">
        <svg viewBox={`-128 -52 ${SIZE + 256} ${SIZE + 104}`} className="w-full">
          {/* grid rings */}
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <polygon
              key={f}
              points={AXES.map((_, i) => pt(i, f).join(",")).join(" ")}
              fill="none"
              stroke="rgba(58,208,255,0.09)"
              strokeWidth={1}
            />
          ))}

          {/* ring labels (0.25 … 1.0) at top axis */}
          {[0.25, 0.5, 0.75, 1].map((f) => {
            const [lx, ly] = pt(0, f);
            return (
              <text
                key={f}
                x={lx + 5}
                y={ly}
                fontSize={8}
                dominantBaseline="middle"
                fill="rgba(118,123,162,0.6)"
                style={{ fontFamily: "JetBrains Mono, monospace" }}
              >
                {(f * 100).toFixed(0)}
              </text>
            );
          })}

          {/* axis spokes */}
          {AXES.map((_, i) => {
            const [x, y] = pt(i, 1);
            return (
              <g key={i}>
                <line
                  x1={C}
                  y1={C}
                  x2={x}
                  y2={y}
                  stroke="rgba(58,208,255,0.11)"
                  strokeWidth={1}
                />
                {/* invisible hit target */}
                <circle
                  cx={x}
                  cy={y}
                  r={16}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setAxis(i)}
                  onMouseLeave={() => setAxis(null)}
                />
              </g>
            );
          })}

          {/* compare polygon (drawn below primary so primary is on top) */}
          {comparePreset && (
            <g style={{ transition: "opacity 0.25s" }}>
              <polygon
                points={polyPoints(comparePreset.scores)}
                fill={comparePreset.color}
                fillOpacity={0.07}
                stroke={comparePreset.color}
                strokeWidth={1.6}
                strokeDasharray="5 3"
                strokeLinejoin="round"
                style={{ transition: "points 0.45s cubic-bezier(0.4,0,0.2,1)" }}
              />
              {comparePreset.scores.map((s, i) => {
                const [x, y] = pt(i, s);
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={2.2}
                    fill={comparePreset.color}
                    opacity={0.7}
                  />
                );
              })}
            </g>
          )}

          {/* primary polygon */}
          <g>
            <polygon
              points={polyPoints(primaryPreset.scores)}
              fill={primaryPreset.color}
              fillOpacity={0.12}
              stroke={primaryPreset.color}
              strokeWidth={2.2}
              strokeLinejoin="round"
              style={{
                filter: `drop-shadow(0 0 8px ${primaryPreset.color}88)`,
                transition: "points 0.45s cubic-bezier(0.4,0,0.2,1)",
              }}
            />
            {primaryPreset.scores.map((s, i) => {
              const [x, y] = pt(i, s);
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={3}
                  fill={primaryPreset.color}
                  style={{ filter: `drop-shadow(0 0 4px ${primaryPreset.color})` }}
                />
              );
            })}
          </g>

          {/* axis labels */}
          {AXES.map((ax, i) => {
            const [x, y] = pt(i, 1.18);
            const anchor: "middle" | "start" | "end" =
              Math.abs(x - C) < 40 ? "middle" : x > C ? "start" : "end";
            const lines = ax[lang].split("\n");
            return (
              <text
                key={i}
                textAnchor={anchor}
                dominantBaseline="middle"
                fontSize={lang === "zh" ? 12 : 10.5}
                className={`${
                  axis === i ? "fill-flux-400" : "fill-[#767ba2]"
                } ${lang === "zh" ? "zh" : "font-mono"}`}
                style={{
                  letterSpacing: lang === "zh" ? "0.02em" : "0.04em",
                  cursor: "pointer",
                  textTransform: lang === "zh" ? "none" : "uppercase",
                  transition: "fill 0.15s",
                }}
                onMouseEnter={() => setAxis(i)}
                onMouseLeave={() => setAxis(null)}
              >
                {lines.map((line, li) => (
                  <tspan
                    key={li}
                    x={x}
                    dy={li === 0 ? (lines.length > 1 ? "-0.55em" : "0") : "1.25em"}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            );
          })}

          {/* centre dot */}
          <circle cx={C} cy={C} r={3} fill="rgba(58,208,255,0.35)" />
        </svg>
      </div>

      {/* ─── Controls panel ─── */}
      <div>
        <div className="label-mono">
          {lang === "zh" ? "认知文明阶段 · 选择" : "cognitive civilisation stages · select"}
        </div>

        <div className="mt-4 space-y-2">
          {PRESETS.map((p, pi) => {
            const isPrimary = pi === primary;
            const isCompare = pi === compare;
            const dimmed =
              hover !== null && hover !== pi && !isPrimary && !isCompare;

            return (
              <div
                key={pi}
                className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-all ${
                  isPrimary
                    ? "border-ink-100/25 bg-void-800/80"
                    : isCompare
                    ? "border-ink-100/15 bg-void-900/60"
                    : "border-ink-100/6 bg-void-950/40"
                } ${dimmed ? "opacity-35" : "opacity-100"}`}
                style={{ transition: "opacity 0.2s, border-color 0.2s" }}
                onMouseEnter={() => setHover(pi)}
                onMouseLeave={() => setHover(null)}
              >
                {/* colour swatch + click-to-set-primary */}
                <button
                  onClick={() => handlePresetClick(pi)}
                  className="flex min-w-0 flex-1 items-start gap-3"
                  aria-pressed={isPrimary}
                >
                  <span
                    className="mt-1 h-3 w-3 flex-none rounded-sm"
                    style={{
                      background: p.color,
                      boxShadow: isPrimary
                        ? `0 0 12px ${p.color}`
                        : isCompare
                        ? `0 0 7px ${p.color}88`
                        : "none",
                    }}
                  />
                  <span className="min-w-0">
                    <span className="display block text-sm text-ink-100">
                      <T v={p.name} />
                      {p.speculative && (
                        <span
                          className="ml-1.5 inline-block rounded px-1 py-px text-[9px] font-mono uppercase tracking-wider"
                          style={{
                            background: "rgba(255,93,143,0.15)",
                            color: "#ff93b6",
                            border: "1px solid rgba(255,93,143,0.3)",
                          }}
                        >
                          {lang === "zh" ? "推测" : "speculative"}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-ink-500">
                      <T v={p.note} />
                    </span>
                  </span>
                </button>

                {/* compare toggle button */}
                {!isPrimary && (
                  <button
                    onClick={() => handleCompareToggle(pi)}
                    title={
                      isCompare
                        ? lang === "zh"
                          ? "移除对比"
                          : "Remove overlay"
                        : lang === "zh"
                        ? "添加对比"
                        : "Overlay"
                    }
                    className={`mt-0.5 flex-none rounded border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider transition ${
                      isCompare
                        ? "border-iris-500/50 bg-iris-500/15 text-iris-400"
                        : "border-ink-100/10 text-ink-500 hover:border-iris-500/40 hover:text-iris-400"
                    }`}
                  >
                    {isCompare
                      ? lang === "zh"
                        ? "取消"
                        : "×"
                      : lang === "zh"
                      ? "对比"
                      : "vs"}
                  </button>
                )}

                {isPrimary && (
                  <span className="mt-0.5 flex-none rounded border border-flux-500/40 bg-flux-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-flux-400">
                    {lang === "zh" ? "选中" : "active"}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* ─── axis detail card ─── */}
        <div
          key={axis ?? -1}
          className="mt-6 min-h-[96px] rounded-xl border border-flux-500/20 bg-void-900/60 p-4 lang-fade"
        >
          {axis === null ? (
            <p className="text-sm leading-relaxed text-ink-400">
              <T
                v={{
                  en: "Hover an axis to read what it measures. Click a stage to morph the polygon; use the vs button to overlay a second stage for comparison.",
                  zh: "悬停某个轴以阅读它度量什么。点击某个阶段，多边形将变形；使用「对比」按钮叠加另一个阶段进行比较。",
                }}
              />
            </p>
          ) : (
            <>
              <div className="display text-base flux-glow">
                <T v={AXES[axis]} />
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-300">
                <T v={AXIS_NOTES[axis]} />
              </p>
            </>
          )}
        </div>

        {/* ─── compare legend strip (visible when comparing) ─── */}
        {comparePreset && (
          <div
            className="mt-3 flex items-center gap-4 rounded-lg border border-ink-100/8 bg-void-900/40 px-4 py-2.5"
            style={{ transition: "opacity 0.3s" }}
          >
            <span className="flex items-center gap-2 text-xs text-ink-400">
              <span
                className="inline-block h-2.5 w-5 rounded-sm"
                style={{
                  background: primaryPreset.color,
                  boxShadow: `0 0 8px ${primaryPreset.color}`,
                }}
              />
              <T v={primaryPreset.name} />
            </span>
            <span className="text-ink-500/40 text-xs">vs</span>
            <span className="flex items-center gap-2 text-xs text-ink-400">
              <span
                className="inline-block h-2.5 w-5 rounded-sm opacity-70"
                style={{
                  background: comparePreset.color,
                  border: `1px dashed ${comparePreset.color}`,
                }}
              />
              <T v={comparePreset.name} />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
