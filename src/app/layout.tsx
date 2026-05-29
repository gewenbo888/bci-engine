import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";

const TITLE_EN =
  "Brain-Computer Interface Engine · Neural Interfaces, Consciousness Connectivity & Human-Machine Civilization";
const TITLE_ZH =
  "脑机接口引擎 · 神经接口、意识连接与人机融合文明";
const DESC =
  "A civilisation-scale, bilingual exploration of brain-computer interfaces — neurons and synapses, EEG and invasive implants, neural decoding, memory and sensory augmentation, human-AI symbiosis, brain-to-brain networks, neural privacy, and the question of whether intelligence is beginning to escape the isolated biological brain and become interconnected cognitive infrastructure.";

export const metadata: Metadata = {
  metadataBase: new URL("https://bci-engine.psyverse.fun"),
  title: `${TITLE_EN} | ${TITLE_ZH}`,
  description: DESC,
  keywords: [
    "brain-computer interface", "BCI", "brain machine interface", "BMI", "neural interface",
    "neural decoding", "neural engineering", "neurotechnology", "neuroprosthetics", "Neuralink",
    "EEG", "ECoG", "invasive BCI", "non-invasive BCI", "neural implant", "motor decoding",
    "speech decoding", "visual cortex interface", "memory prosthetics", "cognitive augmentation",
    "neuroplasticity", "synapse", "neuron", "action potential", "connectome", "spiking neural network",
    "sensory substitution", "synthetic perception", "human enhancement", "human-AI symbiosis",
    "hybrid intelligence", "brain-to-brain", "BrainNet", "collective intelligence", "hive mind",
    "networked consciousness", "distributed cognition", "neural privacy", "neurorights", "neural data",
    "mind reading", "thought decoding", "digital consciousness", "mind uploading", "whole brain emulation",
    "post-biological civilization", "cybernetics", "extended mind", "consciousness", "cognition",
    "脑机接口", "神经接口", "神经解码", "神经工程", "神经假体", "Neuralink", "脑电图", "EEG",
    "侵入式脑机接口", "非侵入式脑机接口", "神经植入", "运动解码", "语言解码", "视觉皮层接口",
    "记忆假体", "认知增强", "神经可塑性", "突触", "神经元", "动作电位", "连接组", "脉冲神经网络",
    "感觉替代", "合成感知", "人类增强", "人机共生", "混合智能", "脑脑接口", "集体智能", "蜂巢思维",
    "网络化意识", "分布式认知", "神经隐私", "神经权利", "神经数据", "读心", "思维解码", "数字意识",
    "意识上传", "全脑仿真", "后生物文明", "控制论", "延展心智", "意识", "认知",
  ],
  authors: [{ name: "Gewenbo", url: "https://psyverse.fun" }],
  alternates: { canonical: "/", languages: { en: "/", "zh-CN": "/", "x-default": "/" } },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Brain-Computer Interface Engine · 脑机接口引擎 — Neural Interfaces, Neural Decoding, Human-AI Symbiosis & Human-Machine Civilization" }],
    title: TITLE_EN,
    description:
      "From speech to writing to the internet, civilisation has externalised cognition. Brain-computer interfaces may be the next transition — a bilingual atlas of neural decoding, memory and sensory augmentation, human-AI symbiosis, brain-to-brain networks, neural ethics and post-biological minds.",
    url: "https://bci-engine.psyverse.fun/",
    siteName: "Psyverse",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
  twitter: {
    images: ["/twitter-image.png"],
    card: "summary_large_image",
    title: TITLE_EN,
    description: "Brain-computer interfaces · neural decoding · memory & sensory augmentation · human-AI symbiosis · hive minds · neural privacy · post-biological civilization. A bilingual exploration of intelligence escaping the isolated brain.",
  },
  robots: { index: true, follow: true },
  other: { "theme-color": "#04060f" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Spectral:ital,wght@0,300;0,400;0,500;0,600;1,400&family=JetBrains+Mono:wght@300;400;500&family=Noto+Serif+SC:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: TITLE_EN,
              alternateName: TITLE_ZH,
              description: DESC,
              url: "https://bci-engine.psyverse.fun/",
              inLanguage: ["en", "zh-CN"],
              author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
              publisher: { "@type": "Organization", name: "Psyverse", url: "https://psyverse.fun/" },
            }),
          }}
        />
      </head>
      <body className="bg-void-950 text-ink-100 antialiased">
        {children}
        <Script src="https://analytics-dashboard-two-blue.vercel.app/tracker.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
