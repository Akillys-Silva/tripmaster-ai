# Reflexões solicitadas no PDF

## 1. Como o papel e a personalidade influenciam as decisões finais?

O Agente de Perfil influencia todo o planejamento porque transforma uma mensagem livre em
informações organizadas. Sua postura consultiva ajuda a identificar preferências e lacunas
sem presumir dados. Isso reduz o risco de os agentes especialistas trabalharem com premissas erradas.

O Agente de Apresentação influencia a compreensão da proposta. Sua postura profissional e
transparente facilita a comparação das opções, evidencia custos e deixa claro o que ainda
precisa ser confirmado.

## 2. Houve conflitos entre os agentes? Como o orquestrador poderia resolvê-los?

Podem surgir conflitos, por exemplo, quando o agente financeiro identifica um custo acima
do orçamento, enquanto hospedagem ou transporte sugerem opções que elevam o total. Também
pode haver divergência entre o destino recomendado e os interesses do viajante.

O orquestrador deve identificar a origem da divergência, solicitar revisão aos agentes
responsáveis e encaminhar ao cliente alternativas com impactos explícitos. O Agente de
Apresentação deve registrar o conflito se ele não tiver sido resolvido.

## 3. Quais seriam os riscos de um agente mal configurado?

- **Perfil:** extrair incorretamente orçamento, datas ou quantidade de viajantes; deixar de
  perguntar informações essenciais; inventar preferências.
- **Apresentação:** criar preços ou serviços inexistentes; omitir alertas; misturar estimativas
  com valores confirmados; esconder conflitos entre os agentes.

## 4. Que melhorias aprimoram a coordenação multiagente?

- Contratos JSON versionados e compartilhados no GitHub.
- Validação de campos obrigatórios antes de chamar os próximos agentes.
- Identificador único por solicitação de viagem (`trip_id`).
- Registro de origem e status de cada informação (estimada, cotada, confirmada).
- Tratamento de timeout, falhas e respostas inválidas do modelo.
- Testes com pedidos completos, incompletos e contraditórios.
- Orquestrador responsável por controlar a ordem, repetir tarefas quando necessário
  e não encaminhar dados incompletos sem sinalização.
