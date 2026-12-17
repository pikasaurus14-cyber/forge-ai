import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 10000;

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

const styles = new Set([
  "Realistic AAA", "Stylized 3D", "Hand-painted", "Pixel art",
  "Low-poly", "Anime", "Comic book", "Watercolor", "Sci-fi", "Fantasy"
]);
const assetTypes = new Set([
  "Character concept", "Creature concept", "Environment", "Prop / 3D object",
  "Seamless texture", "Material study", "2D sprite", "Game icon",
  "UI element", "Weapon-free equipment prop", "Vehicle concept", "Loading screen"
]);

app.get("/api/status", (_req, res) => {
  res.json({ configured: Boolean(process.env.OPENAI_API_KEY) });
});

app.post("/api/generate", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error: "The image engine is not connected yet. Add OPENAI_API_KEY in your Render environment variables."
      });
    }

    const { prompt, style, assetType, aspect, quality, transparent } = req.body ?? {};
    if (typeof prompt !== "string" || prompt.trim().length < 4 || prompt.length > 1800) {
      return res.status(400).json({ error: "Enter a prompt between 4 and 1,800 characters." });
    }
    if (!styles.has(style) || !assetTypes.has(assetType)) {
      return res.status(400).json({ error: "Choose a valid asset type and art style." });
    }

    const sizes = {
      square: "1024x1024",
      landscape: "1536x1024",
      portrait: "1024x1536"
    };
    const finalPrompt = [
      "Create a polished, production-quality video game art asset.",
      `Asset category: ${assetType}.`,
      `Art direction: ${style}.`,
      `Creative brief: ${prompt.trim()}.`,
      "Make the subject clear, intentional, visually coherent, and useful as game production reference.",
      assetType === "Seamless texture"
        ? "Create a perfectly tileable seamless material texture, orthographic flat view, no perspective, no borders, no text."
        : "",
      assetType === "Game icon"
        ? "Use a centered readable silhouette, clean shape language, and a simple uncluttered background."
        : "",
      assetType === "2D sprite"
        ? "Show a clean isolated 2D game sprite with crisp edges and no UI, labels, or watermark."
        : "",
      transparent ? "Use a transparent background and isolate the asset cleanly." : ""
    ].filter(Boolean).join("\n");

    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.IMAGE_MODEL || "gpt-image-2.5-flare",
        prompt: finalPrompt,
        size: sizes[aspect] || sizes.square,
        quality: ["low", "medium", "high"].includes(quality) ? quality : "high",
        background: transparent ? "transparent" : "opaque",
        output_format: "png",
        n: 1
      })
    });

    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || `Image service returned ${response.status}.`;
      return res.status(response.status === 429 ? 429 : 502).json({ error: message });
    }
    const b64 = data?.data?.[0]?.b64_json;
    if (!b64) return res.status(502).json({ error: "The image service returned no image. Try again." });

    res.json({ image: `data:image/png;base64,${b64}`, model: process.env.IMAGE_MODEL || "gpt-image-2.5-flare" });
  } catch (error) {
    console.error("Generation error:", error);
    res.status(500).json({ error: "Something went wrong while generating. Please try again." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`FORGE AI running on port ${PORT}`));
