# Agente 4 — Transporte (TripMaster AI)

Subworkflow do **TripMaster AI** responsável por propor opções realistas de voos (ou modal principal), deslocamentos internos e logística prática de viagem, alinhadas ao perfil e ao orçamento do viajante.

## Objetivo
- Sugerir opções comparáveis de trajeto principal (ida e volta) sem inventar preços, horários em tempo real ou durações irreais.
- Separar opções concorrentes de trajeto principal dos deslocamentos internos complementares (transfer, transporte público e aplicativos).
- Entregar orientações práticas de bagagem, embarque e itens de transporte pendentes de cotação para o Agente Financeiro (Julius AI) e o Orquestrador.

## Arquitetura do Subworkflow (n8n)
`When Executed by Another Workflow` → `Agente 4 - Transporte (AI Agent)` → `Edit Fields`

- **Modelo local (LM Studio):** `google/gemma-3n-e4b` (selecionado em `By ID`)
- **Configurações do modelo:** `Use Responses API: false`, `Temperature: 0`, `Max Tokens: 2048`

## Contrato de Integração com o Orquestrador
- **Entrada esperada:** campo `pedido` (`String`) contendo origem, destino, viajantes, período e perfil/orçamento.
- **Saída padronizada (`Edit Fields`):**
  ```json
  {
    "text": "## Resumo Logístico\n...",
    "agente": "transporte"
  }
  ```

## Evidências na pasta
- `evidencias/teste_final_agente4.json`: saída padronizada do nó `Edit Fields` (`text` e `agente: "transporte"`) para o cenário Recife (PE) → Rio de Janeiro (RJ) em maio.
- `evidencias/teste_final_agente4.md`: relatório logístico formatado em Markdown com opções de voo, deslocamentos internos e itens de transporte para cotação no Julius AI.