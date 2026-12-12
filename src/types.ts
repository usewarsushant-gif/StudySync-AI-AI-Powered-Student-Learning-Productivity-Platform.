export type NavSection = 'dashboard' | 'notes' | 'flashcards' | 'focus' | 'courses';

export type BlockCategory = 'reading' | 'exam';

export type BlockFilter = 'all' | BlockCategory;

export interface StudyBlock {
  id: string;
  timeRange: string;
  courseCode: string;
  title: string;
  subtitle: string;
  category: BlockCategory;
  completed: boolean;
  isUpNext?: boolean;
  focusLabel: string;
}

export interface StudyNote {
  id: string;
  courseCode: string;
  title: string;
  sourceLabel: string;
  updatedAt: string;
  summary: string;
  keyClaims: string[];
  discussionQuestions: string[];
  rawExcerpt: string;
}

export interface Flashcard {
  id: string;
  courseCode: string;
  tag: string;
  front: string;
  back: string;
  due: boolean;
  masteryCount: number;
}

export interface CourseMilestone {
  id: string;
  label: string;
  done: boolean;
}

export interface Course {
  code: string;
  title: string;
  instructor: string;
  schedule: string;
  assessmentTitle: string;
  assessmentDate: string;
  readinessPercent: number;
  accentTone: 'secondary' | 'primary';
  summaryNote: string;
  actionLabel: string;
  actionTarget: 'flashcards' | 'outline';
  milestones: CourseMilestone[];
  paperOutline?: {
    thesis: string;
    sections: Array<{ id: string; heading: string; notes: string; verified: boolean }>;
  };
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  authorLabel: string;
  content: string;
  error?: boolean;
}

export interface FocusSessionRecord {
  id: string;
  taskLabel: string;
  minutes: number;
  mode: 'focus' | 'break';
  completedAt: string;
}
