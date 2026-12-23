import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';

const app = express();
app.use(express.json({ limit: '20mb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 10 }));

app.post('/api/ai', async (req, res) => {
  const { prompt, images = [] } = req.body || {};
  const types = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (typeof prompt !== 'string' || !prompt || prompt.length > 30000 || !Array.isArray(images) || images.length > 4 ||
      images.some(i => !types.includes(i?.type) || typeof i.data !== 'string')) return res.status(400).json({ error: 'bad_request' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'no_api_key' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-6',
        max_tokens: 4000,
        messages: [{ role: 'user', content: [
          ...images.map(i => ({ type: 'image', source: { type: 'base64', media_type: i.type, data: i.data } })),
          { type: 'text', text: prompt }
        ] }]
      })
    });
    const data = await r.json();
    if (!r.ok) { console.error(data.error); return res.status(502).json({ error: 'ai_error' }); }
    res.json({ text: data.content.filter(c => c.type === 'text').map(c => c.text).join('') });
  } catch (e) { console.error(e); res.status(502).json({ error: 'ai_error' }); }
});

app.listen(process.env.PORT || 3001, () => console.log('API ready'));
