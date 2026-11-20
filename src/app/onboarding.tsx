import { Redirect } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, CheckIcon, Chip, ChevronIcon, FieldLabel, Input, PrimaryButton, Txt } from '@/components/ui';
import { daysText, TIMES } from '@/lib/date';
import { useStore } from '@/lib/store';
import { TPL } from '@/lib/templates';
import { C, hue } from '@/lib/theme';

type GoalPick = 'month' | 'streak' | 'none';

export default function Onboarding() {
  const { data, finishOnboarding, skipOnboarding } = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(data.name);
  const [picks, setPicks] = useState<string[]>(['h1', 'h2', 'h3']);
  const [goal, setGoal] = useState<GoalPick>('month');
  const [time, setTime] = useState('09:00');

  if (data.onboarded) return <Redirect href="/" />;

  const canNext = step !== 1 || picks.length > 0;
  const next = () => {
    if (!canNext) return;
    if (step < 2) return setStep(step + 1);
    // onboarded=true olunca aşağıdaki <Redirect> ana ekrana götürür
    finishOnboarding({ name, picks, goal, time });
  };
  const pickW = (width - 40 - 6) / 2;
  const n = picks.length;

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 20, paddingTop: 16 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? C.accent : C.heatOff }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 48 }}>
        <Txt w="m" size={12} color={C.muted} style={{ letterSpacing: 0.8, textTransform: 'uppercase' }}>
          Adım {step + 1} / 3
        </Txt>
        <Pressable
          hitSlop={10}
          onPress={() => skipOnboarding(name)}
        >
          <Txt w="m" size={14} color={C.muted}>
            Atla
          </Txt>
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {step === 0 && (
          <>
            <View style={{ backgroundColor: C.accent, borderRadius: 26, paddingHorizontal: 22, paddingVertical: 26 }}>
              <Txt w="b" size={50} color={C.white} style={{ lineHeight: 50, letterSpacing: -1.8 }}>
                {'Küçük\nadımlar.\nBüyük\nfark.'}
              </Txt>
            </View>
            <Txt size={16} style={{ lineHeight: 24, marginTop: 20 }}>
              Merhaba! Her gün birkaç dakikanı ayır: alışkanlıklarını işaretle, nasıl hissettiğini not et, hedeflerine adım adım yaklaş.
            </Txt>
            <FieldLabel optional>Sana nasıl hitap edelim?</FieldLabel>
            <Input value={name} onChangeText={setName} placeholder="Adın" maxLength={32} autoCapitalize="words" returnKeyType="done" />
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
              {[
                ['Alışkanlık', 'Tek dokunuşla işaretle'],
                ['Ruh hali', 'Günün nasıl geçti?'],
                ['Hedef', 'İlerlemeni gör'],
              ].map(([t, s]) => (
                <Card key={t} style={{ flex: 1, padding: 12, borderRadius: 16 }}>
                  <Txt w="s" size={14}>
                    {t}
                  </Txt>
                  <Txt size={12} color={C.muted} style={{ marginTop: 3 }}>
                    {s}
                  </Txt>
                </Card>
              ))}
            </View>
          </>
        )}

        {step === 1 && (
          <>
            <Txt w="s" size={30} style={{ letterSpacing: -0.8, lineHeight: 34 }}>
              Neyle başlamak istersin?
            </Txt>
            <Txt size={14} color={C.muted} style={{ marginTop: 6 }}>
              2–4 alışkanlık ideal. Sonra istediğin zaman ekleyebilirsin.
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 18 }}>
              {TPL.map((tp) => {
                const on = picks.includes(tp.id);
                return (
                  <Pressable
                    key={tp.id}
                    onPress={() => setPicks(on ? picks.filter((x) => x !== tp.id) : [...picks, tp.id])}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                    style={{ width: pickW, minHeight: 78, borderRadius: 16, padding: 12, justifyContent: 'space-between', backgroundColor: on ? hue(tp.hue) : C.card }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Txt w="s" size={15.5} color={on ? C.white : C.ink}>
                        {tp.name}
                      </Txt>
                      {on && <CheckIcon color={C.white} size={16} />}
                    </View>
                    <Txt size={12} color={on ? 'rgba(255,255,255,.88)' : C.muted}>
                      {tp.goal + ' · ' + daysText(tp.days)}
                    </Txt>
                  </Pressable>
                );
              })}
            </View>
            <Txt size={12.5} color={n === 0 ? C.danger : C.muted} style={{ marginTop: 10 }}>
              {n === 0
                ? 'En az bir alışkanlık seç.'
                : n > 4
                  ? `${n} seçtin. Biraz fazla olabilir, az ama düzenli daha iyi.`
                  : `${n} alışkanlık seçtin. Güzel bir başlangıç!`}
            </Txt>
          </>
        )}

        {step === 2 && (
          <>
            <Txt w="s" size={30} style={{ letterSpacing: -0.8, lineHeight: 34 }}>
              Bir hedef koyalım mı?
            </Txt>
            <Txt size={14} color={C.muted} style={{ marginTop: 6 }}>
              Net bir hedef, motivasyonu canlı tutar.
            </Txt>
            <Card style={{ marginTop: 18, paddingHorizontal: 6, paddingVertical: 4 }}>
              {(
                [
                  ['month', 'Ayda 20 gün yap', 'İlk alışkanlığın için aylık hedef'],
                  ['streak', '30 günlük seri', 'Kesintisiz bir ay, kalıcı alışkanlık'],
                  ['none', 'Şimdilik hedef yok', 'Önce rutine alışayım'],
                ] as [GoalPick, string, string][]
              ).map(([id, l, s], i) => {
                const on = goal === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => setGoal(id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderBottomWidth: i < 2 ? 1 : 0, borderBottomColor: C.lineSoft }}
                  >
                    <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: on ? C.accent : C.disabled, alignItems: 'center', justifyContent: 'center' }}>
                      {on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.accent }} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt w="m">{l}</Txt>
                      <Txt size={12.5} color={C.muted} style={{ marginTop: 2 }}>
                        {s}
                      </Txt>
                    </View>
                  </Pressable>
                );
              })}
            </Card>
            <FieldLabel>Hatırlatma saati</FieldLabel>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {TIMES.map((tm) => (
                <Chip key={tm} label={tm} on={time === tm} onPress={() => setTime(tm)} />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 16 }}>
        {step > 0 && (
          <Pressable
            onPress={() => setStep(step - 1)}
            accessibilityLabel="Geri"
            style={{ width: 54, height: 54, borderRadius: 16, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}
          >
            <ChevronIcon dir="left" color={C.ink} size={22} />
          </Pressable>
        )}
        <PrimaryButton
          style={{ flex: 1 }}
          label={step === 0 ? 'Hadi başlayalım' : step === 1 ? 'Devam' : 'Takibe başla'}
          enabled={canNext}
          bg={C.accent}
          onPress={next}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
