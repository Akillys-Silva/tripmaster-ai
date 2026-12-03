# Roteiro textual de interação (exemplo de validação)

Este é um cenário de teste baseado no exemplo do PDF. Ele demonstra o fluxo esperado;
não representa pesquisa real de preços ou disponibilidade.

## 1. Cliente
"Quero viajar com minha família para o Nordeste em julho, com foco em praias e cultura local, por até R$ 8.000."

## 2. Orquestrador -> Agente de Perfil
O orquestrador encaminha a mensagem original ao endpoint `/api/agentes/perfil`.

## 3. Agente de Perfil -> Orquestrador
O agente identifica região Nordeste, período julho, orçamento máximo de R$ 8.000,
grupo familiar e interesses em praias e cultura local. Como destino específico, origem,
duração e número de viajantes não foram informados, registra esses itens como ausentes
e formula perguntas de esclarecimento.

## 4. Orquestrador -> Agentes especialistas
O orquestrador compartilha o perfil estruturado com os agentes de destinos, transporte,
hospedagem, financeiro e experiências locais. Cada agente retorna sua contribuição no
contrato acordado pela equipe.

## 5. Orquestrador -> Agente de Apresentação
O orquestrador envia o perfil e as contribuições dos agentes ao endpoint
`/api/agentes/apresentacao`.

## 6. Agente de Apresentação -> Orquestrador/Cliente
O agente consolida o material disponível, separa informações confirmadas de estimativas,
indica pendências e gera a proposta final em formato estruturado.

## Observação
O exemplo não deve ser apresentado como evidência de que destinos, hotéis ou valores foram
pesquisados. A evidência real deve ser obtida executando os workflows e salvando as respostas.
