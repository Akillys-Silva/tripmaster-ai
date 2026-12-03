# TripMaster AI — Agente de Perfil e Agente de Apresentação

Implementação em Node.js dos agentes **2 (Perfil do Usuário)** e **8 (Apresentação)** descritos no PDF do projeto TripMaster AI.

A solução utiliza:
- Node.js + Express para disponibilizar os agentes por HTTP;
- LM Studio para servir localmente o modelo Gemma solicitado;
- n8n para receber requisições, chamar a API Node e devolver o resultado.

> O PDF descreve a simulação multiagente via AutoGen. Esta implementação adapta a comunicação para Node.js, LM Studio e n8n, conforme o ambiente informado para a residência. Os outros seis agentes e o orquestrador serão integrados pela equipe.

## 1. Pré-requisitos

- Node.js 20 ou superior;
- npm;
- LM Studio instalado;
- modelo Gemma 3 solicitado baixado e carregado no LM Studio;
- n8n instalado ou acessível.

## 2. Configurar o LM Studio

1. Abra o LM Studio e baixe/carregue a variante Gemma definida pela equipe.
2. Inicie o servidor local na área **Developer / Local Server**.
3. Confirme a URL base. O padrão desta aplicação é `http://localhost:1234/v1`.
4. Confira o identificador do modelo servido pelo LM Studio.
5. Copie `.env.example` para `.env` e ajuste `LM_STUDIO_MODEL` para o identificador exato exibido pelo seu LM Studio.

A configuração inicial usa `gemma-3n-e4b-it` como referência de nome para Gemma 3n E4B. Se o modelo disponível for outra variante Gemma 3, substitua pelo identificador real. O nome do modelo no campo `model` precisa corresponder ao modelo servido.

## 3. Instalar e iniciar

No terminal, dentro da pasta do projeto:

```bash
npm install
```

Crie o arquivo `.env`:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

Edite `.env` se necessário e inicie:

```bash
npm start
```

A API ficará disponível em `http://localhost:3000`.

Verifique:

```bash
curl http://localhost:3000/health
```

## 4. Testar o Agente de Perfil

```bash
curl -X POST http://localhost:3000/api/agentes/perfil \
  -H "Content-Type: application/json" \
  -d "{\"mensagem\":\"Quero viajar com minha família para o Nordeste em julho, com foco em praias e cultura local, por até R$ 8.000.\"}"
```

Exemplo de entrada também disponível em `examples/perfil-request.json`.

O retorno esperado é JSON com o perfil identificado, campos ausentes e perguntas pendentes. A saída real depende do modelo e da mensagem.

## 5. Testar o Agente de Apresentação

Envie um objeto com o perfil e as respostas dos agentes especialistas:

```bash
curl -X POST http://localhost:3000/api/agentes/apresentacao \
  -H "Content-Type: application/json" \
  --data-binary "@examples/apresentacao-request.json"
```

No Windows PowerShell, se o `curl` não funcionar como esperado, use `Invoke-RestMethod` ou o Postman.

O exemplo contém agentes especialistas pendentes. Portanto, o Agente de Apresentação deve gerar uma proposta parcial e sinalizar as informações que ainda faltam, sem inventar dados.

## 6. Importar workflows no n8n

Importe os arquivos:
- `n8n/workflow-agente-perfil.json`
- `n8n/workflow-agente-apresentacao.json`

No n8n:
1. Abra **Workflows**.
2. Use **Import from File**.
3. Selecione um dos JSON.
4. Salve e ative/teste o workflow.
5. Use a URL de teste do Webhook enquanto estiver testando.

Os workflows chamam a API Node em `http://host.docker.internal:3000`. Isso funciona normalmente quando o n8n está em Docker Desktop e a API Node está no Windows host. Se ambos estiverem na mesma rede Docker, use o nome do serviço/contêiner. Se ambos estiverem instalados diretamente no Windows, troque a URL por `http://localhost:3000`.

### Exemplo de chamada ao webhook de Perfil

```json
{
  "mensagem": "Quero viajar com minha família para o Nordeste em julho, com foco em praias e cultura local, por até R$ 8.000."
}
```

### Exemplo de chamada ao webhook de Apresentação

Envie o objeto completo mostrado em `examples/apresentacao-request.json`, substituindo os conteúdos pendentes pelas respostas reais dos outros agentes.

## 7. Testes automatizados

```bash
npm test
```

Os testes verificam o tratamento de JSON retornado pelo modelo. Eles não substituem o teste de integração com o LM Studio ligado.

## 8. Endpoints

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | `/health` | Verificar API |
| POST | `/api/agentes/perfil` | Extrair perfil do pedido inicial |
| POST | `/api/agentes/apresentacao` | Consolidar contribuições dos agentes |

## 9. Estrutura de pastas

```text
tripmaster-ai-agentes/
├── docs/
│   ├── ANALISE-E-MELHORIAS.md
│   ├── CONTRATOS-DE-INTEGRACAO.md
│   ├── PROMPTS.md
│   └── ROTEIRO-DE-INTERACAO.md
├── examples/
│   ├── apresentacao-request.json
│   └── perfil-request.json
├── n8n/
│   ├── workflow-agente-apresentacao.json
│   └── workflow-agente-perfil.json
├── src/
│   ├── agents/
│   │   ├── presentationAgent.js
│   │   └── profileAgent.js
│   ├── config.js
│   ├── llm.js
│   ├── prompts.js
│   └── server.js
├── test/
│   └── contracts.test.js
├── .env.example
├── .gitignore
└── package.json
```

## 10. Limites e cuidados

- O projeto não consulta a internet nem confirma disponibilidade de voos, hotéis ou passeios.
- O Agente de Perfil não substitui os agentes especialistas.
- O Agente de Apresentação não deve inventar dados que não recebeu.
- Valores e opções dependem das fontes e agentes que a equipe integrar.
- Antes da entrega, execute testes reais, registre evidências e confirme com a equipe os nomes finais dos campos dos contratos.

## 11. Relação com a entrega do PDF

Este repositório fornece:
1. documentação dos dois agentes;
2. prompts versionáveis;
3. inputs de exemplo;
4. roteiro textual de interação;
5. base para evidências de funcionamento;
6. reflexões sobre personalidade, conflitos, riscos e melhorias.

As evidências reais devem ser adicionadas pela equipe após executar os agentes e os workflows.
