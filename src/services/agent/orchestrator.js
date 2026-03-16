import { askGemini } from "../gemini/client.js";
import { loadPreparedContext, pickRelevantChunks } from "./tools.js";

export async function runAgent(prompt) {
  const chunks = await loadPreparedContext();
  const selected = pickRelevantChunks(chunks, prompt);

  const context = selected
    .map((chunk, index) => `Trecho ${index + 1}: ${chunk.content}`)
    .join("\n");

  const answer = await askGemini({ prompt, context });

  return {
    ...answer,
    usedChunks: selected.length
  };
}
