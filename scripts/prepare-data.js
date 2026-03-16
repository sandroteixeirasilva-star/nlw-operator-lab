import { prepareData } from "../src/services/data/prepareData.js";

prepareData()
  .then((result) => {
    console.log(`[data] chunks gerados: ${result.totalChunks}`);
    console.log(`[data] arquivo: ${result.outputPath}`);
  })
  .catch((error) => {
    console.error("[data] erro ao preparar dados:", error);
    process.exit(1);
  });
