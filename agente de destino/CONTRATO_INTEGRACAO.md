# Contrato de integração — DestinoAI 5.2

## Entrada

O Execute Sub-workflow recebe quatro campos string. Objetos e arrays podem ser serializados com `JSON.stringify`; os nós Code também aceitam objetos e arrays nativos se recebidos dessa forma.

| Campo | Tipo lógico | Regra |
|---|---|---|
| pedido | string | Texto original do usuário, até 4000 caracteres; opcional com perfil estruturado. |
| perfil | objeto opcional | Fonte principal para seleção. Quando presente, o modelo não reinterpreta o pedido original. |
| destinos_excluidos | array de strings | IDs ou nomes rejeitados; padrão vazio. |
| modo_busca | string | `livre`, `auto` ou `catalogo`; vazio equivale a `auto`. |

### Exemplo de mapeamento para teste no chat

| Campo | Modo | Valor |
|---|---|---|
| pedido | Expression | `{{ $json.chatInput }}` |
| perfil | Fixed | vazio |
| destinos_excluidos | Fixed | `[]` |
| modo_busca | Fixed | `livre` |

### Exemplo para integração real

O exemplo abaixo supõe que o Orquestrador disponibiliza `pedido`, `perfil` e `destinos_excluidos` no item corrente. Adapte os caminhos aos nomes reais da equipe. Não envie um perfil vazio `{}` se só existir um pedido natural; envie string vazia.

| Campo | Modo | Expressão / valor |
|---|---|---|
| pedido | Expression | `{{ $json.pedido ?? '' }}` |
| perfil | Expression | `{{ $json.perfil ? JSON.stringify($json.perfil) : '' }}` |
| destinos_excluidos | Expression | `{{ JSON.stringify($json.destinos_excluidos ?? []) }}` |
| modo_busca | Fixed | `livre` (ou `auto`, conforme estratégia) |

Exemplo de perfil lógico (fictício):

```json
{
  "origem": "Recife",
  "preferencias": ["praia", "cultura"],
  "regioes": ["Nordeste"],
  "paises": ["BR"],
  "duracao_dias": 5,
  "orcamento_total": 4000,
  "moeda": "BRL",
  "pessoas": 2,
  "mes": 7
}
```

Campos aceitos no perfil (todos opcionais, campos extras são rejeitados):
- Listas de strings: `preferencias`, `regioes`, `ufs`, `paises`, `destinos_desejados`, `destinos_excluidos`, `restricoes`, `preferencias_excluidas`.
- `regioes`: Norte, Nordeste, Centro-Oeste, Sudeste, Sul; `ufs`: siglas brasileiras; `paises`: códigos de duas letras, preferencialmente ISO alpha-2. O validador não verifica a existência do país.
- `mes` (1–12), `duracao_dias` e `pessoas`: inteiros positivos ou null. `orcamento_total`, `orcamento_por_pessoa`: números positivos ou null. Zero é normalizado para null.
- `origem`, `moeda`: strings ou null.
- `status`: `ok` (padrão), `dados_insuficientes`, `sem_destinos`, `restricao_nao_verificada`, `fora_escopo`.

Não preencha informações desconhecidas com valores inventados. Com perfil estruturado, inclua nele todas as preferências relevantes; o modelo recebe o perfil, não o texto original. Restrições obrigatórias não verificáveis podem bloquear a recomendação. Sem perfil, o modo livre preserva `pedido_original` e não extrai dados cadastrais.

## Saída

| Campo | Uso |
|---|---|
| agente, versao, versao_catalogo | Identificação e rastreabilidade |
| modo, modo_busca | `rapido`, `inteligente` ou `nenhum`; política solicitada |
| status | Roteamento no Orquestrador |
| perfil, perfil_origem, pedido_original | Perfil preservado, origem do perfil, pedido original |
| destinos | Array com 0–3 candidatos |
| destino_recomendado | ID do primeiro candidato, preliminar; null sem opções |
| preferencias, regioes, ufs, mes | Campos espelhados do perfil |
| avisos | Ressalvas para outros agentes e Apresentação |
| text | Resposta textual de demonstração |
| diagnostico | Detalhe de falha, quando disponível |
| metricas | latencia_ms, chamadas_modelo, tokens_entrada, tokens_saida |

Cada destino contém `id`, `nome`, `pais`, `uf`, `regiao`, `localidade`, `justificativa`, `atracoes`, `fonte`, `origem_dados`, `verificacao`, `sazonalidade`, `fonte_sazonalidade`, `bonus_sazonal`, `adequacao_orcamento`, `preferencias_atendidas`, `preferencias_nao_atendidas`, `compatibilidade_pontos`. Destinos do modelo também incluem `interesses_sugeridos_modelo`. Os campos sem dados podem ser null. `fonte:null` e `verificacao:nao_verificado` indicam recomendação do modelo sem pesquisa externa. Registros locais têm referência cadastrada, não consultada na execução.

## Roteamento e conflitos

- `ok`: três candidatos válidos estruturalmente.
- `parcial`: um ou dois candidatos; **é retorno útil, não erro**. O prompt da v5.2 sugere duas opções por padrão, então esse status é normal no modo livre. A semântica original foi preservada para não alterar a versão testada.
- `dados_insuficientes`: pedir informação complementar.
- `sem_destinos` / `fora_escopo`: revisar recorte ou interesses.
- `restricao_nao_verificada`: validar a condição exigida ou esclarecer com o viajante.
- `entrada_invalida`: corrigir os parâmetros antes de chamar novamente.
- `erro_modelo`: examinar `diagnostico`, serviço de IA e timeout; não repetir indefinidamente.

Encaminhar aos especialistas quando `status` for `ok` ou `parcial` e `destinos.length > 0`. Exemplo de condição n8n (Expression): `{{ ['ok','parcial'].includes($json.status) && Array.isArray($json.destinos) && $json.destinos.length > 0 }}`.

O Financeiro deve verificar os custos, Transporte e Hospedagem a viabilidade, e Experiências as atrações. Em caso de rejeição, preservar perfil e pedido, preencher `destinos_excluidos` com IDs e nomes rejeitados e chamar novamente. Recomenda-se no máximo duas revisões automáticas, controladas pelo Orquestrador. O subworkflow não chama os demais especialistas.

O Agente de Apresentação deve produzir a resposta natural e preservar os avisos importantes, sem mostrar diagnósticos técnicos como se fossem orientações turísticas.
