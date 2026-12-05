/**
 * GBIF 采集脚本共享工具 —— 供 gbif-herbaria.mjs / gbif-paleontology.mjs 复用。
 * 所有函数均只依赖公开 GBIF / Wikimedia 等开放接口，无需任何 API Key。
 */

export const UA = 'CyberMuseumIngest/1.0 (+https://github.com/COVID-19godie/cyber-museum)';
export const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

export const COUNTRY_ZH = {
  'United States of America': '美国',
  'United States': '美国',
  Brazil: '巴西',
  China: '中国',
  'United Kingdom': '英国',
  'United Kingdom of Great Britain and Northern Ireland': '英国',
  France: '法国',
  Germany: '德国',
  Australia: '澳大利亚',
  Mexico: '墨西哥',
  Colombia: '哥伦比亚',
  Peru: '秘鲁',
  Ecuador: '厄瓜多尔',
  Bolivia: '玻利维亚',
  'Bolivia (Plurinational State of)': '玻利维亚',
  Venezuela: '委内瑞拉',
  Argentina: '阿根廷',
  Chile: '智利',
  'Costa Rica': '哥斯达黎加',
  Panama: '巴拿马',
  Guatemala: '危地马拉',
  Canada: '加拿大',
  India: '印度',
  Japan: '日本',
  'South Africa': '南非',
  Kenya: '肯尼亚',
  Tanzania: '坦桑尼亚',
  'United Republic of Tanzania': '坦桑尼亚',
  Madagascar: '马达加斯加',
  Ethiopia: '埃塞俄比亚',
  Uganda: '乌干达',
  Nigeria: '尼日利亚',
  Cameroon: '喀麦隆',
  Gabon: '加蓬',
  'Democratic Republic of the Congo': '刚果民主共和国',
  Indonesia: '印度尼西亚',
  Malaysia: '马来西亚',
  Philippines: '菲律宾',
  Thailand: '泰国',
  Vietnam: '越南',
  'Viet Nam': '越南',
  Nepal: '尼泊尔',
  'Papua New Guinea': '巴布亚新几内亚',
  'New Zealand': '新西兰',
  Spain: '西班牙',
  Portugal: '葡萄牙',
  Italy: '意大利',
  Greece: '希腊',
  Turkey: '土耳其',
  Iran: '伊朗',
  Russia: '俄罗斯',
  'Russian Federation': '俄罗斯',
  Mongolia: '蒙古',
  Kazakhstan: '哈萨克斯坦',
  Sweden: '瑞典',
  Norway: '挪威',
  Finland: '芬兰',
  Poland: '波兰',
  Netherlands: '荷兰',
  Belgium: '比利时',
  Switzerland: '瑞士',
  Austria: '奥地利',
  'Czech Republic': '捷克',
  Czechia: '捷克',
  Slovakia: '斯洛伐克',
  Hungary: '匈牙利',
  Ukraine: '乌克兰',
  Croatia: '克罗地亚',
  Slovenia: '斯洛文尼亚',
  Serbia: '塞尔维亚',
  Bulgaria: '保加利亚',
  Romania: '罗马尼亚',
  Albania: '阿尔巴尼亚',
  'North Macedonia': '北马其顿',
  Montenegro: '黑山',
  'Bosnia and Herzegovina': '波黑',
  Luxembourg: '卢森堡',
  Ireland: '爱尔兰',
  Iceland: '冰岛',
  Denmark: '丹麦',
  Estonia: '爱沙尼亚',
  Latvia: '拉脱维亚',
  Lithuania: '立陶宛',
  Belarus: '白俄罗斯',
  Moldova: '摩尔多瓦',
  Egypt: '埃及',
  Morocco: '摩洛哥',
  Algeria: '阿尔及利亚',
  Tunisia: '突尼斯',
  'Saudi Arabia': '沙特阿拉伯',
  Yemen: '也门',
  Oman: '阿曼',
  'United Arab Emirates': '阿联酋',
  Iraq: '伊拉克',
  Israel: '以色列',
  Jordan: '约旦',
  Lebanon: '黎巴嫩',
  Syria: '叙利亚',
  Azerbaijan: '阿塞拜疆',
  Georgia: '格鲁吉亚',
  Armenia: '亚美尼亚',
  Uzbekistan: '乌兹别克斯坦',
  Kyrgyzstan: '吉尔吉斯斯坦',
  Tajikistan: '塔吉克斯坦',
  Turkmenistan: '土库曼斯坦',
  Afghanistan: '阿富汗',
  Bhutan: '不丹',
  'Brunei Darussalam': '文莱',
  Singapore: '新加坡',
  'Timor-Leste': '东帝汶',
  Bangladesh: '孟加拉国',
  Pakistan: '巴基斯坦',
  Myanmar: '缅甸',
  Cambodia: '柬埔寨',
  Laos: '老挝',
  'Sri Lanka': '斯里兰卡',
  Korea: '韩国',
  'Republic of Korea': '韩国',
  Taiwan: '中国台湾',
  Cuba: '古巴',
  Jamaica: '牙买加',
  Haiti: '海地',
  'Dominican Republic': '多米尼加',
  'Puerto Rico': '波多黎各',
  'Trinidad and Tobago': '特立尼达和多巴哥',
  Fiji: '斐济',
  Samoa: '萨摩亚',
  'Solomon Islands': '所罗门群岛',
  Zimbabwe: '津巴布韦',
  Zambia: '赞比亚',
  Mozambique: '莫桑比克',
  Angola: '安哥拉',
  Namibia: '纳米比亚',
  Botswana: '博茨瓦纳',
  Ghana: '加纳',
  "Côte d'Ivoire": '科特迪瓦',
  Senegal: '塞内加尔',
  Mali: '马里',
  Sudan: '苏丹',
  Rwanda: '卢旺达',
  Malawi: '马拉维',
  Guyana: '圭亚那',
  Suriname: '苏里南',
  'French Guiana': '法属圭亚那',
  Paraguay: '巴拉圭',
  Uruguay: '乌拉圭',
  Honduras: '洪都拉斯',
  Nicaragua: '尼加拉瓜',
  'El Salvador': '萨尔瓦多',
  Belize: '伯利兹',
  Congo: '刚果',
  'Republic of the Congo': '刚果共和国',
  'Central African Republic': '中非共和国',
  Chad: '乍得',
  Niger: '尼日尔',
  'Burkina Faso': '布基纳法索',
  Benin: '贝宁',
  Togo: '多哥',
  Liberia: '利比里亚',
  'Sierra Leone': '塞拉利昂',
  Guinea: '几内亚',
  Gambia: '冈比亚',
  'South Sudan': '南苏丹',
  Somalia: '索马里',
  'Cabo Verde': '佛得角',
  Mauritius: '毛里求斯',
  Reunion: '留尼汪',
  Seychelles: '塞舌尔',
  Comoros: '科摩罗',
};

/** 归一化开放协议；open=false 表示不满足「CC0 / PD / 开放协议」准入 */
export function licenseInfo(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('publicdomain/zero') || s.includes('cc0')) {
    return { label: 'CC0 1.0 (Public Domain)', open: true };
  }
  if (s.includes('publicdomain/mark')) return { label: 'Public Domain Mark 1.0', open: true };
  if (s.includes('by-nc-sa/4')) return { label: 'CC BY-NC-SA 4.0', open: false };
  if (s.includes('by-nc-sa/3')) return { label: 'CC BY-NC-SA 3.0', open: false };
  if (s.includes('by-nc/4')) return { label: 'CC BY-NC 4.0', open: false };
  if (s.includes('by-sa/4')) return { label: 'CC BY-SA 4.0', open: true };
  if (s.includes('by/4')) return { label: 'CC BY 4.0', open: true };
  if (s.includes('by/3')) return { label: 'CC BY 3.0', open: true };
  return { label: '', open: false };
}

export function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** 取第一条可直连的静态影像（优先开放协议） */
export function pickImage(media) {
  for (const m of media || []) {
    if (!m?.identifier) continue;
    if (m.type && m.type !== 'StillImage') continue;
    if (m.format && !/^image\//i.test(m.format)) continue;
    const lic = licenseInfo(m.license);
    return {
      url: String(m.identifier).replace(/^http:\/\//i, 'https://'),
      license: lic.open ? lic.label : '',
    };
  }
  return null;
}

const hostFailures = new Map();

/** 校验影像可达性：跟随重定向，接受 image/* 与无 content-type 的二进制；连续失败的主机直接跳过 */
export async function resolveImage(url) {
  let host = '';
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
  if ((hostFailures.get(host) || 0) >= 3) return null;
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': BROWSER_UA, Accept: 'image/avif,image/webp,image/*,*/*;q=0.8' },
      signal: AbortSignal.timeout(20000),
    });
    const type = res.headers.get('content-type') || '';
    const finalUrl = res.url || url;
    await res.body?.cancel?.();
    const looksLikeImage =
      /^image\//i.test(type) || type === '' || /^application\/(octet-stream|binary)/i.test(type);
    if (!res.ok || !looksLikeImage) {
      hostFailures.set(host, (hostFailures.get(host) || 0) + 1);
      return null;
    }
    return finalUrl;
  } catch {
    hostFailures.set(host, (hostFailures.get(host) || 0) + 1);
    return null;
  }
}

export async function mapLimit(list, limit, fn) {
  const out = new Array(list.length);
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, list.length) }, async () => {
      while (cursor < list.length) {
        const i = cursor++;
        out[i] = await fn(list[i], i);
      }
    })
  );
  return out;
}

/** 确定性洗牌，保证每次运行结果可复现 */
export function seededShuffle(list, seed) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const orgCache = new Map();

/** 通过 GBIF 机构注册表把 publishingOrgKey 解析成机构全名 */
export async function orgTitle(orgKey, fetchJson) {
  if (!orgKey) return '';
  if (orgCache.has(orgKey)) return orgCache.get(orgKey);
  let title = '';
  try {
    const data = await fetchJson(`https://api.gbif.org/v1/organization/${orgKey}`, {
      headers: { 'User-Agent': UA },
    });
    title = String(data?.title || '').trim();
  } catch {
    title = '';
  }
  orgCache.set(orgKey, title);
  return title;
}
