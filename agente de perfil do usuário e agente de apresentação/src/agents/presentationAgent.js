import { presentationSystemPrompt } from "../prompts.js";
import { askLocalModel, parseModelJson } from "../llm.js";

export async function runPresentationAgent(input) {
  const raw = await askLocalModel({
    systemPrompt: presentationSystemPrompt,
    userContent: `Dados consolidados recebidos do orquestrador e dos agentes:\n${JSON.stringify(input, null, 2)}\n\nCompile a proposta final conforme o formato obrigatório.`
  });
  const result = parseModelJson(raw);

  if (result.agente !== "apresentacao" || !result.status || !result.titulo) {
    throw new Error("Resposta do Agente de Apresentação fora do contrato esperado.");
  }
  return result;
}
