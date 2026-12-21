# Pipeline de dados: Aeroporto Vivo

1. **Fontes oficiais e das concessionárias (manual, versionada):**
   Ministério do Turismo (18/12/2026) e divulgações de GRU Airport,
   Inframerica, Aeroportos Brasil Viracopos, Fraport Brasil, NOA,
   Centro-Oeste Airports, Aena Brasil e BH Airport (03 a 18/12/2026),
   transcritas com período exato, métrica, fonte e data por número:
   25 divulgações, 14 em passageiros e 11 em assentos.
2. **Fonte única:** `src/data.mjs`. Painel, testes e exportador leem
   daqui; nenhum número mora em dois lugares.
3. **Validação:** `validarDivulgacoes`, `validarMarcos` e
   `validarKpis` reprovam duplicidade, período invertido, valor zero
   inventado e item sem fonte ou data.
4. **Exportação:** `node scripts/export-data.mjs` gera `data/`
   (contexto oficial, CSV das divulgações, CSV só de assentos,
   resumo e modelo de viagens). O teste de frescor confere que
   `data/` bate com `src/`.
5. **Ingestão do usuário:** CSV local `aeroporto;data` com tetos de
   1 MB e 2.000 linhas, rejeição por linha com motivo, cruzamento
   com pico e período no navegador ou via `scripts/ingest.mjs`.
   Nada sai da máquina.
6. **Frescor:** validade de 16 dias a partir de 21/12/2026; o teste
   de frescor reprova o CI depois de 06/01/2027 em vez de deixar
   previsão velha passar por vigente.
