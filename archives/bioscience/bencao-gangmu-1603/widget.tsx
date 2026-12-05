import { useState } from 'react';
import type { ResolvedArchive } from '../../../src/types/archive';

interface KingdomGroup {
  id: string;
  title: string;
  order: string;
  classes: string[];
  specimen: string;
  note: string;
}

const SIXTEEN_KINGDOMS: KingdomGroup[] = [
  {
    id: 'inorganic',
    title: '水 · 火 · 土 · 金石部（无机自然界）',
    order: '卷 5–11 · 4 部 11 类',
    classes: ['天水 / 地水', '阳火 / 阴火', '土类', '金 / 玉 / 石 / 卤石'],
    specimen: '典型条目：石膏、朱砂（硫化汞）、磁石、石炭（煤炭）',
    note: '将水火土置于全书之首，体现“万物化生之本”；金石部精确区分金属、玉石与盐卤晶体。',
  },
  {
    id: 'flora',
    title: '草 · 谷 · 菜 · 果 · 木部（植物界）',
    order: '卷 12–37 · 5 部 29 类',
    classes: ['山草 / 芳草 / 隰草 / 毒草 / 蔓草 / 水草 / 石草 / 苔', '麻麦稻 / 稷粟 / 菽豆', '荤辛 / 柔滑 / 蓏菜', '五果 / 山果 / 夷果', '香木 / 乔木 / 灌木'],
    specimen: '典型条目：人参、黄花蒿（青蒿）、曼陀罗、银杏（白果）',
    note: '按生境（山/水/石）与形态（蔓/乔/灌）细分，较林奈分类法早 139 年呈现生态与形态归并意识。',
  },
  {
    id: 'fauna',
    title: '服器 · 虫 · 鳞 · 介 · 禽 · 兽 · 人部（动物与人类）',
    order: '卷 38–52 · 7 部 20 类',
    classes: ['服帛 / 器物', '卵生 / 化生 / 湿生虫', '龙 / 蛇 / 鱼 / 无鳞鱼', '龟鳖 / 蚌蛤', '水禽 / 原禽 / 林禽 / 山禽', '畜 / 兽 / 鼠 / 寓怪', '人部'],
    specimen: '典型条目：金鲫鱼（金鱼驯化变异）、穿山甲、蝙蝠（正名为兽类而非禽）',
    note: '依据“从微至巨、从贱至贵”序列收束于人部，达尔文曾引用其中金鱼与家禽变异记录论证人工选择。',
  },
];

export default function BencaoTaxonomyWidget({ archive }: { archive: ResolvedArchive }) {
  const [selected, setSelected] = useState<string>('flora');
  const active = SIXTEEN_KINGDOMS.find((g) => g.id === selected) ?? SIXTEEN_KINGDOMS[1];

  return (
    <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <div className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>
          PLUGGABLE WIDGET · {archive.id}
        </div>
        <h3 className="serif" style={{ margin: '4px 0 0', fontSize: 22 }}>
          十六部六十类“从微至巨”自然分类图谱
        </h3>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {SIXTEEN_KINGDOMS.map((g) => (
          <button
            key={g.id}
            className="icon-btn"
            onClick={() => setSelected(g.id)}
            style={{
              background: selected === g.id ? 'var(--accent)' : undefined,
              color: selected === g.id ? '#fff' : undefined,
              fontWeight: 700,
            }}
          >
            {g.title.split('（')[0]}
          </button>
        ))}
      </div>

      <div
        style={{
          padding: 18,
          borderRadius: 12,
          background: 'var(--surface-alt)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
          <strong style={{ fontSize: 16 }}>{active.title}</strong>
          <span className="mono" style={{ fontSize: 12, color: 'var(--accent)' }}>{active.order}</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {active.classes.map((c) => (
            <span
              key={c}
              className="mono"
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                border: '1px solid var(--border)',
                fontSize: 12,
              }}
            >
              {c}
            </span>
          ))}
        </div>

        <div style={{ fontSize: 13, fontWeight: 600 }}>{active.specimen}</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>{active.note}</div>
      </div>
    </div>
  );
}
