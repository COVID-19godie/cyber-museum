import { useMemo, useState } from 'react';
import { ExternalLink, Globe, Star, Terminal } from 'lucide-react';
import { LEGACY_REPLICAS } from '../data/legacyReplicas';

interface LegacyReplicasWingProps {
  initialFocusId?: string;
}

const CATEGORIES: Record<string, string> = {
  ALL: '全部复刻',
  AUD: '便携音频',
  SYN: '合成器/乐器',
  GAM: '掌机/主机',
  CMP: '复古电脑',
  OS: '操作系统',
  COM: '通信/显示',
  ALG: '数学/算法',
};

const PLATFORMS = ['ALL', 'github', 'hackaday.io', '独立站点', 'codepen'];

export function LegacyReplicasWing({ initialFocusId }: LegacyReplicasWingProps) {
  const [cat, setCat] = useState('ALL');
  const [platform, setPlatform] = useState('ALL');
  const [query, setQuery] = useState(initialFocusId ?? '');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEGACY_REPLICAS.filter((item) => {
      if (cat !== 'ALL' && item.category !== cat) return false;
      if (platform !== 'ALL' && item.platform !== platform) return false;
      if (!q) return true;
      const hay = `${item.id} ${item.callNumber} ${item.title} ${item.subtitle} ${item.sourceRepo} ${item.story} ${item.platform}`.toLowerCase();
      return hay.includes(q);
    });
  }, [cat, platform, query]);

  return (
    <main className="editorial-shell">
      <div className="section-head" style={{ marginTop: 8 }}>
        <div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
            DIGITAL REPLICAS & OPEN-SOURCE EMULATORS WING
          </div>
          <h2>数字复刻与开源模拟特区 ({filtered.length} / {LEGACY_REPLICAS.length})</h2>
          <p style={{ color: 'var(--ink-muted)', maxWidth: '68ch', fontSize: 14, lineHeight: 1.6 }}>
            汇集 GitHub 开源拟物硬件、复古操作系统、算法沙箱与站外独立硬件项目（Hackaday / Neocities / CodePen）。站外项目按来源平台分组展示；重型资产托管于{' '}
            <a
              href="https://github.com/COVID-19godie/cyber-museum-assets"
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: 'underline' }}
            >
              cyber-museum-assets
            </a>
            。
          </p>
        </div>
      </div>

      <div className="filter-bar" style={{ marginBottom: 12 }}>
        {Object.entries(CATEGORIES).map(([k, label]) => (
          <button
            key={k}
            className={`filter-chip ${cat === k ? 'active' : ''}`}
            onClick={() => setCat(k)}
          >
            {label}
          </button>
        ))}
        <input
          className="search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="检索索书号、项目名、仓库或平台..."
        />
      </div>

      <div className="filter-bar">
        <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
          来源平台分组:
        </span>
        {PLATFORMS.map((p) => (
          <button
            key={p}
            className={`filter-chip ${platform === p ? 'active' : ''}`}
            style={{ padding: '5px 11px', fontSize: 12 }}
            onClick={() => setPlatform(p)}
          >
            {p === 'ALL' ? '全部平台' : p}
          </button>
        ))}
      </div>

      <div className="gallery-grid">
        {filtered.map((item) => {
          const isExternalUrl = item.src && item.src.startsWith('http');
          const launchUrl = isExternalUrl ? item.src! : item.sourceUrl;

          return (
            <div key={item.id} className="artifact-card" style={{ padding: 18 }}>
              <div className="artifact-top">
                <span className="mono" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  {item.callNumber}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {item.stars !== null ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <Star size={11} /> {item.stars}
                    </span>
                  ) : (
                    <span>{item.platform}</span>
                  )}
                  <span>· {item.year}</span>
                </span>
              </div>
              <h3 className="artifact-title" style={{ marginTop: 8 }}>
                {item.title}
              </h3>
              <div className="artifact-en">{item.subtitle}</div>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--ink-muted)', margin: '10px 0' }}>
                {item.story}
              </p>
              <div className="artifact-foot">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  {item.platform === 'github' ? <Terminal size={12} /> : <Globe size={12} />}
                  {item.sourceRepo}
                  {!item.verified && ' (外链需人工直达)'}
                </span>
                <a
                  href={launchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="icon-btn"
                  style={{ padding: '4px 10px' }}
                >
                  {isExternalUrl ? '运行/访问' : '查看源码'}
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
