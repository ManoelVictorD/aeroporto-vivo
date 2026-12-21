import assert from "node:assert/strict";
import test from "node:test";
import {
  analisarCsvViagens, cruzarComRecorte, parseCodigo, parseCsvViagens, parseData,
} from "../src/pipeline.mjs";

test("parse de código e data tolera caixa, formato BR e rejeita inexistente", () => {
  assert.equal(parseCodigo("gru"), "GRU");
  assert.equal(parseCodigo(" Guarulhos "), "GRU");
  assert.equal(parseCodigo("XXX"), null);
  assert.equal(parseCodigo(42), null);
  assert.equal(parseCodigo(""), null);
  assert.equal(parseData("2026-12-28"), "2026-12-28");
  assert.equal(parseData("28/12/2026"), "2026-12-28");
  assert.equal(parseData("31/02/2026"), null);
  assert.equal(parseData("2026-13-01"), null);
  assert.equal(parseData("amanha"), null);
  assert.equal(parseData(null), null);
});

test("CSV válido cruza pico, período e fora do recorte", () => {
  const { linhas, rejeitadas, erro, comPrevisao } = analisarCsvViagens(
    "aeroporto;data\nGRU;2026-12-28\nCNF;25/12/2026\nSSA;2027-03-01\n");
  assert.equal(erro, null);
  assert.equal(rejeitadas.length, 0);
  assert.equal(linhas.length, 3);
  assert.equal(comPrevisao, 2);
  const gru = linhas.find((l) => l.codigo === "GRU");
  assert.equal(gru.diaDePico, true);
  assert.match(gru.leitura, /dia de pico publicado/);
  assert.match(gru.leitura, /147 mil/);
  const cnf = linhas.find((l) => l.codigo === "CNF");
  assert.match(cnf.leitura, /dentro do período divulgado/);
  assert.match(cnf.leitura, /não significa dia vazio/);
  const ssa = linhas.find((l) => l.codigo === "SSA");
  assert.equal(ssa.noPeriodo, false);
  assert.match(ssa.leitura, /nunca zero/);
});

test("linhas inválidas rejeitadas com motivo, sem quebrar o resto", () => {
  const { itens, rejeitadas, erro } = parseCsvViagens(
    "aeroporto;data\nGRU;2026-12-28\nGRU;2026-12-28\nXXX;2026-12-28\nBSB;31/02/2026\nsozinho\nCNF;2026-12-25;extra\n");
  assert.equal(erro, null);
  assert.equal(itens.length, 1);
  assert.equal(rejeitadas.length, 5);
  assert.ok(rejeitadas.some((r) => r.motivo.includes("repetida")));
  assert.ok(rejeitadas.some((r) => r.motivo.includes("fora do recorte")));
  assert.ok(rejeitadas.some((r) => r.motivo.includes("data inválida")));
  assert.ok(rejeitadas.some((r) => r.motivo.includes("esperado aeroporto;data")));
});

test("tetos duros: conteúdo inválido, 1 MB e 2000 linhas", () => {
  assert.equal(parseCsvViagens(null).erro, "conteúdo inválido");
  assert.match(parseCsvViagens("x".repeat(1_000_001)).erro, /1 MB/);
  const muitas = Array.from({ length: 2001 }, (_, i) => `GRU;2026-12-${String((i % 28) + 1).padStart(2, "0")}`).join("\n");
  assert.match(parseCsvViagens(muitas).erro, /2000 linhas/);
  const analise = analisarCsvViagens(null);
  assert.deepEqual(analise.linhas, []);
  assert.equal(analise.comPrevisao, 0);
});

test("cruzar pico sem valor diário não inventa número", () => {
  const [linha] = cruzarComRecorte([{ codigo: "VCP", dataISO: "2026-12-22" }]);
  assert.equal(linha.diaDePico, true);
  assert.match(linha.leitura, /valor diário não publicado/);
});
