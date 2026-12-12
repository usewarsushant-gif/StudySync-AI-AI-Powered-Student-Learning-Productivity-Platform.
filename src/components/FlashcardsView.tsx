import { useEffect, useState } from 'react';
import type { Flashcard } from '../types';

interface FlashcardsViewProps {
  cards: Flashcard[];
  initialCourseFilter?: string;
  onRateCard: (id: string, rating: 'again' | 'hard' | 'good' | 'easy') => void;
  onAddCards: (newCards: Flashcard[]) => void;
}

const DECK_FILTERS = ['All', 'PSYC 210', 'PHIL 304', 'HIST 412', 'ENGL 320'];

export function FlashcardsView({
  cards,
  initialCourseFilter = 'PSYC 210',
  onRateCard,
  onAddCards,
}: FlashcardsViewProps) {
  const [courseFilter, setCourseFilter] = useState(initialCourseFilter);
  const [dueOnly, setDueOnly] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [aiTopic, setAiTopic] = useState('');
  const [aiCourse, setAiCourse] = useState('PSYC 210');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const [manualFront, setManualFront] = useState('');
  const [manualBack, setManualBack] = useState('');
  const [manualTag, setManualTag] = useState('Core Concept');

  useEffect(() => {
    setCourseFilter(initialCourseFilter);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [initialCourseFilter]);

  const deckCards = cards.filter((c) => {
    const matchesCourse = courseFilter === 'All' || c.courseCode === courseFilter;
    const matchesDue = !dueOnly || c.due;
    return matchesCourse && matchesDue;
  });

  const safeIndex = deckCards.length > 0 ? currentIndex % deckCards.length : 0;
  const activeCard = deckCards[safeIndex] || null;
  const totalDueCount = cards.filter(
    (c) => (courseFilter === 'All' || c.courseCode === courseFilter) && c.due
  ).length;

  const handleRate = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    if (!activeCard) return;
    setIsFlipped(false);
    onRateCard(activeCard.id, rating);
    if (rating === 'again' && deckCards.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % deckCards.length);
    }
  };

  const handleGenerateAiCards = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = aiTopic.trim();
    if (!topic) return;
    setIsGenerating(true);
    setGenError(null);
    try {
      const res = await fetch('/api/flashcards/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseCode: aiCourse, topic, count: 3 }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate flashcards.');
      }
      const generated: Flashcard[] = (data.cards || []).map(
        (c: { front: string; back: string; tag: string }, idx: number) => ({
          id: `fc-ai-${Date.now()}-${idx}`,
          courseCode: aiCourse,
          tag: c.tag || 'AI Prep',
          front: c.front,
          back: c.back,
          due: true,
          masteryCount: 0,
        })
      );
      if (generated.length > 0) {
        onAddCards(generated);
        setCourseFilter(aiCourse);
        setDueOnly(true);
        setCurrentIndex(0);
        setIsFlipped(false);
        setAiTopic('');
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate flashcards.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualFront.trim() || !manualBack.trim()) return;
    const targetCourse = courseFilter === 'All' ? 'PSYC 210' : courseFilter;
    onAddCards([
      {
        id: `fc-manual-${Date.now()}`,
        courseCode: targetCourse,
        tag: manualTag.trim() || 'Study Note',
        front: manualFront.trim(),
        back: manualBack.trim(),
        due: true,
        masteryCount: 0,
      },
    ]);
    setManualFront('');
    setManualBack('');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
            Spaced Repetition · {totalDueCount} cards due
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Flashcards &amp; exam prep
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Active recall practice across dual-process heuristics, Kantian autonomy, and historiography.
          </p>
        </div>

        <div className="flex items-center gap-gutter-xs bg-light-surface-container-low p-1 rounded-full self-start">
          <button
            type="button"
            onClick={() => {
              setDueOnly(true);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-gutter-md py-1.5 rounded-full font-label text-label-md whitespace-nowrap ${
              dueOnly
                ? 'bg-light-surface-container-lowest text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Due queue ({totalDueCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setDueOnly(false);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-gutter-md py-1.5 rounded-full font-label text-label-md whitespace-nowrap ${
              !dueOnly
                ? 'bg-light-surface-container-lowest text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Browse all
          </button>
        </div>
      </header>

      {/* Deck Course Tabs */}
      <div className="flex flex-wrap items-center gap-gutter-xs">
        {DECK_FILTERS.map((deck) => {
          const active = courseFilter === deck;
          return (
            <button
              key={deck}
              type="button"
              onClick={() => {
                setCourseFilter(deck);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`px-gutter-md py-gutter-xs min-h-[32px] rounded-full font-label text-label-md transition-colors duration-state-change whitespace-nowrap ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high'
              }`}
            >
              {deck === 'All' ? 'All decks' : deck}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
        {/* Main Review Stage */}
        <section className="xl:col-span-7 flex flex-col gap-gutter-md">
          {activeCard ? (
            <article className="bg-light-surface-container-lowest rounded-card p-gutter-lg flex flex-col gap-gutter-lg min-h-[320px] justify-between">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-label text-label-md text-light-secondary">
                    {activeCard.courseCode}
                  </span>
                  <span aria-hidden="true" className="text-light-outline">·</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {activeCard.tag}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Card {safeIndex + 1} of {deckCards.length}
                </span>
              </header>

              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className="flex-1 flex flex-col items-start justify-center text-left p-gutter-lg rounded-md bg-light-surface-container-low hover:bg-light-surface-container transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span className="font-mono text-mono-sm text-light-primary mb-gutter-sm">
                  {isFlipped ? 'Answer' : 'Prompt — click to reveal answer'}
                </span>
                <p className="font-headline text-headline-sm text-light-on-surface text-pretty">
                  {isFlipped ? activeCard.back : activeCard.front}
                </p>
              </button>

              {!isFlipped ? (
                <footer className="flex items-center justify-between gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentIndex((prev) => (prev + 1) % deckCards.length);
                      setIsFlipped(false);
                    }}
                    className="px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high whitespace-nowrap"
                  >
                    Skip card
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFlipped(true)}
                    className="px-gutter-lg py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container whitespace-nowrap"
                  >
                    Show answer
                  </button>
                </footer>
              ) : (
                <footer className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => handleRate('again')}
                    className="px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-error-container text-light-on-error-container font-label text-label-md hover:opacity-90"
                  >
                    Again
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high"
                  >
                    Hard
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md hover:opacity-90"
                  >
                    Good
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-success text-on-success font-label text-label-md hover:opacity-90"
                  >
                    Easy
                  </button>
                </footer>
              )}
            </article>
          ) : (
            <div className="bg-light-surface-container-low rounded-card p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <span className="material-symbols-outlined text-[36px] text-success" aria-hidden="true">
                task_alt
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Queue complete for {courseFilter === 'All' ? 'all courses' : courseFilter}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Switch to Browse all to review mastered cards or generate fresh practice cards on the right.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDueOnly(false)}
                className="px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
              >
                Browse all cards
              </button>
            </div>
          )}
        </section>

        {/* Right Deck Builder & AI Card Generator */}
        <aside className="xl:col-span-5 flex flex-col gap-gutter-lg">
          <form
            onSubmit={handleGenerateAiCards}
            className="bg-light-surface-container-lowest rounded-card p-gutter-lg flex flex-col gap-gutter-md"
          >
            <header className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-[20px] text-light-secondary" aria-hidden="true">
                auto_awesome
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Generate AI flashcards
              </h2>
            </header>
            <div className="flex flex-col gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Course</span>
                <select
                  value={aiCourse}
                  onChange={(e) => setAiCourse(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-secondary focus:outline-none"
                >
                  <option value="PSYC 210">PSYC 210 · Cognitive Science</option>
                  <option value="PHIL 304">PHIL 304 · Phenomenology &amp; Kant</option>
                  <option value="HIST 412">HIST 412 · Modern Europe</option>
                  <option value="ENGL 320">ENGL 320 · Critical Theory</option>
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Topic or concept</span>
                <input
                  type="text"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="e.g., Base-rate neglect & prospect theory"
                  className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-secondary focus:outline-none"
                />
              </label>
            </div>

            {genError && (
              <div className="bg-light-error-container text-light-on-error-container rounded-DEFAULT p-gutter-sm font-body text-body-sm">
                {genError}
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating || !aiTopic.trim()}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                auto_awesome
              </span>
              <span>{isGenerating ? 'Generating 3 cards…' : 'Generate 3 study cards'}</span>
            </button>
          </form>

          <form
            onSubmit={handleManualAdd}
            className="bg-light-surface-container-low rounded-card p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-title text-title-md text-light-on-surface">Add manual flashcard</h2>
            <input
              type="text"
              value={manualTag}
              onChange={(e) => setManualTag(e.target.value)}
              placeholder="Subtopic tag"
              className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none"
            />
            <input
              type="text"
              value={manualFront}
              onChange={(e) => setManualFront(e.target.value)}
              placeholder="Question or prompt"
              className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
            />
            <textarea
              rows={2}
              value={manualBack}
              onChange={(e) => setManualBack(e.target.value)}
              placeholder="Concise answer"
              className="px-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={!manualFront.trim() || !manualBack.trim()}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-DEFAULT bg-light-surface-container text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high disabled:opacity-50 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Save card to deck</span>
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
