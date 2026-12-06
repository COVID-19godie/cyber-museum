import { useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, Play, X } from 'lucide-react';
import {
  SCHOOL_LAB,
  SCHOOL_SUBJECTS,
  type SchoolStage,
  type SchoolSubject,
} from '../data/schoolLab';

interface SchoolTrackViewProps {
  exhibitTitleById: (id: string) => string;
  onOpenExhibit: (id: string) => void;
  initialLabId?: string;
}

const STAGES: Array<{ key: 'ALL' | SchoolStage; label: string }> = [
  { key: 'ALL', label: '全部学段' },
  { key: '初中', label: '初中' },
  { key: '高中', label: '高中' },
  { key: '拓展', label: '拓展 / 选修' },
];

export function SchoolTrackView({ exhibitTitleById, onOpenExhibit, initialLabId }: SchoolTrackViewProps) {
  const [subject, setSubject] = useState<'ALL' | SchoolSubject>('ALL');
  const [stage, setStage] = useState<'ALL' | SchoolStage>('ALL');
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(initialLabId ?? null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCHOOL_LAB.filter((item) => {
      if (subject !== 'ALL' && item.subject !== subject) return false;
      if (stage !== 'ALL' && item.stage !== stage) return false;
      if (!q) return true;
      const hay = `${item.title} ${item.subtitle} ${item.blurb} ${item.concepts.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [subject, stage, query]);

  const active = SCHOOL_LAB.find((item) => item.id === activeId) ?? null;

  const relatedCount = useMemo(() => {
    const set = new Set<string>();
    for (const item of SCHOOL_LAB) for (const id of item.relatedIds) set.add(id);
    return set.size;
  }, []);

  return (
    <main className="editorial-shell">
      <div className="section-head" style={{ marginTop: 8 }}>
        <div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
            SECONDARY SCHOOL TRACK · 中学专项
          </div>
          <h2>中学专项：把公式变成能动手的模型</h2>
          <p style={{ color: 'var(--ink-muted)', maxWidth: '70ch', fontSize: 14, lineHeight: 1.75 }}>
            {SCHOOL_LAB.length} 个可交互的物理与化学仿真实验，按力学、电磁、天体、声波、化学五条线归并，
            每个实验旁边都挂着博物馆里对应的那件仪器——先用滑杆把公式玩坏，再去看人类是怎么用真铁真玻璃把它做出来的。
            实验本体来自「ZMG Lab · 虚拟仿真实验室」的开源教学仿真集，作者署名见各实验页脚（南阳一中 张铭戈，
            公众号「戈悟志理琢瑷成器」），此处以 iframe 原样内嵌、不做改动。
          </p>
        </div>
        <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)', textAlign: 'right' }}>
          {SCHOOL_LAB.length} 个实验 · 5 个学科 · 对应 {relatedCount} 件馆藏
          <br />
          适合 初中 / 高中 / 选修拓展
        </div>
      </div>

      {active && (
        <section
          style={{
            border: '1px solid var(--border)',
            borderRadius: 10,
            background: 'var(--surface)',
            overflow: 'hidden',
            marginBottom: 28,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              padding: '12px 16px',
              borderBottom: '1px solid var(--border)',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                className="mono"
                style={{
                  fontSize: 10,
                  padding: '3px 8px',
                  borderRadius: 999,
                  border: `1px solid ${SCHOOL_SUBJECTS[active.subject].color}`,
                  color: SCHOOL_SUBJECTS[active.subject].color,
                }}
              >
                {SCHOOL_SUBJECTS[active.subject].label} · {active.stage}
              </span>
              <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 17 }}>{active.title}</strong>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <a
                className="icon-btn"
                href={`./school-lab/${active.entry}`}
                target="_blank"
                rel="noreferrer"
                style={{ padding: '4px 10px' }}
              >
                新窗口打开
                <ExternalLink size={12} />
              </a>
              <button className="icon-btn" style={{ padding: '4px 10px' }} onClick={() => setActiveId(null)}>
                关闭实验台
                <X size={12} />
              </button>
            </div>
          </div>

          <iframe
            key={active.id}
            title={active.title}
            src={`./school-lab/${active.entry}`}
            style={{ width: '100%', height: 'min(72vh, 620px)', border: 0, display: 'block', background: '#0f1115' }}
            allow="microphone; camera; fullscreen"
          />

          <div style={{ padding: '14px 16px 16px', display: 'grid', gap: 10 }}>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: 'var(--ink-muted)' }}>{active.blurb}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {active.concepts.map((c) => (
                <span
                  key={c}
                  className="mono"
                  style={{
                    fontSize: 11,
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: 'var(--surface-alt)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  {c}
                </span>
              ))}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
              <strong style={{ color: 'var(--ink)' }}>怎么玩：</strong>
              {active.interaction}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                对着看馆藏:
              </span>
              {active.relatedIds.map((id) => (
                <button
                  key={id}
                  className="filter-chip"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => onOpenExhibit(id)}
                >
                  {exhibitTitleById(id)}
                  <ArrowUpRight size={11} />
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="filter-bar" style={{ marginBottom: 10 }}>
        <button className={`filter-chip ${subject === 'ALL' ? 'active' : ''}`} onClick={() => setSubject('ALL')}>
          全部学科
        </button>
        {(Object.entries(SCHOOL_SUBJECTS) as Array<[SchoolSubject, (typeof SCHOOL_SUBJECTS)[SchoolSubject]]>).map(
          ([key, meta]) => (
            <button
              key={key}
              className={`filter-chip ${subject === key ? 'active' : ''}`}
              onClick={() => setSubject(key)}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 999,
                  background: meta.color,
                  display: 'inline-block',
                }}
              />
              {meta.label}
            </button>
          )
        )}
        <input
          className="search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索实验、知识点（如 洛伦兹力 / 谐波 / 轨道）..."
        />
      </div>

      <div className="filter-bar">
        {STAGES.map((s) => (
          <button
            key={s.key}
            className={`filter-chip ${stage === s.key ? 'active' : ''}`}
            style={{ padding: '5px 11px', fontSize: 12 }}
            onClick={() => setStage(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="gallery-grid">
        {filtered.map((item) => {
          const meta = SCHOOL_SUBJECTS[item.subject];
          return (
            <div key={item.id} className="artifact-card" style={{ padding: 18 }}>
              <div className="artifact-top">
                <span className="mono" style={{ color: meta.color, fontWeight: 600 }}>
                  {meta.label} · {item.stage}
                </span>
                <span className="mono">{item.entry.split('/')[0]}</span>
              </div>
              <h3 className="artifact-title" style={{ marginTop: 8 }}>
                {item.title}
              </h3>
              <div className="artifact-en">{item.subtitle}</div>
              <p style={{ fontSize: 13, lineHeight: 1.65, color: 'var(--ink-muted)', margin: '10px 0' }}>
                {item.blurb}
              </p>
              <div className="artifact-foot">
                <button
                  className="icon-btn"
                  style={{ padding: '4px 10px' }}
                  onClick={() => {
                    setActiveId(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <Play size={12} />
                  在馆内打开
                </button>
                <a
                  className="icon-btn"
                  href={`./school-lab/${item.entry}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ padding: '4px 10px' }}
                >
                  全屏
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p style={{ color: 'var(--ink-muted)', marginTop: 24 }}>没有匹配的实验，换个关键词试试。</p>
      )}

      <div className="section-head">
        <div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
            HOW TO USE · 使用说明
          </div>
          <h2 style={{ fontSize: 19 }}>三个用法</h2>
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
          fontSize: 13,
          lineHeight: 1.75,
          color: 'var(--ink-muted)',
        }}
      >
        <div>
          <strong style={{ color: 'var(--ink)' }}>① 先玩，再算</strong>
          <br />
          把参数推到极端（阻尼拉满、重力改到月球、速度垂直磁场），先看现象怎么变，再回去对公式。
        </div>
        <div>
          <strong style={{ color: 'var(--ink)' }}>② 再去看真东西</strong>
          <br />
          每个实验底下都挂着对应馆藏：单摆接苏利的航海时计，交流发电机接法拉第的感应铁环，金属与酸接伏打电堆。
        </div>
        <div>
          <strong style={{ color: 'var(--ink)' }}>③ 全屏上课</strong>
          <br />
          「全屏」会在新窗口单独打开实验，适合投屏演示；部分实验依赖 MathJax / Chart.js 的 CDN，离线环境可能看不到公式与图表。
        </div>
      </div>
    </main>
  );
}
