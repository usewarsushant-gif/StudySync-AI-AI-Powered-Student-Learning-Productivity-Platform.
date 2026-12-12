import { GoogleGenAI, Type } from '@google/genai';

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
      courseCode?: string;
      title?: string;
      rawText?: string;
    };

    const rawText = (body.rawText || '').trim();
    const title = (body.title || '').trim();
    const courseCode = (body.courseCode || 'PHIL 304').trim();

    if (!rawText || rawText.length < 15) {
      return Response.json(
        { error: 'Please provide at least a short paragraph of lecture or reading notes to synthesize.' },
        { status: 400 }
      );
    }

    const ai = getClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Course: ${courseCode}\nReading / Lecture Title: ${title || 'Lecture Notes'}\n\nNotes:\n${rawText}`,
      config: {
        systemInstruction:
          'Synthesize academic lecture notes into a concise 2-sentence summary, 3 distinct thesis claims, 2 seminar discussion questions, and 1 recommended 45-minute study block title.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            keyClaims: { type: Type.ARRAY, items: { type: Type.STRING } },
            discussionQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedBlockTitle: { type: Type.STRING },
          },
          required: ['summary', 'keyClaims', 'discussionQuestions', 'suggestedBlockTitle'],
        },
      },
    });

    const parsed = JSON.parse((response.text || '{}').trim());
    return Response.json(parsed);
  } catch (err) {
    const e = err as { statusCode?: number; status?: number; message?: string };
    const status = e?.statusCode || e?.status || 500;
    return Response.json(
      { error: e?.message || 'An unexpected AI service error occurred.' },
      { status }
    );
  }
}
