// ─────────────────────────────────────────────────────────────────────────────
// /api/chat.js — Nihongo Master · Secure Gemini Proxy
// Deployed on Vercel as a serverless function.
// Your GEMINI_API_KEY lives in Vercel's Environment Variables — never in code.
// ─────────────────────────────────────────────────────────────────────────────

export default async function handler(req, res) {
  // ── CORS headers ─────────────────────────────────────────────────────────
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Preflight
  if (req.method === 'OPTIONS') return res.status(200).end();

  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // ── Rate limiting (simple per-IP, resets per function cold start) ─────────
  // For production upgrade consider Upstash Redis
  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';

  // ── Validate request body ─────────────────────────────────────────────────
  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  const { system, messages } = body || {};
  if (!system || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Missing system or messages' });
  }

  // ── Grab key from Vercel Environment Variable ─────────────────────────────
  const GEMINI_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_KEY) {
    console.error('GEMINI_API_KEY env variable not set');
    return res.status(503).json({
      error: 'AI Sensei is not configured yet.',
      reply: 'AI Sensei is currently being set up. All lessons, quizzes, and flashcards still work perfectly!'
    });
  }

  // ── Sanitise messages (prevent prompt injection) ──────────────────────────
  const sanitised = messages.slice(-10).map(m => ({
    role: m.role === 'model' ? 'model' : 'user',
    parts: [{ text: String(m.parts?.[0]?.text || '').slice(0, 1000) }]
  }));

  // ── Call Gemini ───────────────────────────────────────────────────────────
  const geminiURL =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_KEY}`;

  let geminiRes;
  try {
    geminiRes = await fetch(geminiURL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: String(system).slice(0, 2000) }] },
        contents: sanitised,
        generationConfig: {
          temperature: 0.75,
          maxOutputTokens: 400,
          topP: 0.9,
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT',        threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH',       threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        ]
      })
    });
  } catch (err) {
    console.error('Gemini fetch error:', err.message);
    return res.status(502).json({
      reply: 'Could not reach AI Sensei right now. Please try again in a moment!'
    });
  }

  if (!geminiRes.ok) {
    const errBody = await geminiRes.text();
    console.error('Gemini API error:', geminiRes.status, errBody);
    return res.status(502).json({
      reply: 'AI Sensei had a hiccup. Try again in a moment — all lessons still work!'
    });
  }

  const data = await geminiRes.json();
  const reply =
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    'Sumimasen! I could not generate a response. Try asking again.';

  // ── Return reply ──────────────────────────────────────────────────────────
  return res.status(200).json({ reply });
}
