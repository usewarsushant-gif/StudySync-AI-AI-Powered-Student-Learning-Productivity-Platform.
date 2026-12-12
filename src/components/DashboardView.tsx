import { useState } from 'react';
import type {
  BlockFilter,
  CopilotMessage,
  Course,
  Flashcard,
  StudyBlock,
} from '../types';
import { CopilotCard } from './CopilotCard';
import { FocusTimerCard } from './FocusTimerCard';

interface DashboardViewProps {
  blocks: StudyBlock[];
  courses: Course[];
  flashcards: Flashcard[];
  streakDays: number;
  timerMode: 'focus' | 'break';
  remainingSeconds: number;
  timerRunning: boolean;
  activeTaskLabel: string;
  copilotMessages: CopilotMessage[];
  copilotLoading: boolean;
  onToggleBlock: (id: string) => void;
  onAddBlock: (title: string) => void;
  onFocusBlock: (focusLabel: string) => void;
  onSelectTimerMode: (mode: 'focus' | 'break') => void;
  onToggleTimerRun: () => void;
  onResetTimer: () => void;
  onSendCopilotPrompt: (prompt: string) => void;
  onOpenSyncModal: () => void;
  onOpenFlashcards: (courseCode?: string) => void;
  onOpenOutline: (courseCode: string) => void;
  onOpenCourses: () => void;
}

export function DashboardView({
  blocks,
  courses,
  flashcards,
  streakDays,
  timerMode,
  remainingSeconds,
  timerRunning,
  activeTaskLabel,
  copilotMessages,
  copilotLoading,
  onToggleBlock,
  onAddBlock,
  onFocusBlock,
  onSelectTimerMode,
  onToggleTimerRun,
  onResetTimer,
  onSendCopilotPrompt,
  onOpenSyncModal,
  onOpenFlashcards,
  onOpenOutline,
  onOpenCourses,
}: DashboardViewProps) {
  const [filter, setFilter] = useState<BlockFilter>('all');
  const [newBlockText, setNewBlockText] = useState('');

  const completedCount = blocks.filter((b) => b.completed).length;
  const remainingCount = blocks.length - completedCount;
  const visibleBlocks = blocks.filter((b) => filter === 'all' || b.category === filter);

  const psycDueCount = flashcards.filter((c) => c.courseCode === 'PSYC 210' && c.due).length;
  const featuredCourses = courses.slice(0, 2);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newBlockText.trim();
    if (!trimmed) return;
    onAddBlock(trimmed);
    setNewBlockText('');
  };

  return (
    <>
      {/* Editorial Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-section">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary">
            Friday, Dec 12 · Fall Finals Week
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Good morning, Elena
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            {remainingCount} study {remainingCount === 1 ? 'block' : 'blocks'} scheduled today · Cognitive Science midterm in 4 days
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="px-gutter-md py-gutter-sm rounded-card bg-light-surface-container-low flex items-center gap-gutter-sm shrink-0">
            <span className="material-symbols-outlined text-[18px] text-light-secondary" aria-hidden="true">
              local_fire_department
            </span>
            <span className="font-label text-label-md text-light-on-surface tabular-nums whitespace-nowrap">
              {streakDays}-day study streak
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenSyncModal}
            className="shrink-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-lg transition-opacity duration-state-change ease-out hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
            <span>Sync lecture notes</span>
          </button>
        </div>
      </header>

      {/* Asymmetric Split: 8 cols Agenda & Readiness + 4 cols Focus & Copilot */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Primary Column (8 cols) */}
        <div className="xl:col-span-8 flex flex-col gap-section">
          {/* Today's Study Schedule & Tasks */}
          <section aria-labelledby="schedule-heading" className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex items-baseline gap-gutter-sm">
                <h2 id="schedule-heading" className="font-headline text-headline-md text-light-on-surface">
                  Today&apos;s study blocks
                </h2>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {completedCount} of {blocks.length} completed
                </span>
              </div>

              {/* Filter Chips */}
              <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filter study blocks">
                {(
                  [
                    { id: 'all', label: 'All blocks' },
                    { id: 'reading', label: 'Readings' },
                    { id: 'exam', label: 'Exam prep' },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[32px] rounded-full font-label text-label-md transition-colors duration-state-change ease-out whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high'
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Study Block List */}
            <div className="flex flex-col gap-gutter-sm">
              {visibleBlocks.length === 0 ? (
                <div className="bg-light-surface-container-low rounded-card p-gutter-lg text-center flex flex-col gap-gutter-xs">
                  <span className="font-title text-title-md text-light-on-surface">
                    No blocks in this filter
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Switch back to All blocks or add a new study block below.
                  </span>
                </div>
              ) : (
                visibleBlocks.map((block) => {
                  const isHighlighted = block.isUpNext && !block.completed;
                  return (
                    <div
                      key={block.id}
                      className={`rounded-card flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md transition-colors duration-state-change ease-out ${
                        isHighlighted
                          ? 'bg-light-surface-container-lowest p-gutter-lg'
                          : 'bg-light-surface-container-low p-gutter-md'
                      } ${block.completed ? 'opacity-75' : ''}`}
                    >
                      <div className="flex items-start gap-gutter-md">
                        <button
                          type="button"
                          aria-label={`Mark ${block.title} ${block.completed ? 'incomplete' : 'complete'}`}
                          aria-pressed={block.completed}
                          onClick={() => onToggleBlock(block.id)}
                          className={`mt-0.5 w-6 h-6 rounded-sm inline-flex items-center justify-center shrink-0 transition-colors duration-state-change ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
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
                            <span
                              className={`font-mono text-mono-sm tabular-nums ${
                                isHighlighted ? 'text-light-primary' : 'text-light-on-surface-variant'
                              }`}
                            >
                              {block.timeRange}
                            </span>
                            <span className="font-label text-label-md text-light-secondary">
                              {block.courseCode}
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

                      {block.completed ? (
                        <span className="font-label text-label-md text-success shrink-0">
                          Completed
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onFocusBlock(block.focusLabel)}
                          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high shrink-0 transition-colors duration-state-change ease-out whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            play_arrow
                          </span>
                          <span>Focus on this</span>
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Add Study Block Form */}
            <form
              onSubmit={handleAddSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-end gap-gutter-sm pt-gutter-xs"
            >
              <label className="flex-1 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Add a study block
                </span>
                <input
                  type="text"
                  value={newBlockText}
                  onChange={(e) => setNewBlockText(e.target.value)}
                  placeholder="e.g., Review ENGL 320 essay rubric"
                  className="w-full px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-10 rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-lg transition-colors duration-state-change ease-out hover:bg-light-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary shrink-0 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add
                </span>
                <span>Add study block</span>
              </button>
            </form>
          </section>

          {/* Course Readiness & Upcoming Exams */}
          <section aria-labelledby="readiness-heading" className="flex flex-col gap-gutter-lg">
            <div className="flex items-baseline justify-between gap-gutter-md">
              <h2 id="readiness-heading" className="font-headline text-headline-md text-light-on-surface">
                Exam &amp; paper readiness
              </h2>
              <button
                type="button"
                onClick={onOpenCourses}
                className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm"
              >
                View all {courses.length} courses
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
              {featuredCourses.map((course) => {
                const isPsyc = course.code === 'PSYC 210';
                const cardSummary = isPsyc
                  ? `${psycDueCount} flashcards due for spaced repetition review. Strongest on memory encoding; review heuristics.`
                  : course.summaryNote;
                const ctaLabel = isPsyc
                  ? psycDueCount > 0
                    ? `Review ${psycDueCount} cards`
                    : 'Review deck'
                  : course.actionLabel;

                return (
                  <article
                    key={course.code}
                    className="h-full bg-light-surface-container-low rounded-card p-gutter-lg flex flex-col justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex flex-col gap-gutter-xs">
                          <span className="font-mono text-mono-sm text-light-secondary">
                            {course.code} · {course.assessmentDate}
                          </span>
                          <h3 className="font-title text-title-lg text-light-on-surface">
                            {course.assessmentTitle}
                          </h3>
                        </div>
                        <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                          {course.readinessPercent}%
                        </span>
                      </header>
                      <div
                        className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden"
                        role="progressbar"
                        aria-valuenow={course.readinessPercent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${course.assessmentTitle} readiness ${course.readinessPercent}%`}
                      >
                        <div
                          className={`h-full rounded-full ${
                            course.accentTone === 'secondary' ? 'bg-light-secondary' : 'bg-light-primary'
                          }`}
                          style={{ width: `${course.readinessPercent}%` }}
                        />
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        {cardSummary}
                      </p>
                    </div>
                    <footer className="flex items-center gap-gutter-sm pt-gutter-xs">
                      <button
                        type="button"
                        onClick={() => {
                          if (course.actionTarget === 'flashcards') {
                            onOpenFlashcards(course.code);
                          } else {
                            onOpenOutline(course.code);
                          }
                        }}
                        className={`inline-flex items-center justify-center px-gutter-md py-gutter-sm min-h-[38px] rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ease-out whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                          course.accentTone === 'secondary'
                            ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                            : 'bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high'
                        }`}
                      >
                        <span>{ctaLabel}</span>
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Persistent Dock (4 cols): Focus Timer + AI Study Copilot */}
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
          <CopilotCard
            messages={copilotMessages}
            isLoading={copilotLoading}
            courseCount={courses.length}
            onSendPrompt={onSendCopilotPrompt}
            onViewCourses={onOpenCourses}
          />
        </aside>
      </div>
    </>
  );
}
