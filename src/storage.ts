import type { FocusSession, Habit, DaySlot } from './types';

const HABITS_KEY = 'pocketpulse_habits_v1';
const SESSIONS_KEY = 'pocketpulse_sessions_v1';
const GUIDE_CHECKLIST_KEY = 'pocketpulse_apk_checklist_v1';

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function getLast7Days(): DaySlot[] {
  const today = new Date();
  const days: DaySlot[] = [];
  const shortNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push({
      key: formatDateKey(d),
      dayShort: shortNames[d.getDay()],
      dayNum: String(d.getDate()),
      isToday: i === 0,
    });
  }
  return days;
}

export function computeStreak(completedDates: string[], referenceKey: string): number {
  const set = new Set(completedDates);
  const parts = referenceKey.split('-').map(Number);
  const cursor = new Date(parts[0], parts[1] - 1, parts[2]);

  if (!set.has(referenceKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(formatDateKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (set.has(formatDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function getDefaultHabits(): Habit[] {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(today.getDate() - 2);

  const d1 = formatDateKey(yesterday);
  const d2 = formatDateKey(twoDaysAgo);
  const d0 = formatDateKey(today);

  return [
    {
      id: 'h-water',
      title: 'Morning hydration (500ml)',
      category: 'Health',
      targetMinutes: 5,
      completedDates: [d2, d1, d0],
      createdAt: d2,
    },
    {
      id: 'h-walk',
      title: 'Brisk outdoor walk',
      category: 'Health',
      targetMinutes: 20,
      completedDates: [d2, d1],
      createdAt: d2,
    },
    {
      id: 'h-read',
      title: 'Read technical notes',
      category: 'Learning',
      targetMinutes: 25,
      completedDates: [d1],
      createdAt: d2,
    },
    {
      id: 'h-review',
      title: 'Plan tomorrow priorities',
      category: 'Routine',
      targetMinutes: 10,
      completedDates: [],
      createdAt: d1,
    },
  ];
}

export function loadHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(HABITS_KEY);
    if (!raw) {
      const defaults = getDefaultHabits();
      saveHabits(defaults);
      return defaults;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : getDefaultHabits();
  } catch {
    return getDefaultHabits();
  }
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

export function loadSessions(): FocusSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: FocusSession[]): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadApkChecklist(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(GUIDE_CHECKLIST_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveApkChecklist(state: Record<string, boolean>): void {
  try {
    localStorage.setItem(GUIDE_CHECKLIST_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}
