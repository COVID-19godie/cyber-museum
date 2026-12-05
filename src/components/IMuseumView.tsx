import { useMemo, useState } from 'react';
import { Clock, ExternalLink, Globe, MapPin } from 'lucide-react';
import type { MuseumProfile, ResolvedArchive } from '../types/archive';

interface IMuseumViewProps {
  museums: MuseumProfile[];
  archives: ResolvedArchive[];
  initialMuseumId?: string;
  onOpenExhibit: (id: string) => void;
}

const REGIONS = ['ALL', 'North America', 'Europe', 'Asia'];

export function IMuseumView({
  museums,
  archives,
  initialMuseumId,
  onOpenExhibit,
}: IMuseumViewProps) {
  const [region, setRegion] = useState('ALL');
  const [selectedId, setSelectedId] = useState<string>(initialMuseumId ?? museums[0]?.id ?? '');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return museums.filter((m) => {
      if (region !== 'ALL' && m.region !== region) return false;
      if (!q) return true;
      return `${m.name.zh} ${m.name.en} ${m.city} ${m.country} ${m.address} ${m.highlights}`
        .toLowerCase()
        .includes(q);
    });
  }, [museums, region, query]);

  const activeMuseum =
    museums.find((m) => m.id === selectedId) ?? filtered[0] ?? museums[0];

  const relatedExhibits = useMemo(
    () => archives.filter((a) => a.museumId === activeMuseum?.id),
    [archives, activeMuseum?.id]
  );

  // Equirectangular projection into 800x360 SVG canvas
  const project = (lat: number, lng: number) => ({
    x: ((lng + 180) / 360) * 800,
    y: ((90 - lat) / 180) * 360,
  });

  return (
    <main className="editorial-shell">
      <div className="section-head" style={{ marginTop: 8 }}>
        <div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Globe size={13} />
            iMUSEUM · PHYSICAL SCIENCE & TECH MUSEUMS DIRECTORY
          </div>
          <h2>实体科技博物馆志与全球朝圣地图 ({museums.length})</h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: 14, maxWidth: '68ch', margin: '6px 0 0' }}>
            参考 iMuseum 实体博物馆档案体系，收录全球权威科技与算法博物馆的现实街道地址、经纬度坐标、参观贴士，并与数字馆藏双向关联。
          </p>
        </div>
      </div>

      {/* 交互式全球分布坐标图 */}
      <section
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 20,
          marginBottom: 28,
          boxShadow: 'var(--shadow)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.25fr 0.75fr',
            gap: 24,
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', background: '#0d1321', borderRadius: 12, overflow: 'hidden' }}>
            <svg viewBox="0 0 800 360" style={{ width: '100%', height: 'auto', display: 'block' }}>
              {/* Subtle graticule grid */}
              {[-60, -30, 0, 30, 60].map((lat) => {
                const y = ((90 - lat) / 180) * 360;
                return (
                  <line
                    key={lat}
                    x1={0}
                    y1={y}
                    x2={800}
                    y2={y}
                    stroke={lat === 0 ? 'rgba(96,165,250,0.35)' : 'rgba(148,163,184,0.12)'}
                    strokeDasharray={lat === 0 ? undefined : '4 4'}
                  />
                );
              })}
              {[-120, -60, 0, 60, 120].map((lng) => {
                const x = ((lng + 180) / 360) * 800;
                return (
                  <line
                    key={lng}
                    x1={x}
                    y1={0}
                    x2={x}
                    y2={360}
                    stroke={lng === 0 ? 'rgba(96,165,250,0.35)' : 'rgba(148,163,184,0.12)'}
                    strokeDasharray={lng === 0 ? undefined : '4 4'}
                  />
                );
              })}

              {museums.map((m) => {
                const { x, y } = project(m.coordinates.lat, m.coordinates.lng);
                const isSelected = m.id === activeMuseum?.id;
                return (
                  <g
                    key={m.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedId(m.id)}
                  >
                    {isSelected && (
                      <circle cx={x} cy={y} r={14} fill="rgba(56,189,248,0.25)" />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 6.5 : 4.5}
                      fill={isSelected ? '#38bdf8' : '#f59e0b'}
                      stroke="#0f172a"
                      strokeWidth={1.5}
                    />
                    <text
                      x={x + 8}
                      y={y + 3}
                      fontSize="9"
                      fill={isSelected ? '#f8fafc' : '#94a3b8'}
                      fontFamily="ui-monospace, monospace"
                    >
                      {m.city.split(',')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activeMuseum && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
                {activeMuseum.region.toUpperCase()} · {activeMuseum.city}, {activeMuseum.country}
              </div>
              <h3 className="serif" style={{ margin: 0, fontSize: 24 }}>
                {activeMuseum.name.zh}
              </h3>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                {activeMuseum.name.en}
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--surface-alt)',
                  fontSize: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                  <MapPin size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{activeMuseum.address}</span>
                </div>
                {activeMuseum.visitingInfo && (
                  <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', color: 'var(--ink-muted)' }}>
                    <Clock size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{activeMuseum.visitingInfo}</span>
                  </div>
                )}
              </div>

              <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                <strong>镇馆科技遗产：</strong>
                {activeMuseum.highlights}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                <a
                  className="btn-primary"
                  style={{ padding: '8px 14px', fontSize: 12 }}
                  href={activeMuseum.website}
                  target="_blank"
                  rel="noreferrer"
                >
                  访问博物馆官网 <ExternalLink size={13} />
                </a>
                <a
                  className="btn-secondary"
                  style={{ padding: '8px 14px', fontSize: 12 }}
                  href={`https://www.openstreetmap.org/?mlat=${activeMuseum.coordinates.lat}&mlon=${activeMuseum.coordinates.lng}#map=15/${activeMuseum.coordinates.lat}/${activeMuseum.coordinates.lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  打开地图坐标 <MapPin size={13} />
                </a>
              </div>
            </div>
          )}
        </div>

        {relatedExhibits.length > 0 && (
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 10 }}>
              本馆已收录「{activeMuseum?.name.zh}」的关联数字馆藏 ({relatedExhibits.length})：
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {relatedExhibits.map((ex) => (
                <button
                  key={ex.id}
                  className="filter-chip"
                  onClick={() => onOpenExhibit(ex.id)}
                >
                  {ex.yearLabel} · {ex.title.zh}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="filter-bar">
        {REGIONS.map((r) => (
          <button
            key={r}
            className={`filter-chip ${region === r ? 'active' : ''}`}
            onClick={() => setRegion(r)}
          >
            {r === 'ALL' ? '全部大洲' : r}
          </button>
        ))}
        <input
          className="search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="检索博物馆、城市或地址..."
        />
      </div>

      <div className="gallery-grid">
        {filtered.map((m) => {
          const count = archives.filter((a) => a.museumId === m.id).length;
          return (
            <button
              key={m.id}
              className="artifact-card"
              style={{
                padding: 18,
                borderColor: m.id === activeMuseum?.id ? 'var(--accent)' : undefined,
              }}
              onClick={() => setSelectedId(m.id)}
            >
              <div className="artifact-top">
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  {m.city}, {m.country}
                </span>
                <span>{count} 件馆藏</span>
              </div>
              <h3 className="artifact-title" style={{ marginTop: 8 }}>
                {m.name.zh}
              </h3>
              <div className="artifact-en">{m.name.en}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 8 }}>
                📍 {m.address}
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
}
