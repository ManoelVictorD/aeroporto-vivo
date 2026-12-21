# Cartão do conjunto de dados: Aeroporto Vivo

Conjunto: 25 divulgações de movimento previsto nos aeroportos
brasileiros nas festas de 2026/2027, com aeroporto, período exato,
pico, métrica, fonte e data. O dicionário campo a campo mora em
`docs/DICIONARIO-DE-DADOS.md`; este cartão declara origem, limite e
uso responsável.

## Origem

Ministério do Turismo (levantamento com projeções das
concessionárias, 18/12/2026) cruzado com GRU Airport, Inframerica,
Aeroportos Brasil Viracopos, Fraport Brasil, NOA, Centro-Oeste
Airports, Aena Brasil e BH Airport (03 a 18/12/2026). Coleta manual
versionada em `src/data.mjs`; `data/` é gerado por
`scripts/export-data.mjs` e conferido por teste de frescor.

## Limites

Previsão não é movimento realizado. Passageiros e assentos são
grandezas diferentes e períodos variam por fonte: o conjunto guarda
as duas coisas explícitas e o código recusa soma incompatível. Pico
ou valor não publicado é `null`, nunca zero. Grupo sem valor por
aeroporto (Florianópolis, Natal e Vitória juntos) não é dividido.

## Uso responsável

Cite fonte e data de cada número. Não some métricas nem períodos
diferentes. Depois de 06/01/2027 o recorte está vencido para
decisão e serve só como registro histórico das previsões.
