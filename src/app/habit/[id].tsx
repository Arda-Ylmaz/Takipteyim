import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, ChevronIcon, PillButton, PrimaryButton, SwitchRow, Txt } from '@/components/ui';
import { add, daysText, K, mondayOf, range, T0 } from '@/lib/date';
import { best, hRate, isDone, isDue, streak } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, hue } from '@/lib/theme';

export default function HabitDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, toggle, toggleReminder, removeHabit } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const h = data.habits.find((x) => x.id === id);
  // Silme sonrası geri dönüş animasyonu sırasında boş ekran göster
  if (!h) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  const t = T0();
  const tk = K(t);
  const st = streak(data, h);
  const bst = best(data, h);
  const cheer =
    st === 0
      ? 'Bugün yeni bir seri başlatmak için güzel bir gün.'
      : st >= bst && st > 2
        ? `Rekor serindesin: ${st} gün! Bırakma.`
        : `${st} günlük serin var. Rekorun ${bst} gün, yaklaşıyorsun.`;

  // Son 16 hafta ısı haritası (sütun = hafta, satır = Pzt…Paz)
  const hs = add(mondayOf(t), -15 * 7);
  let total = 0;
  const weeks = range(16).map((w) =>
    range(7).map((r) => {
      const d = add(hs, w * 7 + r);
      const k = K(d);
      const fut = k > tk;
      const x = isDone(data, h.id, k);
      if (x && !fut) total++;
      return fut ? 'transparent' : k < h.since || !h.days.includes(d.getDay()) ? C.rest : x ? hue(h.hue) : C.heatOff;
    }),
  );
  const gap = 4;
  const cell = (width - 44 - 36 - gap * 15) / 16;

  const dueToday = isDue(h, t);
  const doneToday = isDone(data, h.id, tk);
  const statW = (width - 44 - 16) / 3;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 22, paddingBottom: insets.bottom + 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <PillButton label="Geri" icon={<ChevronIcon dir="left" color={C.ink} size={16} />} onPress={() => router.back()} />
        <PillButton label="Düzenle" onPress={() => router.push({ pathname: '/habit-form', params: { id: h.id } })} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24 }}>
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: hue(h.hue) }} />
        <Txt size={13} color={C.muted}>
          {[daysText(h.days), h.goal].filter(Boolean).join(' · ')}
        </Txt>
      </View>
      <Txt w="s" size={32} style={{ letterSpacing: -0.8, marginTop: 6 }}>
        {h.name}
      </Txt>
      <Txt size={14} color={C.muted} style={{ marginTop: 4 }}>
        {cheer}
      </Txt>

      <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
        {[
          { v: String(st), l: 'Mevcut seri' },
          { v: String(bst), l: 'En iyi seri' },
          { v: '%' + hRate(data, h, add(t, -29), t), l: 'Son 30 gün' },
        ].map((s) => (
          <Card key={s.l} style={{ width: statW, padding: 14, borderRadius: 18 }}>
            <Txt w="s" size={22} style={{ letterSpacing: -0.4, fontVariant: ['tabular-nums'] }}>
              {s.v}
            </Txt>
            <Txt size={12} color={C.muted} style={{ marginTop: 2 }}>
              {s.l}
            </Txt>
          </Card>
        ))}
      </View>

      <Card style={{ padding: 18, marginTop: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt size={13} color={C.muted}>
            Son 16 hafta
          </Txt>
          <Txt size={13} color={C.muted}>
            {total} kez
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', gap, marginTop: 14 }}>
          {weeks.map((col, w) => (
            <View key={w} style={{ gap }}>
              {col.map((bg, r) => (
                <View key={r} style={{ width: cell, height: cell, borderRadius: 3, backgroundColor: bg }} />
              ))}
            </View>
          ))}
        </View>
      </Card>

      <PrimaryButton
        style={{ marginTop: 12 }}
        label={!dueToday ? 'Bugün planlı değil' : doneToday ? 'Bugün tamamlandı ✓' : 'Bugün için işaretle'}
        bg={!dueToday ? C.empty : doneToday ? hue(h.hue) : C.ink}
        color={!dueToday ? C.muted : C.white}
        onPress={() => dueToday && toggle(h.id, tk)}
      />

      <Card style={{ paddingHorizontal: 16, paddingVertical: 1, marginTop: 12, borderRadius: 18 }}>
        <SwitchRow
          label="Hatırlatıcı"
          sub={h.remOn ? `${daysText(h.days)}, saat ${h.time}` : 'Kapalı'}
          on={h.remOn}
          onPress={() => toggleReminder(h.id)}
        />
      </Card>

      <Pressable
        onPress={() => {
          router.back();
          removeHabit(h.id);
        }}
        style={{ height: 48, marginTop: 20, alignItems: 'center', justifyContent: 'center' }}
      >
        <Txt w="m" size={14.5} color={C.danger}>
          Alışkanlığı sil
        </Txt>
      </Pressable>
    </ScrollView>
  );
}
