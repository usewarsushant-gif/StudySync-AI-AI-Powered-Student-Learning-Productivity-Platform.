import type { Course } from '../types';

interface CoursesViewProps {
  courses: Course[];
  onToggleMilestone: (courseCode: string, milestoneId: string) => void;
  onOpenFlashcards: (courseCode: string) => void;
  onOpenOutline: (courseCode: string) => void;
  onOpenNotes: () => void;
}

export function CoursesView({
  courses,
  onToggleMilestone,
  onOpenFlashcards,
  onOpenOutline,
  onOpenNotes,
}: CoursesViewProps) {
  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary">
            Fall Semester · {courses.length} active courses
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Courses &amp; exam readiness
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Track finals-week milestones, verify archival outlines, and jump directly into each course&apos;s notes or flashcard deck.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
        {courses.map((course) => (
          <article
            key={course.code}
            className="bg-light-surface-container-lowest rounded-card p-gutter-lg flex flex-col justify-between gap-gutter-lg"
          >
            <div className="flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-light-secondary">
                    {course.code} · {course.schedule}
                  </span>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    {course.title}
                  </h2>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {course.instructor} · {course.assessmentTitle} ({course.assessmentDate})
                  </span>
                </div>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                  {course.readinessPercent}%
                </span>
              </header>

              <div
                className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden"
                role="progressbar"
                aria-valuenow={course.readinessPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${course.title} readiness ${course.readinessPercent}%`}
              >
                <div
                  className={`h-full rounded-full ${
                    course.accentTone === 'secondary' ? 'bg-light-secondary' : 'bg-light-primary'
                  }`}
                  style={{ width: `${course.readinessPercent}%` }}
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Finals milestones
                </span>
                {course.milestones.map((m) => (
                  <div
                    key={m.id}
                    className="bg-light-surface-container-low rounded-md p-gutter-sm flex items-start gap-gutter-sm"
                  >
                    <button
                      type="button"
                      aria-pressed={m.done}
                      aria-label={`Toggle milestone ${m.label}`}
                      onClick={() => onToggleMilestone(course.code, m.id)}
                      className={`mt-0.5 w-5 h-5 rounded-sm inline-flex items-center justify-center shrink-0 ${
                        m.done
                          ? 'bg-success text-on-success'
                          : 'border border-light-outline bg-light-surface-container-lowest text-transparent hover:border-light-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        check
                      </span>
                    </button>
                    <span
                      className={`font-body text-body-sm ${
                        m.done
                          ? 'line-through text-light-on-surface-variant'
                          : 'text-light-on-surface'
                      }`}
                    >
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
              {course.paperOutline ? (
                <button
                  type="button"
                  onClick={() => onOpenOutline(course.code)}
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm min-h-[38px] rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container whitespace-nowrap"
                >
                  Open paper outline
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenFlashcards(course.code)}
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm min-h-[38px] rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container whitespace-nowrap"
                >
                  Review deck
                </button>
              )}
              <button
                type="button"
                onClick={onOpenNotes}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-sm min-h-[38px] rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high whitespace-nowrap"
              >
                Reading notes
              </button>
            </footer>
          </article>
        ))}
      </div>
    </div>
  );
}
