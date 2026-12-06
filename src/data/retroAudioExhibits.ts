import type { ResolvedArchive } from '../types/archive';

function makeDeviceCover(title: string, subtitle: string, year: string, bg1: string, bg2: string, accent: string, glyph: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#bg)"/>
    <circle cx="485" cy="185" r="128" fill="none" stroke="${accent}" stroke-width="3" opacity="0.32"/>
    <circle cx="485" cy="185" r="88" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.18"/>
    <text x="485" y="205" text-anchor="middle" fill="${accent}" font-family="monospace" font-size="64" font-weight="700" opacity="0.85">${glyph}</text>
    <rect x="36" y="34" width="120" height="28" rx="14" fill="rgba(255,255,255,0.1)"/>
    <text x="96" y="53" text-anchor="middle" fill="${accent}" font-family="monospace" font-size="13" font-weight="700">${year}</text>
    <text x="36" y="285" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif" font-size="30" font-weight="800">${title}</text>
    <text x="36" y="320" fill="#cbd5e1" font-family="system-ui,-apple-system,sans-serif" font-size="16">${subtitle}</text>
    <text x="36" y="358" fill="${accent}" font-family="monospace" font-size="12" font-weight="600">3D INTERACTIVE AUDIO EXHIBIT · CC / PUBLIC DOMAIN</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const RETRO_AUDIO_EXHIBITS: ResolvedArchive[] = [
  {
    id: 'retro-vinyl',
    branch: 'computing',
    zone: 'synthesizers-digital-media',
    provenanceType: 'replica',
    year: 1972,
    yearLabel: '1972',
    title: { zh: 'Technics SL-1200 黑胶唱机 (3D)', en: 'Technics SL-1200 Direct-Drive Turntable' },
    subtitle: { zh: '内置 3 张 1970s 经典黑胶唱片 · 德彪西 / 肖邦 / 贝多芬', en: '3D Direct-Drive Turntable with 3 Curated Classics' },
    institution: { name: '赛博声学拟物馆藏 · 3D 交互展台', country: 'JP' },
    license: 'CC / Public Domain',
    mediaLayer: 'embed-interactive',
    links: {
      officialPage: 'https://github.com/COVID-19godie/cyber-museum',
      image: makeDeviceCover('Technics SL-1200 黑胶唱机', '3D 直驱唱盘 · 落针 / 炒豆底噪 / 唱片架', '1972 LP', '#1c1917', '#09090b', '#fb923c', '◎'),
      embedUrl: './retro-player/index.html?mode=vinyl&single=1',
    },
    specs: [
      { label: '驱动方式', value: '直驱石英锁相 (Direct-Drive)' },
      { label: '内置唱片', value: 'Clair de lune / Nocturne Op.9 No.2 / Moonlight Sonata' },
      { label: '音频引擎', value: 'Web Audio 电子管暖声 + 炒豆底噪 DSP' },
    ],
    summary: {
      zh: '高精度 Three.js 3D 黑胶唱机复刻，包含频闪测速盘、S 形平衡唱臂落针动画与桌面胡桃木唱片架，内置 3 张 70 年代质感公有领域名盘。',
      en: 'Interactive 3D Technics SL-1200 turntable with tonearm animation, vinyl crackle DSP, and 3 curated classical LP records.',
    },
    essayMarkdown: `## Technics SL-1200 黑胶唱机\n\n诞生于 1972 年的直驱石英唱盘经典。点击桌面右侧唱片架可抽出黑胶换碟，体验唱臂抬起、归位、落针与模拟唱放底噪。\n\n### 内置精选唱片（CC / Public Domain）\n- **Clair de lune** — Claude Debussy（CC-BY-SA 3.0）\n- **Nocturne Op. 9 No. 2** — Frédéric Chopin（Public Domain）\n- **Moonlight Sonata (1st Mov.)** — Ludwig van Beethoven（Public Domain）`,
    tags: ['audio', '3d', 'vinyl', 'turntable'],
    contributors: ['COVID-19godie'],
    resolvedFollows: [],
    resolvedPrecedes: [],
  },
  {
    id: 'retro-cassette',
    branch: 'computing',
    zone: 'synthesizers-digital-media',
    provenanceType: 'replica',
    year: 1980,
    yearLabel: '1980',
    title: { zh: 'Sony Walkman 磁带随身听 (3D)', en: 'Sony Walkman Cassette Player' },
    subtitle: { zh: '内置 3 盘 1980s 经典磁带 · Synthwave / 8-Bit / Satie', en: '3D Walkman with 3 Curated 1980s Cassettes' },
    institution: { name: '赛博声学拟物馆藏 · 3D 交互展台', country: 'JP' },
    license: 'CC / Public Domain',
    mediaLayer: 'embed-interactive',
    links: {
      officialPage: 'https://github.com/COVID-19godie/cyber-museum',
      image: makeDeviceCover('Sony Walkman 磁带随身听', '3D 透明磁带仓 · 卷轴转动 / 磁带嘶声', '1980 TAPE', '#2e1065', '#09090b', '#f472b6', '▤'),
      embedUrl: './retro-player/index.html?mode=cassette&single=1',
    },
    specs: [
      { label: '介质格式', value: 'Compact Cassette 卡式磁带' },
      { label: '内置磁带', value: 'I Am a Robot (Synthwave) / Slay The Evil (8-Bit) / Gymnopédie No.1' },
      { label: '音频引擎', value: 'Web Audio 磁滞饱和度 + 磁带 Hiss DSP' },
    ],
    summary: {
      zh: '3D 拟物卡式磁带随身听，带双卷轴物理转动与透明亚克力磁带盒架，内置 3 盘 80 年代合成器浪潮与复古磁带。',
      en: 'Interactive 3D Walkman cassette player with spinning reels, smoked acrylic organizer, and 3 curated 1980s tapes.',
    },
    essayMarkdown: `## Sony Walkman 磁带随身听\n\n模拟 1980 年代卡式磁带的磁滞温暖饱和与高频滚降，支持从桌面亚克力磁带架换带播放。\n\n### 内置精选磁带（CC / Public Domain）\n- **I Am a Robot (Dark Synthwave)** — Alexi Action（CC-BY 4.0）\n- **Slay The Evil (8-Bit)** — Retro GameDev Archive（CC0）\n- **Gymnopédie No. 1** — Erik Satie（Public Domain）`,
    tags: ['audio', '3d', 'cassette', 'walkman'],
    contributors: ['COVID-19godie'],
    resolvedFollows: [],
    resolvedPrecedes: [],
  },
  {
    id: 'retro-cd',
    branch: 'computing',
    zone: 'synthesizers-digital-media',
    provenanceType: 'replica',
    year: 1995,
    yearLabel: '1995',
    title: { zh: 'Sony Discman CD 随身听 (3D)', en: 'Sony Discman Portable CD Player' },
    subtitle: { zh: '内置 3 张 1990s 数字发烧碟 · 四季 / 莫扎特 / 卡农', en: '3D CD Player with 3 Curated 1990s Discs' },
    institution: { name: '赛博声学拟物馆藏 · 3D 交互展台', country: 'JP' },
    license: 'CC / Public Domain',
    mediaLayer: 'embed-interactive',
    links: {
      officialPage: 'https://github.com/COVID-19godie/cyber-museum',
      image: makeDeviceCover('Sony Discman CD 随身听', '3D 激光光盘 · 彩虹折射 / 拉丝铝机壳', '1995 CD', '#064e3b', '#09090b', '#34d399', '◉'),
      embedUrl: './retro-player/index.html?mode=cd&single=1',
    },
    specs: [
      { label: '介质格式', value: '120mm Compact Disc 数字激光光盘' },
      { label: '内置光盘', value: '四季·春 / 莫扎特小夜曲 / D大调卡农' },
      { label: '音频引擎', value: 'Web Audio DAC 高频清晰度 + 便携耳放低音微暖' },
    ],
    summary: {
      zh: '3D 激光光盘随身听与透明 Jewel Case 碟架，展现 90 年代数字激光读取与金属拉丝工业质感，内置 3 张经典数字发烧碟。',
      en: 'Interactive 3D portable CD player with iridescent disc reflection, aluminum CD stand, and 3 curated 1990s discs.',
    },
    essayMarkdown: `## Sony Discman CD 随身听\n\n90 年代数字音频普及的代表，光盘表面呈现激光彩虹折射，搭配拉丝铝合金立式碟架。\n\n### 内置精选 CD（CC / Public Domain）\n- **Four Seasons: Spring (Allegro)** — Antonio Vivaldi（CC-BY-SA 3.0）\n- **Eine kleine Nachtmusik** — W.A. Mozart（Public Domain）\n- **Canon in D Major** — Johann Pachelbel / Kevin MacLeod（CC-BY 3.0）`,
    tags: ['audio', '3d', 'cd', 'discman'],
    contributors: ['COVID-19godie'],
    resolvedFollows: [],
    resolvedPrecedes: [],
  },
  {
    id: 'retro-ipod',
    branch: 'computing',
    zone: 'synthesizers-digital-media',
    provenanceType: 'replica',
    year: 2005,
    yearLabel: '2005',
    title: { zh: 'Apple iPod Classic (3D)', en: 'Apple iPod Classic 3D' },
    subtitle: { zh: '内置 3 首 2000s 数字时代曲目 · Lo-Fi / 独立电子 / 巴赫', en: '3D iPod Classic with Click Wheel & 3 Tracks' },
    institution: { name: '赛博声学拟物馆藏 · 3D 交互展台', country: 'US' },
    license: 'CC / Public Domain',
    mediaLayer: 'embed-interactive',
    links: {
      officialPage: 'https://github.com/COVID-19godie/cyber-museum',
      image: makeDeviceCover('Apple iPod Classic 3D', '3D 机身 · Click Wheel / Wolfson DAC', '2005 MP3', '#1e293b', '#09090b', '#38bdf8', '▣'),
      embedUrl: './retro-player/index.html?mode=ipod&single=1',
    },
    specs: [
      { label: '交互方式', value: 'Click Wheel 触控滚轮 + 液晶菜单 HUD' },
      { label: '内置曲目', value: '2000s Lo-Fi Beat / Indie Lo-Fi Chill / Air on the G String' },
      { label: '音频引擎', value: 'Web Audio Wolfson DAC 暖声模型 + 滚轮咔哒声' },
    ],
    summary: {
      zh: '3D iPod Classic 复刻，支持通过滚轮菜单切换 2000 年代数字播放列表，重现 Wolfson 音频解码芯片的经典听感。',
      en: 'Interactive 3D iPod Classic with Click Wheel menu navigation and 3 curated 2000s tracks.',
    },
    essayMarkdown: `## Apple iPod Classic (3D)\n\n「把一千首歌装进口袋」的千禧年数字音乐图标。内置 3 首 2000 年代风格的 Lo-Fi 与经典无损器乐曲目。\n\n### 内置精选曲目（CC / Public Domain）\n- **2000s Lo-Fi Beat** — PetroVenus（CC-BY 4.0）\n- **Indie Lo-Fi Chill** — Caden Currie（CC-BY-SA 4.0）\n- **Air on the G String** — J.S. Bach / USAF Strings（Public Domain）`,
    tags: ['audio', '3d', 'ipod', 'digital'],
    contributors: ['COVID-19godie'],
    resolvedFollows: [],
    resolvedPrecedes: [],
  },
  {
    id: 'retro-radio',
    branch: 'computing',
    zone: 'synthesizers-digital-media',
    provenanceType: 'replica',
    year: 1968,
    yearLabel: '1968',
    title: { zh: '复古 FM 晶体管收音机 (3D)', en: 'Vintage FM Transistor Radio (3D)' },
    subtitle: { zh: '内置 3 个 1960s 怀旧调频电台 · 拉格泰姆 / 爵士钢琴', en: '3D Vintage FM Radio with 3 Curated Stations' },
    institution: { name: '赛博声学拟物馆藏 · 3D 交互展台', country: 'DE' },
    license: 'CC / Public Domain',
    mediaLayer: 'embed-interactive',
    links: {
      officialPage: 'https://github.com/COVID-19godie/cyber-museum',
      image: makeDeviceCover('复古 FM 晶体管收音机', '3D 调频刻度指针 · 怀旧广播电台', '1968 FM', '#451a03', '#09090b', '#fbbf24', '◈'),
      embedUrl: './retro-player/index.html?mode=radio&single=1',
    },
    specs: [
      { label: '调频波段', value: 'FM 88.0 – 108.0 MHz 指针刻度窗' },
      { label: '内置电台', value: 'The Entertainer / Maple Leaf Rag / Midnight Jazz Piano' },
      { label: '交互方式', value: '右下角调频指针滑动选台与点击「收听」' },
    ],
    summary: {
      zh: '3D 复古桌面收音机模型搭配 FM 模拟调频指针 HUD，内置 3 个 60 年代风格的拉格泰姆与午夜爵士电台节目。',
      en: 'Interactive 3D vintage radio with FM analog dial HUD and 3 curated ragtime/jazz broadcast stations.',
    },
    essayMarkdown: `## 复古 FM 晶体管收音机 (3D)\n\n拨动右下角 FM 调频刻度指针，在 88–108 MHz 之间切换三个经典怀旧广播电台。\n\n### 内置精选电台（CC / Public Domain）\n- **The Entertainer (1902)** — Scott Joplin（Public Domain）\n- **Maple Leaf Rag** — Scott Joplin（Public Domain）\n- **Midnight Jazz Piano** — Wikimedia Jazz Archive（CC-BY-SA）`,
    tags: ['audio', '3d', 'radio', 'fm'],
    contributors: ['COVID-19godie'],
    resolvedFollows: [],
    resolvedPrecedes: [],
  },
];

export const RETRO_AUDIO_BY_ID = new Map<string, ResolvedArchive>(
  RETRO_AUDIO_EXHIBITS.map((item) => [item.id, item])
);
