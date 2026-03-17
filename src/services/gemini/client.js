import { GoogleGenerativeAI } from "@google/generative-ai";

function extractJsonObject(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) {
    return null;
  }

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

function fallbackCutSuggestion(segments) {
  if (!Array.isArray(segments) || segments.length === 0) {
    return {
      startSeconds: 0,
      endSeconds: 15,
      reason: "Fallback sem segmentos: corte padrao de 15s.",
      source: "fallback"
    };
  }

  const best = [...segments].sort((a, b) => (b.end - b.start) - (a.end - a.start))[0];

  return {
    startSeconds: best.start,
    endSeconds: best.end,
    reason: "Fallback local: selecionado o maior trecho continuo da transcricao.",
    source: "fallback"
  };
}

export async function askGemini({ prompt, context }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";

  if (!apiKey) {
    return {
      source: "mock",
      text: [
        "Modo estudo sem API key ativa.",
        "Pergunta recebida:",
        prompt,
        context ? `Contexto utilizado: ${context.slice(0, 200)}...` : "Sem contexto adicional."
      ].join("\n")
    };
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });

  const finalPrompt = [
    "Voce e um assistente de estudos de desenvolvimento agentico.",
    context ? `Contexto:\n${context}` : "",
    `Pergunta do usuario:\n${prompt}`
  ]
    .filter(Boolean)
    .join("\n\n");

  const result = await model.generateContent(finalPrompt);
  const text = result.response.text();

  return {
    source: "gemini",
    text
  };
}

export async function suggestVideoCut({ transcript, segments }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";

  if (!apiKey) {
    return fallbackCutSuggestion(segments);
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });

  const prompt = [
    "Voce recebe a transcricao de um video e precisa sugerir o melhor corte para um clip curto.",
    "Responda somente em JSON valido no formato:",
    '{"startSeconds": number, "endSeconds": number, "reason": "string"}',
    "Regras:",
    "- startSeconds >= 0",
    "- endSeconds > startSeconds",
    "- prefira corte entre 8 e 25 segundos",
    "Transcricao completa:",
    transcript || "(sem transcricao)",
    "Segmentos com tempo:",
    JSON.stringify(segments || [])
  ].join("\n");

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = extractJsonObject(text);

    const start = Number(parsed?.startSeconds);
    const end = Number(parsed?.endSeconds);

    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
      return fallbackCutSuggestion(segments);
    }

    return {
      startSeconds: start,
      endSeconds: end,
      reason: String(parsed?.reason || "Sugerido pela IA com base na transcricao."),
      source: "gemini"
    };
  } catch {
    return fallbackCutSuggestion(segments);
  }
}
