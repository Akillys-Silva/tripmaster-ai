# Contratos de integração entre agentes

Este documento define como os agentes desta entrega conversam com o restante do TripMaster AI.
Os nomes dos campos podem ser alinhados com a equipe, mas a estrutura deve permanecer estável após a integração.

## Agente de Perfil

**Entrada HTTP:** `POST /api/agentes/perfil`

```json
{
  "mensagem": "Quero viajar com minha família para o Nordeste em julho, com foco em praias e cultura local, por até R$ 8.000."
}
```

**Saída:** objeto com `agente`, `status`, `perfil_viagem`, `resumo_do_pedido`,
`informacoes_identificadas`, `informacoes_nao_informadas`, `perguntas_pendentes`
e `observacoes_para_outros_agentes`.

O orquestrador deve encaminhar `perfil_viagem` e as observações relevantes aos agentes de destino,
transporte, hospedagem, financeiro e experiências locais.

## Agente de Apresentação

**Entrada HTTP:** `POST /api/agentes/apresentacao`

```json
{
  "perfil_usuario": {},
  "destinos": { "status": "concluido", "conteudo": {} },
  "transporte": { "status": "concluido", "conteudo": {} },
  "hospedagem": { "status": "concluido", "conteudo": {} },
  "financeiro": { "status": "concluido", "conteudo": {} },
  "experiencias_locais": { "status": "concluido", "conteudo": {} }
}
```

Cada `conteudo` deve conter a resposta real do respectivo agente. Quando ainda não houver resposta,
use `status: "pendente"` e `conteudo: null`. Não invente dados para preencher campos vazios.

## Convenções

- Datas devem ser enviadas em formato ISO (`AAAA-MM-DD`) quando houver data exata.
- Valores monetários devem incluir valor numérico e moeda (ex.: `valor: 8000`, `moeda: "BRL"`).
- Todo preço deve indicar se é estimado, cotado ou confirmado, se essa informação existir.
- Use `null` para dado desconhecido e `[]` para listas sem elementos.
- O agente de apresentação não deve executar reservas ou compras.
