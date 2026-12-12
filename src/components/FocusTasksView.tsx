import { useState } from 'react';
import type { BlockCategory, FocusSessionRecord, StudyBlock } from '../types';
import { FocusTimerCard } from './FocusTimerCard';

interface FocusTasksViewProps {
  blocks: StudyBlock[];
  sessions: FocusSessionRecord[];
  timerMode: 'focus' | 'break';
  remainingSeconds: number;
  timerRunning: boolean;
  activeTaskLabel: string;
  onToggleBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onAddDetailedBlock: (input: {
    title: string;
    subtitle: string;
    courseCode: string;
    timeRange: string;
    category: BlockCategory;
  }) => void;
  onFocusBlock: (focusLabel: string) => void;
  onSelectTimerMode: (mode: 'focus' | 'break') => void;
  onToggleTimerRun: () => void;
  onResetTimer: () => void;
}

export function FocusTasksView({
  blocks,
  sessions,
  timerMode,
  remainingSeconds,
  timerRunning,
  activeTaskLabel,
  onToggleBlock,
  onDeleteBlock,
  onAddDetailedBlock,
  onFocusBlock,
  onSelectTimerMode,
  onToggleTimerRun,
  onResetTimer,
}: FocusTasksViewProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [courseCode, setCourseCode] = useState('PHIL 304');
  const [timeRange, setTimeRange] = useState('5:15 PM – 6:00 PM');
  const [category, setCategory] = useState<BlockCategory>('reading');

  const totalFocusMinutes = sessions
    .filter((s) => s.mode === 'focus')
    .reduce((acc, s) => acc + s.minutes, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddDetailedBlock({
      title: title.trim(),
      subtitle: subtitle.trim() || 'Scheduled deep-work session',
      courseCode,
      timeRange: timeRange.trim() || '5:15 PM – 6:00 PM',
      category,
    });
    setTitle('');
    setSubtitle('');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
            Focus &amp; Tasks · {totalFocusMinutes} min logged today
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Deep work schedule
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Manage daily study blocks, pair tasks with the 25/5 Pomodoro timer, and track completed focus intervals.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
        <div className="xl:col-span-8 flex flex-col gap-gutter-lg">
          {/* Detailed Task Composer */}
          <form
            onSubmit={handleSubmit}
            className="bg-light-surface-container-lowest rounded-card p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-title text-title-lg text-light-on-surface">Schedule a study block</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Course</span>
                <select
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                >
                  <option value="PHIL 304">PHIL 304</option>
                  <option value="PSYC 210">PSYC 210</option>
                  <option value="HIST 412">HIST 412</option>
                  <option value="ENGL 320">ENGL 320</option>
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BlockCategory)}
                  className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                >
                  <option value="reading">Readings</option>
                  <option value="exam">Exam prep</option>
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Time window</span>
                <input
                  type="text"
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-mono text-mono-sm focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Study block title"
                className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
              />
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Outcome goal (optional)"
                className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!title.trim()}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-50 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add
                </span>
                <span>Add to schedule</span>
              </button>
            </div>
          </form>

          {/* All Blocks List */}
          <div className="flex flex-col gap-gutter-sm">
            {blocks.map((block) => (
              <div
                key={block.id}
                className={`bg-light-surface-container-low rounded-card p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md ${
                  block.completed ? 'opacity-75' : ''
                }`}
              >
                <div className="flex items-start gap-gutter-md">
                  <button
                    type="button"
                    aria-pressed={block.completed}
                    aria-label={`Toggle ${block.title}`}
                    onClick={() => onToggleBlock(block.id)}
                    className={`mt-0.5 w-6 h-6 rounded-sm inline-flex items-center justify-center shrink-0 ${
                      block.completed
                        ? 'bg-success text-on-success'
                        : 'border border-light-outline bg-light-surface-container-lowest text-transparent hover:border-light-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      check
                    </span>
                  </button>
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {block.timeRange}
                      </span>
                      <span className="font-label text-label-md text-light-secondary">
                        {block.courseCode}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {block.category === 'reading' ? 'Readings' : 'Exam prep'}
                      </span>
                    </div>
                    <h3
                      className={`font-title text-title-md text-light-on-surface ${
                        block.completed ? 'line-through' : ''
                      }`}
                    >
                      {block.title}
                    </h3>
                    {block.subtitle && (
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {block.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-gutter-xs shrink-0">
                  {!block.completed && (
                    <button
                      type="button"
                      onClick={() => onFocusBlock(block.focusLabel)}
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        play_arrow
                      </span>
                      <span>Focus</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Delete ${block.title}`}
                    onClick={() => onDeleteBlock(block.id)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-error"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      delete_outline
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Dock: Focus Timer + Completed Sessions Log */}
        <aside className="xl:col-span-4 flex flex-col gap-gutter-lg">
          <FocusTimerCard
            mode={timerMode}
            remainingSeconds={remainingSeconds}
            isRunning={timerRunning}
            activeTaskLabel={activeTaskLabel}
            onSelectMode={onSelectTimerMode}
            onToggleRun={onToggleTimerRun}
            onReset={onResetTimer}
          />

          <article className="bg-light-surface-container-lowest rounded-card p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-light-on-surface">Session log</h2>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                {sessions.length} completed
              </span>
            </header>
            <div className="flex flex-col gap-gutter-xs">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="bg-light-surface-container-low rounded-md p-gutter-sm flex items-center justify-between gap-gutter-sm"
                >
                  <div className="min-w-0 flex flex-col">
                    <span className="font-title text-title-sm text-light-on-surface truncate">
                      {s.taskLabel}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {s.completedAt} · {s.mode === 'focus' ? 'Focus' : 'Break'}
                    </span>
                  </div>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                    {s.minutes}m
                  </span>
                </div>
              ))}
            </div>
          </article>
        </aside>
      </div>
    </div>
  );
}
