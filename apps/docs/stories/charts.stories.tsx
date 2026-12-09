import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { Card, CardBody, Text } from '@konfiqo/react';

/**
 * The chart language in plain SVG. Every colour is a token: series read `--ds-color-chart-1…4`
 * in a fixed order, text wears the text tokens, the grid is a hairline in the border colour.
 * Marks: 4px rounded data ends anchored to the baseline, 2px surface gaps between touching
 * fills, 2px lines with 8px markers ringed in the surface colour, a legend for two or more
 * series plus a direct label on the last value. Hover shows a tooltip (`<title>`).
 */

const SERIES = [1, 2, 3, 4].map((n) => `var(--ds-color-chart-${String(n)})`);
const SURFACE = 'var(--ds-color-surface-card)';
const INK = 'var(--ds-color-text-default)';
const MUTED = 'var(--ds-color-text-muted)';
const GRID = 'var(--ds-color-border-default)';
const BASELINE = 'var(--ds-color-border-strong)';
const R = 4;
const GAP = 2;

const fmt = new Intl.NumberFormat('tr-TR');
const thousands = (n: number) =>
  `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(n / 1000)} bin`;

/** A bar growing up from `base` with a rounded top only. */
function columnPath(x: number, top: number, w: number, base: number, rounded = true): string {
  const r = rounded ? Math.min(R, w / 2, base - top) : 0;
  return `M${String(x)},${String(base)}V${String(top + r)}Q${String(x)},${String(top)} ${String(x + r)},${String(top)}H${String(x + w - r)}Q${String(x + w)},${String(top)} ${String(x + w)},${String(top + r)}V${String(base)}Z`;
}

/** A bar growing right from `x0` with a rounded end only. */
function rowPath(x0: number, y: number, len: number, h: number): string {
  const r = Math.min(R, h / 2, len);
  const x1 = x0 + len;
  return `M${String(x0)},${String(y)}H${String(x1 - r)}Q${String(x1)},${String(y)} ${String(x1)},${String(y + r)}V${String(y + h - r)}Q${String(x1)},${String(y + h)} ${String(x1 - r)},${String(y + h)}H${String(x0)}Z`;
}

const hover = `
.chart-mark { transition: opacity 120ms; }
.chart-mark:hover { opacity: 0.75; }
.chart-dot:hover { r: 6; }
`;

const tabular: CSSProperties = { fontVariantNumeric: 'tabular-nums' };

function ChartCard({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <Card as="section" style={{ minWidth: 0 }}>
      <CardBody>
        <figure style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <figcaption style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <Text as="span" weight="bold">
              {title}
            </Text>
            <Text as="span" size="xs" tone="muted" style={{ marginInlineStart: 'auto' }}>
              {note}
            </Text>
          </figcaption>
          {children}
        </figure>
      </CardBody>
    </Card>
  );
}

function Legend({ items, shape }: { items: string[]; shape: 'line' | 'square' | 'dot' }) {
  return (
    <ul
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16,
        fontSize: 12,
        color: 'var(--ds-color-text-secondary)',
      }}
    >
      {items.map((label, i) => (
        <li key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            aria-hidden="true"
            style={{
              inlineSize: shape === 'line' ? 14 : 10,
              blockSize: shape === 'line' ? 2 : 10,
              borderRadius: shape === 'dot' ? '50%' : shape === 'square' ? 3 : 0,
              background: SERIES[i],
            }}
          />
          {label}
        </li>
      ))}
    </ul>
  );
}

const weekly = [7600, 8200, 8900, 8400, 9700, 10400, 11200, 10800, 12600, 13900, 15100, 16400];
const spent = [3100, 3400, 3000, 3600, 3900, 3500, 4200, 4100, 4600, 4400, 5000, 5200];

function Axis({
  width,
  left,
  ticks,
  scale,
}: Readonly<{
  width: number;
  left: number;
  ticks: number[];
  scale: (v: number) => number;
}>) {
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={left}
            x2={width}
            y1={scale(t)}
            y2={scale(t)}
            style={{ stroke: t === 0 ? BASELINE : GRID }}
          />
          <text x={0} y={scale(t) + 4} fontSize={11} style={{ fill: MUTED }}>
            {t === 0 ? '0' : `${String(t / 1000)}b`}
          </text>
        </g>
      ))}
    </g>
  );
}

function ColumnChart() {
  const W = 560;
  const H = 160;
  const left = 32;
  const base = 128;
  const scale = (v: number) => base - (v / 20000) * (base - 18);
  const band = (W - left) / weekly.length;
  const w = Math.min(24, band - 8);
  return (
    <ChartCard title="Haftalık kazanılan puan" note="Örnek veri · 12 hafta">
      <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', ...tabular }}>
        {thousands(weekly.at(-1) ?? 0)}
      </div>
      <svg
        viewBox={`0 0 ${String(W)} ${String(H)}`}
        style={{ width: '100%', height: 'auto' }}
        role="img"
        aria-label="Son 12 haftada kazanılan puan 7,6 binden 16,4 bine yükseliyor"
      >
        <Axis width={W} left={left} ticks={[20000, 10000, 0]} scale={scale} />
        {weekly.map((v, i) => (
          <path
            key={i}
            className="chart-mark"
            d={columnPath(left + i * band + (band - w) / 2, scale(v), w, base)}
            style={{ fill: SERIES[0] }}
          >
            <title>{`${String(12 - i)} hafta önce: ${fmt.format(v)} puan`}</title>
          </path>
        ))}
        <text x={left + 4} y={H - 6} fontSize={11} style={{ fill: MUTED }}>
          12 hafta önce
        </text>
        <text x={W} y={H - 6} fontSize={11} textAnchor="end" style={{ fill: MUTED }}>
          Bu hafta
        </text>
      </svg>
    </ChartCard>
  );
}

function LineChart() {
  const W = 520;
  const H = 210;
  const left = 36;
  const right = 72;
  const base = 170;
  const scale = (v: number) => base - (v / 20000) * (base - 20);
  const step = (W - left - right) / (weekly.length - 1);
  const pts = (data: number[]) => data.map((v, i) => [left + i * step, scale(v)] as const);
  const line = (data: number[]) =>
    pts(data)
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
      .join('');
  const earn = pts(weekly);
  const last = earn.at(-1) ?? [0, 0];
  const lastSpent = pts(spent).at(-1) ?? [0, 0];
  return (
    <ChartCard title="Kazanılan ve harcanan puan" note="Örnek veri · 12 hafta">
      <Legend items={['Kazanılan', 'Harcanan']} shape="line" />
      <svg
        viewBox={`0 0 ${String(W)} ${String(H)}`}
        style={{ width: '100%', height: 'auto' }}
        role="img"
        aria-label="12 haftada kazanılan puan 7,6 binden 16,4 bine çıkıyor, harcanan puan 3 ile 5 bin arasında"
      >
        <defs>
          <linearGradient id="chart-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" style={{ stopColor: SERIES[0], stopOpacity: 0.3 }} />
            <stop offset="1" style={{ stopColor: SERIES[0], stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <Axis width={W - right + 8} left={left} ticks={[20000, 10000, 0]} scale={scale} />
        <path
          d={`${line(weekly)}L${String(last[0])},${String(base)}L${String(left)},${String(base)}Z`}
          fill="url(#chart-area)"
        />
        {[weekly, spent].map((data, s) => (
          <path
            key={s}
            d={line(data)}
            fill="none"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            style={{ stroke: SERIES[s] }}
          />
        ))}
        {[weekly, spent].map((data, s) =>
          pts(data).map(([x, y], i) => (
            <circle
              key={`${String(s)}-${String(i)}`}
              className="chart-dot"
              cx={x}
              cy={y}
              r={4}
              strokeWidth={2}
              style={{ fill: SERIES[s], stroke: SURFACE }}
            >
              <title>{`${String(12 - i)} hafta önce · ${s === 0 ? 'Kazanılan' : 'Harcanan'}: ${fmt.format(data[i] ?? 0)}`}</title>
            </circle>
          )),
        )}
        <text
          x={last[0] + 10}
          y={last[1] + 4}
          fontSize={12}
          fontWeight={700}
          style={{ fill: INK, ...tabular }}
        >
          {thousands(weekly.at(-1) ?? 0)}
        </text>
        <text
          x={lastSpent[0] + 10}
          y={lastSpent[1] + 4}
          fontSize={12}
          fontWeight={700}
          style={{ fill: INK, ...tabular }}
        >
          {thousands(spent.at(-1) ?? 0)}
        </text>
        <text x={left} y={H - 8} fontSize={11} style={{ fill: MUTED }}>
          12 hafta önce
        </text>
        <text x={W - right} y={H - 8} fontSize={11} textAnchor="end" style={{ fill: MUTED }}>
          Bu hafta
        </text>
      </svg>
    </ChartCard>
  );
}

const tiers = [
  { label: 'Bronz', value: 1240 },
  { label: 'Gümüş', value: 486 },
  { label: 'Altın', value: 152 },
];

function DonutChart() {
  const total = tiers.reduce((sum, t) => sum + t.value, 0);
  const r = 46;
  const c = 2 * Math.PI * r;
  // Where each segment starts along the circumference.
  const starts = tiers.map((_, i) =>
    tiers.slice(0, i).reduce((sum, t) => sum + (t.value / total) * c, 0),
  );
  return (
    <ChartCard title="Seviyelere göre üye" note="Örnek veri">
      <svg
        viewBox="0 0 120 120"
        width={160}
        height={160}
        role="img"
        aria-label="Bronz yüzde 66, Gümüş yüzde 26, Altın yüzde 8"
        style={{ alignSelf: 'center' }}
      >
        {tiers.map((t, i) => {
          const len = (t.value / total) * c;
          const seg = (
            <circle
              key={t.label}
              className="chart-mark"
              cx={60}
              cy={60}
              r={r}
              fill="none"
              strokeWidth={14}
              strokeDasharray={`${(len - GAP).toFixed(2)} ${c.toFixed(2)}`}
              strokeDashoffset={(-(starts[i] ?? 0)).toFixed(2)}
              transform="rotate(-90 60 60)"
              style={{ stroke: SERIES[i] }}
            >
              <title>{`${t.label}: ${fmt.format(t.value)} (%${String(Math.round((t.value / total) * 100))})`}</title>
            </circle>
          );
          return seg;
        })}
        <text
          x={60}
          y={60}
          textAnchor="middle"
          fontSize={20}
          fontWeight={800}
          style={{ fill: INK }}
        >
          {fmt.format(total)}
        </text>
        <text x={60} y={76} textAnchor="middle" fontSize={10} style={{ fill: MUTED }}>
          üye
        </text>
      </svg>
      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          ...tabular,
        }}
      >
        {tiers.map((t, i) => (
          <li key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              aria-hidden="true"
              style={{ width: 10, height: 10, borderRadius: '50%', background: SERIES[i] }}
            />
            {t.label}
            <b style={{ marginInlineStart: 'auto' }}>
              {fmt.format(t.value)} · %{Math.round((t.value / total) * 100)}
            </b>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}

const channels = ['Web', 'Mobil', 'Mağaza', 'Kampanya'];
const stacks = [
  [4200, 2100, 1500, 600],
  [4400, 2600, 1400, 900],
  [4100, 3100, 1600, 700],
  [4600, 3500, 1500, 1200],
  [4500, 4100, 1700, 800],
  [4800, 4600, 1600, 1400],
];

function StackedChart() {
  const W = 520;
  const H = 180;
  const base = 150;
  const scale = (v: number) => (v / 13000) * (base - 10);
  const band = W / stacks.length;
  const w = 24;
  return (
    <ChartCard title="Kanala göre kazanılan puan" note="Örnek veri · son 6 hafta">
      <Legend items={channels} shape="square" />
      <svg
        viewBox={`0 0 ${String(W)} ${String(H)}`}
        style={{ width: '100%', height: 'auto' }}
        role="img"
        aria-label="Altı hafta boyunca web, mobil, mağaza ve kampanya kanallarından kazanılan puan; mobil payı artıyor"
      >
        <line x1={0} x2={W} y1={base} y2={base} style={{ stroke: BASELINE }} />
        {stacks.map((week, i) => {
          const x = i * band + (band - w) / 2;
          // Each segment's bottom: the previous segment's top minus the 2px surface gap.
          const bottoms = week.map(
            (_, s) => base - week.slice(0, s).reduce((sum, v) => sum + scale(v) + GAP, 0),
          );
          return (
            <g key={i}>
              {week.map((v, s) => {
                const h = scale(v);
                const bottom = bottoms[s] ?? base;
                const y = bottom - h;
                return (
                  <path
                    key={s}
                    className="chart-mark"
                    d={columnPath(x, y, w, bottom, s === week.length - 1)}
                    style={{ fill: SERIES[s] }}
                  >
                    <title>{`${String(6 - i)} hafta önce · ${channels[s] ?? ''}: ${fmt.format(v)}`}</title>
                  </path>
                );
              })}
              <text
                x={x + w / 2}
                y={H - 10}
                fontSize={11}
                textAnchor="middle"
                style={{ fill: MUTED }}
              >
                {i === stacks.length - 1 ? 'Bu hafta' : `-${String(stacks.length - 1 - i)}`}
              </text>
            </g>
          );
        })}
      </svg>
    </ChartCard>
  );
}

const transitions = [
  { label: 'Bronz → Gümüş', value: 112, up: true },
  { label: 'Gümüş → Altın', value: 38, up: true },
  { label: 'Gümüş → Bronz', value: 19, up: false },
  { label: 'Altın → Gümüş', value: 7, up: false },
];

function HorizontalBars() {
  const W = 520;
  const labelW = 130;
  const valueW = 48;
  const rowH = 36;
  const h = 10;
  const max = 120;
  const track = W - labelW - valueW - 12;
  return (
    <ChartCard title="Seviye geçişleri" note="Örnek veri · bu ay">
      <svg
        viewBox={`0 0 ${String(W)} ${String(rowH * transitions.length)}`}
        style={{ width: '100%', height: 'auto' }}
        role="img"
        aria-label="Bu ay 112 üye Bronzdan Gümüşe, 38 üye Gümüşten Altına geçti; 19 üye Gümüşten Bronza, 7 üye Altından Gümüşe düştü"
      >
        <line
          x1={labelW}
          x2={labelW}
          y1={0}
          y2={rowH * transitions.length}
          style={{ stroke: BASELINE }}
        />
        {transitions.map((t, i) => {
          const mid = i * rowH + rowH / 2;
          return (
            <g key={t.label}>
              <text x={0} y={mid + 5} fontSize={14} style={{ fill: INK }}>
                {t.label}
              </text>
              <path
                className="chart-mark"
                d={rowPath(labelW, mid - h / 2, (t.value / max) * track, h)}
                style={{ fill: t.up ? SERIES[0] : MUTED }}
              >
                <title>{`${t.label}: ${String(t.value)} üye`}</title>
              </path>
              <text
                x={W}
                y={mid + 5}
                fontSize={14}
                fontWeight={700}
                textAnchor="end"
                style={{ fill: INK, ...tabular }}
              >
                {t.value}
              </text>
            </g>
          );
        })}
      </svg>
      <Text as="span" size="xs" tone="muted">
        Yukarı geçişler birinci seri renginde, düşüşler gri.
      </Text>
    </ChartCard>
  );
}

function ChartLanguage() {
  return (
    <div style={{ display: 'grid', gap: 16, padding: 24, maxWidth: 1200 }}>
      <style>{hover}</style>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
          gap: 16,
        }}
      >
        <div style={{ gridColumn: 'span 2' }}>
          <ColumnChart />
        </div>
        <DonutChart />
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))',
          gap: 16,
        }}
      >
        <LineChart />
        <StackedChart />
      </div>
      <div style={{ maxWidth: 560 }}>
        <HorizontalBars />
      </div>
    </div>
  );
}

const meta = {
  title: 'Foundations/Charts',
  component: ChartLanguage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ChartLanguage>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Column, donut, line + area, stacked and horizontal bars with sample data. */
export const Language: Story = {};
