# Teste adversarial: Aeroporto Vivo

Superfície de entrada: filtros, busca e CSV de viagens importado.
Sem servidor, o adversário realista é o arquivo ou texto hostil
colado pelo próprio visitante e o dado de fonte transcrito errado.

## Ataques tentados e resultado

- Soma enganosa: `somarCompativeis` recusa passageiros com
  assentos, períodos diferentes, lista vazia e valor não publicado;
  fuzz de 2.000 amostras nunca mistura grandezas em silêncio.
- Zero inventado: validação reprova valor ou pico igual a zero;
  não publicado é `null` do dado à tela.
- CSV hostil: fórmula em célula exportada é neutralizada com
  apóstrofo, tetos de 1 MB e 2.000 linhas, linha inválida rejeitada
  com motivo sem quebrar o resto, data inexistente (31/02) recusada.
- XSS: interface só com `textContent` e `createElement`, sem
  `innerHTML` com dado externo, CSP com `connect-src 'none'`.
- Recorte vencido lido como vigente: frescor de 16 dias dito em
  texto na tela e teste que reprova o CI após 06/01/2027.
- Busca e filtro fora do contrato: `RangeError` explícito, nunca
  resultado silenciosamente errado; fuzz de 3.000 combinações.

Evidência: `tests/analytics.test.js`, `tests/pipeline.test.js`,
`tests/fuzz.test.js`, `tests/security.test.js` e gate de console
silencioso na interação.
