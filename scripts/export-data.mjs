// export-data.mjs: gera data/ a partir de src/ (fonte única):
// contexto oficial do recorte, CSV das divulgações, resumo e modelo CSV.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  gerarCsvDivulgacoes, gerarResumoTexto, validarDivulgacoes, validarKpis,
  validarMarcos,
} from "../src/analytics.mjs";
import { AVISO, DIVULGACOES, FRESCOR, KPIS, MARCOS } from "../src/data.mjs";

const problemas = [
  ...validarKpis(KPIS), ...validarDivulgacoes(DIVULGACOES),
  ...validarMarcos(MARCOS),
];
if (problemas.length) {
  console.error("Dados inválidos:\n" + problemas.join("\n"));
  process.exit(1);
}
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(raiz, "data"), { recursive: true });
const contexto = { frescor: FRESCOR, kpis: KPIS, divulgacoes: DIVULGACOES, marcos: MARCOS };
writeFileSync(join(raiz, "data", "contexto-oficial.json"),
  JSON.stringify(contexto, null, 2) + "\n", "utf8");
writeFileSync(join(raiz, "data", "divulgacoes.csv"),
  gerarCsvDivulgacoes(DIVULGACOES, "passageiros"), "utf8");
writeFileSync(join(raiz, "data", "divulgacoes-assentos.csv"),
  gerarCsvDivulgacoes(DIVULGACOES.filter((d) => d.metrica === "assentos"), "assentos"), "utf8");
writeFileSync(join(raiz, "data", "resumo-recorte.txt"),
  gerarResumoTexto(DIVULGACOES, AVISO, "passageiros") + "\n", "utf8");
const modelo = [
  "aeroporto;data",
  "GRU;2026-12-28",
  "CNF;25/12/2026",
  "BSB;2026-12-22",
].join("\n") + "\n";
writeFileSync(join(raiz, "data", "modelo-viagens.csv"), modelo, "utf8");
console.log("data/contexto-oficial.json, data/divulgacoes.csv, data/divulgacoes-assentos.csv, data/resumo-recorte.txt e data/modelo-viagens.csv gerados.");
