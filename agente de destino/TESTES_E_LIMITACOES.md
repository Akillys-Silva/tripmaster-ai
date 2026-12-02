# Testes, evidências e limites da entrega

## Verificações realizadas

- 30 testes automatizados executados com sucesso usando Node.js na preparação deste pacote. Log em `evidencias/testes_automatizados.txt`. Exercitam os nós Code com respostas simuladas; não executam n8n/LM Studio nem validam fatos turísticos.
- Execução real da v5.2 no Orquestrador de teste, conforme captura fornecida pelo desenvolvedor (`evidencias/execucao_real_v5_2.png`): pedido “Quero viajar para algum lugar que tenha muita neve e cerveja. Onde você me indica?”. Modo inteligente, busca livre, status parcial, recomendações Innsbruck (AT) e Banff (CA). Tempo total 64,284 s; subworkflow 64,047 s. Os dados cadastrais não informados aparecem como null. O conteúdo das atrações é uma saída do modelo, não uma confirmação factual.
- Histórico observado: v2 46,112 s; v3 278 ms (informado pelo desenvolvedor); v5.0 timeout em 120,555 s; v5.1 erro de modelo em 95,613 s. Tempos isolados, versões/modos distintos; não são benchmark controlado nem promessa de latência.

## Aceite no ambiente do líder

1. Importar e executar o modo livre com o pedido de neve e cerveja; aceitar `ok` ou `parcial` com candidatos, e verificar referências antes de apresentar ao viajante.
2. Enviar perfil brasileiro estruturado (praia/cultura, Nordeste) em `auto` e confirmar caminho rápido com zero chamadas ao modelo, quando os critérios do catálogo forem satisfeitos.
3. Testar exclusão de destino e verificar que o Orquestrador limita revisões.
4. Testar entrada inválida e indisponibilidade do LM Studio; verificar roteamento dos status e diagnósticos.
5. Validar o JSON com os demais agentes e registrar os resultados. Não depender do campo `text` para integração.

## Limitações conhecidas e decisões de congelamento

- O modo livre depende da geração local e pode ser lento; o último teste real levou aproximadamente 64 segundos. A resposta também pode falhar por timeout, truncamento ou saída inválida. Não há garantia de tempo máximo além do timeout configurado.
- O modo livre não consulta a internet. Nomes, atrações e informações sazonais podem estar incorretos; em especial, a atração “Hofbräuhaus Innsbruck” da captura requer verificação. Validação de formato não comprova a veracidade.
- O catálogo nacional é opcional, sua cobertura sazonal é parcial e as referências não foram revalidadas nesta entrega. Não há confirmação de preços, disponibilidade, clima atual ou viabilidade financeira.
- A v5.2 retorna `parcial` para duas opções, mesmo sendo duas o padrão do modo livre. O Orquestrador deve aceitar esse retorno. A redação curta e as ressalvas técnicas do campo `text` foram mantidas; o Agente de Apresentação dará naturalidade à resposta final.
- O workflow testado foi preservado integralmente, conforme pedido de finalizar com o que já existe. Não foi alterado o modelo, o algoritmo ou a semântica dos status.
- A integração final com os demais agentes e o aceite no ambiente da equipe ainda precisam ser comprovados. O requisito acadêmico referente a AutoGen versus n8n/LM Studio deve ser confirmado com o professor/equipe, se aplicável.
