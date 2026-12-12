import type { Course } from '../types';

interface PaperOutlineModalProps {
  course: Course | null;
  onClose: () => void;
  onToggleSection: (courseCode: string, sectionId: string) => void;
  onAskCopilot: (prompt: string) => void;
}

export function PaperOutlineModal({
  course,
  onClose,
  onToggleSection,
  onAskCopilot,
}: PaperOutlineModalProps) {
  if (!course || !course.paperOutline) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="outline-modal-title"
    >
      <div className="bg-light-surface-container-lowest rounded-card max-w-2xl w-full p-gutter-lg flex flex-col gap-gutter-lg max-h-[88vh] overflow-y-auto border border-light-outline-variant">
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-secondary">
              {course.code} · {course.assessmentDate}
            </span>
            <h2 id="outline-modal-title" className="font-headline text-headline-md text-light-on-surface">
              {course.assessmentTitle} — Outline
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close paper outline"
            className="inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-primary">Approved Thesis Statement</span>
          <p className="font-body text-body-md text-light-on-surface text-pretty">
            {course.paperOutline.thesis}
          </p>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface">
            Section &amp; Citation Checklist
          </span>
          {course.paperOutline.sections.map((section) => (
            <div
              key={section.id}
              className="bg-light-surface-container-low rounded-md p-gutter-md flex items-start gap-gutter-md"
            >
              <button
                type="button"
                aria-pressed={section.verified}
                aria-label={`Mark ${section.heading} verified`}
                onClick={() => onToggleSection(course.code, section.id)}
                className={`mt-0.5 w-6 h-6 rounded-sm inline-flex items-center justify-center shrink-0 transition-colors duration-state-change ${
                  section.verified
                    ? 'bg-success text-on-success'
                    : 'border border-light-outline bg-light-surface-container-lowest text-transparent hover:border-light-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  check
                </span>
              </button>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-sm text-light-on-surface">{section.heading}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{section.notes}</p>
              </div>
            </div>
          ))}
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => {
              onAskCopilot(
                `Review my ${course.code} paper outline thesis and suggest what archival or textual evidence to strengthen next.`
              );
              onClose();
            }}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md hover:opacity-90 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
            <span>Critique outline with Copilot</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high whitespace-nowrap"
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
}
