"use client";

import { ReactNode } from "react";
import { LangProvider, LangToggle, T, useLang } from "./lang";
import { SECTIONS, PANELS } from "./content";
import BCIField from "./BCIField";
import BCIDial from "./BCIDial";
import CognitionTimeline from "./CognitionTimeline";
import BrainCore from "./BrainCore";
import SignalPipeline from "./SignalPipeline";
import NeuralDecoderLab from "./NeuralDecoderLab";
import MemoryAugment from "./MemoryAugment";
import SensoryExpansion from "./SensoryExpansion";
import SymbiosisBoundary from "./SymbiosisBoundary";
import HiveMindNetwork from "./HiveMindNetwork";
import PostBiologicalSim from "./PostBiologicalSim";
import CognitionAnalyst from "./CognitionAnalyst";
import CognitionRadar from "./CognitionRadar";
import RecursiveBCIEngine from "./RecursiveBCIEngine";

function ConceptPanels({ id }: { id: string }) {
  const { lang } = useLang();
  const set = PANELS[id];
  if (!set) return null;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {set.map((c, i) => (
        <div key={i} className="panel rounded-xl p-5">
          <div key={lang} className={`display text-base text-flux-400 lang-fade ${lang === "zh" ? "zh" : ""}`}>{c.t[lang]}</div>
          <p key={`d-${lang}`} className={`mt-2 text-sm leading-relaxed text-ink-300 lang-fade ${lang === "zh" ? "zh" : ""}`}>{c.d[lang]}</p>
        </div>
      ))}
    </div>
  );
}

const VIS: Record<string, ReactNode> = {
  brain: <BrainCore />,
  bci: <SignalPipeline />,
  decode: <NeuralDecoderLab />,
  memory: <MemoryAugment />,
  sensory: <SensoryExpansion />,
  symbiosis: <SymbiosisBoundary />,
  hive: <HiveMindNetwork />,
  ethics: <ConceptPanels id="ethics" />,
  posthuman: <PostBiologicalSim />,
};

function Header() {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between border-b border-ink-100/10 bg-void-950/80 px-5 py-3 backdrop-blur md:px-9">
      <div className="flex items-center gap-3">
        <div className="grid h-8 w-8 place-items-center rounded-md border border-flux-500/30 bg-void-800">
          <svg viewBox="0 0 32 32" className="h-5 w-5">
            <g strokeWidth="1.3" fill="none">
              <path d="M5 9 C 11 12, 12 14, 16 16" stroke="#3ad0ff" opacity="0.9" />
              <path d="M27 9 C 21 12, 20 14, 16 16" stroke="#9b6cff" opacity="0.9" />
              <path d="M6 24 C 11 21, 13 18, 16 16" stroke="#2dd4bf" opacity="0.9" />
              <path d="M26 24 C 21 21, 19 18, 16 16" stroke="#ffd97a" opacity="0.85" />
            </g>
            <circle cx="5" cy="9" r="1.6" fill="#3ad0ff" />
            <circle cx="27" cy="9" r="1.6" fill="#9b6cff" />
            <circle cx="6" cy="24" r="1.6" fill="#2dd4bf" />
            <circle cx="26" cy="24" r="1.6" fill="#ffd97a" />
            <circle cx="16" cy="16" r="2.6" fill="#8fe3ff" />
          </svg>
        </div>
        <div className="leading-tight">
          <div className="display text-base text-ink-50">Brain-Computer Interface Engine</div>
          <div className="zh text-[0.6rem] text-ink-500">脑机接口引擎</div>
        </div>
      </div>
      <nav className="hidden gap-5 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-ink-500 lg:flex">
        <a href="#dial" className="hover:text-flux-400">Dial</a>
        <a href="#decode" className="hover:text-flux-400">Decode</a>
        <a href="#hive" className="hover:text-flux-400">Hive</a>
        <a href="#analyst" className="hover:text-flux-400">Analyst</a>
        <a href="#model" className="hover:text-flux-400">Model</a>
        <a href="#unified" className="hover:text-flux-400">Synthesis</a>
      </nav>
      <div className="flex items-center gap-3">
        <LangToggle />
        <a href="https://psyverse.fun" className="hidden font-mono text-[0.6rem] uppercase tracking-[0.18em] text-flux-500 hover:text-flux-400 sm:block">← Psyverse</a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-24">
      <div className="absolute inset-0 z-0">
        <BCIField />
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-void-950/30 via-transparent to-void-950" />
      <div className="relative z-20 mx-auto w-full max-w-6xl px-6 md:px-12">
        <div className="label-mono">Psyverse · the brain-computer interface engine</div>
        <div className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.3em] text-ink-500">
          EN · 中文 · neurons × interfaces × decoding × symbiosis × networked minds
        </div>
        <h1 className="display mt-6 text-5xl leading-[0.94] text-ink-50 md:text-8xl">
          Brain-Computer <span className="spark-text">Interface</span> Engine
        </h1>
        <h2 className="zh mt-3 text-3xl text-ink-200 md:text-5xl">脑机接口引擎</h2>

        <p className="mt-9 max-w-2xl font-serif text-lg leading-relaxed text-ink-100 md:text-xl">
          <T v={{
            en: "Speech, writing, printing, the telegraph, the internet — each externalised cognition and moved it more freely between minds. A brain-computer interface may be the next step: a direct channel between neural tissue and machine. This is an atlas of what that could become — medical restoration, cognitive augmentation, human-AI symbiosis, networked minds — and a careful one about what is established science, what is engineering frontier, and what is still only speculation.",
            zh: "言语、文字、印刷、电报、互联网——每一样都把认知外部化，并让它在心灵之间更自由地流动。脑机接口，或许是下一步：神经组织与机器之间的一条直接通道。这是一张图志：关于它可能成为什么——医学的复原、认知的增强、人机的共生、相连的心灵——也审慎地标明，哪一处是已确立的科学，哪一处是工程的前沿，哪一处仍只是推测。",
          }} />
        </p>

        <div className="mt-10 max-w-2xl panel rounded-lg p-6">
          <div className="label-mono">Central thesis · 核心论点</div>
          <p className="mt-3 font-serif text-xl leading-relaxed text-ink-50 md:text-2xl">
            <T v={{
              en: "Intelligence has been steadily escaping the isolated biological brain. The interface is where that escape becomes literal.",
              zh: "智能一直在稳步逃离那座孤立的生物大脑。接口，正是这场逃离变得字面成真的所在。",
            }} />
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-ink-500">
          <span>10 systems · 十大系统</span>
          <span>neuron → interface → network → civilisation</span>
          <span>science · frontier · speculation, marked as such</span>
        </div>
      </div>
    </section>
  );
}

function SectionBlock({ s, vis }: { s: (typeof SECTIONS)[number]; vis?: ReactNode }) {
  return (
    <section id={s.id} className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="label-mono"><T v={s.kicker} /></div>
        <div className="mt-3 flex items-baseline gap-4">
          <span className="display text-5xl text-flux-500/30">{s.num}</span>
          <div>
            <h2 className="display text-3xl text-ink-50 md:text-5xl"><T v={s.title} /></h2>
            <h3 className="mt-1 text-base text-flux-400 md:text-lg"><T v={s.sub} /></h3>
          </div>
        </div>
        <div className="mt-5 h-px rule-flux opacity-60" />
        <p className="mt-8 max-w-3xl font-serif text-lg leading-relaxed text-ink-200"><T v={s.body} /></p>
        <div className="mt-5 flex items-start gap-3 max-w-3xl">
          <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-gold-400" />
          <p className="font-serif text-base italic leading-relaxed text-gold-300/90"><T v={s.ask} /></p>
        </div>
        {vis && <div className="mt-12">{vis}</div>}
      </div>
    </section>
  );
}

function Body() {
  const { lang } = useLang();
  const unified = SECTIONS.find((s) => s.id === "unified")!;
  const rest = SECTIONS.filter((s) => s.id !== "unified");

  return (
    <main className="relative bg-void-950 text-ink-100">
      <Header />
      <Hero />

      {/* historical climb */}
      <section className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">The long externalisation · 漫长的外部化</div>
          <h2 className="display mt-3 text-4xl text-ink-50 md:text-5xl">
            <T v={{ en: "From speech to the neural link", zh: "从言语，到神经链接" }} />
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-lg leading-relaxed text-ink-200">
            <T v={{
              en: "Every leap in civilisation has lowered the cost of moving thought between minds — and each one restructured thought itself. The brain-computer interface is read here as the latest rung on a very old ladder, not a break from it.",
              zh: "文明的每一次跃迁，都降低了思想在心灵之间移动的代价——而每一次，都重构了思想本身。脑机接口在此被读作一道极古老的阶梯上最新的一阶，而非对它的断裂。",
            }} />
          </p>
          <div className="mt-12"><CognitionTimeline /></div>
        </div>
      </section>

      {/* ticker */}
      <div className="border-y border-ink-100/10 bg-void-900 py-2.5 overflow-hidden">
        <div className="whitespace-nowrap font-mono text-[0.65rem] uppercase tracking-[0.3em] text-flux-400/80">
          {(lang === "zh"
            ? "神经元 · 突触 · 动作电位 · 脑电图 · 皮层脑电 · 颅内电极 · 运动解码 · 语言解码 · 记忆假体 · 感觉替代 · 人机共生 · 脑脑接口 · 网络化意识 · 神经权利 · 全脑仿真 · 智能正逃离那座孤立的大脑 · "
            : "NEURON · SYNAPSE · ACTION POTENTIAL · EEG · ECoG · INTRACORTICAL · MOTOR DECODING · SPEECH DECODING · MEMORY PROSTHETICS · SENSORY SUBSTITUTION · HUMAN-AI SYMBIOSIS · BRAIN-TO-BRAIN · NETWORKED CONSCIOUSNESS · NEURORIGHTS · WHOLE BRAIN EMULATION · INTELLIGENCE IS ESCAPING THE ISOLATED BRAIN · ").repeat(2)}
        </div>
      </div>

      {/* Feature — the neural interface dial */}
      <section id="dial" className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">The neural interface dial · 神经接口旋钮</div>
          <h2 className="display mt-3 text-4xl text-ink-50 md:text-5xl">
            <T v={{ en: "Turn the dial, read the brain", zh: "转动旋钮，读取大脑" }} />
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-lg leading-relaxed text-ink-200">
            <T v={{
              en: "Three lenses on a single trade-off. Slide the interface from a scalp electrode to a cortical implant and watch resolution, bandwidth and surgical risk move together. Pick what to decode — a cursor, a sentence, an image — and follow the signal down the pipeline. Scale the bandwidth and see which capabilities the link can carry.",
              zh: "对同一道权衡的三道透镜。把接口从头皮电极滑向皮层植入物，看分辨率、带宽与手术风险一同移动。选择要解码之物——一个光标、一句话、一幅图像——并沿流水线追随那道信号。缩放带宽，看那条链路能承载哪些能力。",
            }} />
          </p>
          <div className="mt-10"><BCIDial /></div>
        </div>
      </section>

      {/* Sections 01–09 */}
      {rest.map((s) => (
        <SectionBlock key={s.id} s={s} vis={VIS[s.id]} />
      ))}

      {/* The Cognition Analyst — AI layer */}
      <section id="analyst" className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">The cognition analyst · 认知分析者</div>
          <h2 className="display mt-3 text-4xl text-ink-50 md:text-5xl">
            <T v={{ en: "Ask the open questions", zh: "追问那些开放的问题" }} />
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-lg leading-relaxed text-ink-200">
            <T v={{
              en: "The hardest questions about neural interfaces don't have one answer — they have several, depending on whom you ask. Pose a question, then hear it from a neuroscientist, an AI researcher, a cybernetics theorist, a consciousness analyst, a neural engineer and a civilisation futurist in turn. Where they agree is solid ground; where they diverge is the live frontier.",
              zh: "关于神经接口最困难的问题，并没有单一的答案——而是有数个，取决于你问的是谁。提出一个问题，再依次听神经科学家、AI 研究者、控制论理论家、意识分析者、神经工程师与文明未来学者作答。他们一致之处，是坚实的地面；他们分歧之处，便是活跃的前沿。",
            }} />
          </p>
          <div className="mt-10"><CognitionAnalyst /></div>
        </div>
      </section>

      {/* Meta-model — the cognitive civilisation radar */}
      <section id="model" className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">Meta-model · 元模型</div>
          <h2 className="display mt-3 text-4xl text-ink-50 md:text-5xl">
            <T v={{ en: "The architecture of cognitive civilisation", zh: "认知文明的建构" }} />
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-lg leading-relaxed text-ink-200">
            <T v={{
              en: "If a civilisation's cognition has an anatomy, it has ingredients. Score each era across eight of them — biological intelligence, neural connectivity, AI augmentation, information exchange, memory systems, collective coordination, consciousness expansion and digital infrastructure — and a distinctive shape appears. The isolated brain, the literate society, the networked present and the BCI futures each trace a very different polygon.",
              zh: "如果一个文明的认知有一套解剖结构，它便有其成分。把每一个时代，在八者上打分——生物智能、神经连接、AI 增强、信息交换、记忆系统、集体协调、意识扩展与数字基础设施——一个独特的形状便会显现。孤立的大脑、识字的社会、网络化的当下，与脑机接口的诸般未来，各自描出截然不同的多边形。",
            }} />
          </p>
          <div className="mt-6 max-w-3xl rounded-lg border border-flux-500/20 bg-void-900/50 p-4 font-mono text-[0.7rem] leading-relaxed text-flux-400/90">
            {lang === "zh"
              ? "认知文明 = 生物智能 + 神经连接 + AI 增强 + 信息交换 + 记忆系统 + 集体协调 + 意识扩展 + 数字基础设施"
              : "Cognitive Civilisation = Biological Intelligence + Neural Connectivity + AI Augmentation + Information Exchange + Memory Systems + Collective Coordination + Consciousness Expansion + Digital Infrastructure"}
          </div>
          <div className="mt-12"><CognitionRadar /></div>
        </div>
      </section>

      {/* Section 10 — the unified BCI model */}
      <section id={unified.id} className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono"><T v={unified.kicker} /></div>
          <div className="mt-3 flex items-baseline gap-4">
            <span className="display text-5xl text-flux-500/30">{unified.num}</span>
            <div>
              <h2 className="display text-3xl text-ink-50 md:text-5xl"><T v={unified.title} /></h2>
              <h3 className="mt-1 text-base text-flux-400 md:text-lg"><T v={unified.sub} /></h3>
            </div>
          </div>
          <div className="mt-5 h-px rule-flux opacity-60" />
          <p className="mt-8 max-w-3xl font-serif text-lg leading-relaxed text-ink-200"><T v={unified.body} /></p>
          <div className="mt-5 flex items-start gap-3 max-w-3xl">
            <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-gold-400" />
            <p className="font-serif text-base italic leading-relaxed text-gold-300/90"><T v={unified.ask} /></p>
          </div>
          <div className="mt-12"><RecursiveBCIEngine /></div>
        </div>
      </section>

      {/* Closing */}
      <section className="relative border-t border-ink-100/8 px-6 py-32 md:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="display text-4xl leading-snug text-ink-50 md:text-6xl">
            <T v={{ en: "For all of history, the brain was the one place no one else could enter. We are now building the door.", zh: "在全部历史中，大脑一直是那个无人能够进入的所在。我们如今，正在建造那扇门。" }} />
          </h2>
          <p className="mx-auto mt-8 max-w-2xl font-serif text-lg leading-relaxed text-ink-300">
            <T v={{
              en: "From speech to writing to the internet, civilisation advanced by externalising cognition and lowering the cost of moving it between minds. The brain-computer interface is the candidate next rung: not controlling machines with thoughts, but dissolving the last bottleneck between a mind and everything outside it. Whether that ends in a flowering of human capacity or the erosion of the private self is not written in the silicon — it is a choice about guardrails, access and intent. The direction of the arc seems clear; the destination does not.",
              zh: "从言语，到文字，到互联网，文明的前进，靠的是把认知外部化、并降低它在心灵之间移动的代价。脑机接口，是那候选的下一阶：不是用思想控制机器，而是消解一个心灵与它之外的一切之间、那最后的瓶颈。这会以人类能力的繁盛收场，还是以私密自我的侵蚀收场，并未写在硅片之中——它是一个关于护栏、准入与意图的选择。那道弧线的方向看来清楚；它的终点，并不。",
            }} />
          </p>
          <div className="mx-auto mt-10 max-w-xl rounded-lg border border-flux-500/25 bg-void-900 p-5">
            <p className="text-xs leading-relaxed text-ink-500">
              <T v={{
                en: "A conceptual, educational resource synthesising neuroscience, neural engineering, machine learning, cybernetics, consciousness studies and civilisation theory. Interpretive, not the last word — established science, engineering frontier and speculation are distinguished throughout, and speculation is marked as such.",
                zh: "一份概念性、教育性的资料，综合了神经科学、神经工程、机器学习、控制论、意识研究与文明理论。它是诠释，而非定论——已确立的科学、工程的前沿与推测，全篇皆有区分，推测之处亦已如实标明。",
              }} />
            </p>
          </div>
          <div className="mx-auto mt-12 h-px w-40 rule-flux" />
          <p className="mt-6 font-mono text-[0.6rem] uppercase tracking-[0.4em] text-flux-500/70">
            Brain-Computer Interface Engine · 脑机接口引擎 · Psyverse · 2026
          </p>
        </div>
      </section>

      <footer className="border-t border-ink-100/10 bg-void-950 px-6 py-16 md:px-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 md:grid-cols-3">
          <div>
            <div className="display text-xl text-ink-50">Brain-Computer Interface Engine</div>
            <div className="zh mt-1 text-sm text-ink-300">脑机接口引擎</div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-500">
              <T v={{ en: "Neurons and synapses, EEG and implants, neural decoding, memory and sensory augmentation, human-AI symbiosis, brain-to-brain networks, neural ethics and post-biological minds — and the question of whether intelligence is escaping the isolated brain to become interconnected cognitive infrastructure.", zh: "神经元与突触、脑电与植入物、神经解码、记忆与感官的增强、人机共生、脑脑网络、神经伦理与后生物的心灵——以及那个问题：智能是否正逃离孤立的大脑，去成为彼此相连的认知基础设施。" }} />
            </p>
          </div>
          <div>
            <div className="label-mono">Systems · 系统</div>
            <ul className="mt-4 space-y-1.5 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-ink-500">
              {SECTIONS.slice(0, 6).map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="hover:text-flux-400">{s.num} · <T v={s.title} /></a></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="label-mono">Companion archives</div>
            <ul className="mt-4 space-y-1.5 text-sm text-ink-300">
              <li><a href="https://consciousness.psyverse.fun" className="hover:text-flux-300">Consciousness · 意识</a></li>
              <li><a href="https://mind-vs-machine.psyverse.fun" className="hover:text-flux-300">Mind vs Machine · 心智与机器</a></li>
              <li><a href="https://information-engine.psyverse.fun" className="hover:text-flux-300">Information Engine · 信息引擎</a></li>
              <li><a href="https://flow-state.psyverse.fun" className="hover:text-flux-300">Flow State · 心流</a></li>
              <li className="pt-3"><a href="https://psyverse.fun" className="text-flux-500 hover:text-flux-300">↩ All Psyverse archives</a></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-12 h-px max-w-7xl rule-flux" />
        <div className="mx-auto mt-6 flex max-w-7xl items-center justify-between text-[0.58rem] uppercase tracking-[0.3em] text-ink-500">
          <div>© 2026 Gewenbo · Psyverse</div>
          <div>EN · 中文 · educational</div>
        </div>
      </footer>
    </main>
  );
}

export default function BCIEngine() {
  return (
    <LangProvider>
      <Body />
    </LangProvider>
  );
}
