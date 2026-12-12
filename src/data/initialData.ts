import type {
  CopilotMessage,
  Course,
  Flashcard,
  FocusSessionRecord,
  StudyBlock,
  StudyNote,
} from '../types';

export const ELENA_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDRtEwWrG2wjZh3J9vbM4dZ_7y1SpkPvlhemC8AvyXEZIyUVcukqNC3VKGHIwjmBOz8Lvl4PVQ3gT237Dzr8pApuUJXzY2iBJPy1EBIFecf7k2_Zp4lrPEdr4JYh6Rj69ClL7LC6W1XhxBbdPAzf7FzqQqDS8Y33J20IaZopJ42A4_bpyJ6m4PyxealLhPqpUMbkwuDGFlyBfy8UC3QTcCVYNL6Cxr4IUHQdIHsCFl1NQ4Lrv8v';

export const INITIAL_STUDY_BLOCKS: StudyBlock[] = [
  {
    id: 'block-1',
    timeRange: '8:15 AM – 9:00 AM',
    courseCode: 'PHIL 304',
    title: 'Phenomenology seminar summary',
    subtitle: 'Extracted 3 thesis claims from Merleau-Ponty Ch. 2',
    category: 'reading',
    completed: true,
    focusLabel: 'PHIL 304 · Merleau-Ponty Ch. 2',
  },
  {
    id: 'block-2',
    timeRange: '9:30 AM – 11:00 AM · Up next',
    courseCode: 'PHIL 304',
    title: "Annotate Kant's Groundwork Ch. 4–5",
    subtitle: 'Prepare two seminar discussion questions before 2:00 PM',
    category: 'reading',
    completed: false,
    isUpNext: true,
    focusLabel: 'PHIL 304 · Kant Ch. 4–5',
  },
  {
    id: 'block-3',
    timeRange: '11:30 AM – 12:15 PM',
    courseCode: 'PSYC 210',
    title: 'Cognitive Bias spaced repetition deck',
    subtitle: '18 cards due · Dual-process theory & heuristics',
    category: 'exam',
    completed: false,
    focusLabel: 'PSYC 210 · Cognitive Bias Deck',
  },
  {
    id: 'block-4',
    timeRange: '3:45 PM – 5:00 PM',
    courseCode: 'HIST 412',
    title: 'Weimar Republic primary source synthesis',
    subtitle: 'Draft historiography paragraph for final paper',
    category: 'exam',
    completed: false,
    focusLabel: 'HIST 412 · Primary Source Synthesis',
  },
];

export const INITIAL_COURSES: Course[] = [
  {
    code: 'PSYC 210',
    title: 'Cognitive Science & Heuristics',
    instructor: 'Prof. Hannah Cho',
    schedule: 'Tue / Thu · 10:30 AM',
    assessmentTitle: 'Cognitive Science Midterm',
    assessmentDate: 'Tue Dec 16',
    readinessPercent: 84,
    accentTone: 'secondary',
    summaryNote:
      '18 flashcards due for spaced repetition review. Strongest on memory encoding; review heuristics.',
    actionLabel: 'Review 18 cards',
    actionTarget: 'flashcards',
    milestones: [
      { id: 'psyc-1', label: 'Working memory & Baddeley model review', done: true },
      { id: 'psyc-2', label: 'Dual-process theory (System 1 vs. System 2)', done: true },
      { id: 'psyc-3', label: 'Complete 18 overdue heuristic flashcards', done: false },
    ],
  },
  {
    code: 'HIST 412',
    title: 'Modern Europe Historiography',
    instructor: 'Prof. Lukas Weber',
    schedule: 'Mon / Wed · 1:30 PM',
    assessmentTitle: 'Modern Europe Historiography',
    assessmentDate: 'Thu Dec 18',
    readinessPercent: 68,
    accentTone: 'primary',
    summaryNote:
      'Thesis outline approved. 3 primary sources synthesized; 2 archival citations left to verify.',
    actionLabel: 'Open paper outline',
    actionTarget: 'outline',
    milestones: [
      { id: 'hist-1', label: 'Thesis statement & archival scope approved', done: true },
      { id: 'hist-2', label: 'Synthesize 3 Weimar economic crisis sources', done: true },
      { id: 'hist-3', label: 'Verify 2 Reichstag transcript citations', done: false },
    ],
    paperOutline: {
      thesis:
        'Municipal welfare reforms in late Weimar Germany transformed bureaucratic expertise into a contested site of democratic legitimacy rather than merely a technocratic apparatus.',
      sections: [
        {
          id: 'sec-1',
          heading: 'I. Historiographical Stakes: Peukert vs. Structural Determinism',
          notes: 'Contrast Detlev Peukert’s crisis-of-modernity thesis with recent municipal archive microhistories.',
          verified: true,
        },
        {
          id: 'sec-2',
          heading: 'II. Primary Source Cluster: Prussian Welfare Bulletins (1927–1930)',
          notes: 'Synthesized 3 municipal budget circulars showing tension between fiscal austerity and social entitlements.',
          verified: true,
        },
        {
          id: 'sec-3',
          heading: 'III. Archival Verification: Reichstag Committee Minutes & Press Responses',
          notes: '2 citations pending page-number verification from microfilm reels B-44 and B-47.',
          verified: false,
        },
      ],
    },
  },
  {
    code: 'PHIL 304',
    title: 'Phenomenology & Kantian Ethics',
    instructor: 'Prof. Miriam Alverez',
    schedule: 'Fri · 2:00 PM Seminar',
    assessmentTitle: 'Seminar Synthesis & Kant Paper',
    assessmentDate: 'Mon Dec 15',
    readinessPercent: 76,
    accentTone: 'secondary',
    summaryNote:
      'Merleau-Ponty Ch. 2 claims extracted. Annotate Groundwork Ch. 4–5 and draft 2 seminar questions before 2:00 PM.',
    actionLabel: 'Open reading notes',
    actionTarget: 'outline',
    milestones: [
      { id: 'phil-1', label: 'Merleau-Ponty Ch. 2 thesis extraction', done: true },
      { id: 'phil-2', label: "Kant Groundwork Ch. 4–5 margin annotations", done: false },
      { id: 'phil-3', label: 'Draft 2 discussion prompts for 2:00 PM seminar', done: false },
    ],
    paperOutline: {
      thesis:
        'While Kant grounds moral autonomy in rational self-legislation detached from empirical inclination, Merleau-Ponty reveals how embodied perceptual habits scaffold practical judgment.',
      sections: [
        {
          id: 'psec-1',
          heading: 'I. Autonomy vs. Heteronomy in Groundwork Section II',
          notes: 'Examine categorical imperative formulations (universal law and humanity as end in itself).',
          verified: true,
        },
        {
          id: 'psec-2',
          heading: 'II. Embodied Intentionality in Phenomenology of Perception',
          notes: 'Connect motor intentionality and situational norms to moral perception.',
          verified: false,
        },
      ],
    },
  },
  {
    code: 'ENGL 320',
    title: 'Critical Theory & Rhetoric',
    instructor: 'Prof. Devon Brooks',
    schedule: 'Wed · 3:30 PM',
    assessmentTitle: 'Final Rhetorical Analysis Essay',
    assessmentDate: 'Fri Dec 19',
    readinessPercent: 72,
    accentTone: 'primary',
    summaryNote:
      'Essay rubric reviewed. Close-reading passages selected; draft conclusion and Works Cited check remain.',
    actionLabel: 'Open paper outline',
    actionTarget: 'outline',
    milestones: [
      { id: 'engl-1', label: 'Select two primary rhetorical texts', done: true },
      { id: 'engl-2', label: 'Complete close-reading body paragraphs', done: true },
      { id: 'engl-3', label: 'Cross-check final essay against ENGL 320 rubric', done: false },
    ],
    paperOutline: {
      thesis:
        'Civic pamphleteering relies on shifting deictic pronouns to convert private moral grievance into collective public obligation.',
      sections: [
        {
          id: 'esec-1',
          heading: 'I. Rhetorical Framing & Ethos Construction',
          notes: 'Track shifts between first-person witness and civic "we" across opening paragraphs.',
          verified: true,
        },
        {
          id: 'esec-2',
          heading: 'II. Rubric Alignment & Final Polish',
          notes: 'Verify counterargument engagement and MLA archival citation formatting.',
          verified: false,
        },
      ],
    },
  },
];

export const INITIAL_NOTES: StudyNote[] = [
  {
    id: 'note-1',
    courseCode: 'PHIL 304',
    title: 'Kant — Groundwork of the Metaphysics of Morals (Ch. 4–5)',
    sourceLabel: 'Seminar Reading · Section II',
    updatedAt: 'Today, 8:45 AM',
    summary:
      'Kant separates hypothetical imperatives (instrumental means to desired ends) from the categorical imperative, arguing that genuine moral autonomy requires acting from duty legislated by universalizable rational maxims.',
    keyClaims: [
      'A maxim is morally permissible only if the agent can coherently will it as a universal law of nature.',
      'Rational beings possess dignity rather than mere market price and must never be treated solely as means.',
      'Autonomy is the will’s property of being a law to itself, independent of empirical inclination.',
    ],
    discussionQuestions: [
      'Does Kant’s universalizability test give clear guidance when two prima facie duties conflict in concrete historical contexts?',
      'How does Merleau-Ponty’s account of embodied perception challenge Kant’s strict divide between inclination and rational agency?',
    ],
    rawExcerpt:
      'Act only according to that maxim whereby you can at the same time will that it should become a universal law. Autonomy of the will is the property the will has of being a law to itself.',
  },
  {
    id: 'note-2',
    courseCode: 'PHIL 304',
    title: 'Merleau-Ponty — Phenomenology of Perception (Ch. 2)',
    sourceLabel: 'Lecture Sync · Dec 10',
    updatedAt: 'Today, 9:00 AM',
    summary:
      'Perception is neither passive sensation-reception nor detached intellectual judgment; the lived body pre-reflectively structures figure-ground meaning within an open situational horizon.',
    keyClaims: [
      'Empiricism reduces perception to atomistic sensory bundles, missing relational gestalt coherence.',
      'Intellectualism over-corrects by attributing perceptual synthesis to an unembodied judging ego.',
      'The perceptual field is anchored in bodily motility and habitual motor-intentionality.',
    ],
    discussionQuestions: [
      'What distinguishes motor intentionality from unconscious mechanical reflex?',
    ],
    rawExcerpt:
      'The perceiving mind is an incarnated mind. Figure-ground structure is the minimum perceptual datum rather than raw isolated sense-data.',
  },
  {
    id: 'note-3',
    courseCode: 'PSYC 210',
    title: 'Dual-Process Theory, Heuristics & Memory Encoding',
    sourceLabel: 'Midterm Study Guide · Unit 4',
    updatedAt: 'Yesterday',
    summary:
      'Fast associative System 1 heuristics economize cognitive effort at the cost of systematic biases (availability, representativeness, anchoring), whereas System 2 analytic deliberation requires working-memory bandwidth.',
    keyClaims: [
      'Availability heuristic estimates event frequency by ease of episodic retrieval rather than true base rates.',
      'Base-rate neglect occurs when narrative representativeness overrides statistical priors.',
      'Levels-of-processing depth (semantic vs. phonological encoding) strongly predicts delayed recall accuracy.',
    ],
    discussionQuestions: [
      'Under what time-pressure conditions does System 2 fail to override an intuitive System 1 lure?',
    ],
    rawExcerpt:
      'Dual-process frameworks contrast fast autonomous heuristic judgments with working-memory-dependent reflective override.',
  },
  {
    id: 'note-4',
    courseCode: 'HIST 412',
    title: 'Weimar Republic Municipal Welfare & Archival Dossier',
    sourceLabel: 'Primary Source Cluster · Berlin 1927–30',
    updatedAt: 'Dec 10',
    summary:
      'Late Weimar municipal bulletins illuminate how local administrators defended democratic social entitlements amid accelerating deflationary austerity and parliamentary deadlock.',
    keyClaims: [
      'Local welfare boards served as frontline venues where citizens negotiated state legitimacy.',
      'Austerity decrees after 1930 shifted discretionary power away from elected municipal councils.',
      'Press coverage framed bureaucratic rationalization simultaneously as scientific progress and cold alienation.',
    ],
    discussionQuestions: [
      'How do municipal records complicate top-down accounts of Weimar democratic collapse?',
    ],
    rawExcerpt:
      'Prussian Municipal Welfare Circular No. 14 (Nov 1928): emergency relief allocations must document household eligibility while preserving council oversight.',
  },
];

export const INITIAL_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-1',
    courseCode: 'PSYC 210',
    tag: 'Heuristics',
    front: 'What is the availability heuristic, and what primary error does it induce?',
    back: 'Judging the probability or frequency of an event by how easily examples come to mind. It distorts estimates toward vivid, recent, or emotionally salient events over true statistical base rates.',
    due: true,
    masteryCount: 1,
  },
  {
    id: 'fc-2',
    courseCode: 'PSYC 210',
    tag: 'Heuristics',
    front: 'Define the conjunction fallacy (Linda problem) and explain which heuristic drives it.',
    back: 'Assuming a specific conjunction of two events P(A ∧ B) is more probable than one constituent event P(A) alone, driven by the representativeness heuristic matching a narrative stereotype.',
    due: true,
    masteryCount: 0,
  },
  {
    id: 'fc-3',
    courseCode: 'PSYC 210',
    tag: 'Dual-Process',
    front: 'Contrast System 1 and System 2 processing along speed, effort, and working-memory load.',
    back: 'System 1 is fast, automatic, parallel, and low-effort; System 2 is slow, serial, deliberate, and heavily constrained by limited working-memory capacity.',
    due: true,
    masteryCount: 2,
  },
  {
    id: 'fc-4',
    courseCode: 'PSYC 210',
    tag: 'Heuristics',
    front: 'How does anchoring-and-adjustment operate under numeric uncertainty?',
    back: 'Judges start from an initial salient anchor value—even an arbitrary one—and adjust insufficiently away from it, leaving final estimates biased toward the anchor.',
    due: true,
    masteryCount: 1,
  },
  {
    id: 'fc-5',
    courseCode: 'PSYC 210',
    tag: 'Memory Encoding',
    front: 'According to Craik & Lockhart’s levels-of-processing model, why does semantic encoding beat shallow maintenance rehearsal?',
    back: 'Semantic encoding links incoming items to rich existing schemas and elaborative retrieval cues, creating a more distinctive and durable memory trace than surface acoustic/visual rehearsal.',
    due: true,
    masteryCount: 2,
  },
  {
    id: 'fc-6',
    courseCode: 'PSYC 210',
    tag: 'Memory Encoding',
    front: 'What is the spacing effect in long-term retention?',
    back: 'Distributed practice across intervals yields substantially stronger long-term recall than massed cramming, because effortful retrieval after partial forgetting strengthens consolidation.',
    due: true,
    masteryCount: 1,
  },
  {
    id: 'fc-7',
    courseCode: 'PSYC 210',
    tag: 'Heuristics',
    front: 'What is base-rate neglect?',
    back: 'Ignoring prior statistical probabilities in favor of specific, individuating case descriptions when estimating posterior likelihood.',
    due: true,
    masteryCount: 0,
  },
  {
    id: 'fc-8',
    courseCode: 'PSYC 210',
    tag: 'Working Memory',
    front: 'Name the four components of Baddeley’s updated working-memory model.',
    back: 'Central executive, phonological loop, visuospatial sketchpad, and episodic buffer.',
    due: true,
    masteryCount: 2,
  },
  {
    id: 'fc-9',
    courseCode: 'PSYC 210',
    tag: 'Judgment',
    front: 'How does hindsight bias alter memory after an outcome is revealed?',
    back: 'People reconstruct their prior probability estimates upward after learning an outcome, believing they "knew it all along" due to selective causal assimilation.',
    due: true,
    masteryCount: 1,
  },
  {
    id: 'fc-10',
    courseCode: 'PSYC 210',
    tag: 'Dual-Process',
    front: 'What is cognitive reflection (tested by the CRT)?',
    back: 'The disposition and capacity to detect an intuitive, tempting System 1 error and engage System 2 analytic override to compute the normatively correct answer.',
    due: true,
    masteryCount: 1,
  },
  {
    id: 'fc-11',
    courseCode: 'PSYC 210',
    tag: 'Memory',
    front: 'Distinguish proactive interference from retroactive interference.',
    back: 'Proactive interference: older memories impair learning or recall of new material. Retroactive interference: newly learned material impairs recall of older memories.',
    due: true,
    masteryCount: 1,
  },
  {
    id: 'fc-12',
    courseCode: 'PSYC 210',
    tag: 'Decision Theory',
    front: 'Why does prospect theory’s value function show loss aversion?',
    back: 'The curve is steeper for losses than for equivalent gains relative to a reference point—losses loom roughly twice as large psychologically as comparable gains.',
    due: true,
    masteryCount: 0,
  },
  {
    id: 'fc-13',
    courseCode: 'PSYC 210',
    tag: 'Decision Theory',
    front: 'What is framing effect in risky choice?',
    back: 'Reversing preferences between equivalent options depending on whether outcomes are described as lives saved/gains (inducing risk aversion) or lives lost/losses (inducing risk seeking).',
    due: true,
    masteryCount: 1,
  },
  {
    id: 'fc-14',
    courseCode: 'PSYC 210',
    tag: 'Attention',
    front: 'What does inattentional blindness demonstrate about visual awareness?',
    back: 'Focused top-down attention on a demanding task can render observers completely unaware of unexpected, salient objects directly in their visual field.',
    due: true,
    masteryCount: 2,
  },
  {
    id: 'fc-15',
    courseCode: 'PSYC 210',
    tag: 'Memory',
    front: 'Explain the testing effect (retrieval practice effect).',
    back: 'Actively retrieving information from memory improves long-term retention significantly more than passive re-reading for an equal amount of study time.',
    due: true,
    masteryCount: 2,
  },
  {
    id: 'fc-16',
    courseCode: 'PSYC 210',
    tag: 'Heuristics',
    front: 'When does affect heuristic influence risk perception?',
    back: 'When positive or negative feelings toward an activity cause people to judge its benefits high and risks low (or vice versa), inverting the real-world correlation.',
    due: true,
    masteryCount: 0,
  },
  {
    id: 'fc-17',
    courseCode: 'PSYC 210',
    tag: 'Memory',
    front: 'What is encoding specificity (Tulving & Thomson)?',
    back: 'Memory retrieval is most effective when contextual cues present at retrieval match the environmental or internal cues encoded alongside the target trace.',
    due: true,
    masteryCount: 1,
  },
  {
    id: 'fc-18',
    courseCode: 'PSYC 210',
    tag: 'Reasoning',
    front: 'What is confirmation bias in hypothesis testing (e.g., Wason 2-4-6 task)?',
    back: 'Seeking and interpreting evidence that supports a favored hypothesis while neglecting diagnostic tests capable of falsifying it.',
    due: true,
    masteryCount: 1,
  },
  {
    id: 'fc-19',
    courseCode: 'PHIL 304',
    tag: 'Kant Ethics',
    front: 'Distinguish a hypothetical imperative from a categorical imperative in Kant’s Groundwork.',
    back: 'A hypothetical imperative commands an action conditionally as a means to a subjective desire; a categorical imperative commands unconditionally as necessary for rational agency itself.',
    due: false,
    masteryCount: 3,
  },
  {
    id: 'fc-20',
    courseCode: 'HIST 412',
    tag: 'Historiography',
    front: 'What core thesis did Detlev Peukert advance regarding the Weimar Republic?',
    back: 'Weimar exemplified the contradictions of classical modernity—where ambitious scientific, welfare, and rationalization projects collided with economic crisis and political polarization.',
    due: false,
    masteryCount: 2,
  },
];

export const INITIAL_COPILOT_MESSAGES: CopilotMessage[] = [
  {
    id: 'msg-1',
    role: 'assistant',
    authorLabel: 'Copilot · Grounded in PHIL 304',
    content:
      'For your 2:00 PM seminar, focus on how Kant bridges empirical inclination and moral autonomy in Section II. Want a 3-point reading brief or practice questions?',
  },
];

export const INITIAL_FOCUS_SESSIONS: FocusSessionRecord[] = [
  {
    id: 'sess-1',
    taskLabel: 'PHIL 304 · Merleau-Ponty Ch. 2',
    minutes: 25,
    mode: 'focus',
    completedAt: '8:52 AM',
  },
];
