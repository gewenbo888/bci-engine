"use client";

import { useState } from "react";
import { useLang, T } from "./lang";
import type { Bi } from "./lang";

/* ─── data ─────────────────────────────────────────────────────────────────── */

type Expert = {
  id: string;
  role: Bi;
  blurb: Bi;
  /** Full Tailwind classes for the active tab state */
  tabActive: string;
  border: string;       // border class
  bgFrom: string;       // gradient-from class
  textAccent: string;   // text colour class
};

const EXPERTS: Expert[] = [
  {
    id: "neuro",
    role:      { en: "Neuroscientist",           zh: "神经科学家" },
    blurb:     { en: "biology, signals, what the tissue actually supports",
                 zh: "生物学、信号、组织究竟支持什么" },
    tabActive: "border-axon-500/60 bg-axon-500/10 text-axon-500",
    border:    "border-axon-500/40",
    bgFrom:    "from-axon-500/[0.07]",
    textAccent:"text-axon-500",
  },
  {
    id: "ai",
    role:      { en: "AI Researcher",            zh: "AI 研究者" },
    blurb:     { en: "decoding, models, what machine learning can extract",
                 zh: "解码、模型、机器学习能提取什么" },
    tabActive: "border-flux-500/60 bg-flux-500/10 text-flux-400",
    border:    "border-flux-500/40",
    bgFrom:    "from-flux-500/[0.07]",
    textAccent:"text-flux-400",
  },
  {
    id: "cyber",
    role:      { en: "Cybernetics Theorist",      zh: "控制论理论家" },
    blurb:     { en: "feedback loops, human+machine as one system",
                 zh: "反馈回路、人与机器作为单一系统" },
    tabActive: "border-gold-500/60 bg-gold-500/10 text-gold-400",
    border:    "border-gold-500/40",
    bgFrom:    "from-gold-500/[0.07]",
    textAccent:"text-gold-400",
  },
  {
    id: "consciousness",
    role:      { en: "Consciousness Analyst",     zh: "意识分析者" },
    blurb:     { en: "the hard problem, selfhood, qualia",
                 zh: "困难问题、自我、感受质" },
    tabActive: "border-iris-500/60 bg-iris-500/10 text-iris-400",
    border:    "border-iris-500/40",
    bgFrom:    "from-iris-500/[0.07]",
    textAccent:"text-iris-400",
  },
  {
    id: "engineer",
    role:      { en: "Neural Engineer",           zh: "神经工程师" },
    blurb:     { en: "electrodes, bandwidth, materials, what's buildable now",
                 zh: "电极、带宽、材料、当下可以构建什么" },
    tabActive: "border-plasm-500/60 bg-plasm-500/10 text-plasm-500",
    border:    "border-plasm-500/40",
    bgFrom:    "from-plasm-500/[0.07]",
    textAccent:"text-plasm-500",
  },
  {
    id: "futurist",
    role:      { en: "Civilisation Futurist",     zh: "文明未来学者" },
    blurb:     { en: "long-term societal and civilisational consequences",
                 zh: "长远的社会与文明后果" },
    tabActive: "border-gold-400/60 bg-gold-400/10 text-gold-300",
    border:    "border-gold-400/40",
    bgFrom:    "from-gold-400/[0.07]",
    textAccent:"text-gold-300",
  },
];

/* ─── questions + expert answers ──────────────────────────────────────────── */

type QA = {
  q: Bi;
  answers: Record<string, Bi>;
};

const QUESTIONS: QA[] = [
  {
    q: {
      en: "Will we ever read silent inner thoughts, or only the intention to act?",
      zh: "我们能读取沉默的内心独白，还是只能读取行动的意图？",
    },
    answers: {
      neuro: {
        en: "Current implants sit in motor and speech-planning cortex and intercept preparation signals — the neural activity that immediately precedes an action. What we call 'inner speech' is distributed and overlapping: some of it looks like attenuated motor-planning, some implicates higher association areas the probes don't reach. The honest position is that intention-to-act is tractable today; free, unprimed inner monologue is not, and it is unclear whether a clean neural correlate of it even exists.",
        zh: "目前的植入物位于运动皮层与语言规划皮层，截取的是预备信号——紧接在行动前发生的神经活动。我们所说的『内心语言』是分布式且相互重叠的：一部分看起来像是被衰减的运动规划，一部分则牵涉探针尚未触及的高级联合区域。诚实的立场是：行动意图，今天是可处理的；自由的、未经启动的内心独白，则不然，而且尚不清楚是否存在其清晰的神经相关物。",
      },
      ai: {
        en: "Decoders are trained to find statistical regularities in neural firing patterns and map them onto a label space — imagined handwriting, attempted speech, visual imagery. They are extraordinarily good at recovering what the person was trying to express within the category space they were trained on. They do not generalise to unstructured, unsolicited thought; the model has no target. Reading spontaneous inner speech would require knowing what to look for before you look — a hard bootstrapping problem that current architectures don't solve.",
        zh: "解码器被训练来寻找神经放电模式中的统计规律，并将其映射到一个标签空间——想象的手写、尝试的言语、视觉意象。在所训练的类别空间内，它们极善于恢复当事人试图表达之物。然而它们不能推广到无结构的、未经启动的思想；模型没有目标。读取自发的内心言语，需要在你开始寻找之前便知道该寻找什么——这是当前架构所无法解决的自举难题。",
      },
      cyber: {
        en: "The systemic distinction matters: intention-to-act is a control signal — it has a reference value and a direction, which is exactly what a feedback controller can intercept. Inner thought is more like state noise: complex, high-dimensional, purpose-indeterminate. Cybernetics handles closed-loop action beautifully but has no clean formalism for eavesdropping on open-ended internal state. The gap is not just engineering; it is a conceptual mismatch between what the brain does privately and what a controller needs to read.",
        zh: "系统性的区别至关重要：行动意图是一个控制信号——它有参考值和方向，这正是反馈控制器可以截取的东西。内心思想更像状态噪声：复杂、高维、目的未定。控制论能漂亮地处理闭环行动，但对于窃听开放式内部状态，并没有清晰的形式框架。这道鸿沟不仅是工程问题，更是大脑私下所做之事与控制器所需读取之物之间的概念性错位。",
      },
      consciousness: {
        en: "The 'inner monologue' is already philosophically murky. Much of what we call silent thought has no linguistic form; it is imagistic, affective, pre-conceptual. Phenomenology suggests that even the self is not a stable observer watching a stream of inner speech, but a series of micro-experiences that narrativise retrospectively. So 'reading thought' may be a category error — the inner commentary we could read is a surface performance, not the deeper process from which it emerges.",
        zh: "『内心独白』本身在哲学上已经含混。我们称之为静默思想的大部分内容，并无语言形式；它是意象性的、情感性的、前概念性的。现象学表明，即便是『自我』也不是一个静静旁观内心言语之流的稳定观察者，而是一系列事后叙事化的微体验。因此，『读取思想』或许是一个范畴错误——我们能读取的内心注释，是一种表层的表演，而非催生它的更深层过程。",
      },
      engineer: {
        en: "The engineering limitation is spatial resolution and coverage. A 96-electrode Utah array samples a small cortical patch at single-neuron resolution; a high-density ECoG grid covers more surface but resolves groups not individuals. Inner speech is suspected to involve prefrontal, parietal and temporal regions simultaneously — areas spread centimetres apart. We have no implant that can coherently record all of them at once in a human patient. Until coverage and density both scale by orders of magnitude, spontaneous thought is out of reach regardless of the decoder.",
        zh: "工程上的限制在于空间分辨率与覆盖范围。一个96电极的犹他阵列以单神经元分辨率采样一小片皮层；高密度皮层脑电图网格覆盖更多表面，但分辨的是群体而非个体。内心言语被认为同时涉及前额叶、顶叶和颞叶区域——相互间隔数厘米的区域。目前没有植入物能在人类患者身上同时连贯地记录所有这些区域。在覆盖范围和密度都提升数个数量级之前，无论解码器多么精良，自发思想都无从触及。",
      },
      futurist: {
        en: "The question of 'only intention' versus 'full thought' draws the line that will define neurorights for centuries. A civilisation that can read intention-to-act creates sports officials, lie-detection systems and criminal-justice tools — already destabilising. One that can read inner monologue ends the concept of a private self as a historical baseline. The good news is that the hard biology gives us time to build the institutions. The risk is assuming we have more time than we do.",
        zh: "『仅仅是意图』还是『完整思想』这个问题，划定了将决定数个世纪神经权利的界线。一个能够读取行动意图的文明，会催生体育裁判工具、测谎系统和刑事司法工具——已然足够颠覆性。而一个能读取内心独白的文明，则终结了作为历史基准的私密自我这一概念。好消息是，艰难的生物学给了我们建立制度的时间。风险在于假设我们拥有比实际更多的时间。",
      },
    },
  },

  {
    q: {
      en: "Where does the self end once a BCI is always on?",
      zh: "当脑机接口永久开启，自我在何处终结？",
    },
    answers: {
      neuro: {
        en: "The brain is plastic: it absorbs new inputs and rewires around them. BCI users who operate devices for years report the device beginning to feel like a limb — the tool stops appearing as a tool and starts appearing as an extension of motor intentionality. Neuroimaging confirms shifts in cortical representation. The biology does not draw a hard line at the skull; it draws the self wherever reliable, predictable sensorimotor loops live.",
        zh: "大脑是可塑的：它吸收新的输入并围绕它们重新接线。长年操作设备的脑机接口用户报告说，设备开始感觉像一条肢体——工具不再呈现为工具，而开始呈现为运动意图性的延伸。神经影像证实了皮层表征的迁移。生物学并不在颅骨处划一道硬线；它把自我划在任何可靠的、可预测的感觉运动回路所在之处。",
      },
      ai: {
        en: "From an information-processing standpoint the boundary question is about attribution, not substance. A tightly coupled AI that completes your sentence before you finish thinking it generates an output you could not distinguish from your own cognition — but its parameters are external, trained on data you did not choose, optimising objectives that may not be yours. The seam is invisible but it exists. An always-on AI layer is a ghostwriter with unprecedented access to your drafts.",
        zh: "从信息处理的角度来看，边界问题关乎归属，而非实质。一个在你完成思考之前便补全你句子的紧耦合AI，产生的输出让你无法与自己的认知相区分——但它的参数是外部的，基于你未曾选择的数据训练，优化着可能并非你的目标。接缝是不可见的，但它存在。一个永久开启的AI层，是一位对你草稿拥有空前访问权的捉刀人。",
      },
      cyber: {
        en: "Cybernetics dissolves the question constructively: the relevant unit of analysis is the loop, not the node. When the latency between human intention and machine response drops below the perceptual threshold, the system — brain plus device — becomes a single control system. Whether the self 'ends' somewhere inside that loop is not a cybernetic question; it is a political one about who holds the gain knobs on the external part. The engineering is not the danger. The governance is.",
        zh: "控制论从建设性的角度消解了这个问题：相关的分析单元是回路，而非节点。当人类意图与机器响应之间的延迟降至感知阈值以下，这个系统——大脑加设备——便成为单一的控制系统。自我是否在回路中的某处『终结』，这不是控制论问题；这是关于谁掌控外部部分增益旋钮的政治问题。工程本身不是危险所在。治理才是。",
      },
      consciousness: {
        en: "The hard problem bites here. Even if the neural correlates of decision-making are seamlessly shared with a device, the question of what it feels like from the inside is untouched. Does the phenomenal sense of being 'me' expand to include the device, or is it always located at the biological node? First-person reports from cochlear implant and limb-prosthetic users suggest gradual incorporation of devices into the body schema — but whether that extends to felt selfhood or remains a functional tool-use is philosophically contested and empirically understudied.",
        zh: "困难问题在此咬合。即便决策过程的神经相关物与设备无缝共享，内在感受究竟是什么这个问题依然未被触及。作为『我』的现象性感受，会扩展以包含设备，还是始终定位于生物节点？来自人工耳蜗和肢体假体用户的第一人称报告，提示设备逐渐被纳入身体图式——但这是否延伸至感受性的自我认同，还是仍然停留于功能性的工具使用，在哲学上仍有争议，在实证上研究不足。",
      },
      engineer: {
        en: "Power cycles matter. Today's implants require battery management, wireless charging, firmware updates. The 'always-on' premise is an engineering aspiration not yet reality — even Neuralink's current device operates in sessions. What changes when it truly never turns off is less about philosophical selfhood than about data exhaust: a continuous neural log creates a permanent record of every state, decision and intention. The security surface of the self scales with uptime.",
        zh: "电源周期至关重要。今天的植入物需要电池管理、无线充电、固件更新。『永久开启』是一个工程上的愿景，尚未成为现实——即便是 Neuralink 目前的设备也是以会话方式运行的。当它真正永不关闭时，改变的与其说是哲学意义上的自我，不如说是数据尾气：一份持续的神经日志，创建出每一个状态、决策与意图的永久记录。自我的安全面，随运行时间同步扩张。",
      },
      futurist: {
        en: "Historically, every major cognitive prosthetic — writing, print, the web — redefined what it meant to be a competent self without erasing the experience of being a self. The person with a search engine inside their skull is still a person, arguably a richer one. The civilisational risk is not existential dissolution but dependency lock-in: a generation raised with BCIs may find unaided cognition impaired, as we find sustained attention impaired after years of smartphones. Self changes, not ends.",
        zh: "历史上，每一种重大的认知假体——书写、印刷、互联网——都重新定义了『有能力的自我』意味着什么，却并未抹除作为自我的体验。颅内有搜索引擎的人，仍然是一个人，可以说是更丰富的人。文明层面的风险不是存在性的消融，而是依赖锁定：在脑机接口中成长的一代，可能会发现未辅助的认知受损，正如经年使用智能手机后我们发现持续注意力受损一样。自我在改变，而非终结。",
      },
    },
  },

  {
    q: {
      en: "Could minds be networked into a shared consciousness?",
      zh: "心灵能否被联网成一种共享意识？",
    },
    answers: {
      neuro: {
        en: "The first brain-to-brain demonstrations exist: a decoded motor signal from one person can trigger TMS stimulation in another, producing a crude intentional action across two skulls. Small 'BrainNet' setups have let two or three people share noisy binary signals to solve simple cooperative tasks. These are proofs of concept, not shared consciousness — the bandwidth is a few bits per minute, the latency is seconds, and no subjective content is transferred. Nothing in current neuroscience contradicts the possibility in principle; the gap to genuine shared phenomenology is vast.",
        zh: "最初的脑对脑演示已经存在：来自一个人的已解码运动信号，可以触发对另一个人的经颅磁刺激，在两个颅骨之间产生粗糙的有意行动。小型『BrainNet』装置已让两三个人共享带噪的二进制信号，以解决简单的协作任务。这些是概念验证，而非共享意识——带宽是每分钟几比特，延迟是秒级，且没有主观内容被传输。当前神经科学中没有任何东西在原则上反驳这种可能性；但通往真正共享现象学的鸿沟是巨大的。",
      },
      ai: {
        en: "A shared-cognition layer is, at the engineering level, a multi-agent coordination problem. Current AI models can share embedding spaces and jointly reason over inputs from many sources — that is already a form of pooled cognition. Connecting biological brains into such a substrate requires real-time, low-latency, high-bandwidth encoding of neural state into a form that another system can usefully condition on. That is a tractable research direction, not magic. Whether the result would feel like shared consciousness rather than shared output is a different question entirely.",
        zh: "共享认知层，在工程层面，是一个多智能体协调问题。当前的AI模型可以共享嵌入空间，并在来自多个来源的输入上联合推理——这已经是一种汇聚认知的形式。将生物大脑连接到这样的基底上，需要将神经状态实时、低延迟、高带宽地编码为另一系统可以有效条件化的形式。这是一个可行的研究方向，而非魔法。结果是否会感觉像共享意识而非共享输出，则是完全不同的问题。",
      },
      cyber: {
        en: "Norbert Wiener asked this question in 1948: what is the organisation that persists when a system is divided and rejoined? A networked mind is a coupled system; its behaviour emerges from the interaction, not from any single node. The interesting cybernetic observation is that culture and language have always been a low-bandwidth version of exactly this — shared representations that couple minds and allow coordinated action without shared experience. A neural network would add intimacy and speed, not a new kind of coupling.",
        zh: "诺伯特·维纳在1948年就提出了这个问题：当一个系统被分割再重组时，什么样的组织得以留存？一个网络化的心灵是一个耦合系统；其行为从交互中涌现，而非来自任何单个节点。有趣的控制论观察是，文化与语言向来就是低带宽版本的这种东西——使心灵相互耦合并允许协调行动的共享表征，而无需共享体验。神经网络会增加亲密度与速度，而非一种新型的耦合。",
      },
      consciousness: {
        en: "This is where the hard problem becomes politically urgent. Even granting that two brains could share neural state at high bandwidth, the question of whether there is one experiential viewpoint, two, or something entirely novel is not answered by the neuroscience. Parfit's work on personal identity suggests identity is already less determinate than we feel it to be — split-brain cases, hemisphere disconnection, even dissociation hint at the self being a loose coalition. A networked mind might not merge selves so much as reveal that discrete selfhood was always approximate.",
        zh: "这正是困难问题变得政治上紧迫的地方。即便承认两个大脑可以以高带宽共享神经状态，关于是否存在一个体验视角、两个，还是某种全然崭新之物，神经科学并未作答。帕菲特关于人格同一性的工作表明，同一性本就比我们所感受的更不确定——裂脑案例、半球断连，甚至解离，都暗示自我是一个松散的联盟。一个网络化的心灵，与其说是在融合诸自我，不如说是在揭示离散的自我认同从来都只是近似的。",
      },
      engineer: {
        en: "The bandwidth required is sobering. Conveying anything close to the richness of a moment of experience — even a single vivid memory — probably requires transmitting something on the order of the cortical state behind it, which is millions of neurons at millisecond resolution. At current recording rates, that is years of data per second of experience. Compression and encoding could shrink this enormously, but the target codec for 'what it feels like to see red' does not exist and we do not know what its inputs are. Shared-cognition prototypes that work on cooperative tasks are real. Shared phenomenology is not on any credible engineering roadmap.",
        zh: "所需的带宽令人清醒。传递哪怕接近一刻体验之丰富性的内容——即便是单一的鲜明记忆——大概需要传输其背后皮层状态量级的东西，即毫秒分辨率下的数百万个神经元。以当前的记录速率，这是每秒体验对应数年的数据。压缩与编码可以大幅缩减，但『看到红色的感受是什么』的目标编解码器并不存在，我们也不知道其输入是什么。在协作任务上有效的共享认知原型是真实的。共享现象学，则不在任何可信的工程路线图上。",
      },
      futurist: {
        en: "A networked consciousness would represent the largest qualitative shift in the structure of civilisation since writing. Writing externalised memory without merging minds; a neural network would externalise — or dissolve — the boundary between minds. The precautionary question is whether individual selfhood is a bug or a feature: it creates friction, misunderstanding, loneliness — but also dissent, originality, the immune diversity of culture. A hive that agrees perfectly is fragile to novel challenges. Keeping some bandwidth limitation may be a civilisational good, not a technical failure to fix.",
        zh: "一种网络化的意识，将代表文明结构自书写以来最大的质变。书写在不融合心灵的前提下使记忆外化；神经网络将使心灵之间的边界外化——或消解。这里的预防性问题是：个体自我认同是一个缺陷还是一个特性？它制造摩擦、误解、孤独——但也产生异见、独创性与文化的免疫多样性。完美一致的蜂巢，对新奇挑战是脆弱的。保留某些带宽限制，或许是文明层面的善，而非有待修复的技术失败。",
      },
    },
  },

  {
    q: {
      en: "Is mental privacy a right or a temporary technical accident?",
      zh: "精神隐私是一项权利，还是一桩暂时的技术性偶然？",
    },
    answers: {
      neuro: {
        en: "For all of human history, mental privacy was a physical fact: the skull was impenetrable to any external observer at the resolution of individual thought. This is not a right that was asserted; it was an architectural given that no one needed to protect because no one could violate it. Neurotechnology is converting this physical given into a technical negotiation — and the neuroscience behind the threat is real: decoding of visual imagery, emotional valence, linguistic content from non-invasive and minimally invasive recordings has been demonstrated in peer-reviewed research.",
        zh: "在人类历史的全部时间里，精神隐私是一个物理事实：颅骨对任何外部观察者而言，在单个思想的分辨率上都是不可穿透的。这不是一项被主张的权利；它是一个没有人需要保护的架构性既定——因为没有人能够侵犯它。神经技术正在把这一物理既定转变为技术谈判——而这一威胁背后的神经科学是真实的：视觉意象、情感效价、语言内容的解码，已在经同行评审的研究中从非侵入式和最小侵入式记录中得到证明。",
      },
      ai: {
        en: "The machine-learning angle is especially sharp: models trained on large populations can extract information a subject did not intend to share, from data the subject did not know was being collected. Face recognition can infer political affiliation; gait analysis can infer medication; cortical activity can reconstruct viewed images. The troubling thing about this kind of inference is that no decoder trained specifically on your brain is needed — population-level models transfer well. Mental privacy is therefore not just about who has an implant.",
        zh: "机器学习的角度尤为尖锐：在大规模人群上训练的模型，能从当事人不知道正在被收集的数据中，提取当事人无意分享的信息。人脸识别可以推断政治倾向；步态分析可以推断用药情况；皮层活动可以重建所观看的图像。这类推断令人不安之处在于，无需专门针对你的大脑训练的解码器——群体级别的模型迁移性良好。因此，精神隐私不仅仅关乎谁拥有植入物。",
      },
      cyber: {
        en: "A cybernetic view says that privacy is not a state of nature; it is a design property of a communication system. Whether information leaks is a function of channel architecture, encoding and access control — all engineerable. The fact that the brain's signals now leak beyond the skull is a design failure waiting to be addressed, not a metaphysical condition to lament. Differential privacy, secure enclaves and on-device processing already show how to extract aggregate benefit from sensitive data without exposing individuals. The problem is tractable. The will to solve it is the bottleneck.",
        zh: "控制论的观点认为，隐私不是自然状态；它是通信系统的一种设计属性。信息是否泄漏，是信道架构、编码与访问控制的函数——所有这些都是可工程化的。大脑信号现在泄漏到颅骨之外，这是一个有待处理的设计失败，而非一个值得哀叹的形而上学条件。差分隐私、安全飞地和设备端处理，已经展示了如何在不暴露个人的情况下从敏感数据中提取聚合收益。问题是可解决的。解决它的意志，才是瓶颈。",
      },
      consciousness: {
        en: "The question assumes a stable category called 'private mental content'. But phenomenology suggests experience is not neatly pre-formed before being expressed — much of what we call thought is constituted in the act of articulation, not deposited in the brain waiting to be retrieved. If that is right, reading 'thought' always reads a partial, distorted echo of the process, not the process itself. Privacy may be ontologically safe even where it is technically violated, because what is read is a rendering, not the original. This is not comfort; it is a subtler threat.",
        zh: "这个问题预设了一个叫做『私密精神内容』的稳定类别。但现象学表明，体验在被表达之前并非整洁地预先成形——我们称之为思想的大部分内容，是在表达的行动中被建构的，而非预先存放在大脑中等待被提取。若此说为真，读取『思想』总是读取过程的一个局部的、失真的回声，而非过程本身。即便在技术层面被侵犯，隐私在本体论层面或许仍是安全的，因为被读取的是一个渲染结果，而非原件。这并非慰藉；它是一种更为微妙的威胁。",
      },
      engineer: {
        en: "Technical accidents are just unpatched systems. Today's consumer-grade EEG can be bought for under two hundred dollars and decodes emotional state with modest accuracy; research-grade systems do considerably more. The privacy violation does not require a skull implant — it requires sitting in a room with a sensor. The engineering question is whether we build hardened, privacy-preserving neural processing into devices before or after the abuse cases arrive. History with genomic data and social media data suggests the industry does not self-regulate early enough.",
        zh: "技术性偶然不过是未打补丁的系统。今天，消费级脑电图可以以不到两百美元购得，并以适度的精度解码情绪状态；研究级系统所能做到的要多得多。隐私侵犯不需要颅内植入物——它需要的只是坐在一个有传感器的房间里。工程问题在于，我们是在滥用案例出现之前，还是之后，将强化的、保护隐私的神经处理内置到设备中。基因组数据和社交媒体数据的历史表明，行业不会足够早地自我监管。",
      },
      futurist: {
        en: "Every right is a contingent historical achievement, not a Platonic given — and some rights were forced into existence by the technologies that threatened them. Freedom of the press emerged from printing; data protection emerged from databases. The question is whether societies act on neurorights before or after the violations accumulate. Chile became the first country to enshrine neurorights in its constitution in 2021; several others are legislating. The optimistic reading is that the law is, for once, moving at nearly the speed of the technology. Whether it keeps pace is the civilisational bet.",
        zh: "每一项权利，都是偶然的历史成就，而非柏拉图式的既定——而有些权利，是被威胁它们的技术逼出来的。新闻自由伴随印刷术而来；数据保护伴随数据库而来。问题在于，社会是在侵犯积累之前，还是之后，就神经权利采取行动。智利于2021年成为第一个将神经权利写入宪法的国家；其他几个国家正在立法。乐观的解读是，法律这一次，几乎以接近技术的速度在运动。它能否保持同步，则是那个文明层面的赌注。",
      },
    },
  },

  {
    q: {
      en: "Could a mind be uploaded — and would it be you?",
      zh: "心灵能否被上传——而那还会是你吗？",
    },
    answers: {
      neuro: {
        en: "Whole-brain emulation requires a complete structural map of the connectome — every neuron, every synapse, their chemical identities and plasticity states — plus a dynamical model accurate enough to reproduce the firing patterns. We have achieved this for C. elegans (302 neurons) and are progressing through the Drosophila larva (3,016 neurons). The human brain is roughly a hundred thousand times more complex, and the structural connectome may not be sufficient: glial cells, neuromodulator concentrations, ionic gradients and subcellular dynamics all contribute to computation. A static wiring map is necessary but not sufficient, and current imaging techniques cannot capture it at full human scale.",
        zh: "全脑仿真需要连接组的完整结构图谱——每一个神经元、每一个突触、它们的化学特性与可塑性状态——加上足以重现放电模式的精确动力学模型。我们已为秀丽隐杆线虫（302个神经元）实现了这一点，并正在通过果蝇幼虫（3016个神经元）推进。人类大脑大约复杂十万倍，而结构性连接组或许还不够：神经胶质细胞、神经调质浓度、离子梯度和亚细胞动力学都对计算有所贡献。静态接线图是必要的，但还不充分，而当前的成像技术无法以完整的人类规模捕获它。",
      },
      ai: {
        en: "The computational requirements are tractable in principle. A cortical simulation at physiological scale would require roughly an exaFLOP sustained — expensive but not physically impossible with projected hardware. The harder problem is the emulation fidelity: running a simulation of a brain is not the same as running that brain. Current AI architectures are good at approximating functions but not at preserving the exact dynamical trajectory that constitutes personal memory and style. Even if the pattern matches statistically, the causal history that makes it 'you' may be irreproducible.",
        zh: "计算需求在原则上是可行的。生理规模的皮层模拟大约需要持续一个百亿亿级浮点运算——昂贵，但以预期的硬件水平并非物理上不可能。更难的问题是仿真保真度：运行大脑的模拟，与运行那个大脑并不相同。当前的AI架构擅长近似函数，但不擅长保留构成个人记忆与风格的精确动力学轨迹。即便模式在统计上匹配，使其成为『你』的因果历史或许是不可复制的。",
      },
      cyber: {
        en: "A cybernetics framing says: the question is whether the transfer is isomorphic — does the new substrate preserve the input-output relationships and the internal state transitions? If it does, then in the functional sense the system has been moved, not copied. The word 'upload' is slightly misleading; a better frame is 'substrate migration'. Whether the result is 'you' then depends on your theory of personal identity — a functional continuity account says yes; a biological continuity account says no; a psychological continuity account gives a complicated answer.",
        zh: "控制论的框架是：问题在于这次转移是否同构——新基底是否保留了输入输出关系和内部状态转换？如果是，那么在功能意义上，系统被移动了，而非被复制了。『上传』这个词略有误导；更好的框架是『基底迁移』。结果是否是『你』，取决于你的人格同一性理论——功能连续性理论说是；生物连续性理论说否；心理连续性理论给出一个复杂的答案。",
      },
      consciousness: {
        en: "This is the hard problem wearing its sharpest edge. A perfect functional emulation — one that responds to every input just as you would — might be a philosophical zombie: the lights are on in terms of behaviour but there is no experience inside. Consciousness, on most serious accounts, cannot be verified from the outside, which means we have no way to confirm that an upload is conscious rather than an exquisitely detailed impersonation. More troubling: the question 'would it be you?' is not obviously well-formed. Personal identity over time is already a process, not a thing — the upload question just makes the arbitrariness of our usual identity criteria visible.",
        zh: "这是困难问题以其最锋利的一面呈现。一个完美的功能性仿真——对每一个输入的回应与你完全相同——或许是一具哲学上的僵尸：从行为上看，灯是亮的，但内部没有体验。根据大多数严肃的理论，意识无法从外部得到验证，这意味着我们没有办法确认一次上传是有意识的，而非极其精细的模仿。更令人不安的是：『那还会是你吗？』这个问题本身就不显然是良好定义的。时间维度上的人格同一性本就是一个过程，而非一个事物——上传问题只是让我们通常的同一性标准的任意性变得可见。",
      },
      engineer: {
        en: "The practical obstacle is destructive versus non-destructive scanning. The most credible path to a connectome at nanometre resolution is serial electron microscopy: slice the brain, image each slice, reconstruct computationally. This is inherently lethal. Non-destructive whole-brain scanning at equivalent resolution does not exist — MRI and CT see anatomy at millimetre scale, a billion times coarser than synapses. Even if we imagine future non-destructive scanning capable enough, the data rate for a full human brain would dwarf current storage and compute capacities by many orders of magnitude. This is on the research frontier, not on an engineering horizon.",
        zh: "实际障碍在于破坏性扫描与非破坏性扫描之间的选择。以纳米分辨率获得连接组的最可信路径是序列电子显微镜：切片大脑、逐片成像、计算重建。这本质上是致命的。等效分辨率下的非破坏性全脑扫描并不存在——MRI和CT以毫米尺度观察解剖结构，比突触粗粒一十亿倍。即便我们设想未来有足够强大的非破坏性扫描，完整人脑的数据率将以多个数量级超过当前的存储和计算能力。这在研究前沿，而非工程视野之内。",
      },
      futurist: {
        en: "The upload question is really two questions dressed as one. The first is technical survival: could a pattern identical to your current mental state continue to run somewhere? Probably yes, eventually. The second is metaphysical continuity: is the pattern that runs tomorrow the same person who went to sleep tonight? Our intuitions were calibrated on a world where persons are biological singularities; they give inconsistent answers in a world of copies and substrate migrations. The civilisational stakes are enormous — a world with copyable, backed-up minds has utterly different economics, power structures and concepts of death. We should think about it clearly before the first demonstration forces us to improvise.",
        zh: "上传问题实际上是乔装成一个问题的两个问题。第一个是技术性存续：与你当前精神状态完全相同的模式，能否在某处继续运行？最终而言，大概可以。第二个是形而上学的连续性：明天运行的那个模式，与今晚入睡的那个人是同一个人吗？我们的直觉是在一个人是生物单例的世界中校准的；在一个有副本和基底迁移的世界里，它们给出不一致的答案。文明层面的利害是巨大的——一个心灵可被复制、有备份的世界，有着截然不同的经济结构、权力结构和死亡概念。我们应当在第一次演示迫使我们即兴应对之前，把它想清楚。",
      },
    },
  },
];

/* ─── component ─────────────────────────────────────────────────────────────── */

export default function CognitionAnalyst() {
  const { lang } = useLang();
  const [qi, setQi] = useState(0);
  const [expertId, setExpertId] = useState("neuro");

  const q = QUESTIONS[qi];
  const activeExpert = EXPERTS.find((e) => e.id === expertId) ?? EXPERTS[0];

  return (
    <div className="panel rounded-2xl p-5 md:p-8">
      <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">

        {/* ── left: question selector ─────────────────────────────────────── */}
        <div>
          <div className="label-mono mb-4">
            {lang === "zh" ? "选择一个问题" : "choose a question"}
          </div>
          <div className="space-y-2">
            {QUESTIONS.map((item, i) => (
              <button
                key={i}
                onClick={() => setQi(i)}
                className={`block w-full rounded-lg border px-4 py-2.5 text-left text-sm leading-snug transition ${
                  i === qi
                    ? "border-flux-500/50 bg-flux-500/10 text-flux-300"
                    : "border-ink-100/10 text-ink-400 hover:border-flux-500/30 hover:text-ink-200"
                }`}
              >
                <T v={item.q} />
              </button>
            ))}
          </div>
        </div>

        {/* ── right: expert selector + answer ─────────────────────────────── */}
        <div>
          {/* expert tabs */}
          <div className="flex flex-wrap gap-2">
            {EXPERTS.map((expert) => (
              <button
                key={expert.id}
                onClick={() => setExpertId(expert.id)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[0.64rem] uppercase tracking-[0.1em] transition ${
                  expertId === expert.id
                    ? expert.tabActive
                    : "border-ink-100/10 text-ink-500 hover:text-ink-200"
                }`}
              >
                <T v={expert.role} />
              </button>
            ))}
          </div>

          {/* selected question heading */}
          <h3 className="display mt-5 text-xl leading-snug text-ink-50 md:text-2xl">
            <T v={q.q} />
          </h3>

          {/* answer card */}
          <div
            key={`${qi}-${expertId}`}
            className={`lang-fade mt-4 rounded-xl border ${activeExpert.border} bg-gradient-to-br ${activeExpert.bgFrom} to-transparent p-5`}
          >
            {/* expert label */}
            <div className="flex flex-wrap items-center gap-2">
              <span className={`label-mono ${activeExpert.textAccent}`}>
                <T v={activeExpert.role} />
              </span>
              <span className="text-ink-600">·</span>
              <span className="label-mono text-ink-500">
                <T v={activeExpert.blurb} />
              </span>
            </div>

            {/* answer body */}
            <p className="mt-3 font-serif text-base leading-relaxed text-ink-100 md:text-lg">
              <T v={q.answers[activeExpert.id]} />
            </p>
          </div>

          {/* epistemic footnote */}
          <p className="mt-4 text-xs leading-relaxed text-ink-500">
            {lang === "zh"
              ? "每条回答力求忠实于该领域的主流理解，公平地呈现竞争性观点，并明确标注何处仍是开放问题或推测——而非把推测当作定论。六位专家意见一致处，是坚实的地基；意见分歧处，才是真正的前沿。"
              : "Each answer aims to be faithful to the mainstream understanding of its field, to present competing views fairly, and to flag where the question remains genuinely open or speculative — rather than dressing speculation as settled fact. Where the six experts agree, the ground is solid. Where they diverge, that is the real frontier."}
          </p>
        </div>

      </div>
    </div>
  );
}
