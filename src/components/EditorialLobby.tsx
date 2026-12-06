import { useMemo } from 'react';
import { ArrowRight, Calendar, Compass, MapPin, Sparkles } from 'lucide-react';
import {
  SCIENCE_BRANCHES,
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
import { SCHOOL_LAB } from '../data/schoolLab';
import { RETRO_AUDIO_EXHIBITS } from '../data/retroAudioExhibits';
import { getArchiveImageSrc, handleArchiveImageError } from '../lib/imageFallback';

const SCHOOL_TOTAL = SCHOOL_LAB.length;
const SCHOOL_CORE = SCHOOL_LAB.filter((item) => item.scope === 'core').length;
const SCHOOL_BOOKS = new Set(SCHOOL_LAB.map((item) => item.book)).size;

interface EditorialLobbyProps {
  archives: ResolvedArchive[];
  curations: CurationManifest[];
  museumsById: Map<string, MuseumProfile>;
  totalShardedCount: number;
  onOpenExhibit: (id: string) => void;
  onOpenCuration: (curationId: string) => void;
  onOpenPavilion: (branch: ScienceBranchId) => void;
  onOpenMuseum: (museumId: string) => void;
  onOpenVision: () => void;
  onOpenStudio: () => void;
  onOpenSchool: () => void;
}

export function EditorialLobby({
  archives,
  curations,
  museumsById,
  totalShardedCount,
  onOpenExhibit,
  onOpenCuration,
  onOpenPavilion,
  onOpenMuseum,
  onOpenVision,
  onOpenStudio,
  onOpenSchool,
}: EditorialLobbyProps) {
  const dailyPick = useMemo(
    () => getDailyFeatured(archives) ?? archives[0],
    [archives]
  );

  const onThisDay = useMemo(() => getOnThisDay(archives), [archives]);

  const personalizedFeed = useMemo(() => {
    const pinned = RETRO_AUDIO_EXHIBITS.map((archive) => ({
      archive,
      reason: '3D 拟物声学精选',
    }));
    const recommended = getPersonalizedFeed(archives, curations, 1);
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
              DAILY FEATURED · {onThisDay.monthLabel} 每日精选 · 全馆已接入 {totalShardedCount} 件分片馆藏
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
                阅读 Scrollytelling 演进长卷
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

      {/* 1.5 众包博物馆介绍与权威信息来源 */}
      <section className="lobby-provenance-banner" aria-label="关于这座众包博物馆">
        <div className="lobby-provenance-copy">
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Compass size={13} />
            100% OPEN ACCESS · 国际大站一手直采 · 拒绝二手野鸡来源
          </div>
          <h2>这是一座由人类专家与 AI 共同编修的开源众包博物馆</h2>
          <p>
            馆内已汇聚 <strong>{totalShardedCount.toLocaleString()}</strong> 件展品档案，信息来源<strong>全部为开源协议与国际权威大站一手直采</strong>（零二手拼凑、件件可溯源）。
            底层采用<strong>「开源爬虫跑链接（0 Token）+ AI 轻量精编」</strong>的低算力架构，大幅减少 Token 浪费；既可作为<strong>测试大小模型能力的真实选题</strong>，也欢迎人类专家前来审阅把关。
          </p>
          <div className="lobby-provenance-sources">
            <span className="tag-badge">Smithsonian (CC0)</span>
            <span className="tag-badge">Science Museum UK (CC-BY)</span>
            <span className="tag-badge">NASA Public Domain</span>
            <span className="tag-badge">Wellcome &amp; GBIF</span>
            <span className="tag-badge">Wikidata &amp; The Met</span>
          </div>
        </div>
        <div className="lobby-provenance-actions">
          <button type="button" className="btn-primary" onClick={onOpenVision}>
            阅读项目愿景与 AI 试炼指南 <ArrowRight size={14} />
          </button>
          <button type="button" className="btn-secondary" onClick={onOpenStudio}>
            进入策展台领任务 / 人类审阅
          </button>
        </div>
      </section>

      {/* 1.6 中学专项入口 */}
      <section className="lobby-provenance-banner" aria-label="中学专项：可交互教学仿真">
        <div className="lobby-provenance-copy">
          <div
            className="mono"
            style={{ fontSize: 11, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Compass size={13} />
            SECONDARY SCHOOL TRACK · 中学专项 · {SCHOOL_TOTAL} 个可交互实验
          </div>
          <h2>先玩坏公式，再看人类怎么把仪器做出来</h2>
          <p>
            力学、电磁、天体、声光、热学、化学六条线共 <strong>{SCHOOL_TOTAL} 个可交互仿真实验</strong>，每一项都标好了教材册别与章节
            ——其中 <strong>{SCHOOL_CORE} 项</strong>落在人教版教材的对应章节内，其余标为「拓展」（黑洞、恒星演化之类超出课标的部分），
            覆盖 {SCHOOL_BOOKS} 册教材。每个实验都挂着馆内对应的那件真仪器：单摆对着苏利的航海时计，交流发电机对着法拉第的感应铁环，
            金属与酸对着伏打电堆。支持在馆内直接操作、按教材章节总览，以及导出教师索引表。
          </p>
        </div>
        <div className="lobby-provenance-actions">
          <button type="button" className="btn-primary" onClick={onOpenSchool}>
            进入中学专项 <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* 2. 科技史上的今天 / 本月历史节点 · ON THIS DAY */}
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

      {/* 3. 为你定制的策展推荐流 · PERSONALIZED FOR-YOU MAGAZINE */}
      <section>
        <div className="section-head">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={13} />
              PERSONALIZED CURATION ENGINE · 本地兴趣画像推荐
            </div>
            <h2>为你定制的科技杂志精选</h2>
          </div>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            根据你的浏览与收藏偏好实时重排（纯本地计算，零隐私上传）
          </span>
        </div>

        <div className="gallery-grid">
          {personalizedFeed.map(({ archive, reason }) => {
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

      {/* 4. 五大分支 Scrollytelling 长卷 */}
      <section>
        <div className="section-head">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              SCROLLYTELLING CHRONICLES & PAVILION PORTALS
            </div>
            <h2>专题演进长卷与分馆入口</h2>
          </div>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            杂志聚焦深度叙事；完整 {totalShardedCount} 件分片馆藏请点击上方「分馆抽屉标签」探索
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
                      进入分馆展区
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
