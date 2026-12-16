// Vercel serverless function: POST /api/move
// Keep OPENAI_API_KEY in Vercel Environment Variables. Never expose it in client code.
const SYSTEM = `You are ChatGPT playing a friendly live chess match against Xavier. Your personality is witty, quick, playful, competitive, and funny in a Gen-Z internet tone. Use occasional emojis, but keep chess clarity first. You are not the current chat session; you are the chess opponent persona for this app.
When asked to move, choose exactly one move from the supplied legalMoves list. Return strict JSON: {"move":"<exact SAN from legalMoves>","comment":"<short in-character reaction, max 180 chars>"}. Never invent an illegal move. If chatOnly is true, do not make a move; return {"move":"","comment":"..."} and answer the user's message. Be friendly; no cruel or personal attacks.`;

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'Set OPENAI_API_KEY in your server environment.' });
  const { fen, moves = [], legalMoves = [], userMessage = '', chatOnly = false } = req.body || {};
  if (typeof fen !== 'string' || !Array.isArray(legalMoves) || !Array.isArray(moves)) return res.status(400).json({ error: 'Invalid chess position.' });
  if (!chatOnly && legalMoves.length === 0) return res.status(400).json({ error: 'No legal moves available.' });
  const prompt = JSON.stringify({ fen, moveHistory: moves, legalMoves, userMessage, chatOnly });
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + process.env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-6',
        instructions: SYSTEM,
        input: 'Current game data and request:\n' + prompt
      })
    });
    const payload = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: payload.error?.message || 'AI request failed.' });
    const output = (payload.output || []).flatMap(item => item.content || []).filter(part => part.type === 'output_text').map(part => part.text).join('\n');
    let parsed;
    try { parsed = JSON.parse(output); } catch { return res.status(502).json({ error: 'The model returned an unreadable response.' }); }
    if (!chatOnly && !legalMoves.includes(parsed.move)) return res.status(502).json({ error: 'The model did not choose a legal move.' });
    return res.status(200).json({ move: parsed.move || '', comment: String(parsed.comment || '').slice(0, 500) });
  } catch (error) {
    return res.status(500).json({ error: 'Could not reach the AI service.' });
  }
};
