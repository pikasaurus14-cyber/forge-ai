# FORGE AI — Game Graphics Studio

A standalone AI-powered game graphics generator, designed for deployment on Render.

## Features
- Generate game concept art for characters, creatures, environments, props, textures, sprites, icons, UI, vehicles and loading screens.
- Art directions: realistic AAA, stylized 3D, hand-painted, pixel art, low-poly, anime, comic book, watercolor, sci-fi and fantasy.
- Square, landscape and portrait canvases.
- High, balanced and fast-draft quality settings.
- Optional transparent PNG backgrounds.
- Download generated PNGs and keep a browser-local gallery (up to 30 assets).

## Deploy to Render
1. Create a new **Web Service** in Render and connect this project repository.
2. Render detects `render.yaml`; use `npm install` as the build command and `npm start` as the start command.
3. In the Render service's Environment settings, add `OPENAI_API_KEY` with an API key from an OpenAI API project you are authorized to use.
4. Deploy. The app's image engine status changes to connected when the key is present.

Do not put the API key in frontend code, commit it to Git, or share it in chat. Keep it only in Render's private environment variables. Image generation uses API credits and may require organization verification and billing setup. Ask a parent/guardian to help with any account or payment setup.

## Configuration
- `OPENAI_API_KEY` — required, server-side secret.
- `IMAGE_MODEL` — optional; defaults to `gpt-image-2.5-flare`. You can change it to another image model available to your API project.

## Notes
- Generated images are stored in the browser's local storage, not in a permanent cloud gallery. Clearing browser data removes those local gallery entries.
- This tool generates 2D images and visual references. It does not create finished 3D meshes, rigged characters, or Unreal Engine project files yet.
- Transparent backgrounds and model features depend on current API/model availability.
