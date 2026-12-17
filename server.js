const express = require('express');
const path = require('path');
const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/status', (_req, res) => {
  const ready = Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN);
  res.json({ ready, provider: 'Cloudflare Workers AI', model: 'FLUX.1 schnell' });
});

app.post('/api/generate', async (req, res) => {
  const { prompt, category = 'game asset', style = 'stylized game art' } = req.body || {};
  if (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_API_TOKEN) {
    return res.status(503).json({ error: 'Image engine is not connected yet. Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in Render → Environment.' });
  }
  if (typeof prompt !== 'string' || !prompt.trim()) return res.status(400).json({ error: 'Write a description for your game graphic first.' });
  if (prompt.length > 1500) return res.status(400).json({ error: 'Please keep your description under 1,500 characters.' });

  const fullPrompt = `Create a polished ${category} for a video game. Art direction: ${style}. ${prompt.trim()}. Professional game art, clear readable silhouette, carefully composed, high detail.`;
  try {
    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(process.env.CLOUDFLARE_ACCOUNT_ID)}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt: fullPrompt })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) {
      const detail = data.errors?.map(e => e.message).filter(Boolean).join('; ') || `Cloudflare returned HTTP ${response.status}`;
      return res.status(502).json({ error: detail });
    }
    const image = typeof data.result === 'string' ? data.result : data.result?.image;
    if (!image) return res.status(502).json({ error: 'The image engine returned an unexpected response. Please try again.' });
    res.json({ image: `data:image/png;base64,${image}`, provider: 'Cloudflare Workers AI', model: 'FLUX.1 schnell' });
  } catch (err) {
    console.error('Generation error:', err);
    res.status(500).json({ error: 'Could not reach the image engine. Please try again in a moment.' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`FORGE AI running on port ${port}`));
