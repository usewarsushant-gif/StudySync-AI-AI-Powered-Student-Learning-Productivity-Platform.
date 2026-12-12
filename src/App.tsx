import { useCallback, useEffect, useState } from 'react';
import { CoursesView } from './components/CoursesView';
import { DashboardView } from './components/DashboardView';
import { FlashcardsView } from './components/FlashcardsView';
import { FocusTasksView } from './components/FocusTasksView';
import { NotesView } from './components/NotesView';
import { PaperOutlineModal } from './components/PaperOutlineModal';
import { Sidebar } from './components/Sidebar';
import { SyncNotesModal } from './components/SyncNotesModal';
import {
  INITIAL_COPILOT_MESSAGES,
  INITIAL_COURSES,
  INITIAL_FLASHCARDS,
  INITIAL_FOCUS_SESSIONS,
  INITIAL_NOTES,
  INITIAL_STUDY_BLOCKS,
} from './data/initialData';
import type {
  BlockCategory,
  CopilotMessage,
  Course,
  Flashcard,
  FocusSessionRecord,
  NavSection,
  StudyBlock,
  StudyNote,
} from './types';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio context restrictions
  }
}

function detectCourseCode(text: string): string {
  const match = text.match(/\b(PHIL|PSYC|HIST|ENGL)\s?\d{3}\b/i);
  if (match) {
    return match[0].toUpperCase().replace(/([A-Z]+)\s*(\d+)/, '$1 $2');
  }
  return 'Custom block';
}

function detectCategory(text: string): BlockCategory {
  const lower = text.toLowerCase();
  if (
    lower.includes('exam') ||
    lower.includes('midterm') ||
    lower.includes('quiz') ||
    lower.includes('deck') ||
    lower.includes('flashcard') ||
    lower.includes('rubric') ||
    lower.includes('essay') ||
    lower.includes('paper')
  ) {
    return 'exam';
  }
  return 'reading';
}

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [flashcardCourseFilter, setFlashcardCourseFilter] = useState<string>('PSYC 210');

  const [blocks, setBlocks] = useState<StudyBlock[]>(() =>
    loadStored('studysync_blocks_v1', INITIAL_STUDY_BLOCKS)
  );
  const [courses, setCourses] = useState<Course[]>(() =>
    loadStored('studysync_courses_v1', INITIAL_COURSES)
  );
  const [notes, setNotes] = useState<StudyNote[]>(() =>
    loadStored('studysync_notes_v1', INITIAL_NOTES)
  );
  const [flashcards, setFlashcards] = useState<Flashcard[]>(() =>
    loadStored('studysync_flashcards_v1', INITIAL_FLASHCARDS)
  );
  const [sessions, setSessions] = useState<FocusSessionRecord[]>(() =>
    loadStored('studysync_sessions_v1', INITIAL_FOCUS_SESSIONS)
  );
  const [copilotMessages, setCopilotMessages] = useState<CopilotMessage[]>(() =>
    loadStored('studysync_copilot_v1', INITIAL_COPILOT_MESSAGES)
  );

  const [copilotLoading, setCopilotLoading] = useState(false);
  const [outlineCourseCode, setOutlineCourseCode] = useState<string | null>(null);
  const [syncModalOpen, setSyncModalOpen] = useState(false);

  // Focus timer state
  const [timerMode, setTimerMode] = useState<'focus' | 'break'>('focus');
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [activeTaskLabel, setActiveTaskLabel] = useState('PHIL 304 · Kant Ch. 4–5');

  useEffect(() => {
    try {
      localStorage.setItem('studysync_blocks_v1', JSON.stringify(blocks));
    } catch {
      // Ignore storage quota errors
    }
  }, [blocks]);

  useEffect(() => {
    try {
      localStorage.setItem('studysync_courses_v1', JSON.stringify(courses));
    } catch {
      // Ignore storage quota errors
    }
  }, [courses]);

  useEffect(() => {
    try {
      localStorage.setItem('studysync_notes_v1', JSON.stringify(notes));
    } catch {
      // Ignore storage quota errors
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem('studysync_flashcards_v1', JSON.stringify(flashcards));
    } catch {
      // Ignore storage quota errors
    }
  }, [flashcards]);

  useEffect(() => {
    try {
      localStorage.setItem('studysync_sessions_v1', JSON.stringify(sessions));
    } catch {
      // Ignore storage quota errors
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem('studysync_copilot_v1', JSON.stringify(copilotMessages));
    } catch {
      // Ignore storage quota errors
    }
  }, [copilotMessages]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          playGentleChime();
          const mins = timerMode === 'focus' ? 25 : 5;
          const timeStr = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
          setSessions((curr) => [
            {
              id: `sess-${Date.now()}`,
              taskLabel: activeTaskLabel,
              minutes: mins,
              mode: timerMode,
              completedAt: timeStr,
            },
            ...curr,
          ]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerMode, activeTaskLabel]);

  const handleSelectTimerMode = (mode: 'focus' | 'break') => {
    setTimerRunning(false);
    setTimerMode(mode);
    setRemainingSeconds(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const handleToggleTimerRun = () => {
    if (remainingSeconds === 0) {
      setRemainingSeconds(timerMode === 'focus' ? 25 * 60 : 5 * 60);
    }
    setTimerRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setRemainingSeconds(timerMode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const handleToggleBlock = (id: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, completed: !b.completed } : b))
    );
  };

  const handleAddBlock = (title: string) => {
    const courseCode = detectCourseCode(title);
    const category = detectCategory(title);
    setBlocks((prev) => [
      ...prev,
      {
        id: `block-${Date.now()}`,
        timeRange: '5:15 PM – 6:00 PM',
        courseCode,
        title,
        subtitle: '',
        category,
        completed: false,
        focusLabel: courseCode === 'Custom block' ? title : `${courseCode} · ${title}`,
      },
    ]);
  };

  const handleAddDetailedBlock = (input: {
    title: string;
    subtitle: string;
    courseCode: string;
    timeRange: string;
    category: BlockCategory;
  }) => {
    setBlocks((prev) => [
      ...prev,
      {
        id: `block-${Date.now()}`,
        timeRange: input.timeRange,
        courseCode: input.courseCode,
        title: input.title,
        subtitle: input.subtitle,
        category: input.category,
        completed: false,
        focusLabel: `${input.courseCode} · ${input.title}`,
      },
    ]);
  };

  const handleDeleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleFocusBlock = (focusLabel: string) => {
    setActiveTaskLabel(focusLabel);
  };

  const handleRateFlashcard = (id: string, rating: 'again' | 'hard' | 'good' | 'easy') => {
    setFlashcards((prev) =>
      prev.map((card) => {
        if (card.id !== id) return card;
        if (rating === 'again') {
          return { ...card, due: true, masteryCount: 0 };
        }
        return {
          ...card,
          due: false,
          masteryCount: card.masteryCount + (rating === 'easy' ? 2 : 1),
        };
      })
    );
  };

  const handleAddFlashcards = (newCards: Flashcard[]) => {
    setFlashcards((prev) => [...newCards, ...prev]);
  };

  const handleToggleMilestone = (courseCode: string, milestoneId: string) => {
    setCourses((prev) =>
      prev.map((course) => {
        if (course.code !== courseCode) return course;
        const nextMilestones = course.milestones.map((m) =>
          m.id === milestoneId ? { ...m, done: !m.done } : m
        );
        const doneCount = nextMilestones.filter((m) => m.done).length;
        const pct = Math.round((doneCount / nextMilestones.length) * 100);
        return {
          ...course,
          milestones: nextMilestones,
          readinessPercent: pct,
        };
      })
    );
  };

  const handleToggleOutlineSection = (courseCode: string, sectionId: string) => {
    setCourses((prev) =>
      prev.map((course) => {
        if (course.code !== courseCode || !course.paperOutline) return course;
        const nextSections = course.paperOutline.sections.map((sec) =>
          sec.id === sectionId ? { ...sec, verified: !sec.verified } : sec
        );
        const verifiedCount = nextSections.filter((s) => s.verified).length;
        const readinessPercent = Math.max(
          40,
          Math.min(100, Math.round((verifiedCount / nextSections.length) * 100))
        );
        return {
          ...course,
          readinessPercent,
          paperOutline: {
            ...course.paperOutline,
            sections: nextSections,
          },
        };
      })
    );
  };

  const sendCopilotPrompt = useCallback(
    async (promptText: string) => {
      const trimmed = promptText.trim();
      if (!trimmed) return;

      const userMsg: CopilotMessage = {
        id: `msg-u-${Date.now()}`,
        role: 'user',
        authorLabel: 'You',
        content: trimmed,
      };

      const historyPayload = copilotMessages
        .filter((m) => !m.error)
        .slice(-6)
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      setCopilotMessages((prev) => [...prev, userMsg]);
      setCopilotLoading(true);

      const psycDue = flashcards.filter((c) => c.courseCode === 'PSYC 210' && c.due).length;
      const pendingBlocks = blocks
        .filter((b) => !b.completed)
        .map((b) => `${b.courseCode}: ${b.title} (${b.timeRange})`)
        .join('; ');

      const contextSummary = [
        `Active timer task: ${activeTaskLabel}`,
        `Pending today's study blocks: ${pendingBlocks || 'All completed'}`,
        `PSYC 210 flashcards due: ${psycDue}`,
        `Synced notes: ${notes.map((n) => `${n.courseCode} - ${n.title}`).join('; ')}`,
      ].join('\n');

      try {
        const res = await fetch('/api/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: trimmed,
            history: historyPayload,
            contextSummary,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Copilot request failed.');
        }

        const aiMsg: CopilotMessage = {
          id: `msg-a-${Date.now()}`,
          role: 'assistant',
          authorLabel: 'Copilot · StudySync AI',
          content: data.reply,
        };
        setCopilotMessages((prev) => [...prev, aiMsg]);
      } catch (err) {
        const errText =
          err instanceof Error
            ? err.message
            : 'Unable to reach StudySync Copilot. Please try again.';
        setCopilotMessages((prev) => [
          ...prev,
          {
            id: `msg-e-${Date.now()}`,
            role: 'assistant',
            authorLabel: 'Copilot · Connection notice',
            content: errText,
            error: true,
          },
        ]);
      } finally {
        setCopilotLoading(false);
      }
    },
    [activeTaskLabel, blocks, copilotMessages, flashcards, notes]
  );

  const handleNoteSynthesized = (newNote: StudyNote, suggestedBlockTitle?: string) => {
    setNotes((prev) => [newNote, ...prev]);
    if (suggestedBlockTitle) {
      setBlocks((prev) => [
        ...prev,
        {
          id: `block-sync-${Date.now()}`,
          timeRange: '5:15 PM – 6:00 PM',
          courseCode: newNote.courseCode,
          title: suggestedBlockTitle,
          subtitle: `From synced note: ${newNote.title}`,
          category: 'reading',
          completed: false,
          focusLabel: `${newNote.courseCode} · ${suggestedBlockTitle}`,
        },
      ]);
    }
    setCopilotMessages((prev) => [
      ...prev,
      {
        id: `msg-sync-${Date.now()}`,
        role: 'assistant',
        authorLabel: `Copilot · Synced ${newNote.courseCode}`,
        content: `Synthesized "${newNote.title}": ${newNote.summary}`,
      },
    ]);
  };

  const activeOutlineCourse =
    courses.find((c) => c.code === outlineCourseCode) || null;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      <Sidebar activeNav={activeNav} onSelectNav={setActiveNav} />

      <main className="flex-1 p-gutter-lg lg:p-page-margin max-w-[1440px] w-full">
        {activeNav === 'dashboard' && (
          <DashboardView
            blocks={blocks}
            courses={courses}
            flashcards={flashcards}
            streakDays={12}
            timerMode={timerMode}
            remainingSeconds={remainingSeconds}
            timerRunning={timerRunning}
            activeTaskLabel={activeTaskLabel}
            copilotMessages={copilotMessages}
            copilotLoading={copilotLoading}
            onToggleBlock={handleToggleBlock}
            onAddBlock={handleAddBlock}
            onFocusBlock={handleFocusBlock}
            onSelectTimerMode={handleSelectTimerMode}
            onToggleTimerRun={handleToggleTimerRun}
            onResetTimer={handleResetTimer}
            onSendCopilotPrompt={sendCopilotPrompt}
            onOpenSyncModal={() => setSyncModalOpen(true)}
            onOpenFlashcards={(code) => {
              if (code) setFlashcardCourseFilter(code);
              setActiveNav('flashcards');
            }}
            onOpenOutline={(code) => setOutlineCourseCode(code)}
            onOpenCourses={() => setActiveNav('courses')}
          />
        )}

        {activeNav === 'notes' && (
          <NotesView
            notes={notes}
            onOpenSyncModal={() => setSyncModalOpen(true)}
            onAddStudyBlockFromNote={(title, courseCode) => {
              handleAddDetailedBlock({
                title,
                subtitle: 'Added from synced reading brief',
                courseCode,
                timeRange: '5:15 PM – 6:00 PM',
                category: 'reading',
              });
              setActiveNav('dashboard');
            }}
            onAskCopilotAboutNote={(note) => {
              setActiveNav('dashboard');
              void sendCopilotPrompt(
                `Summarize the key exam takeaways and seminar angles from ${note.courseCode}: ${note.title}`
              );
            }}
          />
        )}

        {activeNav === 'flashcards' && (
          <FlashcardsView
            cards={flashcards}
            initialCourseFilter={flashcardCourseFilter}
            onRateCard={handleRateFlashcard}
            onAddCards={handleAddFlashcards}
          />
        )}

        {activeNav === 'focus' && (
          <FocusTasksView
            blocks={blocks}
            sessions={sessions}
            timerMode={timerMode}
            remainingSeconds={remainingSeconds}
            timerRunning={timerRunning}
            activeTaskLabel={activeTaskLabel}
            onToggleBlock={handleToggleBlock}
            onDeleteBlock={handleDeleteBlock}
            onAddDetailedBlock={handleAddDetailedBlock}
            onFocusBlock={handleFocusBlock}
            onSelectTimerMode={handleSelectTimerMode}
            onToggleTimerRun={handleToggleTimerRun}
            onResetTimer={handleResetTimer}
          />
        )}

        {activeNav === 'courses' && (
          <CoursesView
            courses={courses}
            onToggleMilestone={handleToggleMilestone}
            onOpenFlashcards={(code) => {
              setFlashcardCourseFilter(code);
              setActiveNav('flashcards');
            }}
            onOpenOutline={(code) => setOutlineCourseCode(code)}
            onOpenNotes={() => setActiveNav('notes')}
          />
        )}
      </main>

      <PaperOutlineModal
        course={activeOutlineCourse}
        onClose={() => setOutlineCourseCode(null)}
        onToggleSection={handleToggleOutlineSection}
        onAskCopilot={(prompt) => {
          setActiveNav('dashboard');
          void sendCopilotPrompt(prompt);
        }}
      />

      <SyncNotesModal
        isOpen={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        onQuickSync={() => {
          setActiveNav('dashboard');
          void sendCopilotPrompt('Sync latest PHIL 304 & PSYC 210 lecture highlights and summarize the top 2 priorities for today.');
        }}
        onNoteSynthesized={handleNoteSynthesized}
      />
    </div>
  );
}
