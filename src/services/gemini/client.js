import { GoogleGenerativeAI } from "@google/generative-ai";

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
