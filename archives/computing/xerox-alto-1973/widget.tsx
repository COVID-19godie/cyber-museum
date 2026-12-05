import { useState } from 'react';
import type { ResolvedArchive } from '../../../src/types/archive';

type BlitOp = 'SRC' | 'XOR' | 'OR';

const GRID_W = 28;
const GRID_H = 18;

// 8x6 miniature window patterns (1 = lit pixel, 0 = dark)
const WIN_A = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 1, 0, 1, 1, 1, 1, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 1, 1, 0, 0, 1, 0, 1],
  [1, 0, 1, 0, 0, 1, 0, 0, 0, 1],
  [1, 0, 0, 0, 1, 1, 1, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const WIN_B = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 1, 1, 1, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 1, 1, 0, 1, 1, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export default function XeroxAltoBitBltWidget({ archive }: { archive: ResolvedArchive }) {
  const [winBX, setWinBX] = useState(11);
  const [winBY, setWinBY] = useState(5);
  const [op, setOp] = useState<BlitOp>('SRC');
  const [invertScreen, setInvertScreen] = useState(false);

  const winAX = 4;
  const winAY = 3;

  const getPixel = (x: number, y: number): boolean => {
    let px = false;
    // Desktop checkerboard margin
    if ((x === 0 || y === 0 || x === GRID_W - 1 || y === GRID_H - 1) && (x + y) % 2 === 0) {
      px = true;
    }
    // Blit Window A (SRC)
    const ax = x - winAX;
    const ay = y - winAY;
    if (ay >= 0 && ay < WIN_A.length && ax >= 0 && ax < WIN_A[0].length) {
      px = WIN_A[ay][ax] === 1;
    }
    // Blit Window B with selected BitBlt boolean rule
    const bx = x - winBX;
    const by = y - winBY;
    if (by >= 0 && by < WIN_B.length && bx >= 0 && bx < WIN_B[0].length) {
      const src = WIN_B[by][bx] === 1;
      if (op === 'SRC') px = src;
      else if (op === 'XOR') px = px !== src;
      else if (op === 'OR') px = px || src;
    }
    return invertScreen ? !px : px;
  };

  return (
    <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
            PLUGGABLE WIDGET · {archive.id}
          </div>
          <h3 className="serif" style={{ margin: '4px 0 0', fontSize: 22 }}>
            BitBlt 位图光栅与窗口合成实验室
          </h3>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['SRC', 'XOR', 'OR'] as BlitOp[]).map((mode) => (
            <button
              key={mode}
              className="icon-btn"
              onClick={() => setOp(mode)}
              style={{
                background: op === mode ? 'var(--accent)' : undefined,
                color: op === mode ? '#fff' : undefined,
                fontWeight: 700,
              }}
            >
              {mode}
            </button>
          ))}
          <button className="icon-btn" onClick={() => setInvertScreen((v) => !v)}>
            {invertScreen ? '白底黑字' : '黑底白字'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
          <span className="mono">窗口 B X 偏移: {winBX} px</span>
          <input
            type="range"
            min={1}
            max={GRID_W - WIN_B[0].length - 1}
            value={winBX}
            onChange={(e) => setWinBX(Number(e.target.value))}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
          <span className="mono">窗口 B Y 偏移: {winBY} px</span>
          <input
            type="range"
            min={1}
            max={GRID_H - WIN_B.length - 1}
            value={winBY}
            onChange={(e) => setWinBY(Number(e.target.value))}
          />
        </label>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_W}, 1fr)`,
          gap: 2,
          padding: 14,
          borderRadius: 12,
          background: '#111827',
          border: '4px solid #374151',
        }}
      >
        {Array.from({ length: GRID_H }).map((_, y) =>
          Array.from({ length: GRID_W }).map((__, x) => {
            const lit = getPixel(x, y);
            return (
              <div
                key={`${x}-${y}`}
                style={{
                  aspectRatio: '1 / 1.25',
                  borderRadius: 1,
                  background: lit ? '#f8fafc' : '#1e293b',
                }}
              />
            );
          })
        )}
      </div>

      <div className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        原理提示：Alto 无独立字符发生器，所有窗口均通过 BitBlt 将矩形比特块按布尔规则写入 1-bit 帧缓冲。尝试切换 XOR 模式，观察交叉区域的像素反相效果（早年光标与选框高亮的经典实现）。
      </div>
    </div>
  );
}
