import { useMemo, useState } from 'react';
import { CheckSquare, Clock, Compass, Plus, X } from 'lucide-react';
import type { AppTab, FocusSession, Habit } from './types';
import {
  getLast7Days,
  getTodayKey,
  loadApkChecklist,
  loadHabits,
  loadSessions,
  saveApkChecklist,
  saveHabits,
  saveSessions,
} from './storage';
import { HabitsView } from './HabitsView';
import { FocusView } from './FocusView';
import { ApkGuideView } from './ApkGuideView';

export default function App() {
  const todayKey = useMemo(() => getTodayKey(), []);
  const days = useMemo(() => getLast7Days(), []);

  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits());
  const [sessions, setSessions] = useState<FocusSession[]>(() => loadSessions());
  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => loadApkChecklist());

  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Habit['category']>('Routine');
  const [newMinutes, setNewMinutes] = useState('15');

  const handleToggleHabit = (habitId: string, dateKey: string) => {
    setHabits((prev) => {
      const next = prev.map((habit) => {
        if (habit.id !== habitId) return habit;
        const exists = habit.completedDates.includes(dateKey);
        return {
          ...habit,
          completedDates: exists
            ? habit.completedDates.filter((d) => d !== dateKey)
            : [...habit.completedDates, dateKey],
        };
      });
      saveHabits(next);
      return next;
    });
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits((prev) => {
      const next = prev.filter((h) => h.id !== habitId);
      saveHabits(next);
      return next;
    });
  };

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const minutes = Math.max(1, Math.min(240, Number(newMinutes) || 15));
    const created: Habit = {
      id: `h-${Date.now()}`,
      title: trimmed,
      category: newCategory,
      targetMinutes: minutes,
      completedDates: [],
      createdAt: todayKey,
    };
    setHabits((prev) => {
      const next = [created, ...prev];
      saveHabits(next);
      return next;
    });
    setNewTitle('');
    setNewMinutes('15');
    setShowNewModal(false);
    setActiveTab('today');
  };

  const handleLogSession = (label: string, durationMinutes: number) => {
    const entry: FocusSession = {
      id: `s-${Date.now()}`,
      label,
      durationMinutes,
      completedAt: new Date().toISOString(),
    };
    setSessions((prev) => {
      const next = [entry, ...prev];
      saveSessions(next);
      return next;
    });
  };

  const handleClearSessions = () => {
    setSessions([]);
    saveSessions([]);
  };

  const handleToggleStep = (stepId: string) => {
    setChecklist((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] };
      saveApkChecklist(next);
      return next;
    });
  };

  const totalFocusMinutesToday = sessions
    .filter((s) => s.completedAt.startsWith(todayKey))
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900 pb-20 md:pb-10">
      <header className="sticky top-0 z-30 h-12 md:h-16 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#today"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('today');
            }}
            className="text-base md:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            PocketPulse
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'today'
                  ? 'border-teal-700 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('focus')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'focus'
                  ? 'border-teal-700 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Focus Timer
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'guide'
                  ? 'border-teal-700 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              APK Guide
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="min-h-[36px] md:min-h-[40px] px-3.5 md:px-4 py-1.5 rounded-xl bg-teal-700 text-white text-xs md:text-sm font-medium hover:bg-teal-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            New habit
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {activeTab === 'today' && (
          <HabitsView
            habits={habits}
            days={days}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onToggleHabit={handleToggleHabit}
            onDeleteHabit={handleDeleteHabit}
            onOpenNewHabit={() => setShowNewModal(true)}
            totalFocusMinutesToday={totalFocusMinutesToday}
          />
        )}

        {activeTab === 'focus' && (
          <FocusView
            sessions={sessions}
            onLogSession={handleLogSession}
            onClearSessions={handleClearSessions}
          />
        )}

        {activeTab === 'guide' && (
          <ApkGuideView checklist={checklist} onToggleStep={handleToggleStep} />
        )}
      </main>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-3 h-[60px]">
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              activeTab === 'today' ? 'text-teal-700' : 'text-slate-500'
            }`}
          >
            <CheckSquare className="w-5 h-5" aria-hidden="true" />
            <span className="mt-1 text-[11px] font-medium tracking-tight whitespace-nowrap">
              Today
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('focus')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              activeTab === 'focus' ? 'text-teal-700' : 'text-slate-500'
            }`}
          >
            <Clock className="w-5 h-5" aria-hidden="true" />
            <span className="mt-1 text-[11px] font-medium tracking-tight whitespace-nowrap">
              Focus
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              activeTab === 'guide' ? 'text-teal-700' : 'text-slate-500'
            }`}
          >
            <Compass className="w-5 h-5" aria-hidden="true" />
            <span className="mt-1 text-[11px] font-medium tracking-tight whitespace-nowrap">
              APK Guide
            </span>
          </button>
        </div>
      </nav>

      {showNewModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end md:items-center justify-center md:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-habit-title"
        >
          <div className="w-full md:max-w-md bg-white rounded-t-3xl md:rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xl">
            <div className="md:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between gap-3">
              <h2 id="new-habit-title" className="text-base font-semibold text-slate-900">
                Add daily habit
              </h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateHabit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="habit-title" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Habit name
                </label>
                <input
                  id="habit-title"
                  type="text"
                  required
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., 15-min evening stretch"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-2 focus:outline-teal-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="habit-category" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Category
                  </label>
                  <select
                    id="habit-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Habit['category'])}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-2 focus:outline-teal-700"
                  >
                    <option value="Routine">Routine</option>
                    <option value="Health">Health</option>
                    <option value="Focus">Focus</option>
                    <option value="Learning">Learning</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="habit-minutes" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Target minutes
                  </label>
                  <input
                    id="habit-minutes"
                    type="number"
                    min={1}
                    max={240}
                    value={newMinutes}
                    onChange={(e) => setNewMinutes(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 tabular-nums focus:bg-white focus:outline-2 focus:outline-teal-700"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="flex-1 min-h-[46px] rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[46px] rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Save habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
