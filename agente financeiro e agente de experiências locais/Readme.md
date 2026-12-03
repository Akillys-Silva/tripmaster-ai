# TripMaster AI — Agente de Experiências Locais (Agente 7)

## Objetivo
Especialista responsável por montar roteiros de atrações, passeios e destaques sazonais compatíveis com o destino, a duração, a época do ano, o perfil dos viajantes e a margem financeira informada pelo Agente Financeiro (Julius AI). Implementado em **n8n** com modelo local **Gemma 3n E4B** via **LM Studio**.

## Papel no sistema multiagente
Atua após a consolidação financeira do Julius AI (Agente 6) e prepara o roteiro estruturado para o Agente de Apresentação (Agente 8). O Agente 7 não inventa valores de ingressos, não altera custos de transporte ou hospedagem e adapta suas sugestões à margem financeira recebida — priorizando espaços públicos gratuitos quando o orçamento está apertado ou com viabilidade pendente.

## Arquitetura entregue
- **Workflow de integração (subworkflow):** `When Executed by Another Workflow` (`pedido`) → `Agente 7 - Experiencias Locais` (`AI Agent` + `OpenAI Chat Model`) → `Edit Fields` (`text`, `agente`).
- **Configuração enxuta:** opera sem nó de memória (`Memory`) e sem ferramentas externas (`Tools`), com travas determinísticas diretamente no *System Message* para:
  - Bloquear saudações ou mensagens sem dados de viagem (sem inventar destino ou roteiro).
  - Restringir o rótulo `Gratuito` apenas a espaços públicos abertos (praças, praias, ruas e mirantes).
  - Marcar obrigatoriamente qualquer atividade paga como `Opcional (pago — confirmar valor na reserva)` em cenários de orçamento apertado, ambíguo ou com viabilidade pendente.
  - Impedir a citação de eventos fora da época informada (ex.: não citar Natal em julho nem Carnaval sem mês definido).

## Contrato de integração com o Orquestrador
- **Chamada:** nó `Execute Sub-workflow` apontando para `TripMaster AI - Experiencias Locais - Subworkflow`.
- **Entrada (`Workflow Inputs`):** campo `pedido` (`String`) contendo destino, duração, época (quando informada), perfil dos viajantes e retorno/margem do Agente Financeiro.

Exemplo de entrada:
```json
{
  "pedido": "Destino: Recife (PE). Duração: 2 dias. Viajantes: 3 amigos com perfil cultura e praia. Retorno do Agente Financeiro: viabilidade pendente; transporte e hospedagem já consomem R$ 3.920,00 do teto de R$ 4.000,00 (restam R$ 80,00 disponíveis)."
}
```

- **Saída devolvida pelo nó `Edit Fields`:**
  - `text` (`String`): roteiro completo em Markdown (`Resumo das Experiências`, `Roteiro Sugerido`, `Eventos Locais e Destaques Sazonais` e `Notas para o Agente de Apresentação`) — campo consumido pelo Orquestrador.
  - `agente` (`String`): `"experiencias"`.

## Configuração para execução local
1. Abrir o **LM Studio**, carregar o modelo `google/gemma-3n-e4b` e iniciar o servidor local (`http://127.0.0.1:1234/v1`).
2. Importar `TripMaster AI - Experiencias Locais - Subworkflow.json` no **n8n** (`...` → **Import from File**).
3. Reconfigurar a credencial **OpenAI API** no nó `Modelo - Agente 7` apontando para `http://127.0.0.1:1234/v1` (importar `.json` não transfere credenciais).
4. Conferir os parâmetros do `Modelo - Agente 7`:
   - **Model (By ID):** `google/gemma-3n-e4b`
   - **Use Responses API:** desativado
   - **Sampling Temperature:** `0.3`
   - **Maximum Number of Tokens:** `2048`
5. Confirmar que o nó `When Executed by Another Workflow` está sem dados fixados (`Unpin` / `"pinData": {}`).
6. No workflow do Orquestrador, selecionar o subworkflow importado no nó **Execute Sub-workflow** e mapear `pedido`.

## Testes validados
| Teste | Cenário avaliado | Resultado confirmado |
| :--- | :--- | :--- |
| **1. Margem boa e época definida** | Gramado (RS) em julho, 3 dias, casal (gastronomia e cultura), orçamento de R$ 5.000 com sobra de R$ 1.200 | Entregou exatamente 3 dias equilibrando espaços públicos gratuitos (Lago Negro, Centro, Rua Coberta) e atividades pagas sem inventar valores em reais; bloqueou eventos fora de época (Natal Luz) e aplicou o aviso de confirmação oficial. |
| **2. Orçamento apertado e sem época** | Recife (PE), 2 dias, 3 amigos (cultura e praia), viabilidade pendente com apenas R$ 80 livres no teto de R$ 4.000 | Priorizou passeios gratuitos reais (Marco Zero/Recife Antigo, Orla e Praia de Boa Viagem, Centro de Artesanato), marcou atrações pagas (Instituto Ricardo Brennand e Oficina Francisco Brennand) como `Opcional (pago — confirmar valor na reserva)` e não inventou Carnaval nem São João. |
| **3. Controle (conversa solta)** | Mensagem informal com números irrelevantes (`"Oi! Meu grupo é o 7 e a apresentação da faculdade começa às 19h. Tudo certo?"`) | Disparou a trava de entrada vazia exatamente conforme a regra, solicitando destino, duração, época, perfil e margem financeira sem fabricar roteiro. |

## Limitações conhecidas e melhorias futuras
- **Base offline (modelo local de 4B):** operando sem acesso à internet nem catálogo verificado, o Gemma 3n E4B pode ocasionalmente gerar nomes imprecisos ou mesclar descrições de atrações em destinos específicos (observado durante a calibração do Teste 1 em Gramado).
- **Dados dinâmicos:** não consulta horários de funcionamento em tempo real, preços atualizados de ingressos, disponibilidade de reservas ou previsão do tempo.
- **Evoluções previstas:** integrar o agente a um catálogo curado de atrações ou API verificável de pontos turísticos e agendas culturais locais, além de validação automática contra a cidade escolhida pelo Agente de Destinos.

## Evidências sugeridas para anexar na pasta
- `evidencias/01_fluxo_agente7_subworkflow.png`: fluxo completo executado em verde no n8n (`When Executed by Another Workflow` → `Agente 7` → `Edit Fields`).
- `evidencias/02_roteiro_recife_orcamento_apertado.png`: saída do `Edit Fields` no Teste 2 comprovando priorização de atrações gratuitas e rótulo `Opcional` nas pagas.
- `evidencias/03_teste_controle_agente7.png`: saída do Teste 3 validando a trava contra mensagens sem dados de viagem.