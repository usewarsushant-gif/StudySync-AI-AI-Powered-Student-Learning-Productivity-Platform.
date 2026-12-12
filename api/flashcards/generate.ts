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
      topic?: string;
      count?: number;
    };

    const courseCode = (body.courseCode || 'PSYC 210').trim();
    const topic = (body.topic || '').trim();
    const count = Math.min(Math.max(Number(body.count) || 3, 1), 6);

    if (!topic) {
      return Response.json(
        { error: 'Please specify a topic for flashcard generation.' },
        { status: 400 }
      );
    }

    const ai = getClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Create ${count} rigorous university-level spaced-repetition flashcards for ${courseCode} on the topic: ${topic}. Each card should test conceptual precision, mechanisms, or primary arguments.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING, description: 'Focused question or concept prompt' },
              back: { type: Type.STRING, description: 'Clear, accurate 1-3 sentence academic answer' },
              tag: { type: Type.STRING, description: 'Short subtopic label' },
            },
            required: ['front', 'back', 'tag'],
          },
        },
      },
    });

    const cards = JSON.parse((response.text || '[]').trim());
    return Response.json({ cards });
  } catch (err) {
    const e = err as { statusCode?: number; status?: number; message?: string };
    const status = e?.statusCode || e?.status || 500;
    return Response.json(
      { error: e?.message || 'An unexpected AI service error occurred.' },
      { status }
    );
  }
}
