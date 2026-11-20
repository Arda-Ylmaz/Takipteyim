import { add, K, lower, MS, P, T0 } from './date';
import type { Data, Goal, Habit } from './types';

export const isDone = (d: Data, id: string, k: string) => (d.log[k] ?? []).includes(id);

export const isDue = (h: Habit, day: Date) => h.days.includes(day.getDay()) && K(day) >= h.since;

/** Mevcut seri: bugün henüz yapılmadıysa seriyi bozmaz. */
export function streak(d: Data, h: Habit) {
  const tk = K(T0());
  let day = T0();
  let n = 0;
  for (let i = 0; i < 1000; i++) {
    const k = K(day);
    if (k < h.since) break;
    if (h.days.includes(day.getDay())) {
      if (isDone(d, h.id, k)) n++;
      else if (k !== tk) break;
    }
    day = add(day, -1);
  }
  return n;
}

export function best(d: Data, h: Habit) {
  const t = T0();
  const tk = K(t);
  let day = P(h.since);
  let run = 0;
  let b = 0;
  while (day <= t) {
    if (h.days.includes(day.getDay())) {
      if (isDone(d, h.id, K(day))) {
        run++;
        b = Math.max(b, run);
      } else if (K(day) !== tk) run = 0;
    }
    day = add(day, 1);
  }
  return b;
}

/** Tarih aralığındaki tamamlama yüzdesi (bugün yapılmadıysa sayılmaz). */
export function hRate(d: Data, h: Habit, from: Date, to: Date) {
  const tk = K(T0());
  let due = 0;
  let dn = 0;
  for (let day = new Date(from); day <= to; day = add(day, 1)) {
    if (!isDue(h, day)) continue;
    const k = K(day);
    const x = isDone(d, h.id, k);
    if (k === tk && !x) continue;
    due++;
    if (x) dn++;
  }
  return due ? Math.round((dn / due) * 100) : 0;
}

export function dayStats(d: Data, day: Date) {
  const k = K(day);
  const tk = K(T0());
  let due = 0;
  let dn = 0;
  d.habits.forEach((h) => {
    if (!isDue(h, day)) return;
    const x = isDone(d, h.id, k);
    if (k === tk && !x) return;
    due++;
    if (x) dn++;
  });
  return { due, dn };
}

export type GoalInfo = { title: string; kicker: string; val: number; sub: string; hue: number | null };

export function goalInfo(d: Data, g: Goal): GoalInfo | null {
  const t = T0();
  if (g.type === 'manual') {
    const v = g.value || 0;
    return {
      title: g.title,
      kicker: 'Kişisel hedef',
      val: v,
      hue: null,
      sub: v >= g.target ? 'Hedefe ulaştın, tebrikler!' : `${g.target - v} adım kaldı, bırakma!`,
    };
  }
  const h = d.habits.find((x) => x.id === g.habitId);
  if (!h) return null;
  if (g.type === 'month') {
    const m = K(t).slice(0, 7);
    let v = 0;
    Object.keys(d.log).forEach((k) => {
      if (k.startsWith(m) && d.log[k].includes(h.id)) v++;
    });
    const end = new Date(t.getFullYear(), t.getMonth() + 1, 0);
    const left = Math.round((end.getTime() - t.getTime()) / 864e5);
    return {
      title: g.title || `${MS[t.getMonth()]} ayında ${g.target} gün ${lower(h.name)}`,
      kicker: 'Aylık hedef · ' + h.name,
      val: v,
      hue: h.hue,
      sub: v >= g.target ? 'Hedefe ulaştın, harika!' : `${g.target - v} gün daha · ayın bitmesine ${left} gün`,
    };
  }
  const v = streak(d, h);
  return {
    title: g.title || `${g.target} günlük ${lower(h.name)} serisi`,
    kicker: 'Seri hedefi · ' + h.name,
    val: v,
    hue: h.hue,
    sub: v >= g.target ? 'Seri hedefine ulaştın!' : `Bozmazsan ${g.target - v} gün sonra tamam`,
  };
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

export function greeting(name: string) {
  const hr = new Date().getHours();
  const g = hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi günler' : 'İyi akşamlar';
  const f = firstName(name);
  return f ? `${g}, ${f}` : g;
}
