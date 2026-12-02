import { config } from "./config.js";

export async function askLocalModel({ systemPrompt, userContent }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);

  try {
    const response = await fetch(`${config.lmStudioBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${config.lmStudioApiKey}`
      },
      body: JSON.stringify({
        model: config.lmStudioModel,
        temperature: config.temperature,
        max_tokens: config.maxTokens,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent }
        ]
      }),
      signal: controller.signal
    });

    const bodyText = await response.text();
    if (!response.ok) {
      throw new Error(`LM Studio respondeu HTTP ${response.status}: ${bodyText.slice(0, 700)}`);
    }

    let body;
    try {
      body = JSON.parse(bodyText);
    } catch {
      throw new Error("A resposta do LM Studio não veio em JSON HTTP válido.");
    }

    const content = body?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new Error("O modelo não retornou conteúdo em choices[0].message.content.");
    }
    return content.trim();
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Tempo limite excedido ao aguardar o LM Studio (120 segundos).");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function parseModelJson(content) {
  const cleaned = content
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first >= 0 && last > first) {
      try {
        return JSON.parse(cleaned.slice(first, last + 1));
      } catch { /* erro detalhado abaixo */ }
    }
    throw new Error("O modelo não retornou JSON válido. Tente novamente ou ajuste o prompt.");
  }
}
