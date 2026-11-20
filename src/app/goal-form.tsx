import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Sheet, useCloseSheet } from '@/components/sheet';
import { Chip, ErrorText, FieldLabel, Input, PrimaryButton, Segmented, Txt } from '@/components/ui';
import { lower, MS, T0 } from '@/lib/date';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';
import type { GoalType } from '@/lib/types';

const DEFAULT_TARGET: Record<GoalType, number> = { month: 20, streak: 30, manual: 10 };

export default function GoalForm() {
  const { data, addGoal } = useStore();
  const close = useCloseSheet();
  const [type, setType] = useState<GoalType>(data.habits.length ? 'month' : 'manual');
  const [habitId, setHabitId] = useState<string | null>(data.habits[0]?.id ?? null);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState(DEFAULT_TARGET[data.habits.length ? 'month' : 'manual']);
  const [touched, setTouched] = useState(false);

  const isManual = type === 'manual';
  const titleErr = isManual && title.trim().length < 3;
  const valid = isManual ? !titleErr : !!habitId;
  const h = data.habits.find((x) => x.id === habitId);
  const unit = type === 'month' ? 'gün / ay' : type === 'streak' ? 'gün seri' : 'adım';
  const preview = isManual
    ? `${title.trim() || 'Hedef adı'} · ${target}`
    : h
      ? type === 'month'
        ? `${MS[T0().getMonth()]} ayında ${target} gün ${lower(h.name)}`
        : `${target} günlük ${lower(h.name)} serisi`
      : 'Bir alışkanlık seç';
  const help =
    type === 'month'
      ? 'Bu ay bir alışkanlığı kaç gün yapacağını belirle.'
      : type === 'streak'
        ? 'Bir alışkanlıkta kesintisiz kaç güne ulaşmak istiyorsun?'
        : 'Alışkanlıktan bağımsız, elle ilerlettiğin bir hedef.';

  const save = () => {
    if (!valid) return setTouched(true);
    addGoal({ type, habitId: isManual ? null : habitId, title: isManual ? title.trim() : '', target });
    close();
  };

  const stepBtn = (label: string, onPress: () => void) => (
    <Pressable onPress={onPress} accessibilityLabel={label === '−' ? 'Azalt' : 'Artır'} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderLeftWidth: 1, borderLeftColor: C.line }}>
      <Txt w="m" size={22}>
        {label}
      </Txt>
    </Pressable>
  );

  return (
    <Sheet title="Yeni hedef">
      <FieldLabel>Hedef türü</FieldLabel>
      <Segmented<GoalType>
        options={[
          ['month', 'Aylık'],
          ['streak', 'Seri'],
          ['manual', 'Kişisel'],
        ]}
        value={type}
        onChange={(v) => {
          setType(v);
          setTarget(DEFAULT_TARGET[v]);
        }}
      />
      <Txt size={12.5} color={C.muted} style={{ marginTop: 8, marginLeft: 2 }}>
        {help}
      </Txt>

      {!isManual && (
        <>
          <FieldLabel>Alışkanlık</FieldLabel>
          {data.habits.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {data.habits.map((x) => (
                <Chip key={x.id} label={x.name} on={habitId === x.id} onPress={() => setHabitId(x.id)} />
              ))}
            </View>
          ) : (
            <ErrorText>Önce bir alışkanlık ekle ya da “Kişisel” hedef seç.</ErrorText>
          )}
        </>
      )}

      {isManual && (
        <>
          <FieldLabel>Hedef adı</FieldLabel>
          <Input value={title} onChangeText={setTitle} placeholder="örn. Yıl sonuna kadar 24 kitap" maxLength={40} error={touched && titleErr} />
          {touched && titleErr && <ErrorText>En az 3 karakter gir</ErrorText>}
        </>
      )}

      <FieldLabel>Hedef sayı</FieldLabel>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: C.line, borderRadius: 14, backgroundColor: C.white, paddingLeft: 14, overflow: 'hidden' }}>
        <Txt w="s" size={26} style={{ fontVariant: ['tabular-nums'] }}>
          {target}{' '}
          <Txt w="m" size={14} color={C.muted}>
            {unit}
          </Txt>
        </Txt>
        <View style={{ flexDirection: 'row' }}>
          {stepBtn('−', () => setTarget(Math.max(1, target - 1)))}
          {stepBtn('+', () => setTarget(Math.min(365, target + 1)))}
        </View>
      </View>
      <Txt size={12.5} color={C.muted} style={{ marginTop: 8, marginLeft: 2 }}>
        Önizleme:{' '}
        <Txt w="s" size={12.5}>
          {preview}
        </Txt>
      </Txt>

      <PrimaryButton style={{ marginTop: 22 }} label="Hedefi ekle" enabled={valid} bg={C.accent} onPress={save} />
    </Sheet>
  );
}
