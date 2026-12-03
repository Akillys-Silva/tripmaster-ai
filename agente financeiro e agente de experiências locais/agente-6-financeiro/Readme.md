# TripMaster AI — Agente Financeiro (Julius AI / Agente 6)

## Objetivo
Especialista responsável por consolidar custos de viagem, converter moedas estrangeiras, comparar combinações de transporte e hospedagem frente ao orçamento e identificar pendências antes da confirmação da viagem. Implementado em **n8n** com modelo local **Gemma 3n E4B** via **LM Studio** e cálculo determinístico em **JavaScript**.

## Papel no sistema multiagente
Recebe do Orquestrador os dados consolidados dos agentes de Perfil, Destinos, Transporte, Hospedagem e Experiências Locais. O Julius AI não inventa preços nem aprova viagens quando faltam informações críticas: ele calcula apenas o que está confirmado, preserva preços unitários conhecidos em itens pendentes e devolve um veredito objetivo para o Orquestrador e para o Agente 7 (Experiências Locais).

## Arquitetura entregue (duas etapas)
- **Workflow de integração (subworkflow):** `When Executed by Another Workflow` (`pedido`) → `Agente 6 - Financeiro` (`AI Agent` + `OpenAI Chat Model`) → `Calculadora` (`Code` em JavaScript).
- **Workflow de demonstração (chat):** mesmo fluxo com gatilho `When chat message received`.
- **Divisão de responsabilidades:**
  1. **Gemma 3n E4B (`AI Agent`):** atua exclusivamente como extrator de dados, convertendo o texto livre em JSON estruturado (sem memória, sem ferramentas extras e sem fazer contas).
  2. **Calculadora (`Code` em JavaScript):** valida o JSON, normaliza categorias e unidades, aplica câmbio, gera todas as combinações de cenários, bloqueia somas indevidas de itens com unidade ausente ou ambígua e monta o relatório em Markdown + objeto estruturado.

> **Diferencial técnico:** separar a extração (LLM local) da lógica matemática (JavaScript) resolve a limitação de parsers estruturados rígidos com o Gemma 3n E4B e garante precisão determinística nos cálculos.

## Contrato de integração com o Orquestrador
- **Chamada:** nó `Execute Sub-workflow` apontando para `TripMaster AI - Financeiro - Subworkflow`.
- **Entrada (`Workflow Inputs`):** campo `pedido` (`String`) contendo orçamento, escopo (viajantes, noites e quartos) e custos previstos.

Exemplo de entrada:
```json
{
  "pedido": "Somos 4 viajantes, 3 noites e 2 quartos. Orçamento de R$ 1.000 por pessoa. Voo A R$ 400/pessoa, Hotel A R$ 150/quarto/noite com café incluso, transfer R$ 80 por trecho (2 trechos para o grupo), passeio US$ 20/pessoa (dólar R$ 5,00) e seguro-viagem aguardando cotação."
}
```

- **Saída devolvida pelo nó `Calculadora`:**
  - `agente` (`String`): `"financeiro"`.
  - `text` (`String`): relatório completo em Markdown (Resumo Financeiro, Detalhamento, Tabela Comparativa, Pendências e Veredito para o Orquestrador) — campo consumido pelo Orquestrador.
  - `output` (`String`): espelho do relatório para uso no chat de testes.
  - `resumo_estruturado` (`Object`): JSON pronto para consumo por outros agentes, contendo `orcamento_grupo`, `tipo_calculo`, `total_cenarios_avaliados`, `cenarios_exibidos_relatorio`, lista completa de `cenarios` e `pendencias`.

## Configuração para execução local
1. Abrir o **LM Studio**, carregar o modelo `google/gemma-3n-e4b` e iniciar o servidor local (`http://127.0.0.1:1234/v1`).
2. Importar `TripMaster AI - Financeiro - Subworkflow.json` no **n8n** (`...` → **Import from File**).
3. Reconfigurar a credencial **OpenAI API** no nó `Modelo - Agente 6` apontando para `http://127.0.0.1:1234/v1` (importar `.json` não transfere credenciais).
4. Conferir os parâmetros do `Modelo - Agente 6`:
   - **Model (By ID):** `google/gemma-3n-e4b`
   - **Use Responses API:** desativado
   - **Sampling Temperature:** `0`
   - **Maximum Number of Tokens:** `2048`
5. No workflow do Orquestrador, selecionar o subworkflow importado no nó **Execute Sub-workflow** e mapear `pedido`.

## Testes validados
| Teste | Cenário avaliado | Resultado confirmado |
| :--- | :--- | :--- |
| **1. Bancada realista** | 4 viajantes, 3 noites, 2 quartos, R$ 1.000/pessoa (teto R$ 4.000), 2 voos × 2 hotéis, transfer compartilhado, passeio em USD com câmbio R$ 5,00 e seguro-viagem sem cotação | Calculou todas as 4 combinações (`R$ 3.060`, `R$ 3.660`, `R$ 4.060` e `R$ 4.660`), aplicou câmbio (`R$ 400`), manteve transfer em Transporte (`R$ 160`) e travou o veredito como `Subtotal parcial` pela pendência do seguro. |
| **2. Estresse (dados incompletos)** | Orçamento de R$ 3.000 com base ambígua, hotel R$ 200 sem nº de quartos, transfer R$ 40 por pessoa por trecho (2 trechos × 2 viajantes), passeio US$ 30 sem câmbio e taxa de R$ 80 com unidade indefinida | Fechou `Subtotal parcial: R$ 160,00` vindo exclusivamente do transfer, manteve `orcamento_grupo: null` sem porcentagem fictícia, bloqueou a soma da taxa de R$ 80 e listou as 4 pendências preservando os preços unitários informados. |
| **3. Controle (conversa solta)** | Mensagem informal com números irrelevantes (`"Oi, Julius! Meu grupo é o 7 e a apresentação da faculdade começa às 19h."`) | Modelo retornou JSON vazio (`itens: []`, escopo `null`) e a Calculadora devolveu aviso limpo solicitando orçamento, escopo e custos, sem alucinar valores. |

## Limitações conhecidas e melhorias futuras
- **Escopo atual:** a calculadora não aplica descontos/taxas percentuais (ex.: 10% no Pix), tarifas diferenciadas dentro do mesmo grupo (ex.: adulto e criança), durações diferentes por item (ex.: aluguel de carro por menos dias que a hospedagem), orçamento em moeda estrangeira ou descontos condicionais entre categorias.
- **Dependência de extração local:** textos muito longos ou fora de padrão podem exigir revalidação no `INPUT` da Calculadora caso o modelo local omita algum item.
- **Evoluções previstas:** suporte a regras condicionais/descontos percentuais no nó `Code`, integração com API de câmbio em tempo real e validação automática de schema antes do cálculo.

## Evidências na pasta
- `evidencias/teste_final_julius.json`: saída completa do nó `Calculadora` (incluindo `agente`, `text`, `output` e `resumo_estruturado`) para o cenário encadeado do Rio de Janeiro (4 combinações: R$ 2.700, R$ 3.300, R$ 3.600 e R$ 4.200 acima do teto).
- `evidencias/teste_final_julius.md`: relatório final formatado em Markdown com detalhamento por cenário, tabela comparativa, pendência do seguro-viagem e veredito para o Orquestrador.