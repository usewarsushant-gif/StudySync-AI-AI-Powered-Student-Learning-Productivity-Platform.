import { useEffect, useRef, useState } from 'react';
import type { CopilotMessage } from '../types';

interface CopilotCardProps {
  messages: CopilotMessage[];
  isLoading: boolean;
  courseCount: number;
  onSendPrompt: (prompt: string) => void;
  onViewCourses: () => void;
}

const QUICK_PROMPTS = [
  {
    label: 'Summarize Ch. 4',
    icon: 'auto_awesome',
    prompt: 'Summarize Kant Groundwork Ch. 4',
  },
  {
    label: 'Quiz me (3 Qs)',
    icon: 'quiz',
    prompt: 'Quiz me on Cognitive Bias heuristics with 3 short questions',
  },
  {
    label: 'Seminar questions',
    icon: 'edit_note',
    prompt: 'Draft two seminar discussion questions for PHIL 304',
  },
];

export function CopilotCard({
  messages,
  isLoading,
  courseCount,
  onSendPrompt,
  onViewCourses,
}: CopilotCardProps) {
  const [input, setInput] = useState('');
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    onSendPrompt(trimmed);
  };

  return (
    <article className="bg-light-surface-container-lowest rounded-card p-gutter-lg flex flex-col gap-gutter-md">
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-xs">
          <span className="material-symbols-outlined text-[20px] text-light-secondary" aria-hidden="true">
            auto_awesome
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface whitespace-nowrap">
            StudySync Copilot
          </h2>
        </div>
        <button
          type="button"
          onClick={onViewCourses}
          className="shrink-0 inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary whitespace-nowrap"
        >
          <span>{courseCount} courses synced</span>
        </button>
      </header>

      {/* Conversation Thread */}
      <div ref={threadRef} className="flex flex-col gap-gutter-sm max-h-72 overflow-y-auto pr-1">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-md p-gutter-md flex flex-col gap-gutter-xs ${
              msg.role === 'user'
                ? 'bg-light-surface-container self-end max-w-[92%]'
                : msg.error
                  ? 'bg-light-error-container text-light-on-error-container'
                  : 'bg-light-surface-container-low'
            }`}
          >
            <span
              className={`font-label text-label-md ${
                msg.role === 'user'
                  ? 'text-light-on-surface-variant'
                  : msg.error
                    ? 'text-light-on-error-container'
                    : 'text-light-secondary'
              }`}
            >
              {msg.authorLabel}
            </span>
            <p
              className={`font-body text-body-md text-pretty whitespace-pre-line ${
                msg.error ? 'text-light-on-error-container' : 'text-light-on-surface'
              }`}
            >
              {msg.content}
            </p>
          </div>
        ))}
        {isLoading && (
          <div className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-secondary">
              Copilot · Synthesizing notes
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Reviewing synced readings and course outlines…
            </p>
          </div>
        )}
      </div>

      {/* Quick AI Prompt Chips */}
      <div className="flex flex-wrap items-center gap-gutter-xs">
        {QUICK_PROMPTS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            disabled={isLoading}
            onClick={() => onSendPrompt(chip.prompt)}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs min-h-[32px] rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-md transition-colors duration-state-change ease-out hover:bg-light-surface-container-high disabled:opacity-50 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
          >
            <span className="material-symbols-outlined text-[15px] text-light-secondary" aria-hidden="true">
              {chip.icon}
            </span>
            <span>{chip.label}</span>
          </button>
        ))}
      </div>

      {/* Copilot Ask Input */}
      <form onSubmit={handleSubmit} className="flex items-end gap-gutter-xs">
        <label className="flex-1 flex flex-col gap-gutter-xs">
          <span className="sr-only">Ask StudySync Copilot</span>
          <div className="relative flex items-center">
            <span aria-hidden="true" className="absolute left-gutter-md text-light-secondary pointer-events-none">
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about readings or exams..."
              className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-secondary focus:ring-1 focus:ring-light-secondary focus:outline-none"
            />
          </div>
        </label>
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="Send question to Copilot"
          className="inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-secondary text-light-on-secondary hover:opacity-90 disabled:opacity-50 transition-opacity duration-state-change shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_upward
          </span>
        </button>
      </form>
    </article>
  );
}
