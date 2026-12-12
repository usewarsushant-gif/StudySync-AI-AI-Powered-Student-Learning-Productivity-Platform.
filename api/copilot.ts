import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-4-hydrogen';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error('GEMINI_API_KEY is not configured. Add it in your Vercel Project Environment Variables.');
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      prompt?: string;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
      contextSummary?: string;
    };

    const prompt = (body.prompt || '').trim();
    if (!prompt) {
      return Response.json({ error: 'Prompt is required.' }, { status: 400 });
    }

    const ai = getClient();
    const historyLines = (body.history || [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Copilot'}: ${m.content}`)
      .join('\n');

    const systemInstruction = [
      'You are StudySync Copilot, a sharp, concise graduate-level academic study partner for Elena Vance (M.A. Philosophy & Cognitive Science).',
      'Ground your responses in her Fall Finals Week courses: PHIL 304 (Kant Groundwork & Merleau-Ponty Phenomenology), PSYC 210 (Cognitive Science, Memory Encoding & Dual-Process Heuristics), HIST 412 (Modern Europe Historiography & Weimar Republic), and ENGL 320 (Critical Theory & Rhetoric).',
      'Keep responses crisp, well-structured, and under 120 words unless the user asks for an outline or multi-question quiz. Use plain text with numbered items or concise sentences—never use markdown headings or filler.',
      body.contextSummary ? `Current student workspace state:\n${body.contextSummary}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const fullContents = historyLines
      ? `Recent conversation:\n${historyLines}\n\nStudent request: ${prompt}`
      : prompt;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: fullContents,
      config: { systemInstruction },
    });

    const reply = (response.text || '').trim();
    if (!reply) {
      return Response.json({ error: 'Empty response received from StudySync Copilot.' }, { status: 502 });
    }

    return Response.json({ reply, groundedCourse: 'StudySync AI' });
  } catch (err) {
    const e = err as { statusCode?: number; status?: number; message?: string };
    const status = e?.statusCode || e?.status || 500;
    return Response.json(
      { error: e?.message || 'An unexpected AI service error occurred.' },
      { status }
    );
  }
}
