import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Google GenAI client lazily or safely
function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// 1. Auto AI Captions Generation Route
app.post("/api/generate-captions", async (req, res) => {
  try {
    const { videoContext, rawTranscript, duration = 30 } = req.body;
    const ai = getAI();

    const prompt = `You are an expert video editor AI like Whisper & CapCut. 
Generate precise timed captions for a ${duration}-second video clip.
Context / Topic of Video: "${videoContext || 'A creative vlog and demonstration video'}"
${rawTranscript ? `Raw text or audio script: "${rawTranscript}"` : 'Create engaging, punchy, viral video captions spread evenly across the clip.'}

Return a valid JSON array of caption segments covering timestamp 0 to ${duration} seconds.
Each item must have:
- start (number in seconds, e.g. 0.5)
- end (number in seconds, e.g. 3.2)
- text (string, short punchy caption line with emojis or dynamic highlights)
- keyword (string, 1-2 important words to highlight in color)
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              start: { type: Type.NUMBER },
              end: { type: Type.NUMBER },
              text: { type: Type.STRING },
              keyword: { type: Type.STRING },
            },
            required: ["start", "end", "text"],
          },
        },
      },
    });

    const captions = JSON.parse(response.text || "[]");
    res.json({ success: true, captions });
  } catch (err: any) {
    console.error("Error generating captions:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to generate captions" });
  }
});

// 2. Generate AI Background Image for Background Replacement
app.post("/api/generate-ai-background", async (req, res) => {
  try {
    const { prompt = "Modern futuristic podcast studio with warm ambient neon lighting and cozy bookshelves" } = req.body;
    const ai = getAI();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-image",
      contents: {
        parts: [
          {
            text: `High quality studio background photo for video background replacement: ${prompt}. Clean depth of field, vibrant colors, cinematic photography, no people in the picture.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    });

    let imageUrl = null;
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          imageUrl = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) {
      throw new Error("No image data returned from Gemini.");
    }

    res.json({ success: true, imageUrl });
  } catch (err: any) {
    console.error("Error generating background image:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to generate background image" });
  }
});

// 3. AI Script / Video Improvement Suggestions
app.post("/api/ai-script-enhance", async (req, res) => {
  try {
    const { script } = req.body;
    const ai = getAI();

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `You are an AI video director. Improve this video script/talking points for YouTube Shorts / TikTok reels. Suggest visual cuts, tone adjustments, and background music vibe:\n\n"${script}"`,
    });

    res.json({ success: true, enhancement: response.text });
  } catch (err: any) {
    console.error("Error enhancing script:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to enhance script" });
  }
});

// Vite middleware & Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
