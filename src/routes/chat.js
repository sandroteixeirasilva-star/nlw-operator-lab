import { Router } from "express";
import { runAgent } from "../services/agent/orchestrator.js";

const router = Router();

router.post("/chat", async (req, res) => {
  const prompt = String(req.body?.prompt || "").trim();

  if (!prompt) {
    return res.status(400).json({ error: "Informe um prompt valido." });
  }

  try {
    const result = await runAgent(prompt);
    return res.json(result);
  } catch (error) {
    console.error("[chat] erro:", error);
    return res.status(500).json({ error: "Falha ao processar a pergunta." });
  }
});

export default router;
