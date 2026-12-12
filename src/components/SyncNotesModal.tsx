import { useState } from 'react';
import type { StudyNote } from '../types';

interface SyncNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuickSync: () => void;
  onNoteSynthesized: (note: StudyNote, suggestedBlockTitle?: string) => void;
}

const COURSE_OPTIONS = ['PHIL 304', 'PSYC 210', 'HIST 412', 'ENGL 320'];

export function SyncNotesModal({
  isOpen,
  onClose,
  onQuickSync,
  onNoteSynthesized,
}: SyncNotesModalProps) {
  const [courseCode, setCourseCode] = useState('PHIL 304');
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/notes/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseCode,
          title: title.trim() || `${courseCode} Lecture Sync`,
          rawText: rawText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to synthesize lecture notes.');
      }

      const newNote: StudyNote = {
        id: `note-${Date.now()}`,
        courseCode,
        title: title.trim() || `${courseCode} Lecture Sync`,
        sourceLabel: 'Synced Lecture Notes · AI Brief',
        updatedAt: 'Just now',
        summary: data.summary,
        keyClaims: Array.isArray(data.keyClaims) ? data.keyClaims : [],
        discussionQuestions: Array.isArray(data.discussionQuestions) ? data.discussionQuestions : [],
        rawExcerpt: rawText.trim(),
      };

      onNoteSynthesized(newNote, data.suggestedBlockTitle);
      setTitle('');
      setRawText('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to synthesize lecture notes.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-notes-modal-title"
    >
      <div className="bg-light-surface-container-lowest rounded-card max-w-xl w-full p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto border border-light-outline-variant">
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-secondary">StudySync AI Ingestion</span>
            <h2 id="sync-notes-modal-title" className="font-headline text-headline-md text-light-on-surface">
              Sync lecture notes
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sync dialog"
            className="inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-title text-title-sm text-light-on-surface">
              Quick seminar highlight sync
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Pull the latest PHIL 304 &amp; PSYC 210 lecture highlights into StudySync Copilot.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onQuickSync();
              onClose();
            }}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[38px] rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md hover:opacity-90 shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              sync
            </span>
            <span>Sync latest</span>
          </button>
        </div>

        <form onSubmit={handleAnalyze} className="flex flex-col gap-gutter-md pt-gutter-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Course</span>
              <select
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
              >
                {COURSE_OPTIONS.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
            <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Reading or lecture title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Kant Groundwork Section II — Autonomy"
                className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Paste lecture transcript or reading excerpt
            </span>
            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste raw notes or passages here to extract thesis claims, seminar questions, and a recommended study block..."
              className="w-full px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>

          {error && (
            <div className="bg-light-error-container text-light-on-error-container rounded-DEFAULT p-gutter-sm font-body text-body-sm">
              {error}
            </div>
          )}

          <footer className="flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || rawText.trim().length < 15}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-50 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                auto_awesome
              </span>
              <span>{isSubmitting ? 'Synthesizing…' : 'Extract claims & save'}</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
