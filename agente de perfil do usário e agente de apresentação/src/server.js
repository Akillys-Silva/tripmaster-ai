import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { runProfileAgent } from "./agents/profileAgent.js";
import { runPresentationAgent } from "./agents/presentationAgent.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({
    status: "online",
    projeto: "TripMaster AI",
    agentes: ["perfil_usuario", "apresentacao"],
    lm_studio: config.lmStudioBaseUrl,
    modelo_configurado: config.lmStudioModel
  });
});

app.post("/api/agentes/perfil", async (req, res) => {
  const { mensagem } = req.body ?? {};
  if (typeof mensagem !== "string" || !mensagem.trim()) {
    return res.status(400).json({
      erro: "O campo 'mensagem' é obrigatório e deve conter o pedido do viajante."
    });
  }

  try {
    const resultado = await runProfileAgent(mensagem.trim());
    return res.json(resultado);
  } catch (error) {
    console.error("[Agente Perfil]", error);
    return res.status(502).json({ erro: error.message });
  }
});

app.post("/api/agentes/apresentacao", async (req, res) => {
  const dados = req.body;
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    return res.status(400).json({
      erro: "Envie um objeto JSON com perfil e contribuições dos agentes."
    });
  }

  try {
    const resultado = await runPresentationAgent(dados);
    return res.json(resultado);
  } catch (error) {
    console.error("[Agente Apresentação]", error);
    return res.status(502).json({ erro: error.message });
  }
});

app.use((error, _req, res, _next) => {
  console.error("[Erro inesperado]", error);
  res.status(500).json({ erro: "Erro interno da aplicação." });
});

app.listen(config.port, () => {
  console.log(`TripMaster AI disponível em http://localhost:${config.port}`);
  console.log(`Modelo configurado: ${config.lmStudioModel}`);
});
