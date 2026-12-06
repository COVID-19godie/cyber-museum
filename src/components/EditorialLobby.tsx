import { useMemo } from 'react';
import {
  ArrowRight,
  Calendar,
  Compass,
  Cpu,
  GraduationCap,
  MapPin,
  Sparkles,
} from 'lucide-react';
import {
  SCIENCE_BRANCHES,
  type CatalogShardManifest,
  type CurationManifest,
  type MuseumProfile,
  type ResolvedArchive,
  type ScienceBranchId,
} from '../types/archive';
import {
  getDailyFeatured,
  getOnThisDay,
  getPersonalizedFeed,
} from '../lib/recommender';
import { PLUGGABLE_BRANCHES, PLUGGABLE_ZONES } from '../lib/museumRegistry';
import { SCHOOL_LAB } from '../data/schoolLab';
import { LEGACY_REPLICAS } from '../data/legacyReplicas';
import { RETRO_AUDIO_EXHIBITS } from '../data/retroAudioExhibits';
import { getArchiveImageSrc, handleArchiveImageError } from '../lib/imageFallback';

const SCHOOL_TOTAL = SCHOOL_LAB.length;
const SCHOOL_CORE = SCHOOL_LAB.filter((item) => item.scope === 'core').length;
const SCHOOL_BOOKS = new Set(SCHOOL_LAB.map((item) => item.book)).size;

interface EditorialLobbyProps {
  archives: ResolvedArchive[];
  curations: CurationManifest[];
  museumsById: Map<string, MuseumProfile>;
  shardManifest: CatalogShardManifest | null;
  totalShardedCount: number;
  onOpenExhibit: (id: string) => void;
  onOpenCuration: (curationId: string) => void;
  onOpenPavilion: (branch: ScienceBranchId, zoneId?: string) => void;
  onOpenMuseum: (museumId: string) => void;
  onOpenVision: () => void;
  onOpenStudio: () => void;
  onOpenSchool: () => void;
  onOpenReplicas: () => void;
}

export function EditorialLobby({
  archives,
  curations,
  museumsById,
  shardManifest,
  totalShardedCount,
  onOpenExhibit,
  onOpenCuration,
  onOpenPavilion,
  onOpenMuseum,
  onOpenVision,
  onOpenStudio,
  onOpenSchool,
  onOpenReplicas,
}: EditorialLobbyProps) {
  const dailyPick = useMemo(
    () => getDailyFeatured(archives) ?? archives[0],
    [archives]
  );

  const onThisDay = useMemo(() => getOnThisDay(archives), [archives]);

  const curatedHighlights = useMemo(() => {
    const pinned = RETRO_AUDIO_EXHIBITS.slice(0, 4).map((archive) => ({
      archive,
      reason: '3D 拟物声学精选',
    }));
    const recommended = getPersonalizedFeed(archives, curations, 1).slice(0, 8 - pinned.length);
    return [...pinned, ...recommended];
  }, [archives, curations]);

  const dailyMuseum = dailyPick?.museumId
    ? museumsById.get(dailyPick.museumId)
    : undefined;

  const anniversaryList =
    onThisDay.exact.length > 0 ? onThisDay.exact : onThisDay.thisMonth.slice(0, 4);

  return (
    <main className="editorial-shell">
      {/* 1. 每日精选 · DAILY CURATED FEATURE */}
      {dailyPick && (
        <section className="hero-spread">
          <div>
            <div className="hero-kicker">
              DAILY FEATURED · {onThisDay.monthLabel} 每日精选 · 全馆 {totalShardedCount.toLocaleString()} 件开放馆藏
            </div>
            <h2 className="hero-title">{dailyPick.title.zh}</h2>
            <p className="hero-desc">{dailyPick.summary.zh}</p>

            {dailyMuseum && (
              <button
                className="icon-btn"
                style={{ marginBottom: 18 }}
                onClick={() => onOpenMuseum(dailyMuseum.id)}
              >
                <MapPin size={13} />
                实体馆藏地：{dailyMuseum.city} · {dailyMuseum.name.zh}
              </button>
            )}

            <div className="hero-cta-row">
              <button
                className="btn-primary"
                onClick={() => onOpenExhibit(dailyPick.id)}
              >
                进入今日精选舞台
                <ArrowRight size={15} />
              </button>
              <button
                className="btn-secondary"
                onClick={() => onOpenCuration('history-of-computation')}
              >
                <Compass size={16} />
                阅读计算演进长卷
              </button>
            </div>
          </div>

          <div className="hero-frame">
            <img
              src={getArchiveImageSrc(
                dailyPick.links.image,
                dailyPick.title.zh,
                `${dailyPick.yearLabel} · ${dailyPick.institution.name}`
              )}
              alt={dailyPick.title.zh}
              referrerPolicy="no-referrer"
              onError={(e) =>
                handleArchiveImageError(
                  e,
                  dailyPick.title.zh,
                  `${dailyPick.yearLabel} · ${dailyPick.institution.name}`
                )
              }
            />
            <div className="hero-caption">
              <div>
                <strong>{dailyPick.title.en}</strong> · {dailyPick.yearLabel}
              </div>
              <span className="mono">{dailyPick.institution.name}</span>
            </div>
          </div>
        </section>
      )}

      {/* 2. 全馆学科导览地图 · 5 BRANCHES & 28 ZONES */}
      <section>
        <div className="section-head">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
              MUSEUM ARCHITECTURE · 5 DISCIPLINES · {PLUGGABLE_ZONES.length} CURATED ZONES
            </div>
            <h2>五大科学分馆与展区导览</h2>
          </div>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            按学科与专题展区直达，先看精编镇馆代表作，再按时代与形态检索全量档案
          </span>
        </div>

        <div className="branch-portal-grid">
          {PLUGGABLE_BRANCHES.map((b) => {
            const branchZones = PLUGGABLE_ZONES.filter((z) => z.branch === b.id);
            const branchCount = shardManifest?.byBranch?.[b.id] ?? 0;
            return (
              <div
                key={b.id}
                className="branch-portal-card"
                style={{ ['--branch-accent' as string]: b.accent }}
              >
                <div className="branch-portal-head">
                  <span
                    className="mono"
                    style={{ fontSize: 11, color: b.accent, fontWeight: 700, letterSpacing: '0.06em' }}
                  >
                    ● {b.code}
                  </span>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                    {branchCount > 0 ? `${branchCount.toLocaleString()} 件馆藏` : `${branchZones.length} 展区`}
                  </span>
                </div>

                <div>
                  <h3 className="branch-portal-title">{b.name.zh}</h3>
                  <p className="branch-portal-tagline" style={{ marginTop: 6 }}>
                    {b.tagline.zh}
                  </p>
                </div>

                <div className="zone-chip-list">
                  {branchZones.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      className="zone-chip"
                      onClick={() => onOpenPavilion(b.id, z.id)}
                      title={z.description}
                    >
                      {z.name.zh}
                    </button>
                  ))}
                </div>

                <div style={{ marginTop: 'auto', paddingTop: 6 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ width: '100%', justifyContent: 'center', padding: '8px 12px', fontSize: 13 }}
                    onClick={() => onOpenPavilion(b.id)}
                  >
                    进入{b.name.zh.split('与')[0].split('、')[0]}分馆
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. 专题演进长卷 · SCROLLYTELLING CHRONICLES */}
      <section>
        <div className="section-head">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              SCROLLYTELLING CHRONICLES
            </div>
            <h2>专题演进长卷</h2>
          </div>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            图文叙事脉络，串起关键技术拐点
          </span>
        </div>

        <div className="curation-rail">
          {curations.map((c) => {
            const b = SCIENCE_BRANCHES.find((x) => x.id === c.branch);
            return (
              <div key={c.id} className="curation-card">
                <img
                  className="curation-thumb"
                  src={getArchiveImageSrc(c.coverImage, c.title.zh, c.subtitle.zh, b?.accent)}
                  alt={c.title.zh}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={(e) =>
                    handleArchiveImageError(e, c.title.zh, c.subtitle.zh, b?.accent)
                  }
                />
                <div className="curation-body" style={{ flex: 1 }}>
                  <div className="curation-meta" style={{ color: b?.accent }}>
                    {b?.code} · {c.chapters.length} 章节 · 约 {c.estimatedMinutes} 分钟
                  </div>
                  <h3 className="curation-title">{c.title.zh}</h3>
                  <div className="curation-sub">{c.subtitle.zh}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 12 }}>
                    <button
                      className="btn-primary"
                      style={{ padding: '7px 14px', fontSize: 12 }}
                      onClick={() => onOpenCuration(c.id)}
                    >
                      阅读长卷
                    </button>
                    <button
                      className="btn-secondary"
                      style={{ padding: '7px 14px', fontSize: 12 }}
                      onClick={() => onOpenPavilion(c.branch)}
                    >
                      分馆展区
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. 互动体验双特区 · INTERACTIVE WINGS */}
      <section>
        <div className="section-head">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
              HANDS-ON LABS & REPLICAS
            </div>
            <h2>可把玩的数字复刻与互动实验室</h2>
          </div>
        </div>

        <div className="dual-spotlight-grid">
          <div className="spotlight-card">
            <div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Cpu size={13} />
                DIGITAL REPLICAS WING · {LEGACY_REPLICAS.length} 个可交互复刻
              </div>
              <h3>3D 硬件模型与经典系统仿真</h3>
              <p>
                从算盘、Enigma 转子密码机、Altair 8800 拨动开关微机，到 Walkman TPS-L2、Game Boy 与经典桌面系统，直接在浏览器中动手操作。
              </p>
            </div>
            <div>
              <button type="button" className="btn-primary" onClick={onOpenReplicas}>
                进入数字复刻特区 <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="spotlight-card">
            <div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <GraduationCap size={13} />
                SECONDARY SCHOOL TRACK · {SCHOOL_TOTAL} 个可交互实验
              </div>
              <h3>中学专项：先玩坏公式，再看真仪器</h3>
              <p>
                覆盖 {SCHOOL_BOOKS} 册教材（{SCHOOL_CORE} 项对应人教版章节，其余为天文/前沿拓展）。来源是 PhET 中文、ZMG Lab
                与波士顿大学 Duffy 实验室，逐项实测可嵌；英文界面的条目会标注 EN。支持按教材章节总览、导出教师索引表。
              </p>
            </div>
            <div>
              <button type="button" className="btn-primary" onClick={onOpenSchool}>
                进入中学实验专项 <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 镇馆精选展品 · CURATED HIGHLIGHTS */}
      <section>
        <div className="section-head">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={13} />
              CURATED HIGHLIGHTS
            </div>
            <h2>镇馆精选展品</h2>
          </div>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            精选 3D 拟物声学与高关注精编档案
          </span>
        </div>

        <div className="gallery-grid">
          {curatedHighlights.map(({ archive, reason }) => {
            const b = SCIENCE_BRANCHES.find((x) => x.id === archive.branch);
            const thumb = getArchiveImageSrc(
              archive.links.image,
              archive.title.zh,
              `${archive.yearLabel} · ${archive.institution.name}`,
              b?.accent
            );
            return (
              <button
                key={archive.id}
                className="artifact-card"
                onClick={() => onOpenExhibit(archive.id)}
              >
                <div className="artifact-media">
                  <img
                    src={thumb}
                    alt={archive.title.zh}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) =>
                      handleArchiveImageError(
                        e,
                        archive.title.zh,
                        `${archive.yearLabel} · ${archive.institution.name}`,
                        b?.accent
                      )
                    }
                  />
                  <span className="artifact-badge">{reason}</span>
                </div>
                <div className="artifact-body">
                  <div className="artifact-top">
                    <span style={{ color: b?.accent, fontWeight: 600 }}>
                      {b?.code} · {archive.yearLabel}
                    </span>
                    <span>{archive.institution.name}</span>
                  </div>
                  <h3 className="artifact-title">{archive.title.zh}</h3>
                  <div className="artifact-en">{archive.subtitle.zh}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. 科技史上的今天 · ON THIS DAY */}
      {anniversaryList.length > 0 && (
        <section>
          <div className="section-head">
            <div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={13} />
                ON THIS DAY IN SCIENCE & TECH · {onThisDay.monthLabel}
              </div>
              <h2>
                {onThisDay.exact.length > 0
                  ? '科技史上的今天'
                  : `本月科技史纪念日 (${new Date().getMonth() + 1} 月)`}
              </h2>
            </div>
          </div>

          <div className="curation-rail">
            {anniversaryList.map((item) => {
              const b = SCIENCE_BRANCHES.find((x) => x.id === item.branch);
              return (
                <button
                  key={item.id}
                  className="curation-card"
                  onClick={() => onOpenExhibit(item.id)}
                >
                  <div className="curation-body">
                    <div className="curation-meta" style={{ color: b?.accent }}>
                      {item.monthDay} · {item.yearLabel} · {b?.code}
                    </div>
                    <h3 className="curation-title">{item.title.zh}</h3>
                    <div className="curation-sub">{item.subtitle.zh}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 7. 页脚 · OPEN ACCESS PROVENANCE */}
      <footer className="editorial-footer">
        <div>
          <strong style={{ color: 'var(--ink)' }}>100% Open Access 一手权威馆藏</strong> ·{' '}
          Smithsonian (CC0) · Science Museum UK (CC-BY) · NASA · Wellcome · GBIF · Wikidata · The Met
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="icon-btn" onClick={onOpenVision}>
            愿景与 AI 试炼指南
          </button>
          <button type="button" className="icon-btn" onClick={onOpenStudio}>
            策展管理台
          </button>
        </div>
      </footer>
    </main>
  );
}
