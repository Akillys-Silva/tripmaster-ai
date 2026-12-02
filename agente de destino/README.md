# TripMaster AI — DestinoAI 5.2

**Entrega para integração | 02/12/2026**

Versão congelada para entrega: o workflow é idêntico ao arquivo v5.2 utilizado no teste real. Não foram introduzidas novas funcionalidades ou alterações de comportamento.

## 1. Função e arquitetura

O DestinoAI recomenda destinos nacionais e internacionais, considerando os interesses e recortes recebidos. O Agente de Perfil é responsável pela extração dos dados do viajante. Transporte, Hospedagem, Financeiro e Experiências complementam e verificam as recomendações; Apresentação produz a mensagem final ao usuário.

Fluxo n8n: When Executed by Another Workflow → Preparar entrada e catalogo → Consultar modelo? → (HTTP Request ao LM Studio, se necessário) → Validar e retornar.

- `livre`: recomendações abertas, sem enviar o catálogo ao modelo. Uma chamada ao modelo por pedido válido que chega à etapa de geração.
- `auto` (padrão quando omitido): usa o catálogo sem IA se o perfil estruturado tiver recorte brasileiro, cobertura integral das preferências, opções suficientes e nenhuma restrição obrigatória ou preferência negativa. Caso contrário, usa o modelo.
- `catalogo`: limita a seleção ao catálogo local; com perfil estruturado, dispensa a IA.

O catálogo de 30 destinos está incorporado ao workflow. O JSON separado é apenas uma referência de manutenção, não uma dependência de execução. Não há pesquisa externa em tempo real. Recomendações do modelo são preliminares e não verificadas.

## 2. Instalação pelo responsável pelo Orquestrador

1. Carregar um modelo compatível no LM Studio e iniciar o servidor local.
2. Importar `TripMaster_Destinos_v5_2.json` no n8n e salvar.
3. Conferir o nó `DestinoAI - LM Studio`: POST para `http://127.0.0.1:12345/v1/chat/completions`. Se o n8n estiver em Docker ou outra máquina, usar o endereço acessível a partir do ambiente de execução. Configurar autenticação se o servidor exigir; não versionar segredos.
4. No nó `Preparar entrada e catalogo`, verificar `model:'google/gemma-3n-e4b:2'` e ajustar conforme o identificador efetivo em `/v1/models`. O sufixo `:2` é específico do ambiente testado. Parâmetros atuais: temperatura 0,1, limite de 380 tokens, streaming desativado e timeout de 120 s. Sem retries automáticos.
5. No Orquestrador, adicionar ou atualizar Execute Sub-workflow, selecionar `TripMaster AI - Destinos - Subworkflow v5.2` e aguardar a conclusão. IDs de workflow dependem da instalação.
6. Mapear os quatro campos conforme `CONTRATO_INTEGRACAO.md`. Para preservar a liberdade desejada, usar `livre`. Se a equipe preferir a otimização de seleção nacional, usar `auto`.
7. Preservar o JSON completo para os demais agentes. No chat de demonstração, usar `{{ $json.text }}` apenas na última etapa.

## 3. Arquivos

- `TripMaster_Destinos_v5_2.json`: subworkflow importável, sem mudanças em relação à v5.2 testada.
- `CONTRATO_INTEGRACAO.md`: campos, expressões, regras de roteamento e revisão.
- `destinoai_catalogo_v4.json`: catálogo opcional, cópia de referência.
- `testar_destinoai_v5_2.js`: testes locais dos nós Code (Node.js, sem dependências externas).
- `TESTES_E_LIMITACOES.md`: evidências, resultados e aceite restante.
- `evidencias/`: captura fornecida pelo desenvolvedor e log dos testes automatizados executados na preparação deste pacote.

## 4. Validação

Na pasta do pacote, execute `node testar_destinoai_v5_2.js`. Os 30 testes simulados passaram. O teste real documentado da v5.2 no n8n retornou dois destinos internacionais (status `parcial`) em 64,284 s, com os campos cadastrais não informados mantidos vazios/nulos. O ambiente do líder deve ser validado separadamente.

O resultado representa uma entrega funcional para integração, não uma certificação de todas as recomendações ou de desempenho. A integração definitiva com os demais agentes ainda precisa ser realizada pela equipe.
