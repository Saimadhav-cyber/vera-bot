require('dotenv').config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── Secure Anthropic proxy — API key never exposed to browser ─────────────
app.post("/api/chat", async (req, res) => {
  const { messages, system } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array required" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY not set in environment" });
  }

  try {
    const geminiMessages = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const bodyPayload = {
      contents: geminiMessages
    };

    if (system) {
      bodyPayload.systemInstruction = {
        parts: [{ text: system }]
      };
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(bodyPayload),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "API error" });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    res.json({ reply: text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Health check (Replit needs this) ────────────────────────────────────────
app.get("/health", (_, res) => res.json({ status: "ok" }));

// ─── Fallback → serve the SPA ────────────────────────────────────────────────
app.get("*", (_, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Vera bot running on http://0.0.0.0:${PORT}`);
});
