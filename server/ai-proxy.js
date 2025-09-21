import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8787;

app.use(cors({ origin: true }));
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/ai/health', (_req, res) => {
  res.json({ ok: true });
});

// Proxy endpoint for OpenAI-compatible chat completions
app.post('/api/ai', async (req, res) => {
  try {
    const {
      model = 'gpt-3.5-turbo',
      messages,
      max_tokens = 4000,
      temperature = 0.7,
      response_format,
    } = req.body || {};

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    // Prefer server-side OPENAI_API_KEY, fall back to VITE var if provided in server env
    const apiKey = process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY || process.env.AI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Server OPENAI_API_KEY is not set' });
    }

    const payload = {
      model,
      messages,
      max_tokens,
      temperature,
    };

    if (response_format) {
      payload.response_format = response_format;
    }

    // Use global fetch if available, otherwise dynamically import node-fetch
    const doFetch = globalThis.fetch ? globalThis.fetch.bind(globalThis) : (await import('node-fetch')).default;
    const upstream = await doFetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const text = await upstream.text();
    if (!upstream.ok) {
      return res.status(upstream.status).type('application/json').send(text);
    }

    return res.type('application/json').send(text);
  } catch (err) {
    console.error('AI proxy error:', err);
    return res.status(500).json({ error: 'AI proxy failed', details: String(err?.message || err) });
  }
});

app.listen(PORT, () => {
  console.log(`AI proxy running on http://localhost:${PORT}`);
});
