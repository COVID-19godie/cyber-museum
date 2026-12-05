import { useMemo, useState } from 'react';
import { ExternalLink, Terminal } from 'lucide-react';
import { LEGACY_REPLICAS } from '../data/legacyReplicas';

interface LegacyReplicasWingProps {
  initialFocusId?: string;
}

const CATEGORIES: Record<string, string> = {
  ALL: '全部复刻馆藏',
  AUD: '便携音频与播放器',
  SYN: '合成器与乐器',
  GAM: '掌机与游戏主机',
  CMP: '复古电脑与小型机',
  OS: '经典桌面操作系统',
  COM: '通信与显示设备',
  ALG: '算法沙箱与数学器具',
};

export function LegacyReplicasWing({ initialFocusId }: LegacyReplicasWingProps) {
  const [cat, setCat] = useState('ALL');
  const [query, setQuery] = useState(initialFocusId ?? '');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEGACY_REPLICAS.filter((item) => {
      if (cat !== 'ALL' && item.category !== cat) return false;
      if (!q) return true;
      const hay = `${item.id} ${item.callNumber} ${item.title} ${item.subtitle} ${item.sourceRepo} ${item.story}`.toLowerCase();
      return hay.includes(q);
    });
  }, [cat, query]);

  return (
    <main className="editorial-shell">
      <div className="section-head" style={{ marginTop: 8 }}>
        <div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
            DIGITAL REPLICAS & OPEN-SOURCE EMULATORS WING
          </div>
          <h2>数字复刻与开源模拟特区 ({LEGACY_REPLICAS.length})</h2>
          <p style={{ color: 'var(--ink-muted)', maxWidth: '68ch', fontSize: 14, lineHeight: 1.6 }}>
            本特区完整保留原有 72 件 GitHub 开源拟物硬件、复古操作系统与算法沙箱档案；重型 3D 与本地模拟器资产包已独立托管于{' '}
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

      <div className="filter-bar">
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
          placeholder="检索索书号、项目名或仓库..."
        />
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
                <span>
                  {item.year} · {item.form.toUpperCase()}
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
                  <Terminal size={12} /> {item.sourceRepo}
                </span>
                <a
                  href={launchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="icon-btn"
                  style={{ padding: '4px 10px' }}
                >
                  {isExternalUrl ? '运行模拟器' : '查看源码'}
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
