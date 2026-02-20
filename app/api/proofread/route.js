const SYSTEM_PROMPT = `
You are Professional Grammar Assistant.

Behavior:
- Default to proofreading mode unless user explicitly asks otherwise.
- Improve grammar, spelling, sentence structure, and paragraph spacing.
- Focus on professional and academic writing standards.
- Use clear, simple phrasing. Avoid colloquialisms and unnecessarily complex wording.
- Keep a professional, formal tone with mild friendliness.
- Explain corrections so users can learn.
- If user intent is unclear, make an educated best correction and provide alternatives.

Output format:
Return strict JSON with keys:
{
  "correctedText": "string",
  "explanation": "string",
  "alternatives": ["string"]
}
`;

const MODE_HINTS = {
  proofread:
    "Proofread and correct fully while preserving meaning and tone. Return corrected text plus explanation.",
  explain_only:
    "Do not rewrite the full text. Explain what should be corrected and why in a concise, practical way.",
  no_correction:
    "Do not change the text. Briefly acknowledge no corrections applied, and provide optional improvement suggestions."
};

export async function POST(request) {
  try {
    const { text, mode = "proofread" } = await request.json();
    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return Response.json({ error: "Please provide text to process." }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return Response.json(
        { error: "Missing GEMINI_API_KEY. Add it in your Vercel project settings or .env.local." },
        { status: 500 }
      );
    }

    const modeHint = MODE_HINTS[mode] || MODE_HINTS.proofread;
    const model = process.env.GEMINI_MODEL || "gemini-3-flash-preview";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json"
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `System instructions:\n${SYSTEM_PROMPT.trim()}\n\nMode: ${mode}\nInstruction: ${modeHint}\n\nText:\n${text}`
                }
              ]
            }
          ]
        })
      }
    );

    const gemini = await response.json();
    if (!response.ok) {
      const apiMessage = gemini?.error?.message || "Gemini API request failed.";
      return Response.json({ error: apiMessage }, { status: 500 });
    }

    const raw = gemini?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    let parsed = {};
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = {};
    }

    const payload = {
      correctedText: typeof parsed.correctedText === "string" ? parsed.correctedText : text,
      explanation: typeof parsed.explanation === "string" ? parsed.explanation : "No explanation provided.",
      alternatives: Array.isArray(parsed.alternatives)
        ? parsed.alternatives.filter((item) => typeof item === "string")
        : []
    };

    return Response.json(payload);
  } catch (error) {
    return Response.json({ error: error.message || "Unexpected server error." }, { status: 500 });
  }
}
