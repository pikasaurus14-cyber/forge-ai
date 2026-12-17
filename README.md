# FORGE AI — Free image engine edition

A Node/Express game-graphics studio using Cloudflare Workers AI's FLUX.1 schnell model.

## Render environment variables
- `CLOUDFLARE_ACCOUNT_ID`: your Cloudflare account ID
- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token with Workers AI Read and Workers AI Edit permissions

Do not put these values in frontend files or commit them to GitHub. Add them only in Render → your service → Environment.

## Deploy
- Build command: `npm install`
- Start command: `npm start`
- Root directory: leave blank

Cloudflare's Workers Free plan includes 10,000 Neurons per day for Workers AI. When the daily free allocation is exhausted, requests stop until it resets; do not upgrade to a paid plan if you want to keep this free. Limits and pricing can change: https://developers.cloudflare.com/workers-ai/platform/pricing/

This app generates 2D images and game concept art, not finished 3D meshes or rigged characters.
