import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Trash2 } from 'lucide-react';
import type { FocusSession } from './types';

interface FocusViewProps {
  sessions: FocusSession[];
  onLogSession: (label: string, durationMinutes: number) => void;
  onClearSessions: () => void;
}

const PRESETS = [5, 15, 25, 45];

function playCompletionTone() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Audio playback optional if blocked by browser autoplay policy
  }
}

export function FocusView({ sessions, onLogSession, onClearSessions }: FocusViewProps) {
  const [presetMinutes, setPresetMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionLabel, setSessionLabel] = useState<string>('Deep work sprint');

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          playCompletionTone();
          onLogSession(sessionLabel.trim() || 'Focus sprint', presetMinutes);
          return presetMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, presetMinutes, sessionLabel, onLogSession]);

  const handleSelectPreset = (minutes: number) => {
    setIsRunning(false);
    setPresetMinutes(minutes);
    setSecondsLeft(minutes * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(presetMinutes * 60);
  };

  const handleCompleteNow = () => {
    const elapsedSeconds = presetMinutes * 60 - secondsLeft;
    const loggedMinutes = Math.max(1, Math.round(elapsedSeconds / 60) || presetMinutes);
    setIsRunning(false);
    playCompletionTone();
    onLogSession(sessionLabel.trim() || 'Focus sprint', loggedMinutes);
    setSecondsLeft(presetMinutes * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const totalSeconds = presetMinutes * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - progress * circumference;

  const totalMinutesLogged = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 flex flex-col items-center">
        <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Focus timer</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Works offline in browser and inside the compiled Android APK
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
            {PRESETS.map((minutes) => (
              <button
                key={minutes}
                type="button"
                onClick={() => handleSelectPreset(minutes)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                  presetMinutes === minutes
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {minutes}m
              </button>
            ))}
          </div>
        </div>

        <div className="relative my-7 w-52 h-52 flex items-center justify-center">
          <svg className="w-52 h-52 -rotate-90" viewBox="0 0 200 200" aria-hidden="true">
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="10"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#0F766E"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-300 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {mins}:{secs}
            </span>
            <span className="mt-1 text-xs font-medium text-slate-500">
              {isRunning ? 'Session running' : 'Ready to start'}
            </span>
          </div>
        </div>

        <div className="w-full max-w-sm space-y-4">
          <div>
            <label htmlFor="focus-label" className="block text-xs font-medium text-slate-600 mb-1.5">
              Session label
            </label>
            <input
              id="focus-label"
              type="text"
              value={sessionLabel}
              onChange={(e) => setSessionLabel(e.target.value)}
              placeholder="What are you working on?"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-2 focus:outline-teal-700"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Start timer
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset timer"
              className="min-w-[48px] min-h-[48px] px-3.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleCompleteNow}
              className="min-h-[48px] px-4 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 text-teal-700" aria-hidden="true" />
              Log now
            </button>
          </div>
        </div>
      </section>

      <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Completed sessions</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {sessions.length} logged · {totalMinutesLogged} total minutes
            </p>
          </div>
          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onClearSessions}
              className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>

        {sessions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-slate-700">No focus sessions logged yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Run a timer or tap Log now to save a session locally.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{session.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {new Date(session.completedAt).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-teal-800 tabular-nums shrink-0">
                  +{session.durationMinutes} min
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
