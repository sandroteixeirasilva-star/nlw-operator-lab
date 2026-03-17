import { Router } from "express";
import { suggestVideoCut } from "../services/gemini/client.js";

const router = Router();

function parseNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

router.post("/media/transcribe", async (req, res) => {
  const publicId = String(req.body?.publicId || "").trim();
  const resourceType = String(req.body?.resourceType || "video").trim() || "video";

  if (!publicId) {
    return res.status(400).json({ error: "publicId e obrigatorio para transcricao." });
  }

  // Mock de transcricao para estudo. Em producao, integrar um provider de STT.
  const segments = [
    { start: 0, end: 8, text: "Introducao e contexto inicial do video." },
    { start: 8, end: 19, text: "Ponto principal com explicacao tecnica." },
    { start: 19, end: 27, text: "Resumo final com chamada para acao." }
  ];

  const transcript = segments.map((item) => item.text).join(" ");
  const suggestion = await suggestVideoCut({ transcript, segments });

  return res.json({
    mode: "mock",
    publicId,
    resourceType,
    transcript,
    segments,
    suggestion
  });
});

router.post("/media/clip", async (req, res) => {
  const cloudName = String(req.body?.cloudName || process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const publicId = String(req.body?.publicId || "").trim();
  const start = parseNumber(req.body?.startSeconds);
  const end = parseNumber(req.body?.endSeconds);

  if (!cloudName || !publicId) {
    return res.status(400).json({ error: "cloudName e publicId sao obrigatorios." });
  }

  if (start === null || end === null || start < 0 || end <= start) {
    return res.status(400).json({ error: "Informe startSeconds e endSeconds validos." });
  }

  const transform = `so_${start},eo_${end}`;
  const encodedPublicId = publicId
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");

  const clipUrl = `https://res.cloudinary.com/${cloudName}/video/upload/${transform}/${encodedPublicId}.mp4`;
  const downloadUrl = `https://res.cloudinary.com/${cloudName}/video/upload/${transform},fl_attachment/${encodedPublicId}.mp4`;

  return res.json({
    cloudName,
    publicId,
    startSeconds: start,
    endSeconds: end,
    clipUrl,
    downloadUrl
  });
});

export default router;
