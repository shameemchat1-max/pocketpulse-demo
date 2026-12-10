import { useState } from 'react';
import { Check, Plus, Trash2, Flame, Clock } from 'lucide-react';
import type { DaySlot, Habit } from './types';
import { computeStreak } from './storage';

interface HabitsViewProps {
  habits: Habit[];
  days: DaySlot[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onToggleHabit: (habitId: string, dateKey: string) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenNewHabit: () => void;
  totalFocusMinutesToday: number;
}

const CATEGORIES: Array<'All' | Habit['category']> = [
  'All',
  'Health',
  'Focus',
  'Learning',
  'Routine',
];

export function HabitsView({
  habits,
  days,
  selectedDate,
  onSelectDate,
  onToggleHabit,
  onDeleteHabit,
  onOpenNewHabit,
  totalFocusMinutesToday,
}: HabitsViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | Habit['category']>('All');

  const completedCount = habits.filter((h) => h.completedDates.includes(selectedDate)).length;
  const totalCount = habits.length;
  const completionPct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const bestStreak = habits.reduce((max, habit) => {
    const streak = computeStreak(habit.completedDates, selectedDate);
    return streak > max ? streak : max;
  }, 0);

  const filteredHabits =
    categoryFilter === 'All'
      ? habits
      : habits.filter((h) => h.category === categoryFilter);

  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (completionPct / 100) * ringCircumference;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Day progress</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {completionPct}%
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {completedCount} of {totalCount} done
              </p>
            </div>
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-[stroke-dashoffset] duration-200 ease-out"
                />
              </svg>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Top streak</p>
              <Flame className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            </div>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {bestStreak} {bestStreak === 1 ? 'day' : 'days'}
            </p>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span>{totalFocusMinutesToday}m focused</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-semibold text-slate-900">7-day check-in window</h2>
            <span className="text-xs text-slate-500 tabular-nums">{selectedDate}</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {days.map((day) => {
              const isSelected = day.key === selectedDate;
              const dayCompleted = habits.filter((h) => h.completedDates.includes(day.key)).length;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => onSelectDate(day.key)}
                  className={`min-h-[56px] rounded-xl flex flex-col items-center justify-center px-1 py-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    isSelected
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`text-[11px] font-medium ${
                      isSelected ? 'text-teal-100' : 'text-slate-500'
                    }`}
                  >
                    {day.isToday ? 'Today' : day.dayShort}
                  </span>
                  <span className="mt-0.5 text-sm font-semibold tabular-nums">
                    {day.dayNum}
                  </span>
                  <span
                    className={`mt-0.5 text-[10px] tabular-nums ${
                      isSelected ? 'text-teal-100' : 'text-slate-400'
                    }`}
                  >
                    {dayCompleted}/{totalCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Daily habits</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Tap a row to mark complete for {selectedDate}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  categoryFilter === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredHabits.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-slate-700">No habits in this view yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Add a habit to start tracking daily check-ins offline.
            </p>
            <button
              type="button"
              onClick={onOpenNewHabit}
              className="mt-4 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add habit
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredHabits.map((habit) => {
              const isDone = habit.completedDates.includes(selectedDate);
              const streak = computeStreak(habit.completedDates, selectedDate);
              return (
                <li
                  key={habit.id}
                  className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 hover:bg-slate-50/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleHabit(habit.id, selectedDate)}
                    className="flex-1 min-h-[44px] flex items-center gap-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 rounded-lg"
                    aria-pressed={isDone}
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-colors duration-150 ${
                        isDone
                          ? 'bg-teal-700 border-teal-700 text-white'
                          : 'bg-white border-slate-300 text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium truncate ${
                          isDone ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {habit.title}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                        <span>{habit.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{habit.targetMinutes} min</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {streak} {streak === 1 ? 'day' : 'days'} streak
                        </span>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteHabit(habit.id)}
                    aria-label={`Delete ${habit.title}`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
