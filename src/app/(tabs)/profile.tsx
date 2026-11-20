import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Share, View, useWindowDimensions } from 'react-native';
import { Card, ChevronIcon, Dot, PencilIcon, Screen, SectionLabel, SwitchRow, Txt } from '@/components/ui';
import { add, daysText, K, MOODS, P, T0 } from '@/lib/date';
import { best, isDone, isDue } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, hue } from '@/lib/theme';
import { useToast } from '@/lib/toast';
import type { Data } from '@/lib/types';

function buildCsv(data: Data) {
  const rows = ['tarih,aliskanlik,durum,ruh_hali'];
  const t = T0();
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  for (let d = P(data.created); d <= t; d = add(d, 1)) {
    const k = K(d);
    const mood = data.mood[k] ? MOODS[data.mood[k] - 1] : '';
    data.habits.forEach((h) => {
      if (!isDue(h, d)) return;
      rows.push([k, q(h.name), isDone(data, h.id, k) ? 'yapildi' : 'yapilmadi', mood].join(','));
    });
  }
  return rows.join('\n');
}

function ActionRow({ label, onPress, color = C.ink, last }: { label: string; onPress: () => void; color?: string; last?: boolean }) {
  return (
    <Pressable onPress={onPress} style={{ paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.lineSoft }}>
      <Txt w="m" color={color}>
        {label}
      </Txt>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const { data, togglePref, replayOnboarding, loadSample, resetAll } = useStore();
  const router = useRouter();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const [confirm, setConfirm] = useState<null | 'sample' | 'reset'>(null);

  // Sekmeden çıkınca onay durumunu sıfırla
  useFocusEffect(useCallback(() => () => setConfirm(null), []));

  const t = T0();
  const activeDays = Math.round((t.getTime() - P(data.created).getTime()) / 864e5) + 1;
  const totalAll = Object.values(data.log).reduce((a, ids) => a + ids.filter((id) => data.habits.some((h) => h.id === id)).length, 0);
  const bestAll = Math.max(0, ...data.habits.map((h) => best(data, h)));
  const initial = (data.name.trim()[0] ?? '?').toLocaleUpperCase('tr-TR');
  const statW = (width - 44 - 16) / 3;

  const exportCsv = async () => {
    try {
      await Share.share({ title: 'takipteyim.csv', message: buildCsv(data) });
    } catch {
      toast('Dışa aktarma başarısız oldu');
    }
  };

  return (
    <Screen>
      {/* Kimlik */}
      <Pressable onPress={() => router.push('/edit-name')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
          <Txt w="s" size={22} color={C.white}>
            {initial}
          </Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt w="s" size={22} style={{ letterSpacing: -0.4 }} numberOfLines={1}>
            {data.name || 'İsmini ekle'}
          </Txt>
          <Txt size={13} color={C.muted} style={{ marginTop: 2 }}>
            {activeDays} gündür takipte
          </Txt>
        </View>
        <View style={{ height: 34, paddingHorizontal: 12, borderRadius: 17, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <PencilIcon size={13} />
          <Txt size={13}>Düzenle</Txt>
        </View>
      </Pressable>

      <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
        {[
          { v: data.habits.length, l: 'Alışkanlık' },
          { v: totalAll, l: 'Tamamlama' },
          { v: bestAll, l: 'Rekor seri' },
        ].map((s) => (
          <Card key={s.l} style={{ width: statW, padding: 14, borderRadius: 18 }}>
            <Txt w="s" size={20} style={{ fontVariant: ['tabular-nums'] }}>
              {s.v}
            </Txt>
            <Txt size={12} color={C.muted} style={{ marginTop: 2 }}>
              {s.l}
            </Txt>
          </Card>
        ))}
      </View>

      <SectionLabel>Alışkanlıklar</SectionLabel>
      <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        {data.habits.map((h) => (
          <Pressable
            key={h.id}
            onPress={() => router.push(`/habit/${h.id}`)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.lineSoft }}
          >
            <Dot color={hue(h.hue)} />
            <View style={{ flex: 1 }}>
              <Txt w="m">{h.name}</Txt>
              <Txt size={12.5} color={C.muted} style={{ marginTop: 1 }}>
                {daysText(h.days) + (h.remOn ? ' · ' + h.time : '')}
              </Txt>
            </View>
            <ChevronIcon />
          </Pressable>
        ))}
        <Pressable onPress={() => router.push('/habit-form')} style={{ paddingVertical: 14 }}>
          <Txt w="m" color={C.link}>
            + Yeni alışkanlık
          </Txt>
        </Pressable>
      </Card>

      <SectionLabel>Tercihler</SectionLabel>
      <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        <SwitchRow label="Hatırlatıcılar" sub="Alışkanlık saatinde bildirim" on={data.prefs.remind} onPress={() => togglePref('remind')} last={false} />
        <SwitchRow label="Haftalık özet" sub="Pazar akşamı kısa rapor" on={data.prefs.weekly} onPress={() => togglePref('weekly')} />
      </Card>

      <SectionLabel>Uygulama</SectionLabel>
      <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        <ActionRow label="Tanıtımı yeniden göster" onPress={replayOnboarding} />
        <ActionRow label="Verileri dışa aktar (CSV)" onPress={exportCsv} />
        <ActionRow
          label={confirm === 'sample' ? 'Mevcut veriler silinecek. Tekrar dokun' : 'Örnek verileri yükle'}
          onPress={() => {
            if (confirm !== 'sample') return setConfirm('sample');
            setConfirm(null);
            loadSample();
          }}
        />
        <ActionRow
          last
          color={C.danger}
          label={confirm === 'reset' ? 'Emin misin? Tekrar dokun' : 'Tüm verileri sil'}
          onPress={() => {
            if (confirm !== 'reset') return setConfirm('reset');
            setConfirm(null);
            resetAll();
          }}
        />
      </Card>
      <Txt size={12} color={C.subtle} style={{ textAlign: 'center', marginTop: 22 }}>
        Sürüm 1.0
      </Txt>
    </Screen>
  );
}
