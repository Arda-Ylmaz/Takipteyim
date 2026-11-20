import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import {
  Card,
  CheckCircle,
  ChevronIcon,
  EmptyBox,
  LinkButton,
  PillButton,
  ProgressBar,
  RoundAdd,
  Screen,
  SectionLabel,
  Title,
  Txt,
} from '@/components/ui';
import { add, daysText, DL, DS, K, mondayOf, MOODS, MS, P, range, T0 } from '@/lib/date';
import { goalInfo, greeting, isDone, isDue, streak } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { accentA, C, hue } from '@/lib/theme';

export default function TodayScreen() {
  const { data, toggle, setMood } = useStore();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ day?: string }>();
  const t = T0();
  const tk = K(t);
  const [sel, setSel] = useState(tk);

  useEffect(() => {
    if (params.day && params.day <= tk) setSel(params.day);
  }, [params.day, tk]);

  const selD = P(sel);
  const isTodaySel = sel === tk;
  const mon = mondayOf(t);
  const selTitle = isTodaySel ? 'Bugün' : sel === K(add(t, -1)) ? 'Dün' : DL[selD.getDay()];
  const dateLine = `${selD.getDate()} ${MS[selD.getMonth()]}, ${DL[selD.getDay()]}`;

  const week = range(7).map((i) => {
    const d = add(mon, i);
    const k = K(d);
    const dueH = data.habits.filter((h) => isDue(h, d));
    const dn = dueH.filter((h) => isDone(data, h.id, k)).length;
    return { k, d, fut: k > tk, on: k === sel, full: dueH.length > 0 && dn === dueH.length, some: dn > 0 };
  });

  const dueSel = data.habits.filter((h) => isDue(h, selD));
  const doneCount = dueSel.filter((h) => isDone(data, h.id, sel)).length;
  const dueCount = dueSel.length;
  const left = dueCount - doneCount;
  const progressMsg =
    dueCount === 0
      ? 'Bugün dinlenme günü.'
      : left === 0
        ? isTodaySel
          ? 'Hepsi tamam! Bugün harikaydın.'
          : 'O gün hepsini tamamlamışsın!'
        : doneCount === 0
          ? isTodaySel
            ? 'Güne küçük bir adımla başla.'
            : 'O gün boş geçmiş, sorun değil.'
          : `${left} tane kaldı, iyi gidiyorsun!`;

  const cellW = (width - 44 - 8) / 2;
  const curMood = data.mood[sel];
  const goals = data.goals
    .map((g) => ({ g, i: goalInfo(data, g) }))
    .filter((x): x is { g: (typeof data.goals)[number]; i: NonNullable<ReturnType<typeof goalInfo>> } => !!x.i)
    .slice(0, 2);

  return (
    <Screen>
      {/* Başlık */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Txt size={13} color={C.muted}>
            {greeting(data.name)}
          </Txt>
          <Title>{selTitle}</Title>
          <Txt size={13} color={C.muted} style={{ marginTop: 2 }}>
            {dateLine}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 6 }}>
          {!isTodaySel && <PillButton label="Bugüne dön" onPress={() => setSel(tk)} />}
          <RoundAdd label="Yeni alışkanlık" onPress={() => router.push('/habit-form')} />
        </View>
      </View>

      {/* Hafta şeridi */}
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 20 }}>
        {week.map((w) => (
          <Pressable
            key={w.k}
            disabled={w.fut}
            onPress={() => setSel(w.k)}
            style={{
              flex: 1,
              borderRadius: 14,
              paddingVertical: 8,
              alignItems: 'center',
              gap: 3,
              backgroundColor: w.on ? C.ink : 'transparent',
            }}
          >
            <Txt w="m" size={11} color={w.on ? C.white : w.fut ? C.future : C.ink} style={{ opacity: 0.75 }}>
              {DS[w.d.getDay()]}
            </Txt>
            <Txt w="s" size={16} color={w.on ? C.white : w.fut ? C.future : C.ink} style={{ fontVariant: ['tabular-nums'] }}>
              {w.d.getDate()}
            </Txt>
            <View
              style={{
                width: 4,
                height: 4,
                borderRadius: 2,
                backgroundColor: w.full ? (w.on ? C.white : C.accent) : w.some ? (w.on ? 'rgba(255,255,255,.45)' : C.disabled) : 'transparent',
              }}
            />
          </Pressable>
        ))}
      </View>

      {/* İlerleme */}
      {dueCount > 0 && (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 20 }}>
            <Txt w="s" size={16} style={{ flex: 1 }}>
              {progressMsg}
            </Txt>
            <Txt w="s" size={14} style={{ fontVariant: ['tabular-nums'] }}>
              {doneCount}
              <Txt w="m" size={14} color={C.subtle}>
                {' '}
                / {dueCount}
              </Txt>
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 4, marginTop: 10 }}>
            {dueSel.map((h) => (
              <View key={h.id} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: isDone(data, h.id, sel) ? hue(h.hue) : C.heatOff }} />
            ))}
          </View>
        </>
      )}

      {/* Alışkanlık ızgarası */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18 }}>
        {dueSel.map((h) => {
          const dn = isDone(data, h.id, sel);
          const st = streak(data, h);
          const fg = dn ? C.white : C.ink;
          return (
            <Pressable
              key={h.id}
              onPress={() => toggle(h.id, sel)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: dn }}
              accessibilityLabel={h.name}
              style={({ pressed }) => ({
                width: cellW,
                minHeight: 128,
                padding: 14,
                borderRadius: 20,
                backgroundColor: dn ? hue(h.hue) : C.card,
                justifyContent: 'space-between',
                transform: [{ scale: pressed ? 0.98 : 1 }],
              })}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <CheckCircle done={dn} color={hue(h.hue)} size={26} onColor={dn} />
                <Pressable
                  hitSlop={12}
                  accessibilityLabel={`${h.name} detayı`}
                  onPress={() => router.push(`/habit/${h.id}`)}
                  style={{ padding: 2, marginRight: -4 }}
                >
                  <ChevronIcon color={dn ? 'rgba(255,255,255,.85)' : C.chev} size={20} />
                </Pressable>
              </View>
              <View>
                <Txt w="s" size={17} color={fg} style={{ lineHeight: 20 }}>
                  {h.name}
                </Txt>
                <Txt size={12} color={dn ? 'rgba(255,255,255,.85)' : C.muted} style={{ marginTop: 4 }}>
                  {(h.goal || daysText(h.days)) + ' · ' + (st > 0 ? `${st} gün seri` : 'Yeni başlangıç')}
                </Txt>
              </View>
            </Pressable>
          );
        })}
      </View>
      {data.habits.length === 0 ? (
        <EmptyBox>Henüz alışkanlık eklemedin. Sağ üstteki + ile ilk alışkanlığını ekle.</EmptyBox>
      ) : dueSel.length === 0 ? (
        <EmptyBox>Bugün planlı alışkanlık yok. Dinlenmek de ilerlemenin bir parçası.</EmptyBox>
      ) : null}

      {/* Ruh hali */}
      <SectionLabel>{isTodaySel ? 'Bugün nasıl hissediyorsun?' : 'O gün nasıldın?'}</SectionLabel>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {MOODS.map((label, i) => {
          const v = i + 1;
          const on = curMood === v;
          const size = 8 + i * 3;
          return (
            <Pressable
              key={label}
              onPress={() => setMood(sel, on ? undefined : v)}
              style={{ flex: 1, height: 72, borderRadius: 16, backgroundColor: on ? C.ink : C.card, alignItems: 'center', justifyContent: 'center', gap: 9 }}
            >
              <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: on ? C.white : accentA(0.25 + i * 0.18) }} />
              <Txt w="m" size={12} color={on ? C.white : C.ink}>
                {label}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      {/* Hedefler özeti */}
      {goals.length > 0 && (
        <>
          <SectionLabel right={<LinkButton label="Tümü ›" onPress={() => router.navigate('/goals')} />}>Hedeflerin</SectionLabel>
          <Card style={{ paddingHorizontal: 18, paddingVertical: 4 }}>
            {goals.map(({ g, i }, idx) => (
              <Pressable
                key={g.id}
                onPress={() => router.navigate('/goals')}
                style={{ paddingVertical: 13, borderBottomWidth: idx < goals.length - 1 ? 1 : 0, borderBottomColor: C.lineSoft }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                  <Txt w="m" size={14.5} style={{ flex: 1 }}>
                    {i.title}
                  </Txt>
                  <Txt size={14} color={C.muted} style={{ fontVariant: ['tabular-nums'] }}>
                    {i.val}/{g.target}
                  </Txt>
                </View>
                <View style={{ marginTop: 9 }}>
                  <ProgressBar pct={(i.val / g.target) * 100} color={i.hue != null ? hue(i.hue) : C.accent} height={5} />
                </View>
              </Pressable>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
