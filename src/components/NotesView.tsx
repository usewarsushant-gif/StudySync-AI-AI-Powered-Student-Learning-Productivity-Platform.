import { useState } from 'react';
import type { StudyNote } from '../types';

interface NotesViewProps {
  notes: StudyNote[];
  onOpenSyncModal: () => void;
  onAddStudyBlockFromNote: (title: string, courseCode: string) => void;
  onAskCopilotAboutNote: (note: StudyNote) => void;
}

const COURSE_FILTERS = ['All', 'PHIL 304', 'PSYC 210', 'HIST 412', 'ENGL 320'];

export function NotesView({
  notes,
  onOpenSyncModal,
  onAddStudyBlockFromNote,
  onAskCopilotAboutNote,
}: NotesViewProps) {
  const [courseFilter, setCourseFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState<string>(notes[0]?.id || '');

  const filteredNotes = notes.filter((n) => {
    const matchesCourse = courseFilter === 'All' || n.courseCode === courseFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.summary.toLowerCase().includes(q) ||
      n.courseCode.toLowerCase().includes(q);
    return matchesCourse && matchesSearch;
  });

  const activeNote =
    filteredNotes.find((n) => n.id === selectedNoteId) || filteredNotes[0] || null;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary">
            AI Notes &amp; Readings · {notes.length} synced briefs
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Synced reading briefs
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Structured thesis claims, primary excerpts, and seminar questions extracted from your course readings.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSyncModal}
          className="shrink-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-90 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            auto_awesome
          </span>
          <span>Synthesize new notes</span>
        </button>
      </header>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filter notes by course">
          {COURSE_FILTERS.map((course) => {
            const active = courseFilter === course;
            return (
              <button
                key={course}
                type="button"
                onClick={() => setCourseFilter(course)}
                className={`px-gutter-md py-gutter-xs min-h-[32px] rounded-full font-label text-label-md transition-colors duration-state-change whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high'
                }`}
              >
                {course === 'All' ? 'All courses' : course}
              </button>
            );
          })}
        </div>

        <label className="relative flex items-center w-full sm:w-64">
          <span className="sr-only">Search reading notes</span>
          <span aria-hidden="true" className="absolute left-gutter-md text-light-on-surface-variant pointer-events-none">
            <span className="material-symbols-outlined text-[18px]">search</span>
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes or claims..."
            className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:outline-none"
          />
        </label>
      </div>

      {/* Two-Column Note Index + Detail Reader */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
        <div className="xl:col-span-5 flex flex-col gap-gutter-sm">
          {filteredNotes.length === 0 ? (
            <div className="bg-light-surface-container-low rounded-card p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">No matching reading briefs</span>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Clear the search filter or paste new lecture notes to synthesize a brief.
              </p>
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`text-left rounded-card p-gutter-md flex flex-col gap-gutter-xs transition-colors duration-state-change ${
                    isSelected
                      ? 'bg-light-surface-container-lowest ring-1 ring-light-outline-variant'
                      : 'bg-light-surface-container-low hover:bg-light-surface-container'
                  }`}
                >
                  <div className="flex items-center justify-between gap-gutter-sm w-full">
                    <span className="font-label text-label-md text-light-secondary">{note.courseCode}</span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">{note.updatedAt}</span>
                  </div>
                  <h2 className="font-title text-title-md text-light-on-surface">{note.title}</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                    {note.summary}
                  </p>
                </button>
              );
            })
          )}
        </div>

        <div className="xl:col-span-7">
          {activeNote ? (
            <article className="bg-light-surface-container-lowest rounded-card p-gutter-lg flex flex-col gap-gutter-lg">
              <header className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-light-outline-variant">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-light-secondary">
                    {activeNote.courseCode} · {activeNote.sourceLabel}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {activeNote.updatedAt}
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {activeNote.title}
                </h2>
              </header>

              <section className="flex flex-col gap-gutter-xs">
                <h3 className="font-label text-label-md text-light-primary">Synthesis Summary</h3>
                <p className="font-body text-body-md text-light-on-surface text-pretty">
                  {activeNote.summary}
                </p>
              </section>

              <section className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-md text-light-on-surface">Extracted Thesis Claims</h3>
                <ul className="flex flex-col gap-gutter-xs">
                  {activeNote.keyClaims.map((claim, idx) => (
                    <li
                      key={idx}
                      className="bg-light-surface-container-low rounded-md p-gutter-md font-body text-body-md text-light-on-surface flex items-start gap-gutter-sm"
                    >
                      <span className="font-mono text-mono-sm text-light-secondary shrink-0 mt-0.5 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{claim}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {activeNote.discussionQuestions.length > 0 && (
                <section className="flex flex-col gap-gutter-sm">
                  <h3 className="font-label text-label-md text-light-on-surface">
                    Seminar Discussion Prompts
                  </h3>
                  <ul className="flex flex-col gap-gutter-xs">
                    {activeNote.discussionQuestions.map((q, idx) => (
                      <li
                        key={idx}
                        className="font-body text-body-md text-light-on-surface-variant pl-gutter-md border-l border-light-outline-variant"
                      >
                        {q}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Primary Excerpt
                </span>
                <p className="font-body text-body-sm text-light-on-surface italic">
                  &ldquo;{activeNote.rawExcerpt}&rdquo;
                </p>
              </section>

              <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => onAskCopilotAboutNote(activeNote)}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md hover:opacity-90 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span>Ask Copilot about this</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAddStudyBlockFromNote(`Review ${activeNote.title}`, activeNote.courseCode)
                  }
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    add_task
                  </span>
                  <span>Add study block</span>
                </button>
              </footer>
            </article>
          ) : null}
        </div>
      </div>
    </div>
  );
}
