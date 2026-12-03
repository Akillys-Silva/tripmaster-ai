# Agente de Hospedagem — TripMaster AI

**Versão:** 1.0 (MVP)

## Descrição

O Agente de Hospedagem é um dos componentes do sistema multiagente TripMaster AI. Sua função é sugerir opções de hospedagem considerando o destino, a quantidade de viajantes, o período da viagem, as preferências e o orçamento disponível.

## Tecnologias utilizadas

- n8n 2.43.6 — Automação e gerenciamento do workflow.
- LM Studio — Execução local do modelo de inteligência artificial.
- Gemma 3n E4B — Modelo de linguagem.
- JavaScript — Validação de dados e implementação das regras de negócio.
- JSON — Padronização das respostas e integração entre agentes.

## Funcionalidades

- Geração de sugestões em três categorias: econômica, intermediária e premium.
- Validação automática do orçamento e das faixas de preço.
- Recálculo dos custos totais de hospedagem.
- Rejeição de sugestões inválidas.
- Feedback automático para correção das respostas da IA.
- Limite de três tentativas de geração.
- Retorno estruturado para integração com o Agente Orquestrador e o Agente Financeiro.

## Como executar

1. Instale e configure o n8n e o LM Studio.
2. Carregue o modelo Gemma 3n E4B no LM Studio.
3. Inicie o servidor local do LM Studio.
4. Importe o arquivo JSON do workflow no n8n.
5. Configure a conexão do nó OpenAI Chat Model com o servidor local.
6. Abra o chat do workflow e envie um briefing de viagem.

## Limitações conhecidas

Esta versão representa um protótipo acadêmico (MVP). Os valores apresentados são estimativas e não correspondem a consultas em tempo real.

Os mecanismos de rejeição e repetição automática foram validados com respostas reais do modelo. O caminho de aprovação foi validado com dados simulados.

A geração autônoma de sugestões que atendam a todos os critérios ainda necessita de aperfeiçoamento.

## Documentação

A documentação técnica disponibilizada neste diretório apresenta informações complementares sobre a arquitetura, configuração, funcionamento, testes e contrato de integração do agente.

## Melhorias futuras

- Aperfeiçoamento da geração de sugestões pela IA.
- Maior confiabilidade das respostas.
- Aprimoramento dos mecanismos de validação.
- Integração automatizada com os demais agentes da TripMaster AI.
