import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Sheet, useCloseSheet } from '@/components/sheet';
import { Card, Chip, ErrorText, FieldLabel, Input, PrimaryButton, Segmented, SwitchRow } from '@/components/ui';
import { ALL, DS, lower, MONFIRST, sameArr, TIMES, WD } from '@/lib/date';
import { useStore } from '@/lib/store';
import { C, hue, HUES } from '@/lib/theme';

type Freq = 'daily' | 'weekdays' | 'custom';

export default function HabitForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, saveHabit } = useStore();
  const close = useCloseSheet();
  const editing = id ? data.habits.find((h) => h.id === id) : undefined;

  const [name, setName] = useState(editing?.name ?? '');
  const [goal, setGoal] = useState(editing?.goal ?? '');
  const [hueV, setHue] = useState(editing?.hue ?? HUES[data.habits.length % HUES.length]);
  const [freq, setFreq] = useState<Freq>(() => {
    if (!editing) return 'daily';
    const s = [...editing.days].sort();
    return s.length === 7 ? 'daily' : sameArr(s, WD) ? 'weekdays' : 'custom';
  });
  const [days, setDays] = useState<number[]>(editing ? [...editing.days] : [1, 3, 5]);
  const [remOn, setRemOn] = useState(editing?.remOn ?? false);
  const [time, setTime] = useState(editing?.time ?? '09:00');
  const [touched, setTouched] = useState(false);

  const n = name.trim();
  const nameErr =
    n.length < 2
      ? 'En az 2 karakter gir'
      : data.habits.some((h) => h.id !== editing?.id && lower(h.name) === lower(n))
        ? 'Bu isimde bir alışkanlığın zaten var'
        : '';
  const daysErr = freq === 'custom' && days.length === 0;
  const valid = !nameErr && !daysErr;

  const save = () => {
    if (!valid) return setTouched(true);
    const d = freq === 'daily' ? ALL : freq === 'weekdays' ? WD : [...days].sort();
    saveHabit({ name: n, goal: goal.trim(), hue: hueV, days: d, remOn, time }, editing?.id);
    close();
  };

  return (
    <Sheet title={editing ? 'Alışkanlığı düzenle' : 'Yeni alışkanlık'}>
      <FieldLabel>Ad</FieldLabel>
      <Input
        value={name}
        onChangeText={setName}
        onBlur={() => name && setTouched(true)}
        placeholder="örn. Kitap oku"
        maxLength={28}
        error={touched && !!nameErr}
        autoFocus={!editing}
        returnKeyType="next"
      />
      {touched && !!nameErr && <ErrorText>{nameErr}</ErrorText>}

      <FieldLabel optional>Hedef</FieldLabel>
      <Input value={goal} onChangeText={setGoal} placeholder="örn. 20 sayfa" maxLength={24} />

      <FieldLabel>Renk</FieldLabel>
      <View style={{ flexDirection: 'row', gap: 14, paddingLeft: 4 }}>
        {HUES.map((hu) => (
          <Pressable
            key={hu}
            onPress={() => setHue(hu)}
            accessibilityLabel="Renk"
            accessibilityState={{ selected: hu === hueV }}
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              borderWidth: 2,
              borderColor: hu === hueV ? hue(hu) : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: hue(hu) }} />
          </Pressable>
        ))}
      </View>

      <FieldLabel>Sıklık</FieldLabel>
      <Segmented<Freq>
        options={[
          ['daily', 'Her gün'],
          ['weekdays', 'Hafta içi'],
          ['custom', 'Günleri seç'],
        ]}
        value={freq}
        onChange={setFreq}
      />
      {freq === 'custom' && (
        <>
          <View style={{ flexDirection: 'row', gap: 5, marginTop: 8 }}>
            {MONFIRST.map((dn) => {
              const on = days.includes(dn);
              return (
                <Chip
                  key={dn}
                  label={DS[dn]}
                  on={on}
                  style={{ flex: 1, paddingHorizontal: 0, height: 38, borderRadius: 11 }}
                  onPress={() => setDays(on ? days.filter((x) => x !== dn) : [...days, dn])}
                />
              );
            })}
          </View>
          {touched && daysErr && <ErrorText>En az bir gün seç</ErrorText>}
        </>
      )}

      <Card style={{ paddingHorizontal: 14, marginTop: 18, borderRadius: 16 }}>
        <SwitchRow label="Hatırlatıcı" on={remOn} onPress={() => setRemOn(!remOn)} />
      </Card>
      {remOn && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {TIMES.map((tm) => (
            <Chip key={tm} label={tm} on={time === tm} onPress={() => setTime(tm)} />
          ))}
        </View>
      )}

      <PrimaryButton style={{ marginTop: 22 }} label={editing ? 'Kaydet' : 'Ekle'} enabled={valid} onPress={save} />
    </Sheet>
  );
}
