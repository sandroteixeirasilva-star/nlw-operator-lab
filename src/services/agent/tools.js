import fs from "node:fs/promises";
import path from "node:path";

export async function loadPreparedContext() {
  const filePath = path.resolve("data/processed/context.json");

  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return parsed.chunks || [];
  } catch {
    return [];
  }
}

export function pickRelevantChunks(chunks, prompt) {
  if (!Array.isArray(chunks) || chunks.length === 0) {
    return [];
  }

  const tokens = prompt
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 2);

  return chunks
    .map((chunk) => {
      const content = String(chunk.content || "").toLowerCase();
      let score = 0;

      for (const token of tokens) {
        if (content.includes(token)) {
          score += 1;
        }
      }

      return { ...chunk, score };
    })
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
