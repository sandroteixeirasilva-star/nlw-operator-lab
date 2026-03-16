const form = document.getElementById("chat-form");
const promptInput = document.getElementById("prompt");
const output = document.getElementById("output");
const meta = document.getElementById("meta");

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
