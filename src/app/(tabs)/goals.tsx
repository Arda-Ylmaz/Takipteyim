import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Card, EmptyBox, ProgressBar, RoundAdd, Screen, Title, Txt } from '@/components/ui';
import { goalInfo, type GoalInfo } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, hue } from '@/lib/theme';
import type { Goal } from '@/lib/types';

function Stepper({ onMinus, onPlus }: { onMinus: () => void; onPlus: () => void }) {
  return (
    <View style={{ flexDirection: 'row', borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: C.line }}>
      <Pressable onPress={onMinus} accessibilityLabel="Azalt" style={{ width: 44, height: 36, alignItems: 'center', justifyContent: 'center' }}>
        <Txt w="m" size={20}>
          −
        </Txt>
      </Pressable>
      <Pressable onPress={onPlus} accessibilityLabel="Artır" style={{ width: 44, height: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: C.ink }}>
        <Txt w="m" size={20} color={C.white}>
          +
        </Txt>
      </Pressable>
    </View>
  );
}

export default function GoalsScreen() {
  const { data, bumpGoal, removeGoal } = useStore();
  const router = useRouter();
  const list = data.goals.map((g) => ({ g, i: goalInfo(data, g) })).filter((x): x is { g: Goal; i: GoalInfo } => !!x.i);
  const doneN = list.filter((x) => x.i.val >= x.g.target).length;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title>Hedefler</Title>
        <RoundAdd label="Yeni hedef" onPress={() => router.push('/goal-form')} />
      </View>
      <Txt size={14} color={C.muted} style={{ marginTop: 4 }}>
        {list.length
          ? `${doneN}/${list.length} hedef tamamlandı. Her gün biraz daha yakınsın.`
          : 'Ölçülebilir bir hedef koy, ilerlemeni burada izle.'}
      </Txt>

      <View style={{ gap: 10, marginTop: 18 }}>
        {list.map(({ g, i }) => {
          const done = i.val >= g.target;
          const color = i.hue != null ? hue(i.hue) : C.accent;
          return (
            <Card key={g.id} style={{ padding: 18 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <Txt w="m" size={11} color={C.link} style={{ letterSpacing: 0.8, textTransform: 'uppercase', flex: 1 }} numberOfLines={1}>
                  {i.kicker}
                </Txt>
                {done && (
                  <View style={{ backgroundColor: color, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 }}>
                    <Txt w="s" size={10.5} color={C.white} style={{ letterSpacing: 0.4 }}>
                      TAMAMLANDI
                    </Txt>
                  </View>
                )}
              </View>
              <Txt w="s" size={19} style={{ marginTop: 6, lineHeight: 23 }}>
                {i.title}
              </Txt>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 12 }}>
                <Txt w="s" size={38} style={{ letterSpacing: -1, fontVariant: ['tabular-nums'], lineHeight: 40 }}>
                  {i.val}
                  <Txt w="m" size={19} color={C.subtle}>
                    {' '}
                    / {g.target}
                  </Txt>
                </Txt>
                {g.type === 'manual' && <Stepper onMinus={() => bumpGoal(g.id, -1)} onPlus={() => bumpGoal(g.id, 1)} />}
              </View>
              <View style={{ marginTop: 12 }}>
                <ProgressBar pct={(i.val / g.target) * 100} color={color} height={8} />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 9 }}>
                <Txt size={12.5} color={C.muted} style={{ flex: 1 }}>
                  {i.sub}
                </Txt>
                <Pressable onPress={() => removeGoal(g.id)} hitSlop={8}>
                  <Txt size={12.5} color={C.muted} style={{ textDecorationLine: 'underline' }}>
                    Kaldır
                  </Txt>
                </Pressable>
              </View>
            </Card>
          );
        })}
        {list.length === 0 && <EmptyBox>Henüz hedefin yok. Küçük ve ölçülebilir bir hedefle başla.</EmptyBox>}
      </View>
    </Screen>
  );
}
