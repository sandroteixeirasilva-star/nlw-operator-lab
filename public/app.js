const form = document.getElementById("chat-form");
const promptInput = document.getElementById("prompt");
const output = document.getElementById("output");
const meta = document.getElementById("meta");
const cloudNameInput = document.getElementById("cloud-name");
const uploadPresetInput = document.getElementById("upload-preset");
const uploadWidgetBtn = document.getElementById("upload_widget");
const uploadMeta = document.getElementById("upload-meta");
const uploadOutput = document.getElementById("upload-output");
const transcribeBtn = document.getElementById("transcribe-btn");
const clipBtn = document.getElementById("clip-btn");
const clipStartInput = document.getElementById("clip-start");
const clipEndInput = document.getElementById("clip-end");

const mediaState = {
  cloudName: "",
  publicId: "",
  resourceType: "video"
};

const STORAGE_KEYS = {
  cloudName: "nlw_operator_cloud_name",
  uploadPreset: "nlw_operator_upload_preset"
};

const DEFAULT_CLOUDINARY_SETTINGS = {
  cloudName: "dqntrqpm",
  uploadPreset: "upload_nlw"
};

function loadCloudinarySettings() {
  const savedCloudName = localStorage.getItem(STORAGE_KEYS.cloudName) || DEFAULT_CLOUDINARY_SETTINGS.cloudName;
  const savedUploadPreset = localStorage.getItem(STORAGE_KEYS.uploadPreset) || DEFAULT_CLOUDINARY_SETTINGS.uploadPreset;

  cloudNameInput.value = savedCloudName;
  uploadPresetInput.value = savedUploadPreset;
}

function saveCloudinarySettings() {
  localStorage.setItem(STORAGE_KEYS.cloudName, cloudNameInput.value.trim());
  localStorage.setItem(STORAGE_KEYS.uploadPreset, uploadPresetInput.value.trim());
}

loadCloudinarySettings();
cloudNameInput.addEventListener("change", saveCloudinarySettings);
uploadPresetInput.addEventListener("change", saveCloudinarySettings);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const prompt = promptInput.value.trim();

  if (!prompt) {
    meta.textContent = "Digite uma pergunta antes de enviar.";
    return;
  }

  meta.textContent = "Processando...";
  output.textContent = "";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    if (!response.ok) {
      throw new Error("Falha ao obter resposta da API");
    }

    const data = await response.json();
    meta.textContent = `fonte: ${data.source} | contexto usado: ${data.usedChunks}`;
    output.textContent = data.text;
  } catch (error) {
    meta.textContent = "Erro na requisicao";
    output.textContent = error.message;
  }
});

uploadWidgetBtn.addEventListener("click", () => {
  const cloudName = cloudNameInput.value.trim();
  const uploadPreset = uploadPresetInput.value.trim();

  if (!cloudName || !uploadPreset) {
    uploadMeta.textContent = "Preencha cloud name e upload preset antes de abrir o widget.";
    return;
  }

  saveCloudinarySettings();

  if (typeof window.cloudinary === "undefined") {
    uploadMeta.textContent = "Cloudinary Widget nao carregou. Recarregue a pagina.";
    return;
  }

  const widgetConfig = {
    cloudName,
    uploadPreset,
    sources: ["local", "url", "camera"],
    resourceType: "auto",
    multiple: false
  };

  const widget = window.cloudinary.createUploadWidget(
    widgetConfig,
    (error, result) => {
      if (error) {
        uploadMeta.textContent = "Erro no upload";
        uploadOutput.textContent = error.message || "Falha ao enviar para Cloudinary.";
        return;
      }

      if (!result || result.event !== "success") {
        return;
      }

      const info = result.info;

      uploadMeta.textContent = `Upload concluido: ${info.resource_type} | ${Math.round((info.bytes || 0) / 1024)} KB`;
      uploadOutput.textContent = [
        `public_id: ${info.public_id}`,
        `secure_url: ${info.secure_url}`,
        `format: ${info.format}`
      ].join("\n");

      console.log("Done! Here is the image info:", info);

      mediaState.cloudName = cloudName;
      mediaState.publicId = info.public_id;
      mediaState.resourceType = info.resource_type || "video";
    }
  );

  widget.open();
});

transcribeBtn.addEventListener("click", async () => {
  if (!mediaState.publicId) {
    uploadMeta.textContent = "Faca upload do video antes de gerar transcricao.";
    return;
  }

  uploadMeta.textContent = "Gerando transcricao...";

  try {
    const response = await fetch("/api/media/transcribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        publicId: mediaState.publicId,
        resourceType: mediaState.resourceType
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || "Falha ao transcrever");
    }

    uploadMeta.textContent = `Transcricao gerada (${data.mode})`;
    uploadOutput.textContent = [
      `Transcricao: ${data.transcript}`,
      "",
      "Segmentos:",
      ...data.segments.map((segment) => `[${segment.start}s - ${segment.end}s] ${segment.text}`),
      "",
      `Sugestao de corte: ${data.suggestion.startSeconds}s ate ${data.suggestion.endSeconds}s`,
      `Origem da selecao: ${data.suggestion.source || "desconhecida"}`,
      `Motivo: ${data.suggestion.reason || "Sem motivo informado"}`
    ].join("\n");

    clipStartInput.value = String(data.suggestion.startSeconds);
    clipEndInput.value = String(data.suggestion.endSeconds);
  } catch (error) {
    uploadMeta.textContent = "Erro na transcricao";
    uploadOutput.textContent = error.message;
  }
});

clipBtn.addEventListener("click", async () => {
  if (!mediaState.publicId || !mediaState.cloudName) {
    uploadMeta.textContent = "Faca upload no Cloudinary antes de gerar corte.";
    return;
  }

  const startSeconds = Number(clipStartInput.value);
  const endSeconds = Number(clipEndInput.value);

  if (!Number.isFinite(startSeconds) || !Number.isFinite(endSeconds) || startSeconds < 0 || endSeconds <= startSeconds) {
    uploadMeta.textContent = "Informe um intervalo valido para corte.";
    return;
  }

  uploadMeta.textContent = "Gerando link de corte...";

  try {
    const response = await fetch("/api/media/clip", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        cloudName: mediaState.cloudName,
        publicId: mediaState.publicId,
        startSeconds,
        endSeconds
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || "Falha ao gerar corte");
    }

    uploadMeta.textContent = "Corte gerado com sucesso.";
    uploadOutput.textContent = [
      `Trecho: ${data.startSeconds}s ate ${data.endSeconds}s`,
      `Assistir clip: ${data.clipUrl}`,
      `Baixar clip: ${data.downloadUrl}`
    ].join("\n");
  } catch (error) {
    uploadMeta.textContent = "Erro ao gerar corte";
    uploadOutput.textContent = error.message;
  }
});
