import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error('GEMINI_API_KEY is not configured. Add your API key in Settings > Secrets.');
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

function extractStatusAndMessage(err: unknown): { status: number; message: string } {
  const e = err as { statusCode?: number; status?: number; message?: string };
  const rawMessage = e?.message || 'An unexpected AI service error occurred.';
  if (e?.statusCode) {
    return { status: e.statusCode, message: rawMessage };
  }
  if (rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (rawMessage.includes('403') || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API key permission error. Please verify your key in Settings > Secrets.',
    };
  }
  return { status: e?.status || 500, message: rawMessage };
}

interface CopilotRequestBody {
  prompt?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  contextSummary?: string;
}

interface AnalyzeNoteRequestBody {
  courseCode?: string;
  title?: string;
  rawText?: string;
}

interface GenerateCardsRequestBody {
  courseCode?: string;
  topic?: string;
  count?: number;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/copilot', async (req, res) => {
    try {
      const body = req.body as CopilotRequestBody;
      const prompt = (body.prompt || '').trim();
      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required.' });
        return;
      }

      const ai = getAiClient();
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
        config: {
          systemInstruction,
        },
      });

      const reply = (response.text || '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response received from StudySync Copilot.' });
        return;
      }

      res.json({ reply, groundedCourse: 'StudySync AI' });
    } catch (err) {
      const { status, message } = extractStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/notes/analyze', async (req, res) => {
    try {
      const body = req.body as AnalyzeNoteRequestBody;
      const rawText = (body.rawText || '').trim();
      const title = (body.title || '').trim();
      const courseCode = (body.courseCode || 'PHIL 304').trim();

      if (!rawText || rawText.length < 15) {
        res.status(400).json({ error: 'Please provide at least a short paragraph of lecture or reading notes to synthesize.' });
        return;
      }

      const ai = getAiClient();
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
              keyClaims: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              discussionQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              suggestedBlockTitle: { type: Type.STRING },
            },
            required: ['summary', 'keyClaims', 'discussionQuestions', 'suggestedBlockTitle'],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = extractStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/flashcards/generate', async (req, res) => {
    try {
      const body = req.body as GenerateCardsRequestBody;
      const courseCode = (body.courseCode || 'PSYC 210').trim();
      const topic = (body.topic || '').trim();
      const count = Math.min(Math.max(Number(body.count) || 3, 1), 6);

      if (!topic) {
        res.status(400).json({ error: 'Please specify a topic for flashcard generation.' });
        return;
      }

      const ai = getAiClient();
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
      res.json({ cards });
    } catch (err) {
      const { status, message } = extractStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudySync AI server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
