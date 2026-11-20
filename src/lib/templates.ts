import { add, ALL, K, T0, WD } from './date';
import type { Data, Habit } from './types';

/** Tanıtımda seçilebilen hazır alışkanlıklar. */
export const TPL = [
  { id: 'h1', name: 'Kitap oku', goal: '20 sayfa', hue: 45, days: ALL, p: 0.78 },
  { id: 'h2', name: 'Yürüyüş', goal: '30 dakika', hue: 150, days: ALL, p: 0.66 },
  { id: 'h3', name: 'Su iç', goal: '2 litre', hue: 250, days: ALL, p: 0.88 },
  { id: 'h4', name: 'Meditasyon', goal: '10 dakika', hue: 320, days: WD, p: 0.6 },
  { id: 'h5', name: 'İngilizce', goal: '1 ders', hue: 95, days: [1, 3, 5], p: 0.72 },
  { id: 'h6', name: 'Erken kalk', goal: '07:00’de', hue: 45, days: WD, p: 0.55 },
  { id: 'h7', name: 'Günlük yaz', goal: '3 satır', hue: 150, days: ALL, p: 0.5 },
  { id: 'h8', name: 'Şekersiz gün', goal: 'Tatlı yok', hue: 250, days: ALL, p: 0.45 },
];

export function emptyData(): Data {
  return {
    version: 1,
    name: '',
    habits: [],
    log: {},
    mood: {},
    created: K(T0()),
    prefs: { remind: true, weekly: true },
    goals: [],
    onboarded: false,
  };
}

/** Denemek için 140 günlük örnek geçmiş üretir. */
export function sampleData(name: string): Data {
  const t = T0();
  const c = K(add(t, -140));
  let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const log: Data['log'] = {};
  const mood: Data['mood'] = {};
  for (let i = 140; i >= 1; i--) {
    const d = add(t, -i);
    const k = K(d);
    const a: string[] = [];
    TPL.forEach((h) => {
      if (h.days.includes(d.getDay()) && r() < h.p + (i < 35 ? 0.08 : 0)) a.push(h.id);
    });
    const core = a.filter((x) => x < 'h6').length;
    log[k] = a;
    mood[k] = Math.max(1, Math.min(5, Math.round(1.1 + core * 0.62 + r() * 1.3)));
  }
  log[K(t)] = ['h3'];
  const habits: Habit[] = TPL.slice(0, 5).map((h) => ({
    id: h.id,
    name: h.name,
    goal: h.goal,
    hue: h.hue,
    days: h.days,
    remOn: ['h1', 'h3', 'h4'].includes(h.id),
    time: h.id === 'h4' ? '07:00' : h.id === 'h3' ? '09:00' : '21:30',
    since: c,
  }));
  return {
    version: 1,
    name,
    habits,
    log,
    mood,
    created: c,
    prefs: { remind: true, weekly: true },
    onboarded: true,
    goals: [
      { id: 'g1', type: 'month', habitId: 'h2', target: 20, title: '', value: 0 },
      { id: 'g2', type: 'manual', habitId: null, title: 'Yıl sonuna kadar 24 kitap', target: 24, value: 19 },
      { id: 'g3', type: 'streak', habitId: 'h3', target: 30, title: '', value: 0 },
    ],
  };
}
