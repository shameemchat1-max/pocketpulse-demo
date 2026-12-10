import { useState } from 'react';
import { Check, Copy, Download, Folder, Smartphone, Terminal } from 'lucide-react';

interface ApkGuideViewProps {
  checklist: Record<string, boolean>;
  onToggleStep: (stepId: string) => void;
}

interface GuideStep {
  id: string;
  title: string;
  detail: string;
  command?: string;
}

const STEPS: GuideStep[] = [
  {
    id: 'step-download',
    title: '01. Export or download this project folder',
    detail:
      'Download the project ZIP from this workspace and extract it on your computer. All source files live flat inside the single src folder with zero nested subfolders.',
  },
  {
    id: 'step-git-init',
    title: '02. Push using git or GitHub Desktop (not web drag-and-drop)',
    detail:
      'GitHub’s web drag-and-drop uploader rejects large folder trees. Use GitHub Desktop or run these commands in the extracted project folder—your .gitignore automatically skips node_modules and dist.',
    command:
      'git init\ngit add .\ngit commit -m "Initial PocketPulse Android APK setup"\ngit branch -M main\ngit remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git\ngit push -u origin main',
  },
  {
    id: 'step-actions',
    title: '03. Open the Actions tab on GitHub',
    detail:
      'Because .github/workflows/build-apk.yml is already included, GitHub automatically starts the "Build Android APK" workflow in the cloud. It installs dependencies, builds dist/, runs npx cap add android in the cloud, and compiles Gradle.',
  },
  {
    id: 'step-artifact',
    title: '04. Download the compiled APK artifact',
    detail:
      'Click the finished workflow run in GitHub Actions, scroll to Artifacts at the bottom, and download pocketpulse-debug-apk. Unzip it to get app-debug.apk.',
  },
  {
    id: 'step-install',
    title: '05. Install app-debug.apk on your Android phone',
    detail:
      'Transfer app-debug.apk to your Android device and tap to install (enable "Install unknown apps" for your file manager or browser when prompted).',
  },
];

export function ApkGuideView({ checklist, onToggleStep }: ApkGuideViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const completedSteps = STEPS.filter((s) => checklist[s.id]).length;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API fallback ignored in restricted frames
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              How to build the Android APK on GitHub
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Check off each step as you export and compile—no Android Studio required locally
            </p>
          </div>
          <span className="text-xs font-semibold text-teal-800 tabular-nums shrink-0">
            {completedSteps} of {STEPS.length} complete
          </span>
        </div>

        <ul className="divide-y divide-slate-100">
          {STEPS.map((step) => {
            const isChecked = !!checklist[step.id];
            return (
              <li key={step.id} className="p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-pressed={isChecked}
                    aria-label={`Mark ${step.title} complete`}
                    className={`mt-0.5 w-7 h-7 min-w-[28px] rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                      isChecked
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white border-slate-300 text-transparent hover:border-teal-600'
                    }`}
                  >
                    <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleStep(step.id)}
                      className="text-left focus-visible:outline-2 focus-visible:outline-teal-700 rounded"
                    >
                      <h2
                        className={`text-sm font-semibold ${
                          isChecked ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {step.title}
                      </h2>
                    </button>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.detail}</p>

                    {step.command && (
                      <div className="mt-3 rounded-xl bg-slate-900 text-slate-100 p-3.5">
                        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                            Terminal commands
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(step.id, step.command!)}
                            className="min-h-[32px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            {copiedId === step.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="font-mono text-xs leading-relaxed overflow-x-auto text-slate-100">
                          {step.command}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className="lg:col-span-4 space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-slate-900">
            <Folder className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            <h2 className="text-sm font-semibold">Single-folder layout</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            All application TypeScript and CSS files are kept flat inside{' '}
            <code className="font-mono text-slate-900">src/</code> with zero nested source
            subfolders. The <code className="font-mono text-slate-900">android/</code> project is
            created only inside GitHub Actions during the cloud build.
          </p>
          <pre className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-700 overflow-x-auto leading-relaxed">
{`├── .github/workflows/
│   └── build-apk.yml
├── src/
│   ├── App.tsx
│   ├── FocusView.tsx
│   ├── HabitsView.tsx
│   ├── ApkGuideView.tsx
│   ├── storage.ts
│   ├── types.ts
│   ├── index.css
│   └── main.tsx
├── capacitor.config.json
├── index.html
└── package.json`}
          </pre>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-slate-900">
            <Smartphone className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            <h2 className="text-sm font-semibold">Applying to your large app safely</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            When you are ready to package your existing large app, keep all of its existing folders
            as they are on a new branch—just copy <code className="font-mono">capacitor.config.json</code>,
            the workflow file <code className="font-mono">.github/workflows/build-apk.yml</code>,
            and add <code className="font-mono">@capacitor/core</code> +{' '}
            <code className="font-mono">@capacitor/cli</code>.
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <Download className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
            <span>Output artifact: app-debug.apk</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
