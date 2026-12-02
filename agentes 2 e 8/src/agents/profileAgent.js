import { profileSystemPrompt } from "../prompts.js";
import { askLocalModel, parseModelJson } from "../llm.js";

export async function runProfileAgent(message) {
  const raw = await askLocalModel({
    systemPrompt: profileSystemPrompt,
    userContent: `Mensagem inicial do cliente:\n${message}\n\nExtraia o perfil conforme o formato obrigatório.`
  });
  const result = parseModelJson(raw);

  if (result.agente !== "perfil_usuario" || !result.perfil_viagem) {
    throw new Error("Resposta do Agente de Perfil fora do contrato esperado.");
  }
  return result;
}
