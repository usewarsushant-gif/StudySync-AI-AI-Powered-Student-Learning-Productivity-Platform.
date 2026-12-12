interface FocusTimerCardProps {
  mode: 'focus' | 'break';
  remainingSeconds: number;
  isRunning: boolean;
  activeTaskLabel: string;
  onSelectMode: (mode: 'focus' | 'break') => void;
  onToggleRun: () => void;
  onReset: () => void;
}

function formatTimer(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
}

export function FocusTimerCard({
  mode,
  remainingSeconds,
  isRunning,
  activeTaskLabel,
  onSelectMode,
  onToggleRun,
  onReset,
}: FocusTimerCardProps) {
  const fullDuration = mode === 'focus' ? 25 * 60 : 5 * 60;
  const hasStarted = remainingSeconds < fullDuration;

  const buttonLabel = isRunning
    ? 'Pause timer'
    : hasStarted
      ? 'Resume focus'
      : mode === 'break'
        ? 'Start 5m break'
        : 'Start 25m focus';

  return (
    <article className="bg-light-surface-container-lowest rounded-card p-gutter-lg flex flex-col gap-gutter-md">
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-xs">
          <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
            timer
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface whitespace-nowrap">Focus timer</h2>
        </div>
        <div className="flex items-center gap-gutter-xs bg-light-surface-container-low p-1 rounded-full shrink-0">
          <button
            type="button"
            onClick={() => onSelectMode('focus')}
            className={`px-gutter-sm py-1 rounded-full font-label text-label-md transition-colors duration-state-change ease-out whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
              mode === 'focus'
                ? 'bg-light-surface-container-lowest text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            25m Focus
          </button>
          <button
            type="button"
            onClick={() => onSelectMode('break')}
            className={`px-gutter-sm py-1 rounded-full font-label text-label-md transition-colors duration-state-change ease-out whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
              mode === 'break'
                ? 'bg-light-surface-container-lowest text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            5m Break
          </button>
        </div>
      </header>

      <div className="flex flex-col items-center justify-center py-gutter-md px-gutter-sm gap-gutter-xs bg-light-surface-container-low rounded-md">
        <span className="font-mono text-display-lg text-light-on-surface tabular-nums">
          {formatTimer(remainingSeconds)}
        </span>
        <span className="font-body text-body-sm text-light-on-surface-variant text-center truncate max-w-full">
          {activeTaskLabel}
        </span>
      </div>

      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={onToggleRun}
          className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-out hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap"
        >
          <span>{buttonLabel}</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset focus timer"
          className="inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface transition-colors duration-state-change ease-out hover:bg-light-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            refresh
          </span>
        </button>
      </div>
    </article>
  );
}
