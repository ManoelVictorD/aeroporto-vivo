# Dicionário de dados: Aeroporto Vivo

Fonte principal: Ministério do Turismo, levantamento com projeções
das concessionárias, publicado em 18/12/2026, cruzado com as
divulgações de GRU Airport, Inframerica, Aeroportos Brasil
Viracopos, Fraport Brasil, NOA, Centro-Oeste Airports, Aena Brasil
e BH Airport, de 03 a 18/12/2026. Recorte coletado em 21/12/2026,
revisar até 06/01/2027.

| Campo | Tipo | Significado |
|---|---|---|
| `id` | texto | Identificador único da divulgação, ex.: `gru-passageiros` |
| `codigo` | texto | Código do aeroporto ou da rede, ex.: `GRU`, `AENA`, `FLN+NAT+VIX` |
| `aeroporto` | texto | Nome divulgado do aeroporto ou grupo |
| `cidade`, `uf`, `regiao` | texto | Localidade e região do recorte |
| `metrica` | `passageiros` ou `assentos` | Grandeza do valor; as duas nunca se somam |
| `valor` | número ou `null` | Valor previsto no período; `null` é não publicado, nunca zero |
| `periodoInicio`, `periodoFim` | data ISO | Janela exata da conta da fonte |
| `periodoRotulo` | texto | Período como a fonte divulga, ex.: dezembro de 2026 inteiro |
| `picos` | lista | Dias de pico publicados, com `dataISO`, `rotulo`, `valor` (ou `null`) e `nota` |
| `nota` | texto | Contexto da conta e armadilha de comparação |
| `fonte`, `dataFonte` | texto | Quem divulgou e quando; nenhum número sem os dois |

Regras derivadas: média diária é `valor` dividido pelos dias do
período, calculada e rotulada como média; soma só dentro da mesma
métrica e do mesmo período (`somarCompativeis` recusa o resto).
