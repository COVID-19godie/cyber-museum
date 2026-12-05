import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ClipboardCopy,
  Database,
  ExternalLink,
  FolderPlus,
  KeyRound,
  Layers,
  Lock,
  Search,
  Send,
  User,
} from 'lucide-react';
import {
  SCIENCE_BRANCHES,
  type CatalogShardManifest,
  type DedupIndex,
  type ScienceBranchId,
} from '../types/archive';
import { CLAIM_LOCKS, PLUGGABLE_ZONES, fetchDedupIndex } from '../lib/museumRegistry';

interface MuseumStudioProps {
  shardManifest: CatalogShardManifest | null;
  repoUrl: string;
}

type StudioTab = 'zones' | 'claims' | 'dedup' | 'github';

function normalizeUrlClient(raw: string): string {
  if (!raw.trim()) return '';
  try {
    const u = new URL(raw.trim());
    u.hash = '';
    for (const p of ['utm_source', 'utm_medium', 'utm_campaign', 'ref', 'fbclid']) {
      u.searchParams.delete(p);
    }
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = u.pathname.replace(/\/+$/, '') || '/';
    const search = u.searchParams.toString();
    return `${host}${pathname}${search ? '?' + search : ''}`;
  } catch {
    return raw.trim().toLowerCase().replace(/\/+$/, '');
  }
}

function normalizeAccessionClient(inst: string, acc: string): string {
  if (!acc.trim()) return '';
  const i = (inst || 'unknown').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const a = acc.trim().toUpperCase().replace(/\s+/g, '');
  return `${i}:${a}`;
}

function normalizeTitleYearClient(title: string, year: string): string {
  const t = title
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, ' ')
    .trim();
  if (!t) return '';
  return `${t}::${year.trim() || 'na'}`;
}

export function MuseumStudio({ shardManifest, repoUrl }: MuseumStudioProps) {
  const [tab, setTab] = useState<StudioTab>('zones');
  const [branchFilter, setBranchFilter] = useState<'all' | ScienceBranchId>('all');
  const [dedupIndex, setDedupIndex] = useState<DedupIndex | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Dedup checker inputs
  const [chkId, setChkId] = useState('');
  const [chkUrl, setChkUrl] = useState('');
  const [chkInst, setChkInst] = useState('Smithsonian');
  const [chkAcc, setChkAcc] = useState('');
  const [chkQid, setChkQid] = useState('');
  const [chkTitle, setChkTitle] = useState('');
  const [chkYear, setChkYear] = useState('');

  // Claim builder inputs
  const [claimBranch, setClaimBranch] = useState<ScienceBranchId>('aerospace');
  const [claimZone, setClaimZone] = useState('rocketry-apollo');
  const [claimSource, setClaimSource] = useState('Smithsonian Open Access API');
  const [claimScope, setClaimScope] = useState('unit_code:NASM AND Apollo (CC0)');
  const [claimAssignee, setClaimAssignee] = useState('macmini-crawler');
  const [claimAssigneeType, setClaimAssigneeType] = useState<'human' | 'agent'>('agent');
  const [claimTarget, setClaimTarget] = useState(1000);

  // New pluggable zone builder inputs
  const [showNewZone, setShowNewZone] = useState(false);
  const [nzBranch, setNzBranch] = useState<ScienceBranchId>('computing');
  const [nzId, setNzId] = useState('');
  const [nzZh, setNzZh] = useState('');
  const [nzEn, setNzEn] = useState('');
  const [nzEra, setNzEra] = useState('1950–Present');
  const [nzTarget, setNzTarget] = useState(1500);
  const [nzDesc, setNzDesc] = useState('');

  // Optional GitHub PAT (sessionStorage only)
  const [ghToken, setGhToken] = useState(() => sessionStorage.getItem('cm_gh_pat') || '');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghStatus, setGhStatus] = useState<string | null>(null);

  useEffect(() => {
    fetchDedupIndex().then((idx) => {
      if (idx) setDedupIndex(idx);
    });
  }, []);

  const zoneCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const z of shardManifest?.zones ?? []) {
      map.set(`${z.branch}/${z.zone}`, z.count);
    }
    return map;
  }, [shardManifest]);

  const totalTarget = useMemo(
    () => PLUGGABLE_ZONES.reduce((acc, z) => acc + (z.targetCount ?? 1000), 0),
    []
  );

  const filteredZones = useMemo(
    () =>
      PLUGGABLE_ZONES.filter(
        (z) => branchFilter === 'all' || z.branch === branchFilter
      ),
    [branchFilter]
  );

  const zonesForClaimBranch = useMemo(
    () => PLUGGABLE_ZONES.filter((z) => z.branch === claimBranch),
    [claimBranch]
  );

  useEffect(() => {
    if (zonesForClaimBranch.length > 0 && !zonesForClaimBranch.some((z) => z.id === claimZone)) {
      setClaimZone(zonesForClaimBranch[0].id);
    }
  }, [claimBranch, zonesForClaimBranch, claimZone]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Live dedup evaluation
  const dedupHits = useMemo(() => {
    if (!dedupIndex) return [];
    const hits: { field: string; value: string; existingId: string }[] = [];
    if (chkId.trim() && dedupIndex.ids[chkId.trim()]) {
      hits.push({ field: 'ID', value: chkId.trim(), existingId: dedupIndex.ids[chkId.trim()] });
    }
    const nu = normalizeUrlClient(chkUrl);
    if (nu && dedupIndex.urls[nu]) {
      hits.push({ field: 'URL 归一化', value: nu, existingId: dedupIndex.urls[nu] });
    }
    const na = normalizeAccessionClient(chkInst, chkAcc);
    if (na && dedupIndex.accessions[na]) {
      hits.push({ field: '机构馆藏号', value: na, existingId: dedupIndex.accessions[na] });
    }
    if (chkQid.trim() && dedupIndex.qids[chkQid.trim()]) {
      hits.push({ field: 'Wikidata QID', value: chkQid.trim(), existingId: dedupIndex.qids[chkQid.trim()] });
    }
    const nty = normalizeTitleYearClient(chkTitle, chkYear);
    if (nty && dedupIndex.titleYears[nty]) {
      hits.push({ field: '标题+年份哈希', value: nty, existingId: dedupIndex.titleYears[nty] });
    }
    return hits;
  }, [dedupIndex, chkId, chkUrl, chkInst, chkAcc, chkQid, chkTitle, chkYear]);

  const claimIdSlug = `${claimBranch}-${claimZone}-${claimSource
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24)}`;

  const claimPayload = useMemo(
    () =>
      JSON.stringify(
        {
          id: claimIdSlug,
          branch: claimBranch,
          zone: claimZone,
          source: claimSource,
          scope: claimScope,
          status: 'claimed',
          assignee: claimAssignee,
          assigneeType: claimAssigneeType,
          targetItems: Number(claimTarget) || 500,
          ingestedItems: 0,
          updatedAt: new Date().toISOString().slice(0, 10),
        },
        null,
        2
      ),
    [claimIdSlug, claimBranch, claimZone, claimSource, claimScope, claimAssignee, claimAssigneeType, claimTarget]
  );

  const newZonePayload = useMemo(
    () =>
      JSON.stringify(
        {
          id: nzId || 'new-zone-id',
          branch: nzBranch,
          order: 10,
          name: { zh: nzZh || '新展区中文名', en: nzEn || 'New Zone Name' },
          eraSpan: nzEra,
          targetCount: Number(nzTarget) || 1000,
          recommendedSources: ['Smithsonian', 'Science Museum Group UK', 'Wikidata'],
          description: nzDesc || '展区策展描述',
        },
        null,
        2
      ),
    [nzId, nzBranch, nzZh, nzEn, nzEra, nzTarget, nzDesc]
  );

  const commitViaGitHubApi = async (repoPath: string, content: string, message: string) => {
    if (!ghToken.trim()) {
      setGhStatus('请先在「GitHub 直连」标签页填入 Personal Access Token，或使用右侧「在 GitHub 创建文件」按钮。');
      return;
    }
    setGhStatus(`正在提交 ${repoPath} 到 ${ghBranch}...`);
    try {
      const apiBase = `https://api.github.com/repos/COVID-19godie/cyber-museum/contents/${repoPath}`;
      let sha: string | undefined;
      const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(ghBranch)}`, {
        headers: { Authorization: `Bearer ${ghToken.trim()}` },
      });
      if (getRes.ok) {
        const existing = await getRes.json();
        sha = existing.sha;
      }
      const b64 = btoa(unescape(encodeURIComponent(content + '\n')));
      const putRes = await fetch(apiBase, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${ghToken.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          content: b64,
          branch: ghBranch,
          ...(sha ? { sha } : {}),
        }),
      });
      if (!putRes.ok) {
        const err = await putRes.json();
        setGhStatus(`提交失败 (${putRes.status}): ${err.message || '请检查 Token 权限 (repo:contents)'}`);
        return;
      }
      setGhStatus(`✓ 成功提交 ${repoPath} 到分支 ${ghBranch}！`);
    } catch (e) {
      setGhStatus(`网络错误: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  return (
    <main className="editorial-shell">
      <header className="pavilion-header">
        <div>
          <span className="kicker">MUSEUM STUDIO · GITHUB-BACKED CMS &amp; COLLABORATION WORKBENCH</span>
          <h2 className="pavilion-title">策展管理后台与多人/多 Agent 协同中心</h2>
          <p className="pavilion-tagline">
            纯静态 GitHub-backed 架构（无需暴露家用宽带）：管理可插拔展区配额、认领采集任务锁、执行提交前毫秒级指纹查重，并导出 Agent 任务包。
          </p>
        </div>
      </header>

      {/* KPI 概览条 */}
      <section className="studio-kpi-grid">
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">可插拔标准展区</span>
          <strong className="studio-kpi-value">{PLUGGABLE_ZONES.length}</strong>
          <span className="studio-kpi-sub">zones/&lt;branch&gt;/&lt;zone&gt;/zone.json</span>
        </div>
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">规划目标总容量</span>
          <strong className="studio-kpi-value">{totalTarget.toLocaleString()}</strong>
          <span className="studio-kpi-sub">支持继续新增展区至 100,000+</span>
        </div>
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">当前已分片入库</span>
          <strong className="studio-kpi-value">{shardManifest?.totalCount ?? 0}</strong>
          <span className="studio-kpi-sub">含指纹防重索引 {dedupIndex?.totalRecords ?? 0} 条</span>
        </div>
        <div className="studio-kpi-card">
          <span className="studio-kpi-label">活跃认领切片</span>
          <strong className="studio-kpi-value">{CLAIM_LOCKS.length}</strong>
          <span className="studio-kpi-sub">
            已完成 {CLAIM_LOCKS.filter((c) => c.status === 'completed').length} · 待认领{' '}
            {CLAIM_LOCKS.filter((c) => c.status === 'open').length}
          </span>
        </div>
      </section>

      {/* Studio Tabs */}
      <div className="pavilion-toolbar" style={{ marginBottom: 16 }}>
        <div className="mode-switch">
          <button className={tab === 'zones' ? 'active' : ''} onClick={() => setTab('zones')}>
            <Layers size={14} /> 展区蓝图与配额 ({PLUGGABLE_ZONES.length})
          </button>
          <button className={tab === 'claims' ? 'active' : ''} onClick={() => setTab('claims')}>
            <Lock size={14} /> 任务认领锁 ({CLAIM_LOCKS.length})
          </button>
          <button className={tab === 'dedup' ? 'active' : ''} onClick={() => setTab('dedup')}>
            <Database size={14} /> 提交前查重器
          </button>
          <button className={tab === 'github' ? 'active' : ''} onClick={() => setTab('github')}>
            <KeyRound size={14} /> GitHub 直连办公
          </button>
        </div>
      </div>

      {ghStatus && (
        <div className="studio-status-banner">
          <span>{ghStatus}</span>
          <button className="icon-btn" onClick={() => setGhStatus(null)}>关闭</button>
        </div>
      )}

      {/* TAB 1: 可插拔展区蓝图 */}
      {tab === 'zones' && (
        <section>
          <div className="pavilion-toolbar">
            <div className="provenance-pills">
              <button
                className={`prov-pill ${branchFilter === 'all' ? 'active' : ''}`}
                onClick={() => setBranchFilter('all')}
              >
                全部分馆 ({PLUGGABLE_ZONES.length})
              </button>
              {SCIENCE_BRANCHES.map((b) => (
                <button
                  key={b.id}
                  className={`prov-pill ${branchFilter === b.id ? 'active' : ''}`}
                  onClick={() => setBranchFilter(b.id)}
                >
                  {b.name.zh.split('与')[0].split('、')[0]}
                </button>
              ))}
            </div>
            <button className="btn-primary" onClick={() => setShowNewZone((v) => !v)}>
              <FolderPlus size={14} /> {showNewZone ? '收起新建展区' : '新增可插拔展区'}
            </button>
          </div>

          {showNewZone && (
            <div className="studio-panel" style={{ marginBottom: 18 }}>
              <h3>新增可插拔展区 (`zones/&lt;branch&gt;/&lt;id&gt;/zone.json`)</h3>
              <div className="studio-form-grid">
                <label>
                  所属分馆
                  <select value={nzBranch} onChange={(e) => setNzBranch(e.target.value as ScienceBranchId)}>
                    {SCIENCE_BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>{b.name.zh}</option>
                    ))}
                  </select>
                </label>
                <label>
                  展区 ID (小写连字符)
                  <input value={nzId} onChange={(e) => setNzId(e.target.value)} placeholder="e.g. ancient-hydraulics" />
                </label>
                <label>
                  中文名称
                  <input value={nzZh} onChange={(e) => setNzZh(e.target.value)} placeholder="古代水利与灌溉机械" />
                </label>
                <label>
                  英文名称
                  <input value={nzEn} onChange={(e) => setNzEn(e.target.value)} placeholder="Ancient Hydraulics" />
                </label>
                <label>
                  年代跨度
                  <input value={nzEra} onChange={(e) => setNzEra(e.target.value)} />
                </label>
                <label>
                  目标容量
                  <input type="number" value={nzTarget} onChange={(e) => setNzTarget(Number(e.target.value))} />
                </label>
              </div>
              <label style={{ display: 'block', marginTop: 10 }}>
                策展说明
                <input
                  style={{ width: '100%', marginTop: 4 }}
                  value={nzDesc}
                  onChange={(e) => setNzDesc(e.target.value)}
                  placeholder="都江堰、阿基米德螺旋泵、翻车与水力机械演进"
                />
              </label>
              <pre className="studio-code">{newZonePayload}</pre>
              <div className="studio-actions">
                <button className="icon-btn" onClick={() => copyText('nz', newZonePayload)}>
                  <ClipboardCopy size={14} /> {copiedId === 'nz' ? '已复制 JSON' : '复制 zone.json'}
                </button>
                <a
                  className="icon-btn"
                  href={`${repoUrl}/new/main?filename=${encodeURIComponent(`zones/${nzBranch}/${nzId || 'new-zone'}/zone.json`)}&value=${encodeURIComponent(newZonePayload)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={14} /> 在 GitHub 创建 PR
                </a>
                <button
                  className="btn-primary"
                  onClick={() =>
                    commitViaGitHubApi(
                      `zones/${nzBranch}/${nzId || 'new-zone'}/zone.json`,
                      newZonePayload,
                      `feat(zone): add pluggable zone ${nzBranch}/${nzId || 'new-zone'}`
                    )
                  }
                >
                  <Send size={14} /> GitHub API 直接提交
                </button>
              </div>
            </div>
          )}

          <div className="studio-zone-grid">
            {filteredZones.map((z) => {
              const count = zoneCounts.get(`${z.branch}/${z.id}`) ?? 0;
              const target = z.targetCount ?? 1000;
              const pct = Math.min(100, Math.round((count / target) * 100));
              const branchMeta = SCIENCE_BRANCHES.find((b) => b.id === z.branch);
              const agentTask = JSON.stringify(
                {
                  taskType: 'museum-zone-ingest',
                  branch: z.branch,
                  zone: z.id,
                  eraSpan: z.eraSpan,
                  recommendedSources: z.recommendedSources ?? [],
                  existingCount: count,
                  targetCount: target,
                  dedupIndexUrl: './data/dedup-index.json',
                },
                null,
                2
              );
              return (
                <article key={`${z.branch}/${z.id}`} className="studio-zone-card">
                  <div className="studio-zone-head">
                    <span className="pill" style={{ borderColor: branchMeta?.accent, color: branchMeta?.accent }}>
                      {branchMeta?.code} · {z.eraSpan}
                    </span>
                    <span className="studio-zone-ratio">
                      {count} / {target.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <h4>{z.name.zh}</h4>
                  <p className="studio-zone-en">{z.name.en} · <code>{z.id}</code></p>
                  <p className="studio-zone-desc">{z.description}</p>
                  <div className="studio-progress-track">
                    <div
                      className="studio-progress-fill"
                      style={{ width: `${Math.max(pct, count > 0 ? 3 : 0)}%`, background: branchMeta?.accent }}
                    />
                  </div>
                  {z.recommendedSources && z.recommendedSources.length > 0 && (
                    <div className="card-tags" style={{ marginTop: 10 }}>
                      {z.recommendedSources.map((s) => (
                        <span key={s} className="tag-badge">{s}</span>
                      ))}
                    </div>
                  )}
                  <div className="studio-actions" style={{ marginTop: 10 }}>
                    <button
                      className="icon-btn"
                      onClick={() => copyText(`task-${z.id}`, agentTask)}
                    >
                      <Bot size={13} />
                      {copiedId === `task-${z.id}` ? '已复制 Agent 任务单' : '导出 Agent 任务单'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: 认领锁 */}
      {tab === 'claims' && (
        <section className="studio-two-col">
          <div className="studio-panel">
            <h3>当前采集切片认领锁 (`claims/*.json`)</h3>
            <p className="pavilion-tagline" style={{ marginBottom: 12 }}>
              每个切片锁定「分馆 + 展区 + 数据源 + 年代/检索范围」，防止多人或多 Agent 重复抓取同一批文物。
            </p>
            <div className="studio-claim-list">
              {CLAIM_LOCKS.map((c) => (
                <div key={c.id} className="studio-claim-item">
                  <div className="studio-zone-head">
                    <span className={`pill claim-status-${c.status}`}>{c.status.toUpperCase()}</span>
                    <span className="studio-zone-ratio">
                      {c.assigneeType === 'agent' ? <Bot size={13} /> : <User size={13} />} {c.assignee}
                    </span>
                  </div>
                  <strong>{c.branch} / {c.zone} — {c.source}</strong>
                  <p className="studio-zone-desc">{c.scope}</p>
                  <div className="studio-zone-ratio">
                    进度：{c.ingestedItems ?? 0} / {c.targetItems ?? '?'} · 更新：{c.updatedAt ?? '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="studio-panel">
            <h3>认领新切片 / 生成认领锁</h3>
            <div className="studio-form-grid">
              <label>
                分馆
                <select value={claimBranch} onChange={(e) => setClaimBranch(e.target.value as ScienceBranchId)}>
                  {SCIENCE_BRANCHES.map((b) => (
                    <option key={b.id} value={b.id}>{b.name.zh}</option>
                  ))}
                </select>
              </label>
              <label>
                展区
                <select value={claimZone} onChange={(e) => setClaimZone(e.target.value)}>
                  {zonesForClaimBranch.map((z) => (
                    <option key={z.id} value={z.id}>{z.name.zh}</option>
                  ))}
                </select>
              </label>
              <label>
                数据源
                <input value={claimSource} onChange={(e) => setClaimSource(e.target.value)} />
              </label>
              <label>
                认领者（GitHub ID 或 Agent 名）
                <input value={claimAssignee} onChange={(e) => setClaimAssignee(e.target.value)} />
              </label>
              <label>
                执行者类型
                <select
                  value={claimAssigneeType}
                  onChange={(e) => setClaimAssigneeType(e.target.value as 'human' | 'agent')}
                >
                  <option value="agent">AI Agent / 爬虫节点</option>
                  <option value="human">人类策展协作者</option>
                </select>
              </label>
              <label>
                预计条数
                <input type="number" value={claimTarget} onChange={(e) => setClaimTarget(Number(e.target.value))} />
              </label>
            </div>
            <label style={{ display: 'block', marginTop: 10 }}>
              切片范围（API Query / 年代 / 分类边界）
              <input
                style={{ width: '100%', marginTop: 4 }}
                value={claimScope}
                onChange={(e) => setClaimScope(e.target.value)}
              />
            </label>
            <pre className="studio-code">{claimPayload}</pre>
            <div className="studio-actions">
              <button className="icon-btn" onClick={() => copyText('claim', claimPayload)}>
                <ClipboardCopy size={14} /> {copiedId === 'claim' ? '已复制' : '复制认领锁 JSON'}
              </button>
              <a
                className="icon-btn"
                href={`${repoUrl}/new/main?filename=${encodeURIComponent(`claims/${claimIdSlug}.json`)}&value=${encodeURIComponent(claimPayload)}`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={14} /> 在 GitHub 创建认领 PR
              </a>
              <button
                className="btn-primary"
                onClick={() =>
                  commitViaGitHubApi(
                    `claims/${claimIdSlug}.json`,
                    claimPayload,
                    `chore(claim): lock ${claimBranch}/${claimZone} for ${claimAssignee}`
                  )
                }
              >
                <Send size={14} /> 直接写入认领锁
              </button>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: 提交前查重器 */}
      {tab === 'dedup' && (
        <section className="studio-panel">
          <h3>提交前全局指纹查重 (`public/data/dedup-index.json`)</h3>
          <p className="pavilion-tagline" style={{ marginBottom: 14 }}>
            在采集或手工提交展品前，输入 URL、机构馆藏号、Wikidata QID 或标题+年份，即时比对当前库内 {dedupIndex?.totalRecords ?? 0} 条指纹。PR 提交后 GitHub Actions 也会自动跑同一套规则拦截。
          </p>
          <div className="studio-form-grid">
            <label>
              展品 ID
              <input value={chkId} onChange={(e) => setChkId(e.target.value)} placeholder="e.g. apollo-11-command-module" />
            </label>
            <label>
              官方页面 URL (自动归一化)
              <input value={chkUrl} onChange={(e) => setChkUrl(e.target.value)} placeholder="https://airandspace.si.edu/..." />
            </label>
            <label>
              机构名称
              <input value={chkInst} onChange={(e) => setChkInst(e.target.value)} />
            </label>
            <label>
              机构馆藏号 (Accession Number)
              <input value={chkAcc} onChange={(e) => setChkAcc(e.target.value)} placeholder="e.g. A19700102000" />
            </label>
            <label>
              Wikidata QID
              <input value={chkQid} onChange={(e) => setChkQid(e.target.value)} placeholder="e.g. Q42837" />
            </label>
            <label>
              标题 (英文或中文) + 年份
              <div style={{ display: 'flex', gap: 6 }}>
                <input style={{ flex: 2 }} value={chkTitle} onChange={(e) => setChkTitle(e.target.value)} placeholder="Voyager" />
                <input style={{ flex: 1 }} value={chkYear} onChange={(e) => setChkYear(e.target.value)} placeholder="1977" />
              </div>
            </label>
          </div>

          <div className="studio-dedup-result" style={{ marginTop: 16 }}>
            {dedupHits.length === 0 ? (
              <div className="dedup-ok">
                <CheckCircle2 size={18} />
                <span>
                  <Search size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  未检测到重复指纹，可以安全采集或提交！
                </span>
              </div>
            ) : (
              <div className="dedup-warn">
                <AlertTriangle size={18} />
                <div>
                  <strong>检测到 {dedupHits.length} 处指纹冲突（将触发 CI 拦截）：</strong>
                  <ul>
                    {dedupHits.map((h) => (
                      <li key={h.field + h.value}>
                        [{h.field}] <code>{h.value}</code> 已被现有展品 <code>{h.existingId}</code> 占用
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 4: GitHub 直连办公 */}
      {tab === 'github' && (
        <section className="studio-panel">
          <h3>GitHub 直连办公设置（零服务器、免穿透）</h3>
          <p className="pavilion-tagline" style={{ marginBottom: 14 }}>
            填入具有 <code>Contents: Read &amp; Write</code> 权限的 GitHub Personal Access Token 后，可直接在浏览器内把新展区、认领锁写入 GitHub 仓库，无需本地克隆全部资源。Token 仅保存在当前浏览器 <code>sessionStorage</code>，关闭标签页即销毁。
          </p>
          <div className="studio-form-grid">
            <label>
              GitHub Personal Access Token (Fine-grained PAT)
              <input
                type="password"
                value={ghToken}
                onChange={(e) => {
                  setGhToken(e.target.value);
                  sessionStorage.setItem('cm_gh_pat', e.target.value);
                }}
                placeholder="github_pat_..."
              />
            </label>
            <label>
              目标分支 (建议新建协作分支或填 main)
              <input value={ghBranch} onChange={(e) => setGhBranch(e.target.value)} />
            </label>
          </div>
          <div className="studio-actions" style={{ marginTop: 14 }}>
            <a className="icon-btn" href={`${repoUrl}/pulls`} target="_blank" rel="noreferrer">
              <ExternalLink size={14} /> 查看 PR 审核队列
            </a>
            <a className="icon-btn" href={`${repoUrl}/actions`} target="_blank" rel="noreferrer">
              <ExternalLink size={14} /> 查看 CI 查重与构建日志
            </a>
          </div>
        </section>
      )}
    </main>
  );
}
