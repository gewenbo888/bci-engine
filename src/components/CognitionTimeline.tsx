"use client";

import { useState, useRef, useEffect } from "react";
import { useLang } from "./lang";

/* ─── types ──────────────────────────────────────────────────── */
interface Milestone {
  year: { en: string; zh: string };
  title: { en: string; zh: string };
  shift: { en: string; zh: string };
  bandwidth: { en: string; zh: string };
  detail: { en: string; zh: string };
  color: string;
  glyph: string;
  speculative?: boolean;
}

/* ─── data ───────────────────────────────────────────────────── */
const MILESTONES: Milestone[] = [
  {
    year: { en: "~100,000 BCE", zh: "约10万年前" },
    title: { en: "Spoken Language", zh: "口头语言" },
    shift: {
      en: "Thought leaves one head for another",
      zh: "思想首次从一个大脑流向另一个大脑",
    },
    bandwidth: {
      en: "Leap: real-time concepts across air — ~100 bits/s, vanishes instantly",
      zh: "跃迁：概念穿越空气实时传递——约100比特/秒，转瞬即逝",
    },
    detail: {
      en: "Complex syntax enables the transfer of invisible mental models — plans, warnings, beliefs — at spoken speed. Identity and memory remain locked in individual brains; cognition becomes collaborative but not persistent.",
      zh: "复杂句法使人得以实时传递计划、警告与信念等抽象心理模型。身份与记忆仍封存于个体大脑中——认知首次协作，但尚不持久。",
    },
    color: "#6ef0dd",
    glyph: "◉",
  },
  {
    year: { en: "~40,000 BCE", zh: "约4万年前" },
    title: { en: "Cave Art & Symbols", zh: "洞穴壁画与符号" },
    shift: {
      en: "Thought crystallised in matter — outlasts the speaker",
      zh: "思想凝固于物质，开始超越讲述者的寿命",
    },
    bandwidth: {
      en: "Leap: first external memory — cognition survives death; images as shared pointers",
      zh: "跃迁：首批外部记忆——认知得以跨越死亡；图像成为共同指称物",
    },
    detail: {
      en: "Ochre pigment and charcoal fix a mental image outside the skull for the first time. Symbols act as compressed thought — a hand print says 'I was here.' Collective memory begins to accumulate independently of any individual nervous system.",
      zh: "赭石颜料与木炭首次将心理图像固定于颅骨之外。符号是压缩的思想——一枚手印诉说'我曾在此'。集体记忆开始独立于任何个体神经系统而积累。",
    },
    color: "#6ef0dd",
    glyph: "◎",
  },
  {
    year: { en: "~3200 BCE", zh: "约公元前3200年" },
    title: { en: "Writing", zh: "书写文字" },
    shift: {
      en: "Thought becomes addressable and retrievable",
      zh: "思想变得可寻址、可检索",
    },
    bandwidth: {
      en: "Leap: structured memory at arbitrary scale — civilisation now has RAM",
      zh: "跃迁：任意规模的结构化记忆——文明从此拥有随机存取的记忆库",
    },
    detail: {
      en: "Sumerian cuneiform and Egyptian hieroglyphs encode complex thought in durable, transmissible form. Law, debt, astronomy — all become storable. A mind can now address the thoughts of a stranger dead for centuries. The first bureaucratic states and long-distance trade networks depend on this externalisation.",
      zh: "苏美尔楔形文字与埃及象形文字将复杂思想编码为耐久可传递的形式。法律、债务与天文学皆可储存。一个活着的心灵得以检索数百年前陌生人的思想。首批官僚国家与远程贸易网络依赖于此。",
    },
    color: "#8fe3ff",
    glyph: "◈",
  },
  {
    year: { en: "~800 BCE / ~100 CE", zh: "约公元前800年／约公元100年" },
    title: { en: "Alphabet & Paper", zh: "字母表与纸张" },
    shift: {
      en: "Thought compressed; writing opened to non-specialists",
      zh: "思想被压缩；书写向非专业人士开放",
    },
    bandwidth: {
      en: "Leap: 22–26 symbols encode any spoken word; paper slashes the cost of storage",
      zh: "跃迁：22至26个符号可编码任意口语词汇；纸张大幅降低存储成本",
    },
    detail: {
      en: "The Phoenician alphabet reduces writing to a learnable minimal set; Greek adds vowels to make it phonetically complete. Chinese papermaking (Cai Lun, ~105 CE) later cuts the cost of copying by an order of magnitude versus clay tablets or papyrus. Literacy begins, slowly, to escape priestly monopoly.",
      zh: "腓尼基字母将书写简化为一套可习得的最小符号集；希腊人补入元音使其音位完整。蔡伦造纸（约公元105年）将复制成本相较于泥板或莎草纸降低数倍。识字率开始缓慢突破祭司阶层的垄断。",
    },
    color: "#8fe3ff",
    glyph: "◈",
  },
  {
    year: { en: "1440 CE", zh: "公元1440年" },
    title: { en: "Printing Press", zh: "活字印刷机" },
    shift: {
      en: "Thought copies at near-zero marginal cost",
      zh: "思想的边际复制成本趋近于零",
    },
    bandwidth: {
      en: "Leap: identical copies at scale — Europe gains ~20M books in 50 years",
      zh: "跃迁：规模化一致复制——欧洲在50年间新增约2000万册书籍",
    },
    detail: {
      en: "Gutenberg's movable-type press collapses the price of a book from months of scribal labour to days of press time. Identical texts flow to many minds simultaneously — the Reformation, the Scientific Revolution, and nation-state formation all trace part of their causation here. Power over what is thinkable shifts from scriptoria to publishers.",
      zh: "古腾堡活字印刷机将一本书的成本从数月誊抄劳动压缩至数天印刷时间。相同文本同时流向无数心灵——宗教改革、科学革命与民族国家的兴起都在此找到部分因果。对'可思之物'的控制权从抄经室转移至出版商。",
    },
    color: "#3ad0ff",
    glyph: "◆",
  },
  {
    year: { en: "1837–1866 CE", zh: "1837—1866年" },
    title: { en: "Telegraph", zh: "电报" },
    shift: {
      en: "Thought travels at the speed of light",
      zh: "思想以光速传递",
    },
    bandwidth: {
      en: "Leap: ~10 words/min over thousands of km — latency collapses from weeks to seconds",
      zh: "跃迁：数千公里内约10词/分钟——延迟从数周骤降至数秒",
    },
    detail: {
      en: "Morse's telegraph and the 1866 transatlantic cable sever the link between the speed of thought transmission and the speed of physical transport for the first time. Financial markets, military command, and journalism are restructured around near-instantaneous long-distance messaging. The 'global village' clock begins ticking.",
      zh: "莫尔斯电报与1866年跨大西洋电缆首次切断了思想传输速度与物理运输速度之间的绑定。金融市场、军事指挥与新闻业围绕近乎即时的远程通讯重组。'地球村'的时钟由此开始嘀嗒作响。",
    },
    color: "#3ad0ff",
    glyph: "◆",
  },
  {
    year: { en: "1876 / 1895 CE", zh: "1876年／1895年" },
    title: { en: "Telephone & Radio", zh: "电话与无线电" },
    shift: {
      en: "Voice — the full bandwidth of speech — crosses any distance; then goes wireless",
      zh: "语音——言语的完整带宽——跨越任意距离；随后无需导线",
    },
    bandwidth: {
      en: "Leap: spoken nuance restored at distance; broadcast reaches millions simultaneously",
      zh: "跃迁：口语细微表达在远距离得以恢复；广播同时触达数百万听众",
    },
    detail: {
      en: "Bell's telephone restores prosody, tone, and emotional nuance that morse stripped away. Marconi's wireless telegraphy — and then broadcast radio — transforms thought transmission from point-to-point to one-to-many. Propaganda, advertising, and mass culture become industrial-scale cognitive technologies.",
      zh: "贝尔电话恢复了莫尔斯电报所抹去的语调、情感细微表达。马可尼无线电报继而广播无线电，将思想传输从点对点升级为一对多。宣传、广告与大众文化由此成为工业规模的认知技术。",
    },
    color: "#9b6cff",
    glyph: "◉",
  },
  {
    year: { en: "1936–1945 CE", zh: "1936—1945年" },
    title: { en: "Electronic Computer", zh: "电子计算机" },
    shift: {
      en: "Thought is computed — formal reasoning externalised to silicon",
      zh: "思想得以计算——形式推理外化至硅片",
    },
    bandwidth: {
      en: "Leap: deterministic symbol manipulation at machine speed; logic decoupled from biology",
      zh: "跃迁：以机器速度进行确定性符号操作；逻辑从生物基底中解耦",
    },
    detail: {
      en: "Turing's theoretical universal machine (1936), ENIAC (1945), and stored-program architectures create a substrate for running arbitrary formal rules. Mathematics, cryptography, ballistics — any process reducible to symbol manipulation — can be offloaded from a human mind. Thought is not merely stored or transmitted but transformed by the medium.",
      zh: "图灵的理论通用机器（1936年）、ENIAC（1945年）与存储程序架构创造了运行任意形式规则的基底。数学、密码学与弹道——任何可归结为符号操作的过程——皆可从人类心灵卸载。思想不仅被存储或传输，更被媒介本身所转化。",
    },
    color: "#9b6cff",
    glyph: "◆",
  },
  {
    year: { en: "1969 / 1991 CE", zh: "1969年／1991年" },
    title: { en: "Internet & World Wide Web", zh: "互联网与万维网" },
    shift: {
      en: "All externalised thought pooled into one addressable space",
      zh: "所有外化思想汇聚成一个可寻址的统一空间",
    },
    bandwidth: {
      en: "Leap: humanity's written memory becomes one searchable graph; latency → milliseconds globally",
      zh: "跃迁：人类书面记忆成为一张可检索的全球图谱；全球延迟降至毫秒级",
    },
    detail: {
      en: "ARPANET packets (1969) and Berners-Lee's hypertext (1991) fuse all prior externalisation layers into a single navigable graph. Any thought, once digitised, is reachable by anyone. Search engines become the world's external prefrontal cortex. For the first time, the cumulative output of human cognition forms a single interconnected structure.",
      zh: "ARPANET数据包（1969年）与伯纳斯-李的超文本（1991年）将所有先前的外化层融合成一张可导航的图谱。任何被数字化的思想，皆可被任何人访问。搜索引擎成为世界的外置前额叶皮层。人类认知的累积产出首次形成一个相互连接的单一结构。",
    },
    color: "#c4abff",
    glyph: "◈",
  },
  {
    year: { en: "2007 CE", zh: "2007年" },
    title: { en: "Smartphone", zh: "智能手机" },
    shift: {
      en: "The external lobe becomes pocket-sized and always-on",
      zh: "外置脑叶缩入口袋，随时在线",
    },
    bandwidth: {
      en: "Leap: permanent ambient coupling — human attention and the global knowledge graph merge in real time",
      zh: "跃迁：持续环境耦合——人类注意力与全球知识图谱实时融合",
    },
    detail: {
      en: "The iPhone (2007) and Android ecosystem couple the body to the internet continuously. GPS, camera, and sensors make the physical world machine-readable. Humans begin navigating, remembering, and calculating via the device rather than the brain. The boundary between 'thinking' and 'looking it up' begins to dissolve in everyday cognition.",
      zh: "iPhone（2007年）与安卓生态系统将身体与互联网持续耦合。GPS、摄像头与传感器使物理世界机器可读。人类开始借助设备而非大脑来导航、记忆与计算。在日常认知中，'思考'与'查询'之间的边界开始模糊消融。",
    },
    color: "#c4abff",
    glyph: "◉",
  },
  {
    year: { en: "1924 / 1970s / 2000s", zh: "1924年／1970年代／2000年代" },
    title: { en: "EEG & Early BCIs", zh: "脑电图与早期脑机接口" },
    shift: {
      en: "Neural signals read from outside the skull for the first time",
      zh: "神经信号首次从颅骨外部被读取",
    },
    bandwidth: {
      en: "Leap: ~1–10 bits/s cursor or letter selection — the brain begins to address machines directly",
      zh: "跃迁：约1至10比特/秒的光标或字母选择——大脑开始直接寻址机器",
    },
    detail: {
      en: "Hans Berger records the first human EEG in 1924. Jacques Vidal coins 'brain-computer interface' in 1973. By the 2000s, the BrainGate consortium enables paralysed patients to move computer cursors and robotic arms via intracortical electrode arrays. Thought begins, haltingly, to act on digital environments without muscle or voice as intermediary.",
      zh: "汉斯·贝格尔于1924年记录了首幅人类脑电图。雅克·维达尔于1973年提出'脑机接口'一词。2000年代，BrainGate联盟使瘫痪患者得以借助皮层内电极阵列操控计算机光标与机械臂。思想开始——虽然踉跄——在无需肌肉或语音作为中介的情况下作用于数字环境。",
    },
    color: "#f5c24d",
    glyph: "◈",
  },
  {
    year: { en: "2010s–2020s", zh: "2010年代—2020年代" },
    title: { en: "Neural Implants & AI Decoders", zh: "神经植入体与AI解码器" },
    shift: {
      en: "Imagined speech and handwriting decoded at near-conversational rate",
      zh: "想象中的言语与手写被以接近对话的速度解码",
    },
    bandwidth: {
      en: "Leap: ~60–90 words/min decoded speech (2023); Neuralink N1 enables cursor + typing; closing on biological speech bandwidth",
      zh: "跃迁：2023年解码语速达约60至90词/分钟；Neuralink N1实现光标与打字；逼近生物语音带宽",
    },
    detail: {
      en: "High-density Utah arrays, ECoG grids, and deep-learning decoders (Frank Willett et al., 2023) restore near-conversational text output to patients with paralysis. Neuralink's N1 chip (first human implant Jan 2024) enables wireless cursor and keyboard control. Semichronous and asynchronous BCI paradigms expand voluntary communication bandwidth toward the 150–200 wpm of natural speech.",
      zh: "高密度犹他阵列、皮层脑电网格与深度学习解码器（Willett等人，2023年）使瘫痪患者恢复接近对话速度的文本输出。Neuralink N1芯片（2024年1月首例人体植入）实现无线光标与键盘控制。同步与异步BCI范式将随意通讯带宽逼近自然语音的每分钟150至200词。",
    },
    color: "#f5c24d",
    glyph: "◆",
  },
  {
    year: { en: "? — Future", zh: "？——未来" },
    title: { en: "High-Bandwidth Networked Minds", zh: "高带宽联网心智" },
    shift: {
      en: "Cognition distributed across biological and synthetic substrates at broadband speed",
      zh: "认知以宽带速度分布于生物与合成基底之间",
    },
    bandwidth: {
      en: "Speculative: orders-of-magnitude beyond speech — concepts, not words; identity becomes a distributed process",
      zh: "推测性：远超语音的数量级——传递的是概念而非词语；身份成为分布式进程",
    },
    detail: {
      en: "SPECULATIVE — This node is not history. The logical extrapolation of the externalisation curve points toward brain-to-brain interfaces, persistent synthetic memory, and hybrid cognitive architectures. What counts as 'one mind' may become a regulatory and philosophical question before it is a technical one. The arc from cave art to cortical implant is the same arc: each step restructures what thinking is, and who controls it.",
      zh: "推测性内容——此节点并非历史。外化曲线的逻辑延伸指向脑对脑接口、持久合成记忆与混合认知架构。'一个心灵'的边界，在成为技术问题之前，或许先是监管与哲学问题。从洞穴壁画到皮层植入体的弧线始终如一：每一步都重构了'思考'的含义，以及谁来掌控它。",
    },
    color: "#ffd97a",
    glyph: "◇",
    speculative: true,
  },
];

/* ─── helpers ─────────────────────────────────────────────────── */
function L(
  lang: "en" | "zh",
  en: string,
  zh: string
): string {
  return lang === "zh" ? zh : en;
}

/* ─── sub-components ──────────────────────────────────────────── */
function NodeGlow({
  color,
  active,
  speculative,
}: {
  color: string;
  active: boolean;
  speculative?: boolean;
}) {
  return (
    <div
      className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full transition-all duration-300"
      style={{
        background: active
          ? `radial-gradient(circle, ${color}30 0%, ${color}08 70%)`
          : "transparent",
        border: speculative
          ? `2px dashed ${color}`
          : `2px solid ${active ? color : color + "55"}`,
        boxShadow: active ? `0 0 18px 4px ${color}55, 0 0 40px 8px ${color}22` : "none",
      }}
    >
      <div
        className="h-3 w-3 rounded-full transition-all duration-300"
        style={{
          background: color,
          opacity: active ? 1 : 0.55,
          boxShadow: active ? `0 0 8px 3px ${color}88` : "none",
        }}
      />
      {active && (
        <div
          className="absolute inset-0 animate-ping rounded-full"
          style={{ border: `1px solid ${color}44`, animationDuration: "2s" }}
        />
      )}
    </div>
  );
}

/* ─── connector SVG drawn between nodes (horizontal, mobile scrollable) ─── */
function ConnectorLine({
  color,
  nextColor,
  speculative,
}: {
  color: string;
  nextColor: string;
  speculative?: boolean;
}) {
  return (
    <div className="flex flex-shrink-0 items-center" style={{ width: "48px" }}>
      <svg width="48" height="12" viewBox="0 0 48 12" fill="none">
        <defs>
          <linearGradient id={`grad-${color.replace("#", "")}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={nextColor} />
          </linearGradient>
        </defs>
        <line
          x1="0"
          y1="6"
          x2="48"
          y2="6"
          stroke={`url(#grad-${color.replace("#", "")})`}
          strokeWidth="1.5"
          strokeDasharray={speculative ? "4 5" : undefined}
          className={speculative ? "" : "flow"}
        />
      </svg>
    </div>
  );
}

/* ─── main component ──────────────────────────────────────────── */
export default function CognitionTimeline() {
  const { lang } = useLang();
  const [active, setActive] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Scroll active node into view
  useEffect(() => {
    if (active === null || !trackRef.current) return;
    const nodes = trackRef.current.querySelectorAll("[data-node]");
    const el = nodes[active] as HTMLElement | undefined;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [active]);

  return (
    <section className="w-full">
      {/* header */}
      <div className="mb-8 text-center">
        <p className="label-mono mb-3">
          {L(lang, "The Long Externalisation", "认知的漫长外化史")}
        </p>
        <h2 className="display text-2xl text-ink-50 md:text-3xl">
          {L(lang, "Cognition Timeline", "认知演化时间线")}
        </h2>
        <p className="mt-2 text-sm text-ink-500">
          {L(
            lang,
            "Each step lowered the cost of moving thought between minds — restructuring identity, memory, and power.",
            "每一步都降低了思想在心灵之间流动的成本——重构了身份、记忆与权力。"
          )}
        </p>
        <div className="rule-flux mx-auto mt-4 h-px w-24" />
      </div>

      {/* ── horizontal scrollable track ── */}
      <div
        ref={trackRef}
        className="scrollbar-thin overflow-x-auto pb-4"
        style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
      >
        <div
          className="flex items-center"
          style={{ minWidth: "max-content", padding: "20px 32px" }}
        >
          {MILESTONES.map((m, i) => (
            <div key={i} className="flex items-center" data-node={i}>
              {/* node + year label */}
              <button
                onClick={() => setActive(active === i ? null : i)}
                className="flex flex-shrink-0 flex-col items-center gap-1.5 focus:outline-none"
                style={{ scrollSnapAlign: "center", width: "80px" }}
                aria-label={m.title[lang]}
                aria-pressed={active === i}
              >
                <NodeGlow
                  color={m.color}
                  active={active === i}
                  speculative={m.speculative}
                />
                <span
                  className="text-center font-mono text-[0.5rem] uppercase leading-tight tracking-wider"
                  style={{ color: active === i ? m.color : "#767ba2", maxWidth: "72px" }}
                >
                  {m.year[lang]}
                </span>
                <span
                  className={`text-center text-[0.65rem] font-semibold leading-tight ${lang === "zh" ? "zh" : ""}`}
                  style={{
                    color: active === i ? m.color : "#b0b5d8",
                    maxWidth: "72px",
                    filter: active === i ? `drop-shadow(0 0 6px ${m.color}88)` : "none",
                  }}
                >
                  {m.title[lang]}
                </span>
              </button>

              {/* connector between nodes */}
              {i < MILESTONES.length - 1 && (
                <ConnectorLine
                  color={m.color}
                  nextColor={MILESTONES[i + 1].color}
                  speculative={MILESTONES[i + 1].speculative}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── expanded detail card ── */}
      <div
        className={`transition-all duration-500 ${active !== null ? "mt-6 opacity-100" : "pointer-events-none mt-0 h-0 overflow-hidden opacity-0"}`}
      >
        {active !== null && (
          <div
            className="panel mx-auto max-w-2xl rounded-2xl p-6"
            style={{
              borderColor: MILESTONES[active].speculative
                ? `${MILESTONES[active].color}55`
                : `${MILESTONES[active].color}33`,
              boxShadow: `0 0 60px -20px ${MILESTONES[active].color}44`,
            }}
          >
            {/* speculative badge */}
            {MILESTONES[active].speculative && (
              <div
                className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1"
                style={{
                  borderColor: `${MILESTONES[active].color}55`,
                  background: `${MILESTONES[active].color}10`,
                }}
              >
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full"
                  style={{ background: MILESTONES[active].color }}
                />
                <span
                  className="font-mono text-[0.58rem] uppercase tracking-widest"
                  style={{ color: MILESTONES[active].color }}
                >
                  {L(lang, "Speculative — not yet history", "推测性内容——尚非历史")}
                </span>
              </div>
            )}

            {/* year */}
            <div
              className="mb-1 font-mono text-[0.6rem] uppercase tracking-[0.2em]"
              style={{ color: MILESTONES[active].color }}
            >
              {MILESTONES[active].year[lang]}
            </div>

            {/* title */}
            <h3
              className={`display text-xl text-ink-50 md:text-2xl ${lang === "zh" ? "zh" : ""}`}
            >
              {MILESTONES[active].title[lang]}
            </h3>

            {/* shift one-liner */}
            <p
              className={`mt-2 text-sm font-medium ${lang === "zh" ? "zh" : ""}`}
              style={{ color: MILESTONES[active].color }}
            >
              {MILESTONES[active].shift[lang]}
            </p>

            {/* bandwidth note */}
            <div
              className="mt-3 rounded-lg border px-3 py-2"
              style={{
                borderColor: `${MILESTONES[active].color}22`,
                background: `${MILESTONES[active].color}08`,
              }}
            >
              <span
                className="mr-2 font-mono text-[0.55rem] uppercase tracking-widest"
                style={{ color: MILESTONES[active].color }}
              >
                {L(lang, "Bandwidth leap", "带宽跃迁")}
              </span>
              <span className={`text-xs text-ink-300 ${lang === "zh" ? "zh" : ""}`}>
                {MILESTONES[active].bandwidth[lang]}
              </span>
            </div>

            {/* detail prose */}
            <p
              className={`mt-4 text-sm leading-relaxed text-ink-300 ${lang === "zh" ? "zh" : ""}`}
            >
              {MILESTONES[active].detail[lang]}
            </p>

            {/* milestone index indicator */}
            <div className="mt-5 flex items-center justify-between">
              <div className="flex gap-1">
                {MILESTONES.map((ms, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActive(idx)}
                    className="h-1.5 rounded-full transition-all duration-200"
                    style={{
                      width: idx === active ? "24px" : "6px",
                      background:
                        idx === active
                          ? MILESTONES[active].color
                          : idx < active
                          ? `${MILESTONES[idx].color}55`
                          : "#141d44",
                    }}
                    aria-label={ms.title[lang]}
                  />
                ))}
              </div>
              <button
                onClick={() => setActive(null)}
                className="font-mono text-[0.58rem] uppercase tracking-wider text-ink-500 transition hover:text-ink-300"
              >
                {L(lang, "× close", "× 收起")}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── legend ── */}
      <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ background: "#6ef0dd", boxShadow: "0 0 6px #6ef0dd88" }} />
          <span className="font-mono text-[0.58rem] uppercase tracking-wider text-ink-500">
            {L(lang, "Pre-historic", "史前")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ background: "#8fe3ff", boxShadow: "0 0 6px #8fe3ff88" }} />
          <span className="font-mono text-[0.58rem] uppercase tracking-wider text-ink-500">
            {L(lang, "Ancient", "古代")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ background: "#3ad0ff", boxShadow: "0 0 6px #3ad0ff88" }} />
          <span className="font-mono text-[0.58rem] uppercase tracking-wider text-ink-500">
            {L(lang, "Early modern", "近代早期")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ background: "#9b6cff", boxShadow: "0 0 6px #9b6cff88" }} />
          <span className="font-mono text-[0.58rem] uppercase tracking-wider text-ink-500">
            {L(lang, "Industrial–digital", "工业—数字时代")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ background: "#f5c24d", boxShadow: "0 0 6px #f5c24d88" }} />
          <span className="font-mono text-[0.58rem] uppercase tracking-wider text-ink-500">
            {L(lang, "Neural interfaces", "神经接口")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="h-3 w-3 rounded-full"
            style={{
              background: "transparent",
              border: "2px dashed #ffd97a",
            }}
          />
          <span className="font-mono text-[0.58rem] uppercase tracking-wider text-ink-500">
            {L(lang, "Speculative", "推测性")}
          </span>
        </div>
      </div>
    </section>
  );
}
