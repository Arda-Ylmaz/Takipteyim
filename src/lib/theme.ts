/** Takip.dc tasarımından renkler (OKLCH değerleri sRGB'ye çevrildi). */
export const C = {
  bg: '#F7F5F1',
  card: '#FFFFFF',
  ink: '#1C1B19',
  muted: '#8A867F',
  faint: '#A39E96',
  subtle: '#B3ADA4',
  line: '#E2DDD5',
  lineSoft: '#F0ECE6',
  track: '#EDE9E3',
  empty: '#EAE5DE',
  rest: '#F2EFEA',
  heatOff: '#E4DFD7',
  ringBg: '#EFEBE5',
  chev: '#C4BFB7',
  disabled: '#CFC9C0',
  future: '#BDB8B0',
  switchOff: '#D8D2C9',
  accent: '#c7734b',
  link: '#aa5830',
  danger: '#b94739',
  positive: '#317a45',
  white: '#FFFFFF',
};

export const HUES = [45, 150, 250, 320, 95];

const HEX: Record<number, string> = {
  45: '#c7734b',
  150: '#50a064',
  250: '#4e90d2',
  320: '#ac73b9',
  95: '#a38b23',
};

/** Alışkanlık rengi; `a` verilirse saydamlıklı. */
export function hue(h: number, a?: number) {
  const hex = HEX[h] ?? HEX[45];
  if (a == null) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

export const accentA = (a: number) => hue(45, a);

export const F = {
  r: 'Geist_400Regular',
  m: 'Geist_500Medium',
  s: 'Geist_600SemiBold',
  b: 'Geist_700Bold',
} as const;

export type Weight = keyof typeof F;
