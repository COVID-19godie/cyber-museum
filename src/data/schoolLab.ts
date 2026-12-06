export type SchoolSubject = 'mechanics' | 'electricity' | 'astrophysics' | 'acoustics' | 'chemistry';

export type SchoolStage = '初中' | '高中' | '拓展';

export interface SchoolLabItem {
  id: string;
  title: string;
  subtitle: string;
  entry: string;
  subject: SchoolSubject;
  stage: SchoolStage;
  blurb: string;
  concepts: string[];
  interaction: string;
  relatedIds: string[];
}

export const SCHOOL_SUBJECTS: Record<SchoolSubject, { label: string; color: string; en: string }> = {
  mechanics: { label: '力学', color: '#2f6fed', en: 'Mechanics' },
  electricity: { label: '电磁学', color: '#c98a00', en: 'Electricity & Magnetism' },
  astrophysics: { label: '天体与宇宙', color: '#0e8f9e', en: 'Astrophysics' },
  acoustics: { label: '声与波', color: '#c2417f', en: 'Sound & Waves' },
  chemistry: { label: '化学', color: '#5c7a1f', en: 'Chemistry' },
};

export const SCHOOL_LAB: SchoolLabItem[] = [
  {
    id: 'pendulum',
    title: '交互式单摆',
    subtitle: 'Pendulum: period, damping, gravity',
    entry: 'pendulum/index.html',
    subject: 'mechanics',
    stage: '高中',
    blurb:
      '摆长、重力、质量、阻尼、初始角度全部可调，摆球轨迹与受力矢量实时叠加。用来验证「周期只与摆长和重力有关」这句话到底在什么条件下成立。',
    concepts: ['单摆周期 T = 2π√(L/g)', '简谐运动的条件', '阻尼振动与能量耗散', '矢量分解'],
    interaction: '左栏实验控制台调整摆长、重力加速度、质量、阻尼与初始角度，可调仿真速度与矢量显示比例。',
    relatedIds: ['marine-timekeeper-sully-1724', 'dividing-engine-ramsden-type-1800'],
  },
  {
    id: 'Angular_Frequency',
    title: '角频率演示',
    subtitle: 'From circular motion to SHM',
    entry: 'Angular_Frequency/index.html',
    subject: 'mechanics',
    stage: '高中',
    blurb:
      '把匀速圆周运动投影到一条直线上，就得到简谐运动。这个演示把「参考圆」这个抽象说法变成了屏幕上同时发生的两件事。',
    concepts: ['角频率 ω 与周期 T 的关系', '参考圆法', '相位与初相', '正弦式交变的来源'],
    interaction: '调节转速与半径，对照圆周上的点与直线上的投影点。',
    relatedIds: ['kepler-planetary-laws-1609'],
  },
  {
    id: 'conveyor',
    title: '传送带模型',
    subtitle: 'Block on a moving belt',
    entry: 'conveyor/index.html',
    subject: 'mechanics',
    stage: '高中',
    blurb:
      '传送带问题是摩擦力方向判断的经典陷阱：物块速度与带速谁大，摩擦力就指向另一边。这里可以一项一项改，直到把「相对滑动方向」看清。',
    concepts: ['滑动摩擦力方向由相对速度决定', '牛顿第二定律分段列式', '共速时刻的临界判断', 'v–t 图像与位移'],
    interaction: '设置带速、摩擦因数、物块初速与倾角，观察共速前后摩擦力方向的反转。',
    relatedIds: ['galileo-projectile-motion-1638'],
  },
  {
    id: 'block_system',
    title: '板块模型',
    subtitle: 'Two-body friction & relative motion',
    entry: 'block_system/index.html',
    subject: 'mechanics',
    stage: '拓展',
    blurb:
      '一个滑块放在一块木板上，两者都可能动——这是高中力学最难写清的一类题。界面把两块物体的受力分开画，把「各自的加速度」和「相对位移」摊开给你看。',
    concepts: ['多体系统受力分析', '摩擦力在系统内的传递', '相对位移与相对滑动', '板块共速与打滑条件'],
    interaction: '分别给滑块与木板施力，设定质量、板长与摩擦因数，观察两者何时共速、何时滑出。',
    relatedIds: ['newton-universal-gravitation-1687'],
  },
  {
    id: 'pursuit',
    title: '追及相遇',
    subtitle: 'Chase problems, five scenarios',
    entry: 'pursuit/index.html',
    subject: 'mechanics',
    stage: '高中',
    blurb:
      '内置五种经典设定：匀加速追匀速、双加速追击、匀加速追减速、匀速追减速、刹车问题。同一套运动学方程，换一种初速度组合就变成另一道题。',
    concepts: ['位移相等即相遇', '追及中的临界距离', 'v–t 图像面积法', '刹车陷阱（停止后不再运动）'],
    interaction: '从五个预设场景中选择一个，改初速度与加速度，观察两车位置曲线与相遇时刻。',
    relatedIds: ['galileo-projectile-motion-1638'],
  },
  {
    id: 'energy',
    title: '机械能守恒',
    subtitle: 'Energy conversion, live charts',
    entry: 'energy/index.html',
    subject: 'mechanics',
    stage: '高中',
    blurb:
      '势能与动能此消彼长，总量在图上是一条水平线——除非有摩擦。把摩擦打开，那条线就往下掉，掉多少就是摩擦生热。',
    concepts: ['动能定理', '重力势能与弹性势能', '机械能守恒的条件', '摩擦生热 Q = f·Δs相对'],
    interaction: '调节质量、高度、摩擦与初速，对照实时能量柱状图与总量曲线。',
    relatedIds: ['galileo-projectile-motion-1638', 'newton-gravity-cavendish-1798'],
  },
  {
    id: 'electrodynamics_1',
    title: '电场运动基础',
    subtitle: 'Charged particle in a field',
    entry: 'electrodynamics_1/index.html',
    subject: 'electricity',
    stage: '高中',
    blurb:
      '单个带电体在匀强电场里怎么走，取决于初速度与场的方向夹角：平行加速、垂直偏转、斜射走抛物线。这是一切「复合场」题的地基。',
    concepts: ['电场力 F = qE', '类平抛运动的分解', '加速度与荷质比', '偏转位移与出场速度'],
    interaction: '设定场强、电量、质量与初速度方向，观察轨迹与速度分解。',
    relatedIds: ['coulomb-torsion-balance-1785', 'faraday-electric-field-lines'],
  },
  {
    id: 'electrodynamics_2D',
    title: '带电粒子运动（2D 复合场）',
    subtitle: 'Particle trajectories in combined fields',
    entry: 'electrodynamics_2D/index.html',
    subject: 'electricity',
    stage: '高中',
    blurb:
      '电场与磁场同时存在时，粒子可能走摆线、螺旋线或直线——这正是速度选择器与质谱仪的原理。全屏仿真，可同时开多个对象对照。',
    concepts: ['洛伦兹力 f = qvB', '电场力与磁场力的平衡（速度选择器）', '圆周运动半径 r = mv/qB', '复合场中的轨迹判定'],
    interaction: '「控制 & 场景」调场与粒子，「对象 & 监控」增删粒子；空格开始/暂停，R 重置。',
    relatedIds: ['faraday-electric-field-lines', 'cern-lhc'],
  },
  {
    id: 'electrodynamics_3D',
    title: '带电粒子（3D 螺旋）',
    subtitle: 'Helical motion in three dimensions',
    entry: 'electrodynamics_3D/index.html',
    subject: 'electricity',
    stage: '拓展',
    blurb:
      '速度与磁场不垂直时会走螺旋线：垂直分量负责转圈，平行分量负责前进。三维视图里这条螺旋线看得最清楚——它也是回旋加速器与托卡马克约束的基础图像。',
    concepts: ['速度分解：v⊥ 与 v∥', '螺距 p = v∥T', '磁聚焦', '三维矢量与坐标系'],
    interaction: '拖动旋转视角，调节速度分量与磁感应强度，观察螺旋半径与螺距的变化。',
    relatedIds: ['cern-lhc', 'faraday-electric-field-lines'],
  },
  {
    id: 'generator',
    title: '交流发电机',
    subtitle: 'Flux change → induced EMF',
    entry: 'generator/index.html',
    subject: 'electricity',
    stage: '高中',
    blurb:
      '线圈转一圈，磁通量按余弦变化，感应电动势按正弦变化——「最大值在什么位置」这个问题，看一遍比背十遍有用。',
    concepts: ['法拉第电磁感应定律 e = −nΔΦ/Δt', '峰值 E₀ = nBSω', '中性面与峰值面', '正弦交流电的有效值'],
    interaction: '转动线圈或调节转速、磁感应强度、匝数，观察磁通量与电动势曲线的相位关系。',
    relatedIds: ['faraday-induction-ring', 'ohm-resistance-law-1827'],
  },
  {
    id: 'Moving_rod_problem_1',
    title: '动杆问题 I：单杆切割',
    subtitle: 'Single rod cutting flux',
    entry: 'Moving_rod_problem_1/index.html',
    subject: 'electricity',
    stage: '高中',
    blurb:
      '一根导体棒在导轨上滑过磁场，就是一台最简发电机：电动势正比于速度，电流再由欧姆定律定，安培力反过来又阻碍运动——三个定律在一根杆上闭环。',
    concepts: ['动生电动势 E = BLv', '闭合电路欧姆定律', '安培力的阻碍作用', '收尾速度与能量转化'],
    interaction: '设定磁感应强度、导轨宽度、电阻与外力，观察速度、电流与安培力的耦合过程。',
    relatedIds: ['faraday-induction-ring', 'ohm-resistance-law-1827'],
  },
  {
    id: 'Moving_rod_problem_2',
    title: '动杆问题 II：双杆模型',
    subtitle: 'Two rods, one circuit',
    entry: 'Moving_rod_problem_2/index.html',
    subject: 'electricity',
    stage: '拓展',
    blurb:
      '两根杆共用一套回路，谁快谁就是电源，另一根变成电动机。双杆题之所以难，是因为「电源」和「负载」的身份会随速度互换。',
    concepts: ['双杆电动势的代数和', '动量守恒在双杆系统中的应用', '身份互换（电源/负载）', '最终共速与焦耳热'],
    interaction: '给两根杆分别设定初速、质量与受力，观察电流方向反转与速度收敛过程。',
    relatedIds: ['faraday-induction-ring'],
  },
  {
    id: 'Subpoint',
    title: '卫星轨道与星下点',
    subtitle: 'Orbital parameters & ground track',
    entry: 'Subpoint/index.html',
    subject: 'astrophysics',
    stage: '拓展',
    blurb:
      '改变轨道半径与倾角，看卫星在地面上的投影怎么画出一条 S 形轨迹。同步轨道为什么「停在天上一点」，倾角为什么决定覆盖范围，这里都能试出来。',
    concepts: ['万有引力提供向心力', '第一宇宙速度与轨道半径', '同步轨道条件', '倾角与星下点轨迹'],
    interaction: 'ORBIT RADIUS（以地球半径为单位的轨道半径）、INCLINATION（倾角）可调，可增删多颗卫星并调仿真速度。',
    relatedIds: ['kepler-planetary-laws-1609', 'lagrange-three-body-orbits', 'newton-universal-gravitation-1687'],
  },
  {
    id: 'black_hole',
    title: '黑洞与引力透镜',
    subtitle: 'Light bending around a mass',
    entry: 'black_hole/index.html',
    subject: 'astrophysics',
    stage: '拓展',
    blurb:
      '光沿直线走是近似。靠近强引力场时，光线会弯——弯到一定程度，连往回走都出不来。这个渲染把「事件视界」画成了一个能看见的边界。',
    concepts: ['引力透镜', '事件视界与史瓦西半径', '光线在弯曲时空中的路径', '观测证据：爱因斯坦环'],
    interaction: '拖动视角与参数，观察背景星场如何被质量扭曲成环。',
    relatedIds: ['chandra-xray'],
  },
  {
    id: 'star_evolution_low',
    title: '恒星演化：低质量',
    subtitle: 'Red dwarf → white dwarf',
    entry: 'star_evolution_low/index.html',
    subject: 'astrophysics',
    stage: '拓展',
    blurb:
      '小质量恒星烧得慢、活得久，结局也安静：外层慢慢散掉，留下一颗白矮星。它们的寿命比宇宙年龄还长，所以至今没有一颗「自然死亡」的低质量恒星。',
    concepts: ['主序星的能量来源', '质量—光度关系', '红巨星与行星状星云', '白矮星与钱德拉塞卡极限'],
    interaction: '推进时间轴，观察半径、温度与亮度的阶段变化。',
    relatedIds: ['planck-blackbody-1900'],
  },
  {
    id: 'star_evolution_mid',
    title: '恒星演化：中等质量（类太阳）',
    subtitle: 'Sun-like star life cycle',
    entry: 'star_evolution_mid/mid.html',
    subject: 'astrophysics',
    stage: '拓展',
    blurb:
      '太阳的一生：主序、红巨星、氦闪、行星状星云、白矮星。三步之后，它不再产生能量，只靠电子简并压撑住自己。',
    concepts: ['氢核聚变与氦核聚变', '赫罗图上的演化路径', '行星状星云', '简并压'],
    interaction: '沿演化阶段推进，观察温度—光度在赫罗图上的移动。',
    relatedIds: ['planck-blackbody-1900'],
  },
  {
    id: 'star_evolution_high',
    title: '恒星演化：高质量',
    subtitle: 'Supernova → neutron star / black hole',
    entry: 'star_evolution_high/index.html',
    subject: 'astrophysics',
    stage: '拓展',
    blurb:
      '大质量恒星一层层烧到铁，铁核聚变不再放能，核心瞬间坍缩——超新星爆发，留下的要么是中子星，要么是黑洞。宇宙里比铁重的元素，大多是在这一刻造出来的。',
    concepts: ['核聚变到铁为止', '核心坍缩与超新星', '中子星与脉冲星', '重元素的来源'],
    interaction: '推进阶段并调节初始质量，对照不同结局（中子星 / 黑洞）。',
    relatedIds: ['chandra-xray', 'planck-blackbody-1900'],
  },
  {
    id: 'audio',
    title: '物理声音实验室',
    subtitle: 'Waveforms, spectrum, virtual instruments',
    entry: 'audio/index.html',
    subject: 'acoustics',
    stage: '初中',
    blurb:
      '声音的三要素在这里可以拆开：频率决定音调，振幅决定响度，波形决定音色。还能打开麦克风，把自己吹的口哨变成一条看得见的频谱。',
    concepts: ['频率与音调', '振幅与响度', '波形与音色', '频谱与谐波', '声波的产生与传播'],
    interaction: '选择波形与音高，开启拾音，观察波形与频谱随声音变化。',
    relatedIds: ['young-wave-string-1801'],
  },
  {
    id: '8bit_vs_piano',
    title: '8-Bit vs 钢琴',
    subtitle: 'Same pitch, different waveform',
    entry: '8bit_vs_piano/index.html',
    subject: 'acoustics',
    stage: '初中',
    blurb:
      '同一个音高，方波听起来像计算器，钢琴听起来像钢琴——差别不在频率，在谐波。附带「傅里叶显微镜」，直接把两种音色的频谱摆在一起对比。',
    concepts: ['基频与谐波', '傅里叶分解', '音色由频谱包络决定', '方波与复合波'],
    interaction: '分别播放计算器（方波）与钢琴（复合波），切换到 FFT 频谱视图对照谐波分布。',
    relatedIds: ['young-wave-string-1801', 'young-double-slit-1801'],
  },
  {
    id: 'Metal-Acid',
    title: '多金属与酸反应',
    subtitle: 'ChemSim Pro: metal + acid / salt',
    entry: 'Metal-Acid/index.html',
    subject: 'chemistry',
    stage: '初中',
    blurb:
      '把金属放进酸或盐溶液，看气泡从表面冒出来、溶液颜色慢慢变。反应快慢取决于金属活动性顺序——这套顺序表在屏幕上变成了可以逐个试的对照实验。',
    concepts: ['金属活动性顺序', '置换反应', '离子反应与电子转移', '反应速率的影响因素'],
    interaction: '分别在酸溶液、盐溶液、金属单质三栏选择对象，观察反应监测区的现象与产物。',
    relatedIds: ['voltaic-pile-1800', 'dalton-atomic-model-1808'],
  },
];

export const SCHOOL_LAB_BY_ID = new Map(SCHOOL_LAB.map((item) => [item.id, item]));
