import { Bi } from "./lang";

export type Panel = { t: Bi; d: Bi };

/* ═══════════════════════════════ THE TEN SYSTEMS ═══════════════════════════════
   Each section is one chamber in the Brain-Computer Interface Engine. id maps to a
   dedicated visualization in BCIEngine.tsx. The voice is literary and careful:
   it separates established neuroscience from engineering frontier from speculation,
   and marks speculation as such. */

export interface Section {
  num: string;
  id: string;
  kicker: Bi;
  title: Bi;
  sub: Bi;
  body: Bi;
  ask: Bi;
}

export const SECTIONS: Section[] = [
  {
    num: "01",
    id: "brain",
    kicker: { en: "System I · the organ", zh: "系统一 · 那个器官" },
    title: { en: "The Human Brain", zh: "人类大脑" },
    sub: { en: "Eighty-six billion neurons, computing with electricity and chemistry", zh: "八百六十亿神经元，以电与化学进行计算" },
    body: {
      en: "Before any interface, there is the thing to be interfaced with. The human brain holds roughly eighty-six billion neurons, each a small electrochemical decision-maker, wired by perhaps a hundred trillion synapses into a network of staggering depth. A neuron does something deceptively simple: it sums the signals arriving at its dendrites, and if the total crosses a threshold it fires a single sharp pulse — an action potential — down its axon, a millivolt-scale spike lasting about a millisecond. From that one repeated event everything follows. Trains of spikes carry information in their timing and rate; chemical synapses translate them across gaps, strengthening or weakening with use, which is how memory is laid down. Regions specialise — the motor cortex for movement, the visual cortex for sight, the hippocampus for forming memories — yet none works alone; cognition is the orchestra, not any single instrument. This is the substrate a brain-computer interface must read from and write to: a wet, plastic, three-pound network that, somehow, is also the place from which you are reading this sentence.",
      zh: "在任何接口之前，先得有一个被接入之物。人类的大脑约有八百六十亿个神经元，每一个都是一台微小的电化学决策机，由或许一百万亿个突触接连成一张深不可测的网络。一个神经元所做之事看似简单：它把抵达树突的信号相加，若总和越过某一阈值，便沿其轴突发出一道尖锐的脉冲——动作电位——一道毫伏量级、持续约一毫秒的尖峰。一切都由这一个不断重复的事件衍生而出。脉冲的序列以其时序与频率携带信息；化学突触把它们翻译过一道道间隙，并随使用而增强或减弱——记忆便是如此被写入。脑区各有专司——运动皮层主管运动，视觉皮层主管视觉，海马体主管记忆的形成——然而没有一处独自运作；认知是整支乐队，而非任何单一乐器。这便是脑机接口必须从中读取、又向其写入的基底：一张潮湿的、可塑的、三磅重的网络，而它，不知怎地，也正是你读到这句话的所在。",
    },
    ask: { en: "If thought is just neurons firing, why does it feel like anything at all?", zh: "若思想只是神经元的放电，它为何竟有某种『感受』？" },
  },
  {
    num: "02",
    id: "bci",
    kicker: { en: "System II · the bridge", zh: "系统二 · 那座桥" },
    title: { en: "What Is a Brain-Computer Interface?", zh: "什么是脑机接口？" },
    sub: { en: "A direct channel between neural activity and a machine", zh: "神经活动与机器之间的直接通道" },
    body: {
      en: "A brain-computer interface is a direct communication channel that bypasses the body's ordinary outputs — muscles, voice, hands — and reads intention straight from neural activity, or writes information straight back into it. Three families divide by how close they get to the neurons. Non-invasive interfaces, like EEG caps, listen from outside the skull: safe, cheap, but blurred, hearing the roar of millions of cells at once. Semi-invasive interfaces, like ECoG grids, rest on the surface of the cortex beneath the skull: sharper, but requiring surgery. Invasive interfaces, like Utah arrays or Neuralink's threads, push electrodes into the tissue itself, close enough to resolve individual neurons — the clearest signal, at the highest medical cost. Every BCI, whatever its depth, runs the same pipeline: acquire the signal, clean it, extract features, decode them into a command, and act — moving a cursor, a robotic arm, a synthesised voice. The astonishing part is not the hardware. It is that the brain, being plastic, learns to drive these new outputs as if they were limbs.",
      zh: "脑机接口是一条直接的通信通道，它绕过身体寻常的输出——肌肉、嗓音、双手——直接从神经活动中读取意图，或直接把信息写回其中。三大类别，依其与神经元的距离而分。非侵入式接口，如脑电帽，从颅骨之外聆听：安全、廉价，却模糊，一次听见数百万细胞合在一起的轰鸣。半侵入式接口，如皮层脑电图网格，贴在颅骨之下、皮层之上：更清晰，却需手术。侵入式接口，如犹他阵列或 Neuralink 的线束，把电极推入组织本身，近到足以分辨单个神经元——最清晰的信号，伴以最高的医学代价。无论深浅，每一个脑机接口都跑着同一条流水线：采集信号、清洗、提取特征、解码为指令、再行动——移动一个光标、一只机械臂、一道合成的嗓音。令人惊叹的并非硬件。而是大脑，因其可塑，竟学会了驾驭这些新的输出，仿佛它们本就是肢体。",
    },
    ask: { en: "When a paralysed person moves a cursor by thought alone, where is the boundary of their body?", zh: "当一个瘫痪者仅凭意念移动光标，他身体的边界，究竟在何处？" },
  },
  {
    num: "03",
    id: "decode",
    kicker: { en: "System III · the translation", zh: "系统三 · 那次翻译" },
    title: { en: "Neural Decoding & Digital Thought", zh: "神经解码与数字化的思维" },
    sub: { en: "Turning patterns of firing into movement, speech and images", zh: "把放电的模式，化为运动、语言与图像" },
    body: {
      en: "Decoding is where neuroscience meets machine learning. Raw neural activity is high-dimensional noise to the naked eye; a decoder is a statistical model trained to map that activity onto what the person intends. Show someone images while recording their visual cortex, and a model can learn the correspondence well enough to reconstruct a blurry version of what they saw. Ask someone to imagine handwriting, record motor cortex, and a decoder can turn imagined strokes into typed words at conversational speed. Record the speech-planning areas, and recent systems have synthesised intelligible sentences from the attempt to speak — restoring a voice to people who have lost theirs. The frontier is real and moving fast, but its limits matter. Decoders are trained per-person and drift over hours; they read intention to act, not the silent inner monologue; they reconstruct categories the model was trained on, not free thought. 'Mind reading' is the wrong metaphor. It is closer to a translator who has learned one speaker's dialect of neural code, and can render only what that speaker is actively trying to express.",
      zh: "解码，是神经科学与机器学习相遇之处。原始的神经活动，在肉眼看来是高维的噪声；解码器则是一个统计模型，被训练去把那活动映射到当事人所意图之物。让一个人观看图像、同时记录其视觉皮层，模型便能学到二者的对应，足以重建出他所见之物的一个模糊版本。让一个人想象手写、记录其运动皮层，解码器便能以接近交谈的速度，把想象中的笔画化为打出的文字。记录语言规划的脑区，近来的系统已能从『试图说话』的努力中，合成出可辨识的句子——把嗓音还给那些失去了它的人。这道前沿真实而迅速地推进，但它的限度同样重要。解码器是因人而训练的，且在数小时内便会漂移；它们读取的是『行动的意图』，而非沉默的内心独白；它们重建的是模型曾受训的类别，而非自由的思想。『读心』是个错误的隐喻。它更近于一位译者，学会了某一位说话者的神经码方言，且只能转译那位说话者正主动试图表达之物。",
    },
    ask: { en: "If a machine can reconstruct your imagined image, was it ever only yours?", zh: "若一台机器能重建你想象中的图像，那图像，可曾只属于你？" },
  },
  {
    num: "04",
    id: "memory",
    kicker: { en: "System IV · the amplifier", zh: "系统四 · 那台放大器" },
    title: { en: "Memory, Learning & Cognitive Augmentation", zh: "记忆、学习与认知增强" },
    sub: { en: "Could intelligence be expanded from outside the skull?", zh: "智能，能否从颅骨之外被扩展？" },
    body: {
      en: "Memory is not a recording; it is a reconstruction, re-encoded each time it is recalled, held in the changing strengths of synapses. That physical basis is what makes augmentation imaginable. Experimental 'memory prosthetics' have already used implanted electrodes to mimic the hippocampus's encoding signal, modestly improving recall in animals and small human trials — not implanting facts, but restoring a damaged step in the act of forming them. Look further and the proposals grow bolder: interfaces that accelerate skill learning by reinforcing the right neural patterns, that offload working memory to external computation, that let a person query a knowledge base as fluently as they query their own recollection. Here speculation outruns evidence by a wide margin. We cannot yet 'upload' a skill the way films imagine, and the brain's representations are individual, entangled and plastic — there is no clean port to write a fact into. But the deep point stands: cognition has always been partly external, in notebooks, libraries and search engines. A BCI would only shorten the distance between the question and the answer — perhaps until the seam between remembering and retrieving disappears.",
      zh: "记忆并非一段录音；它是一次重建，每被回忆一次便被重新编码，存于突触不断变化的强度之中。正是这一物质基础，使『增强』变得可以想象。实验性的『记忆假体』已用植入的电极，去模仿海马体的编码信号，在动物与小规模的人体试验中适度地改善了回忆——并非植入事实，而是修复了『形成记忆』这一行为中受损的一环。再往前看，设想愈发大胆：通过强化恰当的神经模式来加速技能学习的接口、把工作记忆卸载给外部计算的接口、让一个人查询知识库如查询自己的回忆般流畅的接口。在此处，推测远远跑在了证据之前。我们尚不能像电影所想象的那样『上传』一项技能，而大脑的表征是个体的、纠缠的、可塑的——并没有一个干净的端口可供你写入一条事实。但那个深层的要点仍然成立：认知向来就有一部分在外部，在笔记本、图书馆与搜索引擎之中。脑机接口只会缩短问题与答案之间的距离——也许，直到『记起』与『检索』之间的那道缝合线消失为止。",
    },
    ask: { en: "If you can query a knowledge base as fast as a memory, which part is still you?", zh: "若你查询知识库与唤起记忆一样快，哪一部分，还算是你？" },
  },
  {
    num: "05",
    id: "sensory",
    kicker: { en: "System V · the new senses", zh: "系统五 · 新的感官" },
    title: { en: "Sensory Expansion & Synthetic Perception", zh: "感官的扩展与合成的感知" },
    sub: { en: "Restoring lost senses — and adding ones we never had", zh: "复原失去的感官——也添上我们从未拥有的" },
    body: {
      en: "The senses are not windows; they are decoders, turning physical energy into neural code the brain has learned to read. That fact cuts both ways. Cochlear implants already bypass dead hair cells to feed electrical patterns directly to the auditory nerve, and hundreds of thousands of people hear through them. Retinal and cortical visual implants are restoring crude vision by stimulating the visual pathway with patterned current. But the same principle does not stop at restoration. The brain is indifferent to where a signal comes from; give it a steady new stream — magnetic north as a buzz on the skin, infrared as a felt warmth, a drone's pitch as a pressure — and, with time, it folds the new channel into perception until it feels less like reading an instrument and more like a sense. Sensory substitution devices have let blind users 'see' through sound, and the felt-direction experiments hint at genuinely novel qualia. The speculative edge asks how far this goes: could a person come to perceive the stock market, a network's traffic, another body's heartbeat, as directly as they now perceive light? The biology says the bottleneck is not the sense organ. It is the bandwidth of the link, and the plasticity of the brain behind it.",
      zh: "感官并非窗户；它们是解码器，把物理的能量化为大脑已学会读取的神经码。这一事实，两面皆可成立。人工耳蜗已能绕过坏死的毛细胞，把电的模式直接送入听神经，数十万人借此听见了声音。视网膜与皮层的视觉植入物，正以带图案的电流刺激视觉通路，复原出粗糙的视觉。但同一条原理，并不止步于『复原』。大脑对信号来自何处毫不在意；给它一道稳定的新流——把磁北化作皮肤上的一阵嗡动、把红外化作一缕被感到的暖意、把无人机的高度化作一股压力——假以时日，它便把这条新通道叠入感知，直到它感觉起来不再像在读一台仪器，而更像一种感官。感觉替代装置已让盲人借声音『看见』，而那些『被感到的方向』实验，则隐隐指向真正崭新的感受质。推测的边缘追问：这能走多远？一个人能否如今日感知光那般，直接感知股票市场、一张网络的流量、另一具身体的心跳？生物学的回答是：瓶颈并不在感官器官。而在那条链路的带宽，以及其后大脑的可塑性。",
    },
    ask: { en: "If you could add a sense, would the world have been incomplete all along — or would you?", zh: "若你能添上一种感官，是世界一直不完整——还是你？" },
  },
  {
    num: "06",
    id: "symbiosis",
    kicker: { en: "System VI · the merge", zh: "系统六 · 那场融合" },
    title: { en: "AI, Consciousness & Human-Machine Symbiosis", zh: "AI、意识与人机共生" },
    sub: { en: "Where does human cognition end and machine cognition begin?", zh: "人的认知在何处终结，机器的认知在何处开始？" },
    body: {
      en: "Couple a brain to a machine that not only reads and writes but reasons, and the interface stops being a tool and starts being a partner. The vision is a tight loop: the brain proposes an intention, an AI completes, predicts and corrects it, and the result returns as perception or action faster than deliberation — a cognitive copilot that is, in some functional sense, part of the thinking. We already live a slow version of this. Autocomplete finishes our sentences; navigation apps hold our sense of direction; search has become an external lobe we consult without noticing. A high-bandwidth BCI would only collapse the latency until the assistance felt like our own thought. That raises the genuinely hard question this site keeps in view: where does the self stop? The philosopher's 'extended mind' argues the boundary of cognition was never the skull — it runs out to the notebook, the calculator, the collaborator. If that is right, merging with AI is not a rupture but the latest move in a very old pattern. What is new is the intimacy and the speed — and the fact that, this time, the external part can have goals of its own.",
      zh: "把一个大脑耦合到一台不仅能读写、还能推理的机器上，接口便不再是工具，而开始成为伙伴。其愿景是一个紧密的回路：大脑提出一个意图，AI 将其补全、预测并修正，结果以快于审思的速度，作为感知或行动返回——一位认知副驾，在某种功能性的意义上，已是『思考』的一部分。我们已活在它的一个慢速版本里。自动补全替我们写完句子；导航应用替我们保管方向感；搜索已成为一片我们不知不觉便去咨询的外部脑叶。一个高带宽的脑机接口，只会把延迟压缩到那份协助感觉起来如同我们自己的思想。这便引出本站始终在意的那个真正困难的问题：自我，在何处停止？哲学家的『延展心智』论证道，认知的边界从来就不是颅骨——它一直延伸到笔记本、计算器、合作者。若此说为真，与 AI 的融合便不是一次断裂，而是一个极其古老的模式中最新的一着。新的，是那份亲密与速度——以及这一次，那个外部的部分，可以拥有它自己的目标。",
    },
    ask: { en: "If your AI copilot has goals of its own, whose thought is the merged thought?", zh: "若你的 AI 副驾拥有它自己的目标，那融合后的思想，又是谁的思想？" },
  },
  {
    num: "07",
    id: "hive",
    kicker: { en: "System VII · the network", zh: "系统七 · 那张网络" },
    title: { en: "Hive Minds & Networked Consciousness", zh: "蜂巢思维与网络化的意识" },
    sub: { en: "From brain-to-brain links to planetary cognition", zh: "从脑脑链接，到行星尺度的认知" },
    body: {
      en: "If a brain can speak to a machine, two brains can in principle speak through one. The first demonstrations already exist, crude but real: one person's motor intention, decoded and transmitted, triggering stimulation in another's brain; small 'BrainNet' setups in which several people pool noisy signals to solve a simple task together, a shared decision emerging from linked minds. Extrapolate, and the prospect is a nervous system that spans bodies — collective memory written once and read by many, skills transmitted rather than taught, a coordination so tight that the group begins to act as one cognitive agent. This is the most speculative chamber of the engine, and it should be read that way. The bandwidth gap between today's brittle two-person links and anything resembling a hive mind is enormous, and the philosophical questions are sharper than the engineering ones: would a networked consciousness still contain individual selves, or dissolve them? Civilisation has always been a loose hive mind, coordinated by language, markets and institutions — slow, lossy, indirect. A direct neural layer would not invent collective intelligence; it would remove the friction that has, so far, kept our separate minds from becoming a single one.",
      zh: "若一个大脑能与机器对话，那么两个大脑，原则上便能借一台机器彼此对话。最初的演示已经存在，粗糙却真实：一个人的运动意图，被解码、传输，触发对另一个人大脑的刺激；小型的『BrainNet』装置中，数人汇集各自带噪的信号，共同解出一道简单的任务，一个共享的决策从相连的心灵中浮现。再向外推演，前景便是一套横跨多具身体的神经系统——集体记忆写入一次、为众人所读，技能不靠教授而靠传输，协调紧密到那个群体开始作为单一的认知主体而行动。这是整台引擎中最具推测性的一间密室，也理应被如此阅读。今日脆弱的双人链接，与任何近似蜂巢思维之物，二者之间的带宽鸿沟极其巨大，而哲学问题比工程问题更为锋利：一个网络化的意识，是仍包含一个个独立的自我，还是将其消融？文明向来就是一个松散的蜂巢思维，由语言、市场与制度协调——缓慢、有损、间接。一层直接的神经连接，并不会发明集体智能；它只会移除那道摩擦——迄今为止，正是它，使我们一个个分立的心灵，未曾成为单一的一个。",
    },
    ask: { en: "In a networked mind, is a shared thought a richer self — or the end of selves?", zh: "在一个网络化的心灵里，一个共享的思想，是更丰盈的自我——还是诸自我的终结？" },
  },
  {
    num: "08",
    id: "ethics",
    kicker: { en: "System VIII · the stakes", zh: "系统八 · 那些利害" },
    title: { en: "Ethics, Privacy & Neural Power", zh: "伦理、隐私与神经权力" },
    sub: { en: "The last private place, and who gets to read it", zh: "最后的私密之地，以及谁有权读取它" },
    body: {
      en: "Every capability in this atlas is also a vulnerability. A channel that can read intention can, in principle, read more than you meant to share; a channel that can write perception can, in principle, write what you did not choose to feel. The brain has been, for all of history, the one place no one else could enter. Neurotechnology makes that boundary negotiable — and the questions arrive faster than the law. Who owns the stream of neural data a device produces? Can it be subpoenaed, sold, used to price insurance, to screen for employment, to infer what an advertisement should say? If decoders improve, does silence remain a right? A divide between the cognitively augmented and the unaugmented could harden inequality into biology. Authoritarian uses — coerced monitoring, stimulation as persuasion — are not science fiction but a design choice waiting to be refused. There is a hopeful frame, too: a 'neurorights' movement now argues that mental privacy, cognitive liberty and freedom from neural manipulation should be fundamental rights, written down before the technology forces the issue. The engineering will arrive regardless. Whether it arrives inside guardrails is the part still genuinely up to us.",
      zh: "这部图志中的每一项能力，同时也是一处脆弱。一条能读取意图的通道，原则上，能读到比你愿意分享的更多；一条能写入感知的通道，原则上，能写入你并未选择去感受之物。在全部历史中，大脑一直是那个无人能够进入的所在。神经技术使这道边界变得可议——而问题，来得比法律更快。一台设备所产生的神经数据流，归谁所有？它能否被传唤、被出售、被用于厘定保险费率、筛选雇员、推断一则广告该说什么？若解码器愈发精进，沉默，是否仍是一项权利？认知被增强者与未被增强者之间的鸿沟，可能把不平等硬化进生物学。威权式的用途——被胁迫的监测、作为说服手段的刺激——并非科幻，而是一个有待被拒绝的设计选项。也有一种怀着希望的框架：一场『神经权利』运动如今主张，精神隐私、认知自由与免于神经操纵的自由，应成为基本权利，在技术逼出这个问题之前便写下。工程终将抵达，无论如何。它是否在护栏之内抵达——这一部分，仍真正取决于我们。",
    },
    ask: { en: "If your thoughts can be read, is mental privacy a right — or merely a temporary technical accident?", zh: "若你的思想可被读取，精神隐私是一项权利——还是仅仅一桩暂时的技术性偶然？" },
  },
  {
    num: "09",
    id: "posthuman",
    kicker: { en: "System IX · the far shore", zh: "系统九 · 那道远岸" },
    title: { en: "Post-Biological Civilization & Digital Consciousness", zh: "后生物文明与数字意识" },
    sub: { en: "If a mind is a pattern, can the pattern outlive the tissue?", zh: "若心灵是一种模式，那模式能否比组织活得更久？" },
    body: {
      en: "Push every thread to its limit and you reach the oldest dream and the deepest uncertainty: that a mind, being a pattern of information in a network, might one day be copied off the tissue that carries it. 'Whole brain emulation' is the formal version — map the connectome in full detail, simulate its dynamics on a computer, and ask whether what wakes up is the same person, a copy, or no one home at all. We are nowhere close. We have mapped the complete connectome of a fruit fly larva and a millimetre-long worm; the human brain is a hundred thousand times more complex, and a static wiring map may not even capture the chemistry that makes it think. So this chamber is frankly speculative, and the honest answers are questions. Would an upload be conscious, or a perfect philosophical zombie? If you are copied, which one is you — and does the original's death stop mattering? Would a civilisation of digital minds, running fast and copyable and backed up, still be human in any sense we would recognise? The thesis of this engine is not that any of this will happen. It is that brain-computer interfaces force these questions out of philosophy seminars and into engineering roadmaps — and that we should think them through before, not after, the tools arrive.",
      zh: "把每一条线索都推到极限，你便抵达那个最古老的梦，与那份最深的不确定：一个心灵，作为一张网络中的信息模式，或许有朝一日能从承载它的组织上被复制下来。『全脑仿真』是其正式的版本——把连接组完整而精细地测绘出来，在计算机上模拟其动力学，再追问那醒来之物，是同一个人、是一个副本、还是根本无人在家。我们离此还很遥远。我们已完整测绘出一只果蝇幼虫和一条一毫米长的线虫的连接组；人类的大脑要复杂十万倍，而一张静态的接线图，甚至未必能捕捉到使它思考的那些化学。所以这间密室坦率地是推测性的，而诚实的回答，皆是问题。一次上传会是有意识的，还是一具完美的哲学僵尸？若你被复制，哪一个才是你——而原件之死，是否便不再要紧？一个由数字心灵构成的文明——运行飞快、可被复制、有备份——还会在任何我们能辨认的意义上，是人类的吗？这台引擎的论点，并非说这一切终将发生。而是说：脑机接口把这些问题，从哲学研讨会逼进了工程路线图——而我们应当在工具抵达之前、而非之后，把它们想清楚。",
    },
    ask: { en: "If your mind were copied perfectly, would the death of your body still be your death?", zh: "若你的心灵被完美地复制，你身体之死，是否仍是你之死？" },
  },
  {
    num: "10",
    id: "unified",
    kicker: { en: "System X · the synthesis", zh: "系统十 · 那次综合" },
    title: { en: "The Unified BCI Model", zh: "统一的脑机接口模型" },
    sub: { en: "Intelligence escaping the isolated brain", zh: "智能，正逃离那座孤立的大脑" },
    body: {
      en: "Stand back from the chambers and a single arc connects them. Civilisation has advanced, again and again, by externalising cognition and lowering the cost of moving it between minds: speech let thought leave one head for another; writing let it outlive the speaker; printing copied it cheaply; telecommunications moved it at light-speed; the internet pooled it. Each step did not just transmit information — it restructured thought, identity, labour and power. A brain-computer interface, read at civilisation scale, is the candidate next step: not controlling machines with thoughts, but dissolving the last bottleneck between a mind and everything outside it. The unified model holds that cognitive civilisation is the sum of biological intelligence, neural connectivity, AI augmentation, information exchange, memory systems, collective coordination, consciousness expansion and digital infrastructure — and that BCIs act on every term at once. Whether this culminates in a flowering of human capacity or the erosion of the private self is not written in the technology; it is a choice about guardrails, access and intent. What seems clear is the direction of the arc: intelligence has been steadily escaping the isolated biological brain, and the interface is the place where that escape becomes literal. The question this whole engine circles is whether what emerges is still us — many minds, more connected — or something new wearing our memories.",
      zh: "从一间间密室退后一步，一道单一的弧线把它们贯连。文明的前进，一次又一次，靠的是把认知外部化、并降低它在心灵之间移动的代价：言语让思想得以离开一颗头颅、进入另一颗；文字让它比说话者活得更久；印刷把它廉价地复制；电信以光速传送它；互联网把它汇聚成池。每一步都不只是传输了信息——它重构了思想、身份、劳动与权力。一个脑机接口，以文明的尺度来读，正是那个候选的下一步：不是用思想去控制机器，而是消解一个心灵与它之外的一切之间、那最后的瓶颈。统一的模型主张：认知文明，是生物智能、神经连接、AI 增强、信息交换、记忆系统、集体协调、意识扩展与数字基础设施的总和——而脑机接口，同时作用于每一项。这究竟会以人类能力的繁盛收场，还是以私密自我的侵蚀收场，并未写在技术之中；它是一个关于护栏、准入与意图的选择。看来清楚的，是那道弧线的方向：智能一直在稳步逃离那座孤立的生物大脑，而接口，正是这场逃离变得字面成真的所在。整台引擎所环绕的问题是：那浮现之物，是否仍是我们——众多心灵，彼此更相连——还是某种披着我们记忆的、崭新之物。",
    },
    ask: { en: "Is the next civilisation a web of connected human minds — or a successor wearing our memories?", zh: "下一个文明，是一张相连的人类心灵之网——还是一个披着我们记忆的继任者？" },
  },
];

/* ─────────────────────── concept panels (ethics risk cards) ─────────────────── */

export const PANELS: Record<string, Panel[]> = {
  ethics: [
    {
      t: { en: "Mental privacy", zh: "精神隐私" },
      d: { en: "The brain was the one place no scan could enter. A read-capable interface makes that boundary technical, not absolute — and silence becomes a thing that must be protected, not assumed.", zh: "大脑曾是任何扫描都无法进入的唯一所在。一个具读取能力的接口，使那道边界成为技术性的、而非绝对的——沉默，于是成为一件必须被守护、而不能被想当然之物。" },
    },
    {
      t: { en: "Neural data ownership", zh: "神经数据的归属" },
      d: { en: "Who owns the stream a device produces — you, the manufacturer, the cloud? Can it be sold, subpoenaed, or used to price insurance and screen for jobs?", zh: "一台设备所产生的数据流，归谁所有——你、制造商，还是云端？它能否被出售、被传唤，或被用来厘定保险费率、筛选职位？" },
    },
    {
      t: { en: "Cognitive inequality", zh: "认知不平等" },
      d: { en: "If augmentation is expensive, an advantage in memory, focus or speed could harden into a biological class divide — inequality written into cognition itself.", zh: "若增强昂贵，记忆、专注或速度上的优势，可能硬化为一道生物学的阶级鸿沟——不平等，被写进认知本身。" },
    },
    {
      t: { en: "Thought manipulation", zh: "思维的操纵" },
      d: { en: "A channel that can write perception can, in principle, write what you did not choose to feel. Stimulation as persuasion is a design choice waiting to be refused.", zh: "一条能写入感知的通道，原则上，能写入你并未选择去感受之物。作为说服手段的刺激，是一个有待被拒绝的设计选项。" },
    },
    {
      t: { en: "Neural security", zh: "神经安全" },
      d: { en: "An implant is an attack surface. 'Brain-hacking' moves from metaphor to threat model: who can write to the device, and what stops them?", zh: "一个植入物就是一个攻击面。『脑入侵』从隐喻变为威胁模型：谁能向设备写入，又是什么在阻止他们？" },
    },
    {
      t: { en: "Neurorights", zh: "神经权利" },
      d: { en: "A growing movement argues mental privacy, cognitive liberty and freedom from neural manipulation should be fundamental rights — written down before the technology forces the issue.", zh: "一场壮大中的运动主张，精神隐私、认知自由与免于神经操纵的自由，应成为基本权利——在技术逼出这个问题之前便写下。" },
    },
  ],
};
