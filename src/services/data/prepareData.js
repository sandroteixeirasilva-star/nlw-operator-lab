import fs from "node:fs/promises";
import path from "node:path";

function normalizeText(input) {
  return input
    .replace(/\r\n/g, "\n")
    .replace(/\s+/g, " ")
    .trim();
}

function chunkText(text, chunkSize = 280) {
  const words = text.split(" ");
  const chunks = [];
  let current = [];

  for (const word of words) {
    current.push(word);

    if (current.join(" ").length >= chunkSize) {
      chunks.push(current.join(" "));
      current = [];
    }
  }

  if (current.length > 0) {
    chunks.push(current.join(" "));
  }

  return chunks.map((content, index) => ({ id: index + 1, content }));
}

export async function prepareData() {
  const rawPath = path.resolve("data/raw/knowledge.txt");
  const outputPath = path.resolve("data/processed/context.json");

  const raw = await fs.readFile(rawPath, "utf8");
  const normalized = normalizeText(raw);
  const chunks = chunkText(normalized);

  await fs.writeFile(
    outputPath,
    JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        totalChunks: chunks.length,
        chunks
      },
      null,
      2
    ),
    "utf8"
  );

  return {
    outputPath,
    totalChunks: chunks.length
  };
}
