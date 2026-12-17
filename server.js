
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const HORDE_BASE = 'https://aihorde.net/api/v2';
const HORDE_KEY = '0000000000';
const CLIENT_AGENT = 'FORGE-AI:1.0.0:contact-unavailable';

const hordeHeaders = {
  apikey: HORDE_KEY,
  'Client-Agent': CLIENT_AGENT,
  'Content-Type': 'application/json'
};

app.get('/api/status', (_req, res) => {
  res.json({
    ready: true,
    provider: 'AI Horde',
    model: 'Community image models'
  });
});

app.post('/api/generate', async (req, res) => {
  const {
    prompt,
    category = 'game asset',
    style = 'stylized game art'
  } = req.body || {};

  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({
      error: 'Write a description first.'
    });
  }

  if (prompt.length > 1500) {
    return res.status(400).json({
      error: 'Keep your description under 1500 characters.'
    });
  }

  const fullPrompt =
    `High quality video game ${category}. ` +
    `Art style: ${style}. ${prompt.trim()}. ` +
    'Professional game concept art, polished composition, ' +
    'detailed, suitable for a video game.';

  try {
    const submitResponse = await fetch(
      `${HORDE_BASE}/generate/async`,
      {
        method: 'POST',
        headers: hordeHeaders,
        body: JSON.stringify({
          prompt: fullPrompt,
          params: {
            n: 1,
            width: 768,
            height: 768,
            steps: 25
          },
          nsfw: false,
          censor_nsfw: true,
          shared: true,
          r2: true
        })
      }
    );

    const submitted = await submitResponse.json();

    if (!submitResponse.ok || !submitted.id) {
      throw new Error(
        submitted.message || 'Could not submit image request.'
      );
    }

    const requestId = submitted.id;
    const deadline = Date.now() + 12 * 60 * 1000;

    while (Date.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 5000));

      const checkResponse = await fetch(
        `${HORDE_BASE}/generate/check/${requestId}`,
        {
          headers: {
            apikey: HORDE_KEY,
            'Client-Agent': CLIENT_AGENT
          }
        }
      );

      const check = await checkResponse.json();

      if (!checkResponse.ok) {
        throw new Error('Could not check generation status.');
      }

      if (check.faulted) {
        throw new Error('Image generation failed. Try again.');
      }

      if (check.done) {
        const statusResponse = await fetch(
          `${HORDE_BASE}/generate/status/${requestId}`,
          {
            headers: {
              apikey: HORDE_KEY,
              'Client-Agent': CLIENT_AGENT
            }
          }
        );

        const status = await statusResponse.json();

        if (!statusResponse.ok) {
          throw new Error('Could not retrieve the image.');
        }

        const imageUrl = status.generations?.[0]?.img;

        if (!imageUrl) {
          throw new Error('No image was returned.');
        }

        const imageResponse = await fetch(imageUrl);

        if (!imageResponse.ok) {
          throw new Error('Could not download the image.');
        }

        const buffer = Buffer.from(
          await imageResponse.arrayBuffer()
        );

        const contentType =
          imageResponse.headers.get('content-type') || 'image/png';

        const mime = contentType.startsWith('image/')
          ? contentType
          : 'image/png';

        return res.json({
          image: `data:${mime};base64,${buffer.toString('base64')}`,
          provider: 'AI Horde',
          model: status.generations?.[0]?.model || 'Community model'
        });
      }
    }

    return res.status(504).json({
      error: 'The free image queue is taking too long. Try again later.'
    });

  } catch (err) {
    console.error('AI Horde error:', err);

    return res.status(502).json({
      error: err.message || 'Image generation failed.'
    });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`FORGE AI running on port ${port}`);
});

