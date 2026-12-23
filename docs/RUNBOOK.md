# Aeroporto Vivo: caderno de operação

Painel estático sobre o movimento previsto nos aeroportos brasileiros
nas festas de 2026/2027. Não há coleta ao vivo de voo: o que a tela
mostra nasce de divulgações oficiais transcritas para arquivos em
`data/`, processadas por `src/pipeline.mjs` e lidas por `src/data.mjs`.
Operar este projeto é, acima de tudo, não misturar métricas que os
aeroportos divulgaram com períodos diferentes.

## A armadilha conhecida dos números

Guarulhos anunciou 1,6 milhão de passageiros de 23/12 a 04/01;
Brasília anunciou 1,5 milhão em janela própria. Somar esses números
como se fossem o mesmo recorte é o erro clássico deste painel, e a
interface foi desenhada para não fazer isso. Se alguém relatar que o
total não fecha com a soma dos cartões, o diagnóstico começa em
`data/divulgacoes.csv` e em `data/contexto-oficial.json`: confira
período, métrica e fonte de cada linha antes de suspeitar do código de
`src/analytics.mjs`.

## Atualizar os dados e publicar

1. Transcreva a divulgação nova para `data/divulgacoes.csv` mantendo a
   fonte e o período declarados pelo aeroporto.
2. Rode `npm run ingest` para validar e normalizar a entrada; linha
   fora do formato para aqui, com motivo nomeado.
3. Gere a exportação conferível com `npm run export-data` e compare o
   resumo em `data/resumo-recorte.txt` com o esperado.
4. Sirva local com `npm run serve` (porta 4173) e olhe o painel como
   passageiro, inclusive no celular.
5. O merge na principal aciona `pages.yml`. Depois da publicação,
   abra o endereço público e confirme que o recorte novo aparece.

## Como saber se está saudável

Disponibilidade é vigiada por `uptime.yml`; o objetivo mensal e o
orçamento de erro vivem em `docs/SLO.md`. O segundo sinal de saúde é
cobertura: `npm run test:coverage` exige linhas e funções completas em
`src/analytics.mjs`, `src/pipeline.mjs`, `src/data.mjs` e
`src/estados.mjs`, porque número de aeroporto errado com página no ar
continua sendo falha. Console limpo é cobrado por
`npm run console-check` a cada push.

## Quando algo quebra

- Cartão de aeroporto vazio: provavelmente a linha dele caiu na
  ingestão. Rode `npm run ingest` de novo e leia qual validação barrou.
- Gráfico torto só no celular: reproduza na largura do aparelho,
  confira `npm run visual-check` e a baseline versionada antes de
  ajustar estilo.
- Total divergente do divulgado: volte à armadilha dos períodos. Se a
  fonte corrigiu a divulgação, atualize o CSV com a correção e registre
  no commit qual comunicado mudou.
- Página fora do ar: veja a última execução de `pages.yml`; falha de
  publicação não se resolve republicando dado, e sim corrigindo o
  passo que quebrou.

## Reversão

Rollback aqui é republicar a versão anterior do painel pelo caminho de
`docs/ROLLBACK.md`, incluindo os CSVs daquela versão, para tela e dado
voltarem juntos. Não edite número direto no HTML gerado: a fonte da
verdade é `data/`, e edição manual some na próxima ingestão.

## Escalação

Quem responde pelo painel é o mantenedor do repositório. Divulgação
oficial corrigida em cima da hora, com o painel mostrando número
revogado, é o caso de acionar na hora por issue de alerta. Relato de
segurança vai pelo canal privado de `SECURITY.md`. Pedido de dado novo
de aeroporto sem fonte oficial publicada não entra, mesmo com pressa.
