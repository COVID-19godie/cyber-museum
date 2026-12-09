import type { ScienceBranchId } from '../types/archive';

export interface BranchEraSlice {
  id: string;
  label: string;
  spanLabel: string;
  minYear?: number;
  maxYear?: number;
  narrative: string;
}

export const BRANCH_TIMELINES: Record<string, BranchEraSlice[]> = {
  computing: [
    {
      id: 'comp-pre1900',
      label: '机械计算萌芽',
      spanLabel: '古代 – 1899',
      maxYear: 1899,
      narrative: '从算盘、机械齿轮加法器到巴贝奇差分机与穿孔卡片，人类首次把算术规则物化为精密机械。',
    },
    {
      id: 'comp-1900-1949',
      label: '机电与图灵机时代',
      spanLabel: '1900 – 1949',
      minYear: 1900,
      maxYear: 1949,
      narrative: 'Enigma 密码战、图灵通用机理论与 ENIAC 真空管巨兽，奠定了现代可编程电子计算机的基石。',
    },
    {
      id: 'comp-1950-1969',
      label: '大型机与晶体管',
      spanLabel: '1950 – 1969',
      minYear: 1950,
      maxYear: 1969,
      narrative: '晶体管与磁芯内存取代真空管，IBM System/360、PDP 小型机与阿波罗制导计算机将算力送入实验室与太空。',
    },
    {
      id: 'comp-1970-1979',
      label: '微处理器与 ARPANET',
      spanLabel: '1970 – 1979',
      minYear: 1970,
      maxYear: 1979,
      narrative: 'Intel 4004 开启单芯片微处理器时代，Altair 8800、Apple II 与 ARPANET 分组交换同步破壳而出。',
    },
    {
      id: 'comp-1980-1989',
      label: '个人电脑与图形界面',
      spanLabel: '1980 – 1989',
      minYear: 1980,
      maxYear: 1989,
      narrative: 'IBM PC、Macintosh 图形桌面、MIDI 合成器与 Game Boy 掌机，让计算设备真正走进千家万户。',
    },
    {
      id: 'comp-1990-1999',
      label: '万维网与开源运动',
      spanLabel: '1990 – 1999',
      minYear: 1990,
      maxYear: 1999,
      narrative: 'CERN 诞生 HTTP/HTML、Linux 内核与自由软件运动兴起，全球信息高速公路正式贯通。',
    },
    {
      id: 'comp-2000-2011',
      label: '移动互联与云计算',
      spanLabel: '2000 – 2011',
      minYear: 2000,
      maxYear: 2011,
      narrative: 'Git 分布式协作、AWS 弹性云计算、NVIDIA CUDA 通用并行计算与 iPhone 多点触控开启移动与云端纪元。',
    },
    {
      id: 'comp-2012-2016',
      label: '前 Transformer 深度学习时代',
      spanLabel: '2012 – 2016',
      minYear: 2012,
      maxYear: 2016,
      narrative: 'AlexNet 引爆 GPU 卷积视觉革命，Docker 重塑云原生交付，TensorFlow 与 TPU 支撑起 AlphaGo 等深度强化学习突破。',
    },
    {
      id: 'comp-2017-plus',
      label: 'Transformer 与大模型时代',
      spanLabel: '2017 – 至今',
      minYear: 2017,
      narrative: '自注意力架构一统序列建模，H100 算力集群、ChatGPT、DeepSeek-R1 开源推理与空间计算重塑人机协作边界。',
    },
  ],

  aerospace: [
    {
      id: 'aero-pre1929',
      label: '滑翔与早期飞行',
      spanLabel: '1929 以前',
      maxYear: 1929,
      narrative: '从热气球、飞艇到莱特兄弟动力首飞与跨大西洋单飞，人类突破重力的第一批木布与铝制翅膀。',
    },
    {
      id: 'aero-1930-1956',
      label: '活塞、雷达与喷气时代',
      spanLabel: '1930 – 1956',
      minYear: 1930,
      maxYear: 1956,
      narrative: '全金属单翼客机、航空陀螺仪与喷气发动机将跨洲航行压缩至数小时，X-1 率先突破音障。',
    },
    {
      id: 'aero-1957-1975',
      label: '太空竞赛与阿波罗',
      spanLabel: '1957 – 1975',
      minYear: 1957,
      maxYear: 1975,
      narrative: '斯普特尼克一号开启轨道纪元，土星五号与阿波罗登月舱将人类足迹印上月球。',
    },
    {
      id: 'aero-1976-1999',
      label: '航天飞机与深空探测',
      spanLabel: '1976 – 1999',
      minYear: 1976,
      maxYear: 1999,
      narrative: '旅行者号飞越外行星、哈勃望远镜入轨、航天飞机与空间站开启长期轨道驻留。',
    },
    {
      id: 'aero-2000-plus',
      label: '可回收火箭与系外视野',
      spanLabel: '2000 – 至今',
      minYear: 2000,
      narrative: '火星巡视器、猎鹰可回收火箭与韦伯太空望远镜将人类观测推向宇宙黎明。',
    },
  ],

  instruments: [
    {
      id: 'inst-pre1600',
      label: '古典天文与浑仪',
      spanLabel: '1600 以前',
      maxYear: 1599,
      narrative: '星盘、浑仪、日晷与古代水运仪象台，用黄铜刻度捕捉天体运行与时间节律。',
    },
    {
      id: 'inst-1600-1799',
      label: '科学革命与光学仪器',
      spanLabel: '1600 – 1799',
      minYear: 1600,
      maxYear: 1799,
      narrative: '折射望远镜、复式显微镜、波义耳空气泵与航海经纬仪，为实验科学装上了延伸感官。',
    },
    {
      id: 'inst-1800-1899',
      label: '电磁测量与光谱分析',
      spanLabel: '1800 – 1899',
      minYear: 1800,
      maxYear: 1899,
      narrative: '伏打电堆、法拉第电磁环、精密分光镜与标准计量器，揭示了电、磁与物质光谱的统一规律。',
    },
    {
      id: 'inst-1900-1969',
      label: '粒子探测与原子计量',
      spanLabel: '1900 – 1969',
      minYear: 1900,
      maxYear: 1969,
      narrative: '盖革计数器、回旋加速器、电子显微镜与铯原子钟，将测量精度推进到亚原子尺度。',
    },
    {
      id: 'inst-1970-plus',
      label: '激光干涉与量子极限',
      spanLabel: '1970 – 至今',
      minYear: 1970,
      narrative: '大型强子对撞机、LIGO 引力波干涉仪与超导量子芯片，探测宇宙最微弱的时空涟漪。',
    },
  ],

  industrial: [
    {
      id: 'ind-pre1750',
      label: '手工工场与冶金陶瓷',
      spanLabel: '1750 以前',
      maxYear: 1749,
      narrative: '青铜冶铸、高温窑炉、活字印刷与水力风力机械，积累了工业革命前的材料与工艺底座。',
    },
    {
      id: 'ind-1750-1839',
      label: '蒸汽动力与机械织机',
      spanLabel: '1750 – 1839',
      minYear: 1750,
      maxYear: 1839,
      narrative: '瓦特蒸汽机、提花织机与早期铁轨机车，将人类生产力从肌肉与风水中解放出来。',
    },
    {
      id: 'ind-1840-1899',
      label: '电报、铁路与摄影',
      spanLabel: '1840 – 1899',
      minYear: 1840,
      maxYear: 1899,
      narrative: '莫尔斯电报、贝尔电话、铁路网与银版摄影术，首次实现跨洲即时通信与影像定格。',
    },
    {
      id: 'ind-1900-1959',
      label: '无线电、电影与电气化',
      spanLabel: '1900 – 1959',
      minYear: 1900,
      maxYear: 1959,
      narrative: '马可尼无线电广播、胶片电影放映机与流水线制造重塑了现代城市生活。',
    },
    {
      id: 'ind-1960-plus',
      label: '数控自动化与机器人',
      spanLabel: '1960 – 至今',
      minYear: 1960,
      narrative: '工业机械臂、CNC 数控机床、消费电子随身听与智能制造体系。',
    },
  ],

  bioscience: [
    {
      id: 'bio-pre1500',
      label: '远古化石与本草典籍',
      spanLabel: '1500 以前',
      maxYear: 1499,
      narrative: '寒武纪三叶虫、始祖鸟化石与古代本草图谱，记录了生命演化的深时尺度与早期医药智慧。',
    },
    {
      id: 'bio-1500-1858',
      label: '博物采集与解剖黎明',
      spanLabel: '1500 – 1858',
      minYear: 1500,
      maxYear: 1858,
      narrative: '植物腊叶标本、维萨里解剖图谱、听诊器与微生物显微观察，建立了现代自然史分类体系。',
    },
    {
      id: 'bio-1859-1929',
      label: '进化论、细菌学与 X 光',
      spanLabel: '1859 – 1929',
      minYear: 1859,
      maxYear: 1929,
      narrative: '达尔文《物种起源》、巴斯德曲颈瓶、伦琴 X 射线与青霉素发现，彻底改变了医学与生命认知。',
    },
    {
      id: 'bio-1930-1979',
      label: 'DNA 双螺旋与分子时代',
      spanLabel: '1930 – 1979',
      minYear: 1930,
      maxYear: 1979,
      narrative: '51 号照片揭示 DNA 双螺旋结构，胰岛素晶体解析与脑电图开启分子生物学与神经成像。',
    },
    {
      id: 'bio-1980-plus',
      label: '基因组与精准医学成像',
      spanLabel: '1980 – 至今',
      minYear: 1980,
      narrative: 'MRI 核磁共振、PCR 扩增、人类基因组计划与结构生物学迈入数字化生命科学时代。',
    },
  ],

  algorithms: [
    {
      id: 'algo-pre1800',
      label: '古典几何、坐标系与微积分',
      spanLabel: '古代 – 1799',
      maxYear: 1799,
      narrative: '欧几里得公理、笛卡尔直角坐标系与牛顿-莱布尼茨微积分，把几何图形化为可计算的代数与变化率。',
    },
    {
      id: 'algo-1800-1949',
      label: '向量、线性代数与信息论',
      spanLabel: '1800 – 1949',
      minYear: 1800,
      maxYear: 1949,
      narrative: '向量空间、矩阵特征值、傅里叶分析、概率统计与香农信息论，构建了现代信号与数据的数学底座。',
    },
    {
      id: 'algo-1950-1979',
      label: '经典算法、密码与 FM 合成音',
      spanLabel: '1950 – 1979',
      minYear: 1950,
      maxYear: 1979,
      narrative: 'Dijkstra 最短路、快排、FFT、RSA 公钥密码与 Chowning FM 电子合成音，算法全面进入工程与艺术现场。',
    },
    {
      id: 'algo-1980-1999',
      label: '图形渲染、反向传播与统计翻译',
      spanLabel: '1980 – 1999',
      minYear: 1980,
      maxYear: 1999,
      narrative: 'Kajiya 渲染方程、Karplus-Strong 拨弦合成、神经网络反向传播与 IBM 统计机器翻译，奠定前大模型时代基石。',
    },
    {
      id: 'algo-2000-2016',
      label: '深度学习与博弈搜索',
      spanLabel: '2000 – 2016',
      minYear: 2000,
      maxYear: 2016,
      narrative: 'GPU 并行、ImageNet 卷积网络、Word2Vec 与蒙特卡洛树搜索，推动感知智能与博弈决策跨越拐点。',
    },
    {
      id: 'algo-2017-2022',
      label: 'AlphaGo 巅峰与 Transformer 诞生',
      spanLabel: '2017 – 2022',
      minYear: 2017,
      maxYear: 2022,
      narrative: '2017 柯洁乌镇大战 AlphaGo 与 Attention Is All You Need 同年登场，扩散模型与 3DGS 重塑视觉生成。',
    },
    {
      id: 'algo-2023-plus',
      label: '思维链与 DeepSeek R1 推理时代',
      spanLabel: '2023 – 至今',
      minYear: 2023,
      narrative: 'MoE 混合专家、长上下文与 DeepSeek-R1 纯强化学习驱动的自发思维链涌现，开启开源推理大模型纪元。',
    },
  ],

  physics: [
    {
      id: 'phys-ancient-1687',
      label: '古典自然哲学与牛顿力学体系',
      spanLabel: '古代 – 1799',
      maxYear: 1799,
      narrative: '阿基米德杠杆浮力、伽利略斜面自由落体与牛顿《自然哲学的数学原理》，确立经典力学与万有引力定律。',
    },
    {
      id: 'phys-1800-1899',
      label: '热力学、电磁统一与统计物理',
      spanLabel: '1800 – 1899',
      minYear: 1800,
      maxYear: 1899,
      narrative: '卡诺循环与热力学定律、法拉第电磁感应、麦克斯韦方程组统一光电磁，玻尔兹曼建立统计熵基石。',
    },
    {
      id: 'phys-1900-1945',
      label: '相对论与量子力学革命',
      spanLabel: '1900 – 1945',
      minYear: 1900,
      maxYear: 1945,
      narrative: '普朗克能量子、爱因斯坦狭义/广义相对论、玻尔原子、海森堡与薛定谔量子力学重构人类时空与微观认知。',
    },
    {
      id: 'phys-1946-1999',
      label: '标准模型、凝聚态与量子信息萌芽',
      spanLabel: '1946 – 1999',
      minYear: 1946,
      maxYear: 1999,
      narrative: 'BCS 超导理论、贝尔不等式检验量子纠缠、夸克与电弱统一标准模型，物理学走向高精度实验与器件革命。',
    },
    {
      id: 'phys-2000-plus',
      label: '希格斯、引力波与拓扑量子前沿',
      spanLabel: '2000 – 至今',
      minYear: 2000,
      narrative: '希格斯玻色子发现、LIGO 首次直接探测引力波、高温超导与量子纠错，继续追问暗物质与万物理论。',
    },
  ],
};

export interface AlgorithmDomainTimeline {
  id: string;
  label: string;
  enLabel: string;
  description: string;
  zones: string[];
  eras: BranchEraSlice[];
}

export const ALGORITHM_DOMAINS: AlgorithmDomainTimeline[] = [
  {
    id: 'algo-domain-math',
    label: '数学底座（坐标·向量·微积分）',
    enLabel: 'Math Foundations',
    description: '从笛卡尔坐标系、格拉斯曼向量空间到牛顿-莱布尼茨微积分与现代数值优化，构成一切算法的数理基石。',
    zones: ['math-foundations-coordinates', 'vectors-linear-algebra', 'calculus-optimization'],
    eras: [
      {
        id: 'algo-math-pre1700',
        label: '古典几何、坐标系与微积分诞生',
        spanLabel: '古代 – 1699',
        maxYear: 1699,
        narrative: '欧几里得公理、笛卡尔直角坐标系与牛顿-莱布尼茨微积分，把几何图形化为可计算的代数与变化率。',
      },
      {
        id: 'algo-math-1700-1899',
        label: '线性代数、向量空间与傅里叶分析',
        spanLabel: '1700 – 1899',
        minYear: 1700,
        maxYear: 1899,
        narrative: '高斯消元、格拉斯曼外代数与傅里叶级数，奠定了高维空间变换与频域分解的数学语言。',
      },
      {
        id: 'algo-math-1900-plus',
        label: '泛函分析、凸优化与信息论',
        spanLabel: '1900 – 至今',
        minYear: 1900,
        narrative: '香农信息论、凸优化、随机梯度下降与信息几何，直接支撑起现代机器学习训练理论。',
      },
    ],
  },
  {
    id: 'algo-domain-classic',
    label: '经典算法与数据结构',
    enLabel: 'Classic CS Algorithms',
    description: '排序、图搜索、快速傅里叶变换（FFT）与分布式一致性协议，驱动通用计算机高效运转。',
    zones: ['classic-cs-algorithms'],
    eras: [
      {
        id: 'algo-classic-1936-1969',
        label: '图论、排序与 FFT 奠基',
        spanLabel: '1936 – 1969',
        minYear: 1936,
        maxYear: 1969,
        narrative: 'Dijkstra 最短路、Hoare 快速排序与 Cooley-Tukey FFT，将计算复杂度从平方级压入对数线性级。',
      },
      {
        id: 'algo-classic-1970-1999',
        label: 'NP 理论、动态规划与检索树',
        spanLabel: '1970 – 1999',
        minYear: 1970,
        maxYear: 1999,
        narrative: 'NP 完全性、KMP 字符串匹配、B-Tree 数据库索引与 PageRank，支撑起现代操作系统与搜索引擎。',
      },
      {
        id: 'algo-classic-2000-plus',
        label: '分布式共识与流式算法',
        spanLabel: '2000 – 至今',
        minYear: 2000,
        narrative: 'Paxos/Raft 一致性协议、MapReduce 与亚线性流式近似算法，统治超大规模云集群调度。',
      },
    ],
  },
  {
    id: 'algo-domain-crypto',
    label: '密码学与信息安全',
    enLabel: 'Cryptography & Security',
    description: '从古典置换密码、RSA 公钥体系到零知识证明与抗量子格密码，守护数字世界的可信边界。',
    zones: ['cryptography-security'],
    eras: [
      {
        id: 'algo-crypto-pre1975',
        label: '古典密码与香农信息保密',
        spanLabel: '古代 – 1975',
        maxYear: 1975,
        narrative: '从凯撒移位、Enigma 转子到香农《保密系统的通信理论》与 DES，对称加密建立严格数学基础。',
      },
      {
        id: 'algo-crypto-1976-1999',
        label: '公钥密码革命与 TLS 诞生',
        spanLabel: '1976 – 1999',
        minYear: 1976,
        maxYear: 1999,
        narrative: 'Diffie-Hellman 密钥交换、RSA 大数分解与椭圆曲线密码（ECC），让互不相识的网络节点得以安全通信。',
      },
      {
        id: 'algo-crypto-2000-plus',
        label: '零知识证明与后量子密码',
        spanLabel: '2000 – 至今',
        minYear: 2000,
        narrative: 'SHA-256、zk-SNARKs 零知识证明、同态加密与基于格的 NIST 后量子标准，重塑隐私与可验证计算。',
      },
    ],
  },
  {
    id: 'algo-domain-graphics',
    label: '计算机图形学与渲染',
    enLabel: 'Computer Graphics',
    description: '从光栅化、Kajiya 渲染方程到神经辐射场（NeRF）与 3D 高斯泼溅，用数学方程重构光影世界。',
    zones: ['computer-graphics-rendering'],
    eras: [
      {
        id: 'algo-gfx-1963-1985',
        label: '光栅化、着色与早期光线追踪',
        spanLabel: '1963 – 1985',
        minYear: 1963,
        maxYear: 1985,
        narrative: 'Sketchpad、Phong 光照模型、B-Spline 曲面与 Whitted 递归光线追踪，确立三维图形学基本管线。',
      },
      {
        id: 'algo-gfx-1986-2015',
        label: '渲染方程与物理真实感 PBR',
        spanLabel: '1986 – 2015',
        minYear: 1986,
        maxYear: 2015,
        narrative: 'Kajiya 渲染方程提出统一积分形式，蒙特卡洛路径追踪与可编程 GPU 着色器将电影级光影带入实时交互。',
      },
      {
        id: 'algo-gfx-2016-plus',
        label: '实时光追与神经渲染革命',
        spanLabel: '2016 – 至今',
        minYear: 2016,
        narrative: 'RTX 硬件加速降噪、NeRF 隐式神经场与 3D Gaussian Splatting，让三维重建与生成迈向照片级实时渲染。',
      },
    ],
  },
  {
    id: 'algo-domain-audio',
    label: '声学合成与算法音乐',
    enLabel: 'Audio & Music Synthesis',
    description: '从 Chowning FM 调制、Karplus-Strong 物理拨弦到神经音频合成，用微积分与滤波器雕刻声音。',
    zones: ['algorithmic-music-audio'],
    eras: [
      {
        id: 'algo-audio-1950-1979',
        label: '计算机音乐萌芽与 FM 合成',
        spanLabel: '1950 – 1979',
        minYear: 1950,
        maxYear: 1979,
        narrative: 'Max Mathews MUSIC-N 与 John Chowning 调频（FM）合成算法，用极少正弦波调制出丰富金属与管弦音色。',
      },
      {
        id: 'algo-audio-1980-2009',
        label: '物理建模拨弦与心理声学编码',
        spanLabel: '1980 – 2009',
        minYear: 1980,
        maxYear: 2009,
        narrative: 'Karplus-Strong 延迟环路物理建模吉他弦振，MP3 心理声学掩蔽模型与自相关音高修正重塑数字音乐工业。',
      },
      {
        id: 'algo-audio-2010-plus',
        label: '神经音频与可微信号处理',
        spanLabel: '2010 – 至今',
        minYear: 2010,
        narrative: 'WaveNet 自回归波形生成、DDSP 可微合成器与扩散音乐大模型，让高保真音色与编曲走向端到端生成。',
      },
    ],
  },
  {
    id: 'algo-domain-ai',
    label: 'AI、博弈与大模型推理',
    enLabel: 'AI, Games & Reasoning LLMs',
    description: '从反向传播、统计机器翻译、AlphaGo 蒙特卡洛树搜索到 Transformer 与 DeepSeek-R1 思维链推理。',
    zones: ['games-physics-simulation', 'transformer-reasoning-llms'],
    eras: [
      {
        id: 'algo-ai-1957-1999',
        label: '感知机、反向传播与统计语言模型',
        spanLabel: '1957 – 1999',
        minYear: 1957,
        maxYear: 1999,
        narrative: 'Rumelhart 反向传播、IBM 统计机器翻译与深蓝 Alpha-Beta 博弈剪枝，完成早期符号与连接主义积累。',
      },
      {
        id: 'algo-ai-2000-2016',
        label: '深度学习与 MCTS 博弈突破',
        spanLabel: '2000 – 2016',
        minYear: 2000,
        maxYear: 2016,
        narrative: '卷积神经网络、Word2Vec 词向量与蒙特卡洛树搜索（MCTS）结合，在 2016 年攻克围棋人类防线。',
      },
      {
        id: 'algo-ai-2017-2022',
        label: '柯洁乌镇巅峰与 Transformer 诞生',
        spanLabel: '2017 – 2022',
        minYear: 2017,
        maxYear: 2022,
        narrative: '2017 乌镇人机巅峰对决与 Attention Is All You Need 论文同年问世，自注意力机制一统序列建模。',
      },
      {
        id: 'algo-ai-2023-plus',
        label: '思维链与 DeepSeek R1 开源推理',
        spanLabel: '2023 – 至今',
        minYear: 2023,
        narrative: 'GRPO 纯强化学习与测试时计算扩展激发出自发思维链（Aha Moment），DeepSeek-R1 开源引爆推理模型纪元。',
      },
    ],
  },
];

export function getBranchEras(branch: ScienceBranchId): BranchEraSlice[] {
  return BRANCH_TIMELINES[branch] ?? BRANCH_TIMELINES.computing;
}

export function findBranchEra(branch: ScienceBranchId, eraId: string): BranchEraSlice | undefined {
  const base = getBranchEras(branch).find((e) => e.id === eraId);
  if (base) return base;
  if (branch === 'algorithms') {
    for (const dom of ALGORITHM_DOMAINS) {
      const hit = dom.eras.find((e) => e.id === eraId);
      if (hit) return hit;
    }
  }
  return undefined;
}

export function matchesBranchEra(year: number | undefined, era: BranchEraSlice | undefined): boolean {
  if (!era) return true;
  if (typeof year !== 'number' || Number.isNaN(year)) return false;
  if (typeof era.minYear === 'number' && year < era.minYear) return false;
  if (typeof era.maxYear === 'number' && year > era.maxYear) return false;
  return true;
}
