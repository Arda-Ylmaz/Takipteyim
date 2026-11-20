import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { K, lower, P, T0 } from './date';
import { isDone, isDue, streak } from './logic';
import { emptyData, sampleData, TPL } from './templates';
import { useToast } from './toast';
import type { Data, Goal, HabitInput, Prefs } from './types';

const KEY = 'takipteyim-data-v1';

type OnboardingResult = { name: string; picks: string[]; goal: 'month' | 'streak' | 'none'; time: string };

type Store = {
  data: Data;
  ready: boolean;
  toggle: (id: string, k: string) => void;
  setMood: (k: string, v: number | undefined) => void;
  saveHabit: (input: HabitInput, editId?: string | null) => void;
  removeHabit: (id: string) => void;
  toggleReminder: (id: string) => void;
  addGoal: (g: Omit<Goal, 'id' | 'value'>) => void;
  removeGoal: (id: string) => void;
  bumpGoal: (id: string, delta: number) => void;
  setName: (name: string) => void;
  togglePref: (k: keyof Prefs) => void;
  finishOnboarding: (r: OnboardingResult) => void;
  skipOnboarding: (name: string) => void;
  replayOnboarding: () => void;
  loadSample: () => void;
  resetAll: () => void;
};

const StoreCtx = createContext<Store | null>(null);

export function useStore() {
  const s = useContext(StoreCtx);
  if (!s) throw new Error('useStore StoreProvider içinde kullanılmalı');
  return s;
}

const uid = (p: string) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function normalize(raw: unknown): Data | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Partial<Data>;
  if (!Array.isArray(d.habits)) return null;
  return { ...emptyData(), ...d, version: 1 } as Data;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(emptyData);
  const [ready, setReady] = useState(false);
  const ref = useRef(data);
  const toast = useToast();

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((s) => {
        const d = s ? normalize(JSON.parse(s)) : null;
        if (d) {
          ref.current = d;
          setData(d);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const commit = useCallback((fn: (d: Data) => Data) => {
    const next = fn(ref.current);
    ref.current = next;
    setData(next);
    return next;
  }, []);

  const store = useMemo<Store>(
    () => ({
      data,
      ready,

      toggle(id, k) {
        const tk = K(T0());
        if (k > tk) return;
        const h = ref.current.habits.find((x) => x.id === id);
        if (!h || !isDue(h, P(k))) return;
        const was = isDone(ref.current, id, k);
        const next = commit((d) => {
          const cur = d.log[k] ?? [];
          return { ...d, log: { ...d.log, [k]: was ? cur.filter((x) => x !== id) : [...cur, id] } };
        });
        Haptics.selectionAsync().catch(() => {});
        if (was) return;
        const day = P(k);
        const dueH = next.habits.filter((x) => isDue(x, day));
        if (dueH.length && dueH.every((x) => isDone(next, x.id, k))) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          toast(k === tk ? 'Hepsi tamam! Bugün kendinle gurur duy.' : 'O günün hepsi tamam.');
        } else if (k === tk) {
          const s = streak(next, h);
          if (s > 1 && s % 7 === 0) toast(`${s} günlük seri! Muhteşem.`);
        }
      },

      setMood(k, v) {
        commit((d) => {
          const mood = { ...d.mood };
          if (v == null) delete mood[k];
          else mood[k] = v;
          return { ...d, mood };
        });
        if (v != null && v <= 2) toast('Zor günler de geçer. Kendine nazik ol.');
      },

      saveHabit(input, editId) {
        if (editId) {
          commit((d) => ({ ...d, habits: d.habits.map((h) => (h.id === editId ? { ...h, ...input } : h)) }));
          toast('Değişiklikler kaydedildi');
        } else {
          commit((d) => ({ ...d, habits: [...d.habits, { id: uid('h'), since: K(T0()), ...input }] }));
          toast(`“${input.name}” eklendi. İlk adım bugün!`);
        }
      },

      removeHabit(id) {
        const prev = ref.current;
        const h = prev.habits.find((x) => x.id === id);
        commit((d) => ({ ...d, habits: d.habits.filter((x) => x.id !== id), goals: d.goals.filter((g) => g.habitId !== id) }));
        toast(`“${h?.name ?? 'Alışkanlık'}” silindi`, () =>
          commit((d) => ({ ...d, habits: prev.habits, goals: prev.goals })),
        );
      },

      toggleReminder(id) {
        commit((d) => ({ ...d, habits: d.habits.map((h) => (h.id === id ? { ...h, remOn: !h.remOn } : h)) }));
      },

      addGoal(g) {
        commit((d) => ({ ...d, goals: [...d.goals, { ...g, id: uid('g'), value: 0 }] }));
        toast('Yeni hedef eklendi. Başarılar!');
      },

      removeGoal(id) {
        const prev = ref.current.goals;
        commit((d) => ({ ...d, goals: d.goals.filter((g) => g.id !== id) }));
        toast('Hedef kaldırıldı', () => commit((d) => ({ ...d, goals: prev })));
      },

      bumpGoal(id, delta) {
        const g = ref.current.goals.find((x) => x.id === id);
        if (!g) return;
        const nv = Math.max(0, (g.value || 0) + delta);
        commit((d) => ({ ...d, goals: d.goals.map((x) => (x.id === id ? { ...x, value: nv } : x)) }));
        Haptics.selectionAsync().catch(() => {});
        if (delta > 0 && nv === g.target) toast('Hedefe ulaştın! Kutlamayı hak ettin.');
      },

      setName(name) {
        commit((d) => ({ ...d, name: name.trim() }));
      },

      togglePref(k) {
        commit((d) => ({ ...d, prefs: { ...d.prefs, [k]: !d.prefs[k] } }));
      },

      finishOnboarding({ name, picks, goal, time }) {
        const today = K(T0());
        commit((d) => {
          const existing = new Set(d.habits.map((h) => lower(h.name)));
          const added = TPL.filter((t) => picks.includes(t.id) && !existing.has(lower(t.name))).map((t) => ({
            id: uid('h'),
            name: t.name,
            goal: t.goal,
            hue: t.hue,
            days: t.days,
            remOn: true,
            time,
            since: today,
          }));
          const habits = [...d.habits, ...added];
          const first = added.find((h) => h.name === 'Yürüyüş') ?? added[0];
          const goals =
            goal === 'none' || !first
              ? d.goals
              : [
                  ...d.goals,
                  goal === 'month'
                    ? { id: uid('g'), type: 'month' as const, habitId: first.id, target: 20, title: '', value: 0 }
                    : { id: uid('g'), type: 'streak' as const, habitId: first.id, target: 30, title: '', value: 0 },
                ];
          return { ...d, name: name.trim() || d.name, habits, goals, onboarded: true, prefs: { ...d.prefs, remind: true } };
        });
        toast('Hazırsın! Bugünün ilk adımını at.');
      },

      skipOnboarding(name) {
        commit((d) => ({ ...d, name: name.trim() || d.name, onboarded: true }));
      },

      replayOnboarding() {
        commit((d) => ({ ...d, onboarded: false }));
      },

      loadSample() {
        commit((d) => sampleData(d.name));
        toast('Örnek veriler yüklendi');
      },

      resetAll() {
        commit(() => emptyData());
      },
    }),
    [data, ready, commit, toast],
  );

  return <StoreCtx.Provider value={store}>{children}</StoreCtx.Provider>;
}
