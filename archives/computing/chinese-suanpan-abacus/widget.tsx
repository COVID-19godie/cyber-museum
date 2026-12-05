import { useState } from 'react';
import type { ResolvedArchive } from '../../../src/types/archive';

const COLS = 7;

export default function SuanpanWidget({ archive }: { archive: ResolvedArchive }) {
  const [upper, setUpper] = useState<number[]>(Array(COLS).fill(0));
  const [lower, setLower] = useState<number[]>(Array(COLS).fill(0));

  const total = upper.reduce((acc, u, i) => {
    const place = 10 ** (COLS - 1 - i);
    return acc + (u * 5 + lower[i]) * place;
  }, 0);

  return (
    <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
            PLUGGABLE WIDGET · {archive.id}
          </div>
          <h3 className="serif" style={{ margin: '4px 0 0', fontSize: 22 }}>
            可交互七档二五进制算盘实验室
          </h3>
        </div>
        <button
          className="icon-btn"
          onClick={() => {
            setUpper(Array(COLS).fill(0));
            setLower(Array(COLS).fill(0));
          }}
        >
          清盘归零
        </button>
      </div>

      <div
        className="mono"
        style={{
          padding: '14px 18px',
          borderRadius: 12,
          background: 'var(--surface-alt)',
          fontSize: 28,
          fontWeight: 700,
          textAlign: 'right',
        }}
      >
        {total.toLocaleString()}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gap: 10,
          padding: 18,
          borderRadius: 14,
          background: '#2a1d14',
          border: '6px solid #5c3a21',
        }}
      >
        {Array.from({ length: COLS }).map((_, col) => (
          <div
            key={col}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <button
              onClick={() =>
                setUpper((prev) => prev.map((v, i) => (i === col ? (v + 1) % 3 : v)))
              }
              style={{
                width: '100%',
                padding: '10px 4px',
                borderRadius: 8,
                border: 'none',
                background: upper[col] > 0 ? '#d97706' : '#78350f',
                color: '#fef3c7',
                fontWeight: 700,
              }}
              title="点击拨动上珠（每珠 = 5）"
            >
              上珠 ×{upper[col]}
            </button>

            <div style={{ width: '100%', height: 4, background: '#92400e', borderRadius: 2 }} />

            <button
              onClick={() =>
                setLower((prev) => prev.map((v, i) => (i === col ? (v + 1) % 6 : v)))
              }
              style={{
                width: '100%',
                padding: '16px 4px',
                borderRadius: 8,
                border: 'none',
                background: lower[col] > 0 ? '#f59e0b' : '#78350f',
                color: '#fef3c7',
                fontWeight: 700,
              }}
              title="点击拨动下珠（每珠 = 1）"
            >
              下珠 ×{lower[col]}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
