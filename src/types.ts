export type AppTab = 'today' | 'focus' | 'guide';

export interface Habit {
  id: string;
  title: string;
  category: 'Health' | 'Focus' | 'Learning' | 'Routine';
  targetMinutes: number;
  completedDates: string[];
  createdAt: string;
}

export interface FocusSession {
  id: string;
  label: string;
  durationMinutes: number;
  completedAt: string;
}

export interface DaySlot {
  key: string;
  dayShort: string;
  dayNum: string;
  isToday: boolean;
}
