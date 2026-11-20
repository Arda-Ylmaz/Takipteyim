export const DS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
export const DL = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const MS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const MOODS = ['Zor', 'Durgun', 'İdare', 'İyi', 'Harika'];
export const ALL = [0, 1, 2, 3, 4, 5, 6];
export const WD = [1, 2, 3, 4, 5];
export const MONFIRST = [1, 2, 3, 4, 5, 6, 0];
export const TIMES = ['07:00', '09:00', '12:30', '18:00', '21:30'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Tarihi YYYY-AA-GG anahtarına çevirir (yerel saat). */
export const K = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const add = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** YYYY-AA-GG anahtarını tarihe çevirir. */
export const P = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** Bugünün gece yarısı. */
export const T0 = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Haftanın pazartesisi. */
export const mondayOf = (d: Date) => add(d, -((d.getDay() + 6) % 7));

export const sameArr = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

export const lower = (s: string) => s.toLocaleLowerCase('tr-TR');

export function daysText(days: number[]) {
  const s = [...days].sort();
  if (s.length === 7) return 'Her gün';
  if (sameArr(s, WD)) return 'Hafta içi';
  if (sameArr(s, [0, 6])) return 'Hafta sonu';
  return MONFIRST.filter((x) => days.includes(x)).map((x) => DS[x]).join(', ');
}

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
