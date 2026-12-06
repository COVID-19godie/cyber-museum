import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  LayoutGrid,
  ListTree,
  Play,
  Table2,
  X,
} from 'lucide-react';
import {
  GAP_FILLERS,
  SCHOOL_BOOKS,
  SCHOOL_LAB,
  SCHOOL_SOURCES,
  SCHOOL_SUBJECTS,
  type SchoolBook,
  type SchoolLabItem,
  type SchoolScope,
  type SchoolSource,
  type SchoolStage,
  type SchoolSubject,
} from '../data/schoolLab';

interface SchoolTrackViewProps {
  exhibitTitleById: (id: string) => string;
  onOpenExhibit: (id: string) => void;
  initialLabId?: string;
}

type ViewMode = 'cards' | 'chapters' | 'index';

const STAGES: Array<{ key: 'ALL' | SchoolStage; label: string }> = [
  { key: 'ALL', label: '全部学段' },
  { key: '初中', label: '初中' },
  { key: '高中', label: '高中' },
  { key: '选修', label: '选修 / 加深' },
];

const SCOPES: Array<{ key: 'ALL' | SchoolScope; label: string }> = [
  { key: 'ALL', label: '全部范围' },
  { key: 'core', label: '教材内' },
  { key: 'extend', label: '拓展（超出课标）' },
];

const VIEWS: Array<{ key: ViewMode; label: string; icon: typeof LayoutGrid }> = [
  { key: 'cards', label: '卡片', icon: LayoutGrid },
  { key: 'chapters', label: '按教材章节', icon: ListTree },
  { key: 'index', label: '教师索引表', icon: Table2 },
];

const SOURCE_KEYS: Array<'ALL' | SchoolSource> = [
  'ALL',
  ...(Object.keys(SCHOOL_SOURCES) as SchoolSource[]),
];

const linkOf = (item: Pick<SchoolLabItem, 'entry' | 'embedUrl'>) =>
  item.embedUrl ?? (item.entry ? `./school-lab/${item.entry}` : '#');

/** 英文界面的条目在来源后面加个 EN，避免老师点进去才发现 */
const sourceLabel = (item: SchoolLabItem) =>
  item.lang === 'en' ? `${SCHOOL_SOURCES[item.source].label} · EN` : SCHOOL_SOURCES[item.source].label;

const scopeLabel = (item: SchoolLabItem) =>
  item.scope === 'extend' ? '拓展' : item.book === '拓展' ? '拓展' : '教材内';

const bookOrder = (book: SchoolBook) => {
  const i = SCHOOL_BOOKS.indexOf(book);
  return i === -1 ? SCHOOL_BOOKS.length : i;
};

const CN_DIGIT: Record<string, number> = {
  一: 1,
  二: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};

/** 把「第十二章」这类中文序数换成可比较的数字，没有序号的排到最后 */
const chapterRank = (chapter: string) => {
  const m = chapter.match(/^第([一二三四五六七八九十]+)[章单元]/);
  if (!m) return 999;
  const s = m[1];
  if (s === '十') return 10;
  if (s.startsWith('十')) return 10 + (CN_DIGIT[s.slice(1)] ?? 0);
  if (s.endsWith('十')) return (CN_DIGIT[s[0]] ?? 0) * 10;
  if (s.includes('十')) {
    const [a, b] = s.split('十');
    return (CN_DIGIT[a] ?? 0) * 10 + (CN_DIGIT[b] ?? 0);
  }
  return CN_DIGIT[s] ?? 999;
};

/** 去掉「（单摆）」这类括注，让同一章的不同小节归到一个分组里 */
const chapterBase = (chapter: string) => chapter.replace(/（[^）]*）\s*$/, '');

export function SchoolTrackView({ exhibitTitleById, onOpenExhibit, initialLabId }: SchoolTrackViewProps) {
  const [subject, setSubject] = useState<'ALL' | SchoolSubject>('ALL');
  const [stage, setStage] = useState<'ALL' | SchoolStage>('ALL');
  const [scope, setScope] = useState<'ALL' | SchoolScope>('ALL');
  const [book, setBook] = useState<'ALL' | SchoolBook>('ALL');
  const [source, setSource] = useState<'ALL' | SchoolSource>('ALL');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<ViewMode>('cards');
  const [activeId, setActiveId] = useState<string | null>(initialLabId ?? null);
  const [copied, setCopied] = useState(false);

  const counts = useMemo(() => {
    let core = 0;
    let extend = 0;
    let zmg = 0;
    let phet = 0;
    let duffy = 0;
    let en = 0;
    const books = new Map<SchoolBook, number>();
    for (const item of SCHOOL_LAB) {
      if (item.scope === 'extend') extend += 1;
      else core += 1;
      if (item.source === 'zmg') zmg += 1;
      else if (item.source === 'phet') phet += 1;
      else duffy += 1;
      if (item.lang === 'en') en += 1;
      books.set(item.book, (books.get(item.book) ?? 0) + 1);
    }
    return { core, extend, zmg, phet, duffy, en, books };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCHOOL_LAB.filter((item) => {
      if (subject !== 'ALL' && item.subject !== subject) return false;
      if (stage !== 'ALL' && item.stage !== stage) return false;
      if (scope !== 'ALL' && item.scope !== scope) return false;
      if (book !== 'ALL' && item.book !== book) return false;
      if (source !== 'ALL' && item.source !== source) return false;
      if (!q) return true;
      const hay = `${item.title} ${item.subtitle} ${item.blurb} ${item.chapter} ${item.concepts.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [subject, stage, scope, book, source, query]);

  const active = SCHOOL_LAB.find((item) => item.id === activeId) ?? null;

  const relatedCount = useMemo(() => {
    const set = new Set<string>();
    for (const item of SCHOOL_LAB) for (const id of item.relatedIds) set.add(id);
    return set.size;
  }, []);

  const byBook = useMemo(() => {
    const map = new Map<SchoolBook, Map<string, SchoolLabItem[]>>();
    for (const item of filtered) {
      if (!map.has(item.book)) map.set(item.book, new Map());
      const chapters = map.get(item.book)!;
      const key = chapterBase(item.chapter);
      if (!chapters.has(key)) chapters.set(key, []);
      chapters.get(key)!.push(item);
    }
    return [...map.entries()]
      .sort((a, b) => bookOrder(a[0]) - bookOrder(b[0]))
      .map(([b, chapters]) => ({
        book: b,
        chapters: [...chapters.entries()].sort(
          (x, y) => chapterRank(x[0]) - chapterRank(y[0]) || x[0].localeCompare(y[0], 'zh'),
        ),
      }));
  }, [filtered]);

  const indexRows = useMemo(
    () =>
      [...filtered].sort(
        (a, b) =>
          bookOrder(a.book) - bookOrder(b.book) ||
          chapterRank(a.chapter) - chapterRank(b.chapter) ||
          a.chapter.localeCompare(b.chapter, 'zh'),
      ),
    [filtered],
  );

  const openLab = (id: string) => {
    setActiveId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const downloadCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const head = ['序号', '实验名称', '来源', '学科', '学段', '范围', '册别', '章节', '关键概念', '怎么玩', '对应馆藏'];
    const rows = indexRows.map((item, i) => [
      String(i + 1),
      item.title,
      sourceLabel(item),
      SCHOOL_SUBJECTS[item.subject].label,
      item.stage,
      scopeLabel(item),
      item.book,
      item.chapter,
      item.concepts.join(' / '),
      item.interaction,
      item.relatedIds.map(exhibitTitleById).join(' / '),
    ]);
    const csv = [head, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cyber-museum-中学专项-实验索引.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyMarkdown = async () => {
    const head = '| 册别 | 章节 | 实验 | 来源 | 范围 | 关键概念 |\n| --- | --- | --- | --- | --- | --- |';
    const rows = indexRows.map(
      (item) =>
        `| ${item.book} | ${item.chapter} | ${item.title} | ${sourceLabel(item)} | ${scopeLabel(item)} | ${item.concepts
          .slice(0, 2)
          .join('、')} |`,
    );
    const text = [`# 中学专项 · 实验索引（${indexRows.length} 项）`, '', head, ...rows].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="editorial-shell">
      <div className="section-head" style={{ marginTop: 8 }}>
        <div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
            SECONDARY SCHOOL TRACK · 中学专项
          </div>
          <h2>中学专项：把公式变成能动手的模型</h2>
          <p style={{ color: 'var(--ink-muted)', maxWidth: '74ch', fontSize: 14, lineHeight: 1.78 }}>
            {SCHOOL_LAB.length} 个可交互仿真，每一项都标好了<strong style={{ color: 'var(--ink)' }}>册别与章节</strong>
            ——「教材内」指的是该项在人教版初中 / 高中教材里有明确对应的一节，「拓展」指的是超出课标、只作科普延伸的部分（黑洞、恒星演化）。 每个实验旁边都挂着博物馆里对应的那件真仪器：先用滑杆把公式玩坏，再去看人类怎么用真铁真玻璃把它做出来。
            站内 {counts.zmg} 项来自「ZMG Lab · 虚拟仿真实验室」的开源教学仿真集（南阳一中 张铭戈，公众号「戈悟志理琢瑷成器」），原样内嵌、未改一行源码；{counts.phet} 项来自科罗拉多大学 PhET
            互动仿真（CC BY 4.0），以官方中文页面内嵌；{counts.duffy} 项来自波士顿大学物理系 Andrew Duffy 的 HTML5
            仿真，<strong style={{ color: 'var(--ink)' }}>界面为英文</strong>，用来补 PhET 中文缺页的部分（压强与浮力、动量、热力学、原子核、电磁振荡）。
          </p>
        </div>
      </div>

      <div className="school-stats">
        <span>
          <b>{SCHOOL_LAB.length}</b>实验总数
        </span>
        <span>
          <b>{counts.core}</b>教材内
        </span>
        <span>
          <b>{counts.extend}</b>拓展
        </span>
        <span>
          <b>{counts.zmg}</b>ZMG Lab
        </span>
        <span>
          <b>{counts.phet}</b>PhET
        </span>
        <span>
          <b>{counts.duffy}</b>Duffy（EN）
        </span>
        <span>
          <b>{counts.books.size}</b>册教材
        </span>
        <span>
          <b>{relatedCount}</b>件对应馆藏
        </span>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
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
              <span className={`school-scope-badge ${active.scope === 'extend' ? 'extend' : ''}`}>
                {active.scope === 'extend' ? '拓展 · 超出课标' : '教材内'}
              </span>
              {active.lang === 'en' && (
                <span className="school-scope-badge extend" title="界面为英文">
                  EN
                </span>
              )}
              <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 17 }}>{active.title}</strong>
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                {active.book} · {active.chapter}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <a
                className="icon-btn"
                href={linkOf(active)}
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
            src={linkOf(active)}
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
            <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
              {SCHOOL_SOURCES[active.source].hint} · 许可：{SCHOOL_SOURCES[active.source].license}
              {active.source !== 'zmg' ? ' · 首次加载需联网；若上方长时间空白，请点右上角「新窗口打开」' : ''}
            </div>
          </div>
        </section>
      )}

      {/* ── 第一行：来源 ── */}
      <div className="school-toolbar">
        <span className="school-toolbar-label">来源</span>
        {SOURCE_KEYS.map((key) => (
          <button
            key={key}
            className={`filter-chip ${source === key ? 'active' : ''}`}
            style={{ padding: '5px 12px', fontSize: 12.5 }}
            onClick={() => setSource(key)}
          >
            {key === 'ALL'
              ? `全部（${SCHOOL_LAB.length}）`
              : `${SCHOOL_SOURCES[key].label}（${counts[key]}）`}
          </button>
        ))}
      </div>

      {/* ── 第二行：学科 + 搜索 ── */}
      <div className="school-toolbar">
        <span className="school-toolbar-label">学科</span>
        <button
          className={`filter-chip ${subject === 'ALL' ? 'active' : ''}`}
          style={{ padding: '5px 12px', fontSize: 12.5 }}
          onClick={() => setSubject('ALL')}
        >
          全部
        </button>
        {(Object.entries(SCHOOL_SUBJECTS) as Array<[SchoolSubject, (typeof SCHOOL_SUBJECTS)[SchoolSubject]]>).map(
          ([key, meta]) => (
            <button
              key={key}
              className={`filter-chip ${subject === key ? 'active' : ''}`}
              style={{ padding: '5px 12px', fontSize: 12.5 }}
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
          ),
        )}
        <input
          className="search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索实验、章节、知识点（如 洛伦兹力 / 干涉 / 轨道）..."
        />
      </div>

      {/* ── 第三行：学段 + 范围 ── */}
      <div className="school-toolbar">
        <span className="school-toolbar-label">学段</span>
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
        <span className="school-toolbar-label" style={{ marginLeft: 8 }}>
          范围
        </span>
        {SCOPES.map((s) => (
          <button
            key={s.key}
            className={`filter-chip ${scope === s.key ? 'active' : ''}`}
            style={{ padding: '5px 11px', fontSize: 12 }}
            onClick={() => setScope(s.key)}
          >
            {s.label}
            {s.key === 'core' ? `（${counts.core}）` : s.key === 'extend' ? `（${counts.extend}）` : ''}
          </button>
        ))}
      </div>

      {/* ── 第四行：册别 + 视图切换 ── */}
      <div className="school-toolbar" style={{ marginBottom: 18 }}>
        <span className="school-toolbar-label">册别</span>
        <button
          className={`filter-chip ${book === 'ALL' ? 'active' : ''}`}
          style={{ padding: '5px 11px', fontSize: 12 }}
          onClick={() => setBook('ALL')}
        >
          全部
        </button>
        {SCHOOL_BOOKS.filter((b) => counts.books.has(b)).map((b) => (
          <button
            key={b}
            className={`filter-chip ${book === b ? 'active' : ''}`}
            style={{ padding: '5px 11px', fontSize: 12 }}
            onClick={() => setBook(b)}
          >
            {b}
            <span className="mono" style={{ fontSize: 10, opacity: 0.7 }}>
              {counts.books.get(b)}
            </span>
          </button>
        ))}
        <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
          {VIEWS.map((v) => {
            const Icon = v.icon;
            return (
              <button
                key={v.key}
                className={`filter-chip ${view === v.key ? 'active' : ''}`}
                style={{ padding: '5px 11px', fontSize: 12 }}
                onClick={() => setView(v.key)}
              >
                <Icon size={12} />
                {v.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="mono"
        style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 14 }}
      >
        当前筛选命中 <b style={{ color: 'var(--ink)' }}>{filtered.length}</b> 项
        {book !== 'ALL' ? ` · ${book}` : ''}
        {scope !== 'ALL' ? ` · ${scope === 'core' ? '教材内' : '拓展'}` : ''}
      </div>

      {/* ── 卡片视图 ── */}
      {view === 'cards' && (
        <div className="gallery-grid">
          {filtered.map((item) => {
            const meta = SCHOOL_SUBJECTS[item.subject];
            return (
              <div key={item.id} className="artifact-card" style={{ padding: 18 }}>
                <div className="artifact-top">
                  <span className="mono" style={{ color: meta.color, fontWeight: 600 }}>
                    {meta.label} · {item.stage}
                  </span>
                  <span className="mono">{sourceLabel(item)}</span>
                </div>
                <h3 className="artifact-title" style={{ marginTop: 8 }}>
                  {item.title}
                </h3>
                <div className="artifact-en">{item.subtitle}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  <span className={`school-scope-badge ${item.scope === 'extend' ? 'extend' : ''}`}>
                    {item.scope === 'extend' ? '拓展' : '教材内'}
                  </span>
                  <span className="school-scope-badge">
                    {item.book} · {item.chapter}
                  </span>
                </div>
                <p style={{ fontSize: 13, lineHeight: 1.65, color: 'var(--ink-muted)', margin: '10px 0' }}>
                  {item.blurb}
                </p>
                <div className="artifact-foot">
                  <button className="icon-btn" style={{ padding: '4px 10px' }} onClick={() => openLab(item.id)}>
                    <Play size={12} />
                    在馆内打开
                  </button>
                  <a className="icon-btn" href={linkOf(item)} target="_blank" rel="noreferrer" style={{ padding: '4px 10px' }}>
                    全屏
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── 章节视图 ── */}
      {view === 'chapters' && (
        <div>
          {byBook.map((group) => (
            <section key={group.book} className="school-book-group">
              <div className="school-book-head">
                <h3>{group.book}</h3>
                <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  {group.chapters.reduce((n, [, items]) => n + items.length, 0)} 项 · {group.chapters.length} 个章节
                </span>
              </div>
              {group.chapters.map(([chapter, items]) => (
                <div key={chapter} className="school-chapter">
                  <div className="school-chapter-title">{chapter}</div>
                  <div className="school-chapter-items">
                    {items.map((item) => (
                      <button key={item.id} className="school-lab-pill" onClick={() => openLab(item.id)}>
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: 999,
                            background: SCHOOL_SUBJECTS[item.subject].color,
                            display: 'inline-block',
                          }}
                        />
                        {item.title}
                        <span className="mono" style={{ fontSize: 9.5, color: 'var(--ink-muted)' }}>
                          {sourceLabel(item)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}

      {/* ── 教师索引表 ── */}
      {view === 'index' && (
        <div>
          <div className="school-toolbar" style={{ marginBottom: 10 }}>
            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              共 {indexRows.length} 行 · 可直接投屏或导出排课
            </span>
            <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
              <button className="icon-btn" style={{ padding: '5px 11px' }} onClick={downloadCsv}>
                <Download size={12} />
                下载 CSV
              </button>
              <button className="icon-btn" style={{ padding: '5px 11px' }} onClick={copyMarkdown}>
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? '已复制' : '复制 Markdown'}
              </button>
            </div>
          </div>
          <div className="school-table-wrap">
            <table className="school-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>实验</th>
                  <th>来源</th>
                  <th>学科</th>
                  <th>学段</th>
                  <th>范围</th>
                  <th>册别 / 章节</th>
                  <th>关键概念</th>
                  <th>对应馆藏</th>
                </tr>
              </thead>
              <tbody>
                {indexRows.map((item, i) => (
                  <tr key={item.id}>
                    <td className="mono">{i + 1}</td>
                    <td>
                      <span className="cell-title" onClick={() => openLab(item.id)}>
                        {item.title}
                      </span>
                    </td>
                    <td className="mono nw" style={{ fontSize: 11 }}>
                      {sourceLabel(item)}
                    </td>
                    <td className="nw">{SCHOOL_SUBJECTS[item.subject].label}</td>
                    <td className="nw">{item.stage}</td>
                    <td>
                      <span className={`school-scope-badge ${item.scope === 'extend' ? 'extend' : ''}`}>
                        {scopeLabel(item)}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.book}</div>
                      <div style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>{item.chapter}</div>
                    </td>
                    <td style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>{item.concepts.join(' / ')}</td>
                    <td style={{ fontSize: 11.5 }}>
                      {item.relatedIds.map((id) => (
                        <button
                          key={id}
                          className="filter-chip"
                          style={{ padding: '2px 8px', fontSize: 11, marginRight: 4, marginBottom: 2 }}
                          onClick={() => onOpenExhibit(id)}
                        >
                          {exhibitTitleById(id)}
                          <ArrowUpRight size={10} />
                        </button>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <p style={{ color: 'var(--ink-muted)', marginTop: 24 }}>
          没有匹配的实验，换个关键词、或把「范围 / 册别」放宽试试。
        </p>
      )}

      {/* ── 缺口说明 ── */}
      <div className="section-head" style={{ marginTop: 40 }}>
        <div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
            COVERAGE NOTES · 收录说明
          </div>
          <h2 style={{ fontSize: 19 }}>为什么是这 {SCHOOL_LAB.length} 项</h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: 13.5, lineHeight: 1.75, maxWidth: '78ch' }}>
            站内 ZMG 清单原有 24 个入口，其中 4 个在源文件夹里没有可运行的文件（或缺目录、或 index.html 为 0 字节）。
            这 4 个缺口没有用占位页糊过去，而是各自用一项 PhET 仿真顶上；PhET 只挑教材里有对应章节的，光电效应（中文页面缺失）
            与部分斜面仿真（官方已下线）因此未收录。
          </p>
        </div>
      </div>
      <div className="school-table-wrap" style={{ maxHeight: 'none', marginBottom: 34 }}>
        <table className="school-table">
          <thead>
            <tr>
              <th>原清单缺口</th>
              <th>现由谁覆盖</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            {GAP_FILLERS.map((g) => (
              <tr key={g.gap}>
                <td className="mono" style={{ fontSize: 11.5 }}>{g.gap}</td>
                <td>
                  <button
                    className="filter-chip"
                    style={{ padding: '2px 9px', fontSize: 11.5 }}
                    onClick={() => {
                      const target = SCHOOL_LAB.find((it) => it.id === g.coveredBy);
                      if (target) openLab(target.id);
                    }}
                  >
                    {SCHOOL_LAB.find((it) => it.id === g.coveredBy)?.title ?? g.coveredBy}
                  </button>
                </td>
                <td style={{ color: 'var(--ink-muted)', fontSize: 12 }}>{g.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
          <strong style={{ color: 'var(--ink)' }}>③ 按章节备课</strong>
          <br />
          切到「按教材章节」看一节课能串哪几个仿真；切到「教师索引表」导出 CSV，直接当排课表用。
        </div>
      </div>
    </main>
  );
}
