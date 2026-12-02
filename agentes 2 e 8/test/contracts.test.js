import test from "node:test";
import assert from "node:assert/strict";
import { parseModelJson } from "../src/llm.js";

test("parseia JSON puro", () => {
  assert.deepEqual(parseModelJson('{"agente":"perfil_usuario"}'), {
    agente: "perfil_usuario"
  });
});

test("remove cercas Markdown em resposta JSON", () => {
  assert.deepEqual(parseModelJson('```json\n{"status":"pronta"}\n```'), {
    status: "pronta"
  });
});

test("extrai objeto JSON quando o modelo adiciona texto ao redor", () => {
  assert.deepEqual(parseModelJson('Resultado:\n{"ok":true}\nFim'), { ok: true });
});

test("falha quando não existe JSON válido", () => {
  assert.throws(() => parseModelJson("não é json"), /JSON válido/);
});
