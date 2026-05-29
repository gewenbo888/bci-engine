"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLang } from "./lang";

/* ─── types ─────────────────────────────────────────────────────────────── */

type SenseChannel = {
  id: string;
  label: { en: string; zh: string };
  description: { en: string; zh: string };
  mechanism: { en: string; zh: string };
  color: string;
  freqRange: [number, number]; // normalised 0-1 on the spectrum bar
  nativelyPercieved: boolean;
};

type RealExample = {
  id: string;
  name: { en: string; zh: string };
  tier: "established" | "experimental" | "speculative";
  body: { en: string; zh: string };
  color: string;
};

/* ─── data ───────────────────────────────────────────────────────────────── */

const SPECTRUM_CHANNELS: SenseChannel[] = [
  {
    id: "radio",
    label: { en: "Radio waves", zh: "无线电波" },
    description: {
      en: "Frequencies from ~3 Hz to ~300 GHz — WiFi, mobile, broadcast. Invisible; passes through walls.",
      zh: "频率约3 Hz至300 GHz——Wi-Fi、移动通信、广播。不可见，可穿透墙壁。",
    },
    mechanism: {
      en: "A skin patch with an antenna converts signal strength into rhythmic vibrotactile buzz. Brain plasticity eventually encodes it as a distinct spatial sense — like WiFi sonar.",
      zh: "皮肤贴片的天线将信号强度转换为节律性振动触觉。大脑可塑性最终将其编码为独特的空间感——犹如Wi-Fi声呐。",
    },
    color: "#9b6cff",
    freqRange: [0.0, 0.12],
    nativelyPercieved: false,
  },
  {
    id: "infrared",
    label: { en: "Infrared / heat", zh: "红外 / 热辐射" },
    description: {
      en: "Wavelengths 750 nm – 1 mm; radiated by all warm bodies. Snakes sense it natively; pit vipers have dedicated heat-pit organs.",
      zh: "波长750 nm至1 mm，所有温热物体均辐射红外线。蛇能天然感知；蝮蛇拥有专用的热感窝器官。",
    },
    mechanism: {
      en: "A thermal-pixel array on the forehead feeds warmth intensity as gentle pressure on the tongue or fingertip — a natural analogy to touch temperature.",
      zh: "额头上的热像素阵列将热强度通过舌尖或指尖上的轻柔压力传入——这与触觉温感有天然类比性。",
    },
    color: "#ff5d8f",
    freqRange: [0.09, 0.22],
    nativelyPercieved: false,
  },
  {
    id: "visible",
    label: { en: "Visible light", zh: "可见光" },
    description: {
      en: "380 – 750 nm; a razor-thin slice of the EM spectrum. Three cone types give colour; rod cells handle dim light.",
      zh: "380–750 nm；电磁波谱中极薄的一段。三种视锥细胞提供色觉；视杆细胞负责暗光感知。",
    },
    mechanism: {
      en: "Native. Eye → retina → optic nerve → V1 visual cortex.",
      zh: "天然感知。眼睛→视网膜→视神经→初级视觉皮层（V1）。",
    },
    color: "#f5c24d",
    freqRange: [0.2, 0.32],
    nativelyPercieved: true,
  },
  {
    id: "uv",
    label: { en: "Ultraviolet", zh: "紫外线" },
    description: {
      en: "10 – 380 nm; bees and many birds see into near-UV. Damages human skin and eyes at higher doses.",
      zh: "10–380 nm；蜜蜂和许多鸟类能看到近紫外线。高剂量时会损伤人体皮肤和眼睛。",
    },
    mechanism: {
      en: "Near-UV sensor mapped to a skin electrotactile grid — e.g. a sleeve that tingles where UV intensity is high, useful for sun-exposure awareness.",
      zh: "近紫外传感器映射到皮肤电触觉网格——例如，UV强度高处会产生刺痒感的袖套，可用于感知日晒程度。",
    },
    color: "#3ad0ff",
    freqRange: [0.3, 0.44],
    nativelyPercieved: false,
  },
  {
    id: "xray",
    label: { en: "X-ray / gamma", zh: "X射线 / 伽马射线" },
    description: {
      en: "0.01 – 10 nm; high-energy ionising radiation. Penetrates tissue — used in medical imaging.",
      zh: "0.01–10 nm；高能电离辐射，可穿透组织，用于医学成像。",
    },
    mechanism: {
      en: "Scintillator pixels worn as a vest convert radiation dose to spatial audio tones — a real-time dosimetry sense for medical or nuclear environments.",
      zh: "穿戴式背心上的闪烁体像素将辐射剂量转换为空间音调——可用于医疗或核环境的实时剂量感知。",
    },
    color: "#6ef0dd",
    freqRange: [0.42, 0.56],
    nativelyPercieved: false,
  },
  {
    id: "audible",
    label: { en: "Audible sound", zh: "可听声音" },
    description: {
      en: "20 Hz – 20 kHz; pressure waves in air. Cochlea maps frequency to location along basilar membrane.",
      zh: "20 Hz–20 kHz；空气中的压力波。耳蜗将频率映射到基底膜上的不同位置。",
    },
    mechanism: {
      en: "Native. Cochlea → auditory nerve → auditory cortex (A1).",
      zh: "天然感知。耳蜗→听神经→初级听觉皮层（A1）。",
    },
    color: "#f5c24d",
    freqRange: [0.54, 0.65],
    nativelyPercieved: true,
  },
  {
    id: "ultrasound",
    label: { en: "Ultrasound", zh: "超声波" },
    description: {
      en: ">20 kHz; used by bats and dolphins for echolocation. Reflects from surfaces to build 3-D spatial maps.",
      zh: ">20 kHz；蝙蝠和海豚利用超声波进行回声定位，声波从表面反射以构建三维空间地图。",
    },
    mechanism: {
      en: "A small sonar emitter+microphone on the forehead sends echoes as rhythmic skin pulses — early trials show blind users learning obstacle distance within days.",
      zh: "额头上的小型声呐发射器和麦克风将回声转化为节律性皮肤脉冲——早期试验表明，盲人用户数天内即可学会感知障碍距离。",
    },
    color: "#8fe3ff",
    freqRange: [0.63, 0.76],
    nativelyPercieved: false,
  },
  {
    id: "magnetic",
    label: { en: "Magnetic north", zh: "地磁北方" },
    description: {
      en: "Earth's geomagnetic field ~25–65 µT; birds, fish, and some insects have magnetoreceptors. Humans lack them.",
      zh: "地球地磁场约25–65 µT；鸟类、鱼类和部分昆虫拥有磁感受器，人类没有。",
    },
    mechanism: {
      en: "A north-aligned vibrator on the wrist or belt buzzes gently toward magnetic north. After weeks of use, subjects report an intuitive directional sense — plasticity at work.",
      zh: "腕带或腰带上朝向磁北的振动器朝北方向轻柔震动。经过数周使用，受试者报告产生了直觉性的方向感——这正是可塑性的体现。",
    },
    color: "#2dd4bf",
    freqRange: [0.74, 0.87],
    nativelyPercieved: false,
  },
  {
    id: "datafield",
    label: { en: "Network / data field", zh: "网络 / 数据流" },
    description: {
      en: "Abstract: stock prices, air quality, server latency — any quantified real-world variable mapped to perception.",
      zh: "抽象感知：股票价格、空气质量、服务器延迟——任何量化的现实变量均可映射为感知。",
    },
    mechanism: {
      en: "Researchers have mapped stock-market volatility to abdominal vibration belts. Whether the brain can build genuine intuition over statistical noise is still an open question.",
      zh: "研究人员已将股市波动映射到腹部振动腰带。大脑能否在统计噪声之上形成真正的直觉，目前仍是开放问题。",
    },
    color: "#ff5d8f",
    freqRange: [0.85, 1.0],
    nativelyPercieved: false,
  },
];

const REAL_EXAMPLES: RealExample[] = [
  {
    id: "cochlear",
    name: { en: "Cochlear implant", zh: "人工耳蜗" },
    tier: "established",
    body: {
      en: "Direct electrical stimulation of the auditory nerve via ~22 electrode array. Over 700,000 implanted worldwide. Brain learns to interpret the compressed frequency representation as speech within weeks. Bottleneck: ~22 frequency channels vs. ~3,500 hair cells; ongoing work to increase electrode count.",
      zh: "通过约22个电极阵列直接电刺激听神经。全球已植入逾70万例。大脑在数周内即学会将压缩的频率表示解析为语音。瓶颈：约22个频率通道，而正常耳有约3,500个毛细胞；目前研究致力于增加电极数量。",
    },
    color: "#2dd4bf",
  },
  {
    id: "retinal",
    name: { en: "Retinal & cortical visual implants", zh: "视网膜与皮层视觉植入" },
    tier: "established",
    body: {
      en: "Retinal implants (Argus II) stimulate surviving ganglion cells with a 60-electrode array, restoring coarse light/shape perception. Cortical implants (e.g. Orion, Gennaris) bypass the eye entirely — a camera sends signals directly to V1 visual cortex. Current resolution: ~100–256 phosphenes; human trials ongoing.",
      zh: "视网膜植入（如Argus II）用60电极阵列刺激残存神经节细胞，恢复粗略的光线/形状感知。皮层植入（如Orion、Gennaris）完全绕过眼睛——摄像头直接将信号发送到V1视觉皮层。当前分辨率：约100–256个光幻视；人体试验持续进行中。",
    },
    color: "#3ad0ff",
  },
  {
    id: "ssd",
    name: { en: "Sensory substitution (SSD)", zh: "感觉替代装置（SSD）" },
    tier: "experimental",
    body: {
      en: "BrainPort: a video camera maps a 20×20 pixel image to a 400-electrode tongue array; users learn to 'see through their tongue' — facial recognition, reading, ball-catching. vOICe: visual scenes encoded as soundscapes. Both exploit cortical plasticity: the visual cortex activates during use, regardless of input modality.",
      zh: "BrainPort：摄像头将20×20像素图像映射到400电极舌阵列，用户学会『用舌头看』——包括人脸识别、阅读和接球。vOICe：将视觉场景编码为声景。两者均利用皮层可塑性：使用时视觉皮层会激活，与输入感觉通道无关。",
    },
    color: "#9b6cff",
  },
  {
    id: "feltdirection",
    name: { en: "Felt-direction experiments", zh: "方向感知实验" },
    tier: "experimental",
    body: {
      en: "Feelspace belt (Osnabrück, 2005): subjects wear a north-vibrating belt 24/7 for weeks. After ~6 weeks, navigation improves and subjects report an automatic sense of bearing — perceived as new, not as a reminder. Neural basis (magnetosensory plasticity) remains under investigation.",
      zh: "Feelspace腰带（奥斯纳布吕克，2005年）：受试者全天候佩戴指向磁北的振动腰带数周。约6周后，导航能力提升，受试者报告产生了自动方向感——感受为全新感知，而非提醒。其神经基础（磁感知可塑性）仍在研究中。",
    },
    color: "#f5c24d",
  },
  {
    id: "stockmarket",
    name: { en: "Abstract data as sensation", zh: "抽象数据的感知化" },
    tier: "speculative",
    body: {
      en: "Proof-of-concept: abdominal vibration encoding stock-market volatility (Adam Montandon, 2015). The brain may learn patterns, but whether it builds genuine intuition over statistical noise — rather than learned interpretation — is unresolved. Key open question: can the cortex form perceptual qualia for truly abstract data streams?",
      zh: "概念验证：用腹部振动编码股市波动（Adam Montandon，2015年）。大脑或能学习模式，但能否在统计噪声之上形成真正的直觉——而非习得性诠释——仍未解决。核心开放问题：大脑皮层能否对真正抽象的数据流形成感知性质感？",
    },
    color: "#ff5d8f",
  },
];

/* ─── spectrum bar component ─────────────────────────────────────────────── */

const SPECTRUM_GRADIENT =
  "linear-gradient(90deg, #9b6cff 0%, #9b6cff 9%, #ff5d8f 9%, #ff5d8f 18%, " +
  "#f5c24d 18%, #3ad0ff 35%, #6ef0dd 45%, " +
  "#f5c24d 50%, #8fe3ff 63%, #2dd4bf 73%, #ff5d8f 85%, #ff5d8f 100%)";

function SpectrumBar({
  active,
  expanded,
  onToggle,
  lang,
}: {
  active: Set<string>;
  expanded: boolean;
  onToggle: (id: string) => void;
  lang: string;
}) {
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);

  // Native channels composite range
  const nativeBands = SPECTRUM_CHANNELS.filter((c) => c.nativelyPercieved);
  const addedBands = SPECTRUM_CHANNELS.filter(
    (c) => !c.nativelyPercieved && active.has(c.id)
  );

  return (
    <div className="flex flex-col gap-3">
      {/* spectrum gradient bar */}
      <div className="relative h-10 rounded-lg overflow-visible" style={{ background: "#0d1430" }}>
        {/* base gradient */}
        <div
          className="absolute inset-0 rounded-lg opacity-20"
          style={{ background: SPECTRUM_GRADIENT }}
        />

        {/* added sense bands — widening */}
        {addedBands.map((ch) => (
          <div
            key={ch.id}
            className="absolute top-0 bottom-0 rounded transition-all duration-700 opacity-40"
            style={{
              left: `${ch.freqRange[0] * 100}%`,
              width: `${(ch.freqRange[1] - ch.freqRange[0]) * 100}%`,
              background: ch.color,
              boxShadow: `0 0 12px 2px ${ch.color}55`,
            }}
          />
        ))}

        {/* native bands (on top, solid) */}
        {nativeBands.map((ch) => (
          <div
            key={ch.id}
            className="absolute top-0 bottom-0 rounded"
            style={{
              left: `${ch.freqRange[0] * 100}%`,
              width: `${(ch.freqRange[1] - ch.freqRange[0]) * 100}%`,
              background: ch.color,
              opacity: 0.8,
              boxShadow: `0 0 10px 2px ${ch.color}66`,
            }}
          />
        ))}

        {/* channel tick markers + labels above bar */}
        {SPECTRUM_CHANNELS.map((ch) => {
          const midPct = ((ch.freqRange[0] + ch.freqRange[1]) / 2) * 100;
          const isActive = active.has(ch.id) || ch.nativelyPercieved;
          return (
            <div
              key={ch.id}
              className="absolute bottom-0 flex flex-col items-center"
              style={{ left: `${midPct}%`, transform: "translateX(-50%)" }}
            >
              <div
                className="w-px transition-all duration-300"
                style={{
                  height: isActive ? "40px" : "20px",
                  background: ch.color,
                  opacity: isActive ? 0.9 : 0.3,
                }}
              />
            </div>
          );
        })}

        {/* "Human perception window" brace */}
        <div
          className="absolute bottom-0 flex items-end"
          style={{ left: "20%", width: "45%" }}
        >
          <div
            className="w-full h-1 rounded-full opacity-60"
            style={{ background: "#f5c24d" }}
          />
        </div>
      </div>

      {/* axis labels */}
      <div className="flex justify-between label-mono text-[0.55rem] text-ink-500 px-1">
        <span>3 Hz</span>
        <span>300 GHz</span>
        <span>380 nm</span>
        <span>10 nm</span>
        <span>20 Hz</span>
        <span>20 kHz</span>
        <span>→ abstract</span>
      </div>

      {/* native band caption */}
      <div className="flex items-center gap-2 mt-1">
        <div className="w-8 h-2 rounded-full" style={{ background: "#f5c24d", opacity: 0.7 }} />
        <span className="label-mono" style={{ color: "#f5c24d" }}>
          {L("Native human perception", "人类天然感知范围")}
        </span>
        {addedBands.length > 0 && (
          <>
            <div className="w-2 h-2 rounded-full bg-axon-400 opacity-70 ml-4" />
            <span className="label-mono" style={{ color: "#6ef0dd" }}>
              {L(`+${addedBands.length} added sense${addedBands.length > 1 ? "s" : ""}`, `已添加 ${addedBands.length} 种新感知`)}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── channel toggle card ────────────────────────────────────────────────── */

function ChannelCard({
  ch,
  active,
  onToggle,
  lang,
}: {
  ch: SenseChannel;
  active: boolean;
  onToggle: () => void;
  lang: string;
}) {
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);

  return (
    <button
      onClick={ch.nativelyPercieved ? undefined : onToggle}
      className={`panel text-left rounded-xl p-3 transition-all duration-300 flex flex-col gap-2 ${ch.nativelyPercieved ? "cursor-default" : "cursor-pointer hover:scale-[1.02]"}`}
      style={{
        borderColor: active ? `${ch.color}55` : `${ch.color}18`,
        boxShadow: active && !ch.nativelyPercieved ? `0 0 22px -8px ${ch.color}` : "none",
        background: active && !ch.nativelyPercieved
          ? `linear-gradient(160deg, ${ch.color}12, rgba(8,12,30,0.9))`
          : undefined,
      }}
      aria-pressed={active}
    >
      <div className="flex items-center gap-2">
        {/* indicator dot */}
        <span
          className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-all duration-300"
          style={{
            background: active ? ch.color : `${ch.color}44`,
            boxShadow: active ? `0 0 6px 2px ${ch.color}66` : "none",
          }}
        />
        <span
          className={`text-xs font-medium ${lang === "zh" ? "zh" : ""}`}
          style={{ color: active ? ch.color : "#767ba2" }}
        >
          {ch.label[lang as "en" | "zh"]}
        </span>
        {ch.nativelyPercieved && (
          <span
            className="ml-auto label-mono text-[0.5rem] rounded-full px-1.5 py-0.5"
            style={{ background: "#f5c24d18", color: "#f5c24d", border: "1px solid #f5c24d44" }}
          >
            {L("NATIVE", "天然")}
          </span>
        )}
        {!ch.nativelyPercieved && (
          <span
            className="ml-auto label-mono text-[0.5rem] rounded-full px-1.5 py-0.5 transition-all"
            style={{
              background: active ? `${ch.color}22` : "transparent",
              color: active ? ch.color : "#767ba255",
              border: `1px solid ${active ? ch.color + "55" : "#767ba222"}`,
            }}
          >
            {active ? L("ADDED", "已添加") : L("+ ADD", "+ 添加")}
          </span>
        )}
      </div>
    </button>
  );
}

/* ─── detail panel for selected channel ─────────────────────────────────── */

function ChannelDetail({
  ch,
  lang,
}: {
  ch: SenseChannel;
  lang: string;
}) {
  return (
    <div
      key={ch.id}
      className="panel rounded-2xl p-5 flex flex-col gap-4 rise-in"
      style={{ borderColor: `${ch.color}33` }}
    >
      {/* header */}
      <div className="flex items-center gap-3">
        <span
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ background: ch.color, boxShadow: `0 0 10px 2px ${ch.color}66` }}
        />
        <h3
          className={`display text-xl leading-none ${lang === "zh" ? "zh" : ""}`}
          style={{ color: ch.color }}
        >
          {ch.label[lang as "en" | "zh"]}
        </h3>
        {ch.nativelyPercieved && (
          <span
            className="ml-auto label-mono text-[0.55rem] rounded-full px-2 py-1"
            style={{ background: "#f5c24d14", color: "#f5c24d", border: "1px solid #f5c24d44" }}
          >
            {lang === "zh" ? "天然感知" : "NATIVE"}
          </span>
        )}
      </div>

      <div className="h-px rule-flux opacity-30 rounded-full" />

      {/* description */}
      <p className={`text-sm text-ink-300 leading-relaxed ${lang === "zh" ? "zh" : ""}`}
        style={{ fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}>
        {ch.description[lang as "en" | "zh"]}
      </p>

      {/* BCI mechanism */}
      {!ch.nativelyPercieved && (
        <div
          className="rounded-xl border p-4 flex flex-col gap-2"
          style={{ borderColor: `${ch.color}22`, background: `${ch.color}08` }}
        >
          <div className="label-mono" style={{ color: ch.color }}>
            {lang === "zh" ? "BCI 接入机制" : "BCI INPUT MECHANISM"}
          </div>
          <p className={`text-sm text-ink-200 leading-relaxed ${lang === "zh" ? "zh" : ""}`}
            style={{ fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}>
            {ch.mechanism[lang as "en" | "zh"]}
          </p>
        </div>
      )}

      {/* plasticity note */}
      <div className="flex items-start gap-2 text-xs text-ink-500 leading-relaxed">
        <svg viewBox="0 0 16 16" width="13" height="13" className="flex-shrink-0 mt-0.5">
          <circle cx="8" cy="8" r="6.5" stroke="#2dd4bf" strokeWidth="1.2" fill="none" opacity="0.5" />
          <line x1="8" y1="5" x2="8" y2="8.5" stroke="#2dd4bf" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
          <circle cx="8" cy="10.5" r="0.8" fill="#2dd4bf" opacity="0.5" />
        </svg>
        <span className={lang === "zh" ? "zh" : ""}>
          {lang === "zh"
            ? "瓶颈：链路带宽 + 皮层可塑性——而非感觉器官本身。大脑不在乎信号来自何处。"
            : "Bottleneck: link bandwidth + cortical plasticity — not the sense organ. The brain doesn't care where a signal comes from."}
        </span>
      </div>
    </div>
  );
}

/* ─── animated neural signal SVG ─────────────────────────────────────────── */

function NeuralSignalViz({ color }: { color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    const draw = () => {
      tRef.current += 0.025;
      const t = tRef.current;

      ctx.clearRect(0, 0, W, H);

      // Draw neural action-potential waveform
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.shadowBlur = 8;
      ctx.shadowColor = color;

      for (let x = 0; x < W; x++) {
        const phase = (x / W) * 6 * Math.PI - t * 4;
        // Action potential shape: combination of sin components
        const y =
          H / 2 +
          (Math.sin(phase) * 14 +
            Math.sin(phase * 2) * 5 +
            Math.sin(phase * 0.5 + 1) * 8) *
            0.8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Travelling spike
      const spikeX = ((t * 0.25) % 1.0) * W;
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 14;
      ctx.shadowColor = color;
      ctx.moveTo(spikeX, H / 2 + 28);
      ctx.lineTo(spikeX + 2, H / 2 - 28);
      ctx.lineTo(spikeX + 4, H / 2 + 28);
      ctx.stroke();
      ctx.shadowBlur = 0;

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [color]);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={60}
      className="w-full rounded"
      style={{ display: "block" }}
    />
  );
}

/* ─── example tier badge ─────────────────────────────────────────────────── */

function TierBadge({ tier, lang }: { tier: RealExample["tier"]; lang: string }) {
  const configs = {
    established: {
      label: { en: "ESTABLISHED", zh: "已确立" },
      bg: "#2dd4bf14",
      border: "#2dd4bf44",
      color: "#2dd4bf",
    },
    experimental: {
      label: { en: "EXPERIMENTAL", zh: "实验阶段" },
      bg: "#9b6cff14",
      border: "#9b6cff44",
      color: "#9b6cff",
    },
    speculative: {
      label: { en: "SPECULATIVE", zh: "推测性" },
      bg: "#f5c24d14",
      border: "#f5c24d44",
      color: "#f5c24d",
    },
  };
  const c = configs[tier];
  return (
    <span
      className="label-mono text-[0.55rem] rounded-full px-2 py-0.5"
      style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.color }}
    >
      {c.label[lang as "en" | "zh"]}
    </span>
  );
}

/* ─── examples panel ─────────────────────────────────────────────────────── */

function ExamplesPanel({ lang }: { lang: string }) {
  const [active, setActive] = useState<string>("cochlear");
  const ex = REAL_EXAMPLES.find((e) => e.id === active) ?? REAL_EXAMPLES[0];

  return (
    <div className="flex flex-col gap-4">
      {/* tab row */}
      <div className="flex flex-wrap gap-2">
        {REAL_EXAMPLES.map((e) => (
          <button
            key={e.id}
            onClick={() => setActive(e.id)}
            className={`rounded-lg border px-3 py-2 text-xs transition-all duration-200 ${lang === "zh" ? "zh" : ""}`}
            style={{
              borderColor: active === e.id ? `${e.color}55` : `${e.color}22`,
              background: active === e.id ? `${e.color}14` : "transparent",
              color: active === e.id ? e.color : "#767ba2",
              boxShadow: active === e.id ? `0 0 14px -6px ${e.color}` : "none",
            }}
          >
            {e.name[lang as "en" | "zh"]}
          </button>
        ))}
      </div>

      {/* detail card */}
      <div
        key={ex.id}
        className="panel rounded-2xl p-5 flex flex-col gap-3 rise-in"
        style={{ borderColor: `${ex.color}33` }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ background: ex.color, boxShadow: `0 0 8px 2px ${ex.color}55` }}
          />
          <h4
            className={`display text-lg leading-none flex-1 ${lang === "zh" ? "zh" : ""}`}
            style={{ color: ex.color }}
          >
            {ex.name[lang as "en" | "zh"]}
          </h4>
          <TierBadge tier={ex.tier} lang={lang} />
        </div>

        <div className="h-px opacity-30 rule-flux rounded-full" />

        <p
          className={`text-sm text-ink-300 leading-relaxed ${lang === "zh" ? "zh leading-loose" : ""}`}
          style={{ fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {ex.body[lang as "en" | "zh"]}
        </p>
      </div>

      {/* tier legend */}
      <div className="flex flex-wrap gap-3 pt-1">
        {(["established", "experimental", "speculative"] as const).map((tier) => {
          const cfgs = {
            established: { en: "Established — clinical use", zh: "已确立 — 临床应用", color: "#2dd4bf" },
            experimental: { en: "Experimental — human trials", zh: "实验阶段 — 人体试验", color: "#9b6cff" },
            speculative: { en: "Speculative — proof-of-concept", zh: "推测性 — 概念验证", color: "#f5c24d" },
          };
          const c = cfgs[tier];
          return (
            <div key={tier} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: c.color }} />
              <span className="label-mono text-[0.55rem]" style={{ color: c.color }}>
                {lang === "zh" ? c.zh : c.en}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── main component ─────────────────────────────────────────────────────── */

export default function SensoryExpansion() {
  const { lang } = useLang();
  const L = useCallback((en: string, zh: string) => (lang === "zh" ? zh : en), [lang]);

  // Active (expanded) channels — native ones always on
  const [activeIds, setActiveIds] = useState<Set<string>>(
    new Set(SPECTRUM_CHANNELS.filter((c) => c.nativelyPercieved).map((c) => c.id))
  );

  // Selected channel for detail panel
  const [selectedId, setSelectedId] = useState<string>("visible");

  const selected = SPECTRUM_CHANNELS.find((c) => c.id === selectedId) ?? SPECTRUM_CHANNELS[2];

  const toggle = useCallback((id: string) => {
    const ch = SPECTRUM_CHANNELS.find((c) => c.id === id);
    if (!ch || ch.nativelyPercieved) return;
    setActiveIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    setSelectedId(id);
  }, []);

  const addedCount = [...activeIds].filter((id) => {
    const ch = SPECTRUM_CHANNELS.find((c) => c.id === id);
    return ch && !ch.nativelyPercieved;
  }).length;

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-12 flex flex-col gap-12">

      {/* ── section header ── */}
      <div className="flex flex-col gap-4 max-w-3xl">
        <div className="label-mono text-flux-400">
          {L("System 05 · Sensory Expansion", "系统 05 · 感知扩展")}
        </div>
        <h2 className="display text-4xl md:text-5xl spark-text leading-none">
          {L("Synthetic Perception", "合成感知")}
        </h2>
        <p
          className={`text-base text-ink-300 leading-relaxed max-w-2xl ${lang === "zh" ? "zh" : ""}`}
          style={{ fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "Senses are decoders: they turn physical energy into neural code. The brain doesn't care where a signal comes from — which means we can both restore lost senses and add entirely new ones. The bottleneck is link bandwidth and cortical plasticity, not the sense organ.",
            "感官是解码器——将物理能量转换为神经编码。大脑不在乎信号从何而来，这意味着我们既能恢复失去的感知，也能添加全新的感知。瓶颈在于链路带宽和皮层可塑性，而非感觉器官本身。"
          )}
        </p>
      </div>

      {/* ── EM / perception spectrum ── */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="display text-xl text-ink-100">
            {L("Perception Spectrum", "感知频谱")}
          </h3>
          {addedCount > 0 && (
            <span className="label-mono text-[0.6rem] rounded-full px-3 py-1"
              style={{ background: "#2dd4bf14", color: "#2dd4bf", border: "1px solid #2dd4bf44" }}>
              {L(`${addedCount} new channel${addedCount > 1 ? "s" : ""} added`, `已添加 ${addedCount} 个新通道`)}
            </span>
          )}
        </div>

        <div className="panel rounded-2xl p-5 flex flex-col gap-5">
          <SpectrumBar
            active={activeIds}
            expanded={addedCount > 0}
            onToggle={toggle}
            lang={lang}
          />

          {/* channel cards grid */}
          <div className="flex flex-col gap-2">
            <div className="label-mono mb-1">{L("CHANNELS — tap to add a sense", "通道 — 点击以添加感知")}</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              {SPECTRUM_CHANNELS.map((ch) => (
                <ChannelCard
                  key={ch.id}
                  ch={ch}
                  active={activeIds.has(ch.id)}
                  onToggle={() => {
                    toggle(ch.id);
                    setSelectedId(ch.id);
                  }}
                  lang={lang}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── detail + neural signal ── */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-6 items-start">
        {/* left: channel detail */}
        <div>
          <ChannelDetail ch={selected} lang={lang} />
        </div>

        {/* right: neural signal viz + mini-stats */}
        <div className="flex flex-col gap-4">
          {/* neural waveform */}
          <div
            className="panel rounded-2xl p-4 flex flex-col gap-3"
            style={{ borderColor: `${selected.color}33` }}
          >
            <div className="label-mono" style={{ color: selected.color }}>
              {L("NEURAL ENCODING", "神经编码")}
            </div>
            <NeuralSignalViz color={selected.color} />
            <p className={`text-xs text-ink-500 leading-relaxed ${lang === "zh" ? "zh" : ""}`}>
              {L(
                "Any signal — audio, thermal, magnetic, data — eventually becomes trains of action potentials. The cortex learns the pattern.",
                "任何信号——听觉、热感、磁场、数据——最终都会转化为动作电位序列。皮层学习这种模式。"
              )}
            </p>
          </div>

          {/* bottleneck panel */}
          <div className="panel rounded-2xl p-4 flex flex-col gap-3">
            <div className="label-mono text-iris-400">
              {L("BOTTLENECK", "瓶颈")}
            </div>
            {[
              {
                label: { en: "Link bandwidth", zh: "链路带宽" },
                value: "~1 kbps",
                sub: { en: "current skin electrodes", zh: "当前皮肤电极" },
                color: "#9b6cff",
              },
              {
                label: { en: "Cortical plasticity", zh: "皮层可塑性" },
                value: "6–12 wk",
                sub: { en: "typical adaptation window", zh: "典型适应窗口" },
                color: "#2dd4bf",
              },
              {
                label: { en: "Sense organ", zh: "感觉器官" },
                value: "NOT",
                sub: { en: "brain-agnostic to source", zh: "大脑不依赖来源" },
                color: "#f5c24d",
              },
            ].map((item) => (
              <div key={item.value} className="flex items-start gap-3">
                <span
                  className="mt-1 w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: item.color }}
                />
                <div className="flex flex-col gap-0.5">
                  <span
                    className={`text-xs font-medium ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: item.color }}
                  >
                    {item.label[lang as "en" | "zh"]}
                  </span>
                  <span className="label-mono text-[0.6rem] text-ink-100">{item.value}</span>
                  <span className={`text-[0.65rem] text-ink-500 ${lang === "zh" ? "zh" : ""}`}>
                    {item.sub[lang as "en" | "zh"]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── real examples ── */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <h3 className="display text-xl text-ink-100">
            {L("Real Implementations", "真实案例")}
          </h3>
          <div className="h-px flex-1 rule-flux opacity-20 rounded-full" />
        </div>
        <ExamplesPanel lang={lang} />
      </div>

      {/* ── closing principle ── */}
      <div
        className="rounded-2xl border px-6 py-5 text-sm leading-relaxed text-ink-300"
        style={{
          borderColor: "rgba(58,208,255,0.1)",
          background: "rgba(58,208,255,0.03)",
          fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
        }}
      >
        <span className={lang === "zh" ? "zh" : ""}>
          {L(
            "The human nervous system was shaped by evolutionary pressures that left us with five coarse senses. BCI and sensory substitution reveal that these are engineering constraints, not cognitive limits. With sufficient bandwidth and time, the cortex is a general-purpose pattern learner — new channels become new qualia.",
            "人类神经系统由进化压力塑造，留给我们五种粗粒度的感官。BCI与感觉替代研究揭示：这些是工程约束，而非认知极限。给予足够的带宽和时间，大脑皮层是一台通用的模式学习机——新通道将成为新的感质。"
          )}
        </span>
      </div>
    </section>
  );
}
