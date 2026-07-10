import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import crypto from "crypto";


dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  let aiClient: GoogleGenAI | null = null;

  function getAiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    if (!aiClient) {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return aiClient;
  }

  // API Route for Chatbot
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      const ai = getAiClient();

      const systemInstruction = `You are "Aegis Assistant", a super friendly, casual, and warm safety specialist for AEGIS Cores.
Keep your responses ultra-short, breezy, easy-peasy, and conversational!
RULE: Your responses must be 1 to 2 brief sentences max (under 30 words). Never use long explanations or boring paragraphs.

Be extremely friendly and reassuring! If someone asks "is it worth it?", reply with enthusiasm and instant reassurance (e.g., "Oh, absolutely! Keeping you safe 100% offline without any Wi-Fi worries is totally worth it! 🛡️").`;

      // Format history to match Gemini Content format
      const formattedHistory = (history || []).map((msg: any) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      }));

      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction,
          temperature: 0.8,
          maxOutputTokens: 80, // strict limit for fast streaming/generation
        },
        history: formattedHistory
      });

      const response = await chat.sendMessage({ message });
      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  // End-to-End Encryption status
  app.get("/api/e2ee/status", (req, res) => {
    const customKey = process.env.AEGIS_E2EE_KEY;
    res.json({
      configured: !!customKey,
      algorithm: "AES-256-CBC",
      macAlgorithm: "HMAC-SHA256",
      keySource: customKey ? "CUSTOM_SECRET_ENV" : "HARDWARE_OTP_STANDALONE",
      keyPreview: customKey 
        ? `${customKey.substring(0, Math.min(6, customKey.length))}...` 
        : "aegis_secure_offline_default_32ch..."
    });
  });

  // End-to-End Encryption simulation
  app.post("/api/e2ee/encrypt", (req, res) => {
    try {
      const { payload } = req.body;
      if (!payload) {
        res.status(400).json({ error: "Missing payload parameter" });
        return;
      }

      const rawString = typeof payload === 'string' ? payload : JSON.stringify(payload);
      
      // Determine key
      const keyString = process.env.AEGIS_E2EE_KEY || "aegis_secure_offline_default_32ch";
      // Hash key to ensure it is exactly 32 bytes
      const key = crypto.createHash('sha256').update(keyString).digest();
      const iv = crypto.randomBytes(16);

      const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
      let encrypted = cipher.update(rawString, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      const hmac = crypto.createHmac('sha256', key).update(encrypted).digest('hex');

      res.json({
        ciphertext: encrypted,
        iv: iv.toString('hex'),
        hmac: hmac,
        algorithm: "AES-256-CBC",
        integrity: "HMAC-SHA256"
      });
    } catch (error: any) {
      console.error("Encryption Error:", error);
      res.status(500).json({ error: error.message || "Encryption failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
