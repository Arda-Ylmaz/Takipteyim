export type Habit = {
  id: string;
  name: string;
  goal: string;
  hue: number;
  /** Haftanın günleri, 0 = Pazar … 6 = Cumartesi */
  days: number[];
  remOn: boolean;
  time: string;
  /** Takibin başladığı gün (YYYY-AA-GG) */
  since: string;
};

export type GoalType = 'month' | 'streak' | 'manual';

export type Goal = {
  id: string;
  type: GoalType;
  habitId: string | null;
  title: string;
  target: number;
  value: number;
};

export type Prefs = { remind: boolean; weekly: boolean };

export type Data = {
  version: 1;
  name: string;
  habits: Habit[];
  /** Gün anahtarı → o gün tamamlanan alışkanlık id'leri */
  log: Record<string, string[]>;
  /** Gün anahtarı → ruh hali (1–5) */
  mood: Record<string, number>;
  created: string;
  prefs: Prefs;
  goals: Goal[];
  onboarded: boolean;
};

export type HabitInput = Pick<Habit, 'name' | 'goal' | 'hue' | 'days' | 'remOn' | 'time'>;
