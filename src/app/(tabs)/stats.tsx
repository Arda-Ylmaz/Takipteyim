import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Card, ChevronIcon, Dot, ProgressBar, Screen, SectionLabel, Segmented, Title, Txt } from '@/components/ui';
import { add, ALL, DL, DS, K, MONFIRST, MOODS, MS, P, range, T0 } from '@/lib/date';
import { dayStats, hRate, isDone, isDue, streak } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { accentA, C, hue } from '@/lib/theme';
import type { Data } from '@/lib/types';

type Range = 'w' | 'm' | 'q';

function agg(data: Data, from: Date, to: Date) {
  let due = 0;
  let dn = 0;
  let perfect = 0;
  for (let d = new Date(from); d <= to; d = add(d, 1)) {
    const x = dayStats(data, d);
    due += x.due;
    dn += x.dn;
    if (x.due && x.dn === x.due) perfect++;
  }
  return { due, dn, perfect };
}

const fmt1 = (n: number) => n.toFixed(1).replace('.', ',');

export default function StatsScreen() {
  const { data } = useStore();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const t = T0();
  const tk = K(t);
  const [rng, setRng] = useState<Range>('w');
  const [calM, setCalM] = useState(tk.slice(0, 7));
  const [calSel, setCalSel] = useState(tk);

  // — Tamamlama oranı ve çubuklar —
  const n = { w: 7, m: 30, q: 90 }[rng];
  const from = add(t, -(n - 1));
  const cur = agg(data, from, t);
  const prev = agg(data, add(t, -(2 * n - 1)), add(t, -n));
  const sRate = cur.due ? Math.round((cur.dn / cur.due) * 100) : 0;
  const pRate = prev.due ? Math.round((prev.dn / prev.due) * 100) : 0;
  const delta = sRate - pRate;
  const ratio = (a: Date, b: Date) => {
    const x = agg(data, a, b);
    return x.due ? x.dn / x.due : -1;
  };
  let raw: { r: number; label: string }[] = [];
  if (rng === 'q') {
    let pm = -1;
    for (let i = 12; i >= 0; i--) {
      const e = add(t, -i * 7);
      const m = e.getMonth();
      raw.push({ r: ratio(add(e, -6), e), label: m !== pm ? MS[m].slice(0, 3) : '' });
      pm = m;
    }
  } else {
    for (let i = n - 1; i >= 0; i--) {
      const d = add(t, -i);
      raw.push({ r: ratio(d, d), label: rng === 'w' ? DS[d.getDay()] : (n - 1 - i) % 7 === 0 ? String(d.getDate()) : '' });
    }
  }
  const radius = { w: 6, m: 2, q: 4 }[rng];
  const barGap = { w: 10, m: 3, q: 6 }[rng];
  const bars = raw.map((b, i) => ({
    label: b.label,
    h: b.r < 0 ? 4 : Math.max(4, Math.round(b.r * 112)),
    bg: b.r < 0 ? C.ringBg : i === raw.length - 1 ? C.ink : accentA(0.45 + 0.55 * b.r),
  }));

  let bestS = 0;
  let bestN = '';
  data.habits.forEach((h) => {
    const v = streak(data, h);
    if (v > bestS) {
      bestS = v;
      bestN = h.name;
    }
  });
  const metrics = [
    { v: String(cur.dn), l: 'Toplam tamamlama' },
    { v: String(cur.perfect), l: 'Kusursuz gün' },
    { v: `${bestS} gün`, l: 'Aktif en uzun seri' + (bestN ? ' · ' + bestN : '') },
    { v: fmt1(cur.dn / n), l: 'Günlük ortalama' },
  ];

  // — İçgörü —
  const wd = ALL.map(() => ({ due: 0, dn: 0 }));
  const hi = { due: 0, dn: 0 };
  const lo = { due: 0, dn: 0 };
  let moodDays = 0;
  for (let i = 0; i < 90; i++) {
    const d = add(t, -i);
    const x = dayStats(data, d);
    const mv = data.mood[K(d)];
    wd[d.getDay()].due += x.due;
    wd[d.getDay()].dn += x.dn;
    if (mv) moodDays++;
    if (mv >= 4) {
      hi.due += x.due;
      hi.dn += x.dn;
    } else if (mv && mv <= 2) {
      lo.due += x.due;
      lo.dn += x.dn;
    }
  }
  const wr = wd.map((x) => (x.due ? x.dn / x.due : 0));
  const totalDue = wd.reduce((a, b) => a + b.due, 0);
  const bi = wr.indexOf(Math.max(...wr));
  const pct = (x: { due: number; dn: number }) => (x.due ? Math.round((x.dn / x.due) * 100) : 0);
  const insight =
    totalDue < 7
      ? 'Birkaç gün takip ettikten sonra burada sana özel bulgular göreceksin.'
      : moodDays >= 5 && hi.due && lo.due
        ? `Kendini iyi hissettiğin günlerde alışkanlıklarının %${pct(hi)}’ini, zor günlerde %${pct(lo)}’ini tamamlıyorsun. En güçlü günün ${DL[bi]}.`
        : `En istikrarlı günün ${DL[bi]}: son 90 günde ortalama %${Math.round(wr[bi] * 100)} tamamlama.`;

  // — Takvim —
  const [cy, cmo] = calM.split('-').map(Number);
  const first = new Date(cy, cmo - 1, 1);
  const off = (first.getDay() + 6) % 7;
  const dim = new Date(cy, cmo, 0).getDate();
  const cellW = (width - 44 - 6 * 5) / 7;
  let mDue = 0;
  let mDn = 0;
  let mPerf = 0;
  const cells = range(dim).map((i) => {
    const d = new Date(cy, cmo - 1, i + 1);
    const k = K(d);
    const fut = k > tk;
    const x = dayStats(data, d);
    const r = x.due ? x.dn / x.due : 0;
    if (!fut) {
      mDue += x.due;
      mDn += x.dn;
      if (x.due && x.dn === x.due) mPerf++;
    }
    const bg = fut || k < data.created ? 'transparent' : x.due === 0 ? C.lineSoft : r === 0 ? C.empty : accentA(0.2 + 0.8 * r);
    return { k, num: i + 1, fut, bg, fg: fut ? C.chev : r > 0.55 ? C.white : C.ink, today: k === tk };
  });
  const nowM = tk.slice(0, 7);
  const minM = data.created.slice(0, 7);
  const shiftM = (dir: number) => {
    const m = K(new Date(cy, cmo - 1 + dir, 1)).slice(0, 7);
    if (m > nowM || m < minM) return;
    setCalM(m);
  };
  const cd = P(calSel);
  const cm = data.mood[calSel];
  const calRows = data.habits
    .filter((h) => isDue(h, cd))
    .map((h) => {
      const x = isDone(data, h.id, calSel);
      return { id: h.id, name: h.name, color: hue(h.hue), done: x, state: x ? 'Tamamlandı' : calSel === tk ? 'Bekliyor' : 'Yapılmadı' };
    });

  // — Alışkanlık bazında & ruh hali —
  const perHabit = data.habits.map((h) => ({ h, r: hRate(data, h, from, t) })).sort((a, b) => b.r - a.r);
  const mvs: number[] = [];
  for (let i = 0; i < n; i++) {
    const v = data.mood[K(add(t, -i))];
    if (v) mvs.push(v);
  }
  const avg = mvs.length ? mvs.reduce((a, b) => a + b, 0) / mvs.length : 0;
  const cnt = [1, 2, 3, 4, 5].map((v) => mvs.filter((x) => x === v).length);
  const mx = Math.max(1, ...cnt);

  return (
    <Screen>
      <Title>İstatistik</Title>
      <View style={{ marginTop: 18 }}>
        <Segmented<Range>
          options={[
            ['w', 'Hafta'],
            ['m', 'Ay'],
            ['q', '3 Ay'],
          ]}
          value={rng}
          onChange={setRng}
        />
      </View>

      <Card style={{ padding: 20, paddingBottom: 16, marginTop: 12 }}>
        <Txt size={13} color={C.muted}>
          Tamamlama oranı
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginTop: 2 }}>
          <Txt w="s" size={44} style={{ letterSpacing: -1.3, fontVariant: ['tabular-nums'] }}>
            %{sRate}
          </Txt>
          <Txt w="m" size={12.5} color={delta >= 0 ? C.positive : C.danger}>
            {(delta >= 0 ? '+' : '') + delta} puan, önceki döneme göre
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 112, gap: barGap, marginTop: 16 }}>
          {bars.map((b, i) => (
            <View key={i} style={{ flex: 1, height: b.h, backgroundColor: b.bg, borderRadius: radius }} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: barGap, marginTop: 8 }}>
          {bars.map((b, i) => (
            <View key={i} style={{ flex: 1, alignItems: rng === 'w' ? 'center' : 'flex-start' }}>
              <Txt size={10.5} color={C.faint} numberOfLines={1} style={{ width: rng === 'w' ? undefined : 36 }}>
                {b.label}
              </Txt>
            </View>
          ))}
        </View>
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {metrics.map((m) => (
          <Card key={m.l} style={{ width: (width - 44 - 8) / 2, paddingVertical: 15, paddingHorizontal: 16 }}>
            <Txt w="s" size={22} style={{ letterSpacing: -0.4, fontVariant: ['tabular-nums'] }}>
              {m.v}
            </Txt>
            <Txt size={12.5} color={C.muted} style={{ marginTop: 3 }}>
              {m.l}
            </Txt>
          </Card>
        ))}
      </View>

      <View style={{ backgroundColor: C.ink, borderRadius: 18, padding: 16, marginTop: 8 }}>
        <Txt w="m" size={11} color="#E8B49A" style={{ letterSpacing: 0.8, textTransform: 'uppercase' }}>
          Fark ettik ki
        </Txt>
        <Txt size={14.5} color={C.white} style={{ lineHeight: 21, marginTop: 6 }}>
          {insight}
        </Txt>
      </View>

      {/* Takvim */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 30 }}>
        <Txt w="s" size={20}>
          {MS[cmo - 1]} {cy}
        </Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={() => shiftM(-1)}
            accessibilityLabel="Önceki ay"
            style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', opacity: calM <= minM ? 0.3 : 1 }}
          >
            <ChevronIcon dir="left" color={C.ink} />
          </Pressable>
          <Pressable
            onPress={() => shiftM(1)}
            accessibilityLabel="Sonraki ay"
            style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', opacity: calM >= nowM ? 0.3 : 1 }}
          >
            <ChevronIcon color={C.ink} />
          </Pressable>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 5, marginTop: 14 }}>
        {MONFIRST.map((x) => (
          <Txt key={x} w="m" size={11} color={C.faint} style={{ width: cellW, textAlign: 'center' }}>
            {DS[x]}
          </Txt>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
        {range(off).map((i) => (
          <View key={'o' + i} style={{ width: cellW, height: cellW }} />
        ))}
        {cells.map((c) => (
          <Pressable
            key={c.k}
            disabled={c.fut}
            onPress={() => setCalSel(c.k)}
            style={{
              width: cellW,
              height: cellW,
              borderRadius: 12,
              backgroundColor: c.bg,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: c.k === calSel ? 2 : 0,
              borderColor: C.ink,
            }}
          >
            <Txt w={c.today ? 'b' : 'm'} size={14} color={c.fg} style={{ fontVariant: ['tabular-nums'] }}>
              {c.num}
            </Txt>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
        <Txt size={12} color={C.muted}>
          {mDue ? `%${Math.round((mDn / mDue) * 100)} · ${mPerf} kusursuz gün` : 'Veri yok'}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Txt size={12} color={C.muted}>
            Az
          </Txt>
          {[C.empty, accentA(0.35), accentA(0.65), C.accent].map((bg) => (
            <View key={bg} style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: bg }} />
          ))}
          <Txt size={12} color={C.muted}>
            Çok
          </Txt>
        </View>
      </View>

      <Card style={{ padding: 18, marginTop: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
          <Txt w="s" size={17}>{`${cd.getDate()} ${MS[cd.getMonth()]}, ${DL[cd.getDay()]}`}</Txt>
          <Txt size={12.5} color={C.muted}>
            {cm ? 'Ruh hali: ' + MOODS[cm - 1] : 'Ruh hali girilmedi'}
          </Txt>
        </View>
        <View style={{ gap: 10, marginTop: 14 }}>
          {calRows.map((r) => (
            <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: r.color, backgroundColor: r.done ? r.color : 'transparent' }} />
              <Txt size={14} style={{ flex: 1 }}>
                {r.name}
              </Txt>
              <Txt size={12.5} color={C.muted}>
                {r.state}
              </Txt>
            </View>
          ))}
          {calRows.length === 0 && (
            <Txt size={13.5} color={C.muted}>
              Planlı alışkanlık yok.
            </Txt>
          )}
        </View>
        <Pressable
          onPress={() => router.navigate({ pathname: '/', params: { day: calSel } })}
          style={({ pressed }) => ({
            height: 44,
            marginTop: 16,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: C.line,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? C.track : 'transparent',
          })}
        >
          <Txt w="m" size={14}>
            Bu günü düzenle
          </Txt>
        </Pressable>
      </Card>

      {/* Alışkanlık bazında */}
      {perHabit.length > 0 && (
        <>
          <SectionLabel>Alışkanlık bazında</SectionLabel>
          <Card style={{ paddingHorizontal: 18, paddingVertical: 6 }}>
            {perHabit.map(({ h, r }, i) => (
              <Pressable
                key={h.id}
                onPress={() => router.push(`/habit/${h.id}`)}
                style={{ paddingVertical: 13, borderBottomWidth: i < perHabit.length - 1 ? 1 : 0, borderBottomColor: C.lineSoft }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Dot color={hue(h.hue)} size={7} />
                    <Txt size={14.5}>{h.name}</Txt>
                  </View>
                  <Txt size={14.5} color={C.muted} style={{ fontVariant: ['tabular-nums'] }}>
                    %{r}
                  </Txt>
                </View>
                <View style={{ marginTop: 9 }}>
                  <ProgressBar pct={r} color={hue(h.hue)} height={4} />
                </View>
              </Pressable>
            ))}
          </Card>
        </>
      )}

      {/* Ruh hali */}
      <SectionLabel>Ruh hali</SectionLabel>
      <Card style={{ padding: 18, paddingBottom: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Txt w="s" size={20}>
            {mvs.length ? `${MOODS[Math.round(avg) - 1]} · ${fmt1(avg)}` : 'Henüz kayıt yok'}
          </Txt>
          <Txt size={12.5} color={C.muted}>
            ortalama
          </Txt>
        </View>
        <View style={{ gap: 8, marginTop: 14 }}>
          {MOODS.map((l, i) => ({ l, i }))
            .reverse()
            .map(({ l, i }) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Txt size={12.5} color={C.muted} style={{ width: 56 }}>
                  {l}
                </Txt>
                <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: C.rest, overflow: 'hidden' }}>
                  <View style={{ height: '100%', width: `${Math.round((cnt[i] / mx) * 100)}%`, backgroundColor: accentA(0.3 + i * 0.17), borderRadius: 4 }} />
                </View>
                <Txt size={12.5} color={C.muted} style={{ width: 24, textAlign: 'right', fontVariant: ['tabular-nums'] }}>
                  {cnt[i]}
                </Txt>
              </View>
            ))}
        </View>
      </Card>
    </Screen>
  );
}
