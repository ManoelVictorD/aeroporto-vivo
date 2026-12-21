import assert from "node:assert/strict";
import test from "node:test";
import {
  contagensDoRecorte, diasAte, diasPeriodo, divulgacoesPorCodigo,
  estadoFrescor, filtrarDivulgacoes, formatarNumero, formatarPct,
  formatarValor, fracaoBarra, gerarCsvDivulgacoes, gerarResumoTexto,
  mediaDiaria, metricaPorId, normalizarTexto, ordenarDivulgacoes,
  participacaoRegiao, proximoMarco, regiaoPorId, rotuloContagem,
  seriePorRegiao, somarCompativeis, temPicoPublicado, validarDivulgacoes,
  validarKpis, validarMarcos,
} from "../src/analytics.mjs";
import { AVISO, DIVULGACOES, KPIS, MARCOS } from "../src/data.mjs";

const porId = (id) => DIVULGACOES.find((d) => d.id === id);

test("recorte: 25 divulgações, ids únicos, validação limpa", () => {
  assert.equal(DIVULGACOES.length, 25);
  assert.equal(new Set(DIVULGACOES.map((d) => d.id)).size, 25);
  assert.deepEqual(validarDivulgacoes(DIVULGACOES), []);
  assert.deepEqual(validarMarcos(MARCOS), []);
  assert.deepEqual(validarKpis(KPIS), []);
});

test("números da dor: Guarulhos 1,6 milhão com picos de 147 e 152 mil", () => {
  const gru = porId("gru-passageiros");
  assert.equal(gru.valor, 1600000);
  assert.equal(gru.periodoInicio, "2026-12-23");
  assert.equal(gru.periodoFim, "2027-01-04");
  assert.deepEqual(gru.picos.map((p) => p.valor), [147000, 152000]);
  assert.equal(porId("bsb-passageiros").picos[0].dataISO, "2026-12-22");
  assert.equal(porId("aena-rede-assentos").valor, 2800000);
  assert.equal(porId("aena-rede-assentos").metrica, "assentos");
});

test("contagens por métrica: 14 passageiros, 11 assentos, nunca somados", () => {
  const c = contagensDoRecorte();
  assert.equal(c.total, 25);
  assert.equal(c.porMetrica.passageiros.total, 14);
  assert.equal(c.porMetrica.assentos.total, 11);
  assert.equal(c.porMetrica.passageiros.comPico, 3);
  assert.equal(c.porMetrica.assentos.comPico, 1);
  assert.equal(c.marcos, 8);
});

test("mesmo aeroporto, contas diferentes: CNF e FOR aparecem duas vezes", () => {
  assert.equal(divulgacoesPorCodigo("cnf").length, 4);
  assert.equal(divulgacoesPorCodigo("FOR").length, 2);
  assert.throws(() => divulgacoesPorCodigo("XXX"), RangeError);
  const cnf = divulgacoesPorCodigo("CNF");
  assert.ok(cnf.some((d) => d.metrica === "passageiros" && d.valor === 480000));
  assert.ok(cnf.some((d) => d.metrica === "assentos" && d.valor === 1400000));
});

test("soma só dentro da mesma métrica e do mesmo período", () => {
  const ministerio = DIVULGACOES.filter((d) =>
    d.metrica === "passageiros" && d.periodoInicio === "2026-12-19" && d.periodoFim === "2027-01-05");
  assert.equal(somarCompativeis(ministerio), 480000 + 378700 + 324600 + 297100 + 230000 + 137700);
  assert.throws(() => somarCompativeis([porId("gru-passageiros"), porId("cgh-assentos")]), /incompatíveis/);
  assert.throws(() => somarCompativeis([porId("gru-passageiros"), porId("bsb-passageiros")]), /períodos diferentes/);
  assert.throws(() => somarCompativeis([]), RangeError);
  assert.throws(() => somarCompativeis("x"), RangeError);
  const semValor = { ...porId("gru-passageiros"), valor: null };
  assert.throws(() => somarCompativeis([semValor]), /nunca vira zero/);
});

test("filtro por métrica, região, situação e busca combinados", () => {
  assert.equal(filtrarDivulgacoes(DIVULGACOES, { metrica: "passageiros" }).length, 14);
  assert.equal(filtrarDivulgacoes(DIVULGACOES, { metrica: "assentos" }).length, 11);
  assert.equal(filtrarDivulgacoes(DIVULGACOES, { situacao: "com-pico" }).length, 4);
  assert.equal(filtrarDivulgacoes(DIVULGACOES, { situacao: "sem-pico" }).length, 21);
  assert.equal(filtrarDivulgacoes(DIVULGACOES, { regiao: "nordeste" }).length, 6);
  assert.equal(filtrarDivulgacoes(DIVULGACOES, { busca: "guarulhos" }).length, 1);
  assert.equal(filtrarDivulgacoes(DIVULGACOES, { busca: "belem" }).length, 1);
  assert.equal(filtrarDivulgacoes(DIVULGACOES, { metrica: "assentos", busca: "confins" }).length, 3);
  assert.equal(filtrarDivulgacoes(DIVULGACOES).length, 25);
  assert.throws(() => filtrarDivulgacoes(DIVULGACOES, { metrica: "voos" }), RangeError);
  assert.throws(() => filtrarDivulgacoes(DIVULGACOES, { regiao: "leste" }), RangeError);
  assert.throws(() => filtrarDivulgacoes(DIVULGACOES, { situacao: "talvez" }), RangeError);
  assert.throws(() => filtrarDivulgacoes("x"), RangeError);
});

test("ordenação: assentos antes, maior valor primeiro, sem mutar a lista", () => {
  const ordenadas = ordenarDivulgacoes(DIVULGACOES);
  assert.equal(ordenadas[0].id, "aena-rede-assentos");
  assert.equal(DIVULGACOES[0].id, "gru-passageiros");
  assert.throws(() => ordenarDivulgacoes(null), RangeError);
  const comNulo = ordenarDivulgacoes([
    { ...porId("gru-passageiros"), id: "a", valor: null },
    { ...porId("gru-passageiros"), id: "b", valor: 5 },
  ]);
  assert.equal(comNulo[0].id, "b");
});

test("período e média diária calculados, não inventados", () => {
  assert.equal(diasPeriodo(porId("gru-passageiros")), 13);
  assert.equal(mediaDiaria(porId("gru-passageiros")), Math.round(1600000 / 13));
  assert.equal(diasPeriodo(porId("bsb-passageiros")), 31);
  assert.equal(mediaDiaria({ ...porId("gru-passageiros"), valor: null }), null);
  assert.throws(() => diasPeriodo({ periodoInicio: "x", periodoFim: "2027-01-01" }), RangeError);
  assert.throws(() => diasPeriodo({ periodoInicio: "2027-01-02", periodoFim: "2027-01-01" }), RangeError);
});

test("pico publicado é sinal explícito", () => {
  assert.equal(temPicoPublicado(porId("gru-passageiros")), true);
  assert.equal(temPicoPublicado(porId("ssa-passageiros")), false);
  assert.equal(porId("vcp-passageiros").picos[0].valor, null);
});

test("contagem regressiva e próximo marco", () => {
  assert.equal(diasAte("2026-12-28", "2026-12-21"), 7);
  assert.equal(rotuloContagem("2026-12-21", "2026-12-21"), "é hoje");
  assert.equal(rotuloContagem("2026-12-22", "2026-12-21"), "falta 1 dia");
  assert.equal(rotuloContagem("2026-12-28", "2026-12-21"), "faltam 7 dias");
  assert.equal(rotuloContagem("2026-12-20", "2026-12-21"), "passou há 1 dia");
  assert.equal(rotuloContagem("2026-12-18", "2026-12-21"), "passou há 3 dias");
  assert.equal(rotuloContagem(null, "2026-12-21"), "sem data publicada no recorte");
  assert.throws(() => diasAte("x", "2026-12-21"), RangeError);
  assert.throws(() => diasAte("2026-12-21", "x"), RangeError);
  assert.equal(proximoMarco("2026-12-21").dataISO, "2026-12-22");
  assert.equal(proximoMarco("2027-02-01"), null);
});

test("frescor com validade declarada", () => {
  const dentro = estadoFrescor("2026-12-21");
  assert.equal(dentro.diasDesdeColeta, 0);
  assert.equal(dentro.dentroDaValidadeDoRecorte, true);
  assert.equal(dentro.revisarAte, "2027-01-06");
  assert.equal(estadoFrescor("2027-01-06").dentroDaValidadeDoRecorte, true);
  assert.equal(estadoFrescor("2027-01-07").dentroDaValidadeDoRecorte, false);
  assert.equal(estadoFrescor("2026-12-20").dentroDaValidadeDoRecorte, false);
  assert.throws(() => estadoFrescor("x"), RangeError);
});

test("formatação pt-BR e fração da barra", () => {
  assert.equal(formatarNumero(1600000), "1.600.000");
  assert.throws(() => formatarNumero(Number.NaN), RangeError);
  assert.equal(formatarValor(1600000), "1,6 milhões");
  assert.equal(formatarValor(1000000), "1 milhão");
  assert.equal(formatarValor(378700), "378,7 mil");
  assert.equal(formatarValor(230000), "230 mil");
  assert.equal(formatarValor(999), "999");
  assert.equal(formatarValor(null), "não publicado no recorte");
  assert.equal(formatarPct(32), "32,0%");
  assert.equal(formatarPct(27.777, 2), "27,78%");
  assert.throws(() => formatarPct(Number.POSITIVE_INFINITY), RangeError);
  assert.equal(fracaoBarra(5, 10), 0.5);
  assert.equal(fracaoBarra(20, 10), 1);
  assert.throws(() => fracaoBarra(-1, 10), RangeError);
  assert.throws(() => fracaoBarra(1, 0), RangeError);
});

test("série e participação por região", () => {
  const serie = seriePorRegiao();
  assert.equal(serie.length, 6);
  assert.equal(serie.find((r) => r.id === "sudeste").total, 8);
  assert.equal(participacaoRegiao("sudeste"), 32);
  assert.throws(() => participacaoRegiao("leste"), RangeError);
  assert.equal(regiaoPorId("sul").rotulo, "Sul");
  assert.throws(() => regiaoPorId("x"), RangeError);
  assert.equal(metricaPorId("assentos").rotulo, "Assentos ofertados");
  assert.throws(() => metricaPorId("x"), RangeError);
});

test("normalizarTexto tolera acento, caixa e não texto", () => {
  assert.equal(normalizarTexto("  Belém   PA "), "belem pa");
  assert.equal(normalizarTexto(42), "");
  assert.equal(normalizarTexto(null), "");
});

test("validação reprova zero inventado, duplicidade e período invertido", () => {
  const base = DIVULGACOES.map((d) => ({ ...d, picos: [...d.picos] }));
  const zero = base.map((d, i) => (i === 0 ? { ...d, valor: 0 } : d));
  assert.ok(validarDivulgacoes(zero).some((p) => p.includes("nunca zero")));
  const dup = base.map((d, i) => (i === 1 ? { ...d, id: base[0].id } : d));
  assert.ok(validarDivulgacoes(dup).some((p) => p.includes("duplicado")));
  const invertido = base.map((d, i) => (i === 0 ? { ...d, periodoFim: "2026-01-01" } : d));
  assert.ok(validarDivulgacoes(invertido).some((p) => p.includes("invertido")));
  assert.ok(validarDivulgacoes(base.slice(0, 3)).some((p) => p.includes("esperado 25")));
  const semFonte = base.map((d, i) => (i === 0 ? { ...d, fonte: "" } : d));
  assert.ok(validarDivulgacoes(semFonte).some((p) => p.includes("sem fonte")));
  const picoZero = base.map((d, i) => (i === 0 ? { ...d, picos: [{ ...d.picos[0], valor: 0 }] } : d));
  assert.ok(validarDivulgacoes(picoZero).some((p) => p.includes("nunca zero")));
  assert.ok(validarMarcos([{ dataISO: "x", titulo: "", detalhe: "", fonte: "", dataFonte: "" }]).length >= 3);
  assert.ok(validarMarcos([
    { dataISO: "2027-01-02", titulo: "a", detalhe: "b", fonte: "f", dataFonte: "d" },
    { dataISO: "2027-01-01", titulo: "a", detalhe: "b", fonte: "f", dataFonte: "d" },
  ]).some((p) => p.includes("fora de ordem")));
  assert.ok(validarKpis([{ id: "", rotulo: "", valor: "", fonte: "", dataFonte: "" }]).length >= 3);
  assert.ok(validarKpis([KPIS[0], KPIS[0]]).some((p) => p.includes("duplicado")));
});

test("CSV exportado neutraliza fórmula e carrega fonte", () => {
  const csv = gerarCsvDivulgacoes(DIVULGACOES, "passageiros");
  const linhas = csv.trim().split("\n");
  assert.equal(linhas.length, 26);
  assert.match(linhas[0], /^codigo;aeroporto;/);
  assert.ok(csv.includes("GRU"));
  assert.ok(csv.includes("Ministério do Turismo"));
  const malicioso = [{ ...porId("gru-passageiros"), aeroporto: "=2+2", nota: "@x" }];
  const csvSeguro = gerarCsvDivulgacoes(malicioso, "passageiros");
  assert.ok(csvSeguro.includes("'=2+2"));
  assert.ok(csvSeguro.includes("'@x"));
  assert.throws(() => gerarCsvDivulgacoes(DIVULGACOES, "voos"), RangeError);
  assert.throws(() => gerarCsvDivulgacoes("x"), RangeError);
});

test("resumo em texto declara que nunca soma as grandezas", () => {
  const resumo = gerarResumoTexto(DIVULGACOES, AVISO, "passageiros", "2026-12-21");
  assert.match(resumo, /AEROPORTO VIVO/);
  assert.match(resumo, /Nunca some as duas grandezas/);
  assert.match(resumo, /GRU Guarulhos: 1,6 milhões passageiros/);
  assert.match(resumo, /pico não publicado no recorte/);
  assert.ok(resumo.endsWith(AVISO));
});

test("validação: cada campo obrigatório reprova com motivo próprio", () => {
  const base = DIVULGACOES.map((d) => ({ ...d, picos: d.picos.map((p) => ({ ...p })) }));
  const variantes = [
    [{ id: "" }, "ausente"],
    [{ metrica: "voos" }, "métrica inválida"],
    [{ regiao: "leste" }, "região inválida"],
    [{ codigo: "" }, "sem código"],
    [{ aeroporto: "" }, "sem código"],
    [{ cidade: "" }, "sem código"],
    [{ dataFonte: "" }, "sem fonte"],
    [{ nota: "" }, "sem nota"],
    [{ periodoRotulo: "" }, "sem nota"],
    [{ valor: Number.NaN }, "valor inválido"],
    [{ valor: -5 }, "valor inválido"],
    [{ periodoInicio: "x" }, "período inválido"],
    [{ periodoFim: "x" }, "período inválido"],
    [{ picos: [{ dataISO: "x", rotulo: "r", valor: 1, nota: "n" }] }, "pico com data inválida"],
    [{ picos: [{ dataISO: "2026-12-28", rotulo: "", valor: 1, nota: "n" }] }, "pico sem rótulo"],
    [{ picos: [{ dataISO: "2026-12-28", rotulo: "r", valor: 1, nota: "" }] }, "pico sem rótulo"],
    [{ picos: [{ dataISO: "2026-12-28", rotulo: "r", valor: -1, nota: "n" }] }, "pico com valor inválido"],
  ];
  for (const [mudanca, trecho] of variantes) {
    const lista = base.map((d, i) => (i === 0 ? { ...d, ...mudanca } : d));
    assert.ok(validarDivulgacoes(lista).some((p) => p.includes(trecho)),
      `${JSON.stringify(mudanca)} deveria reprovar com ${trecho}`);
  }
  const semValor = base.map((d, i) => (i === 0 ? { ...d, valor: null } : d));
  assert.deepEqual(validarDivulgacoes(semValor), []);
});

test("ordenação com valores iguais desempata pelo código", () => {
  const a = { ...porId("gru-passageiros"), id: "a", codigo: "ZZZ", valor: 10 };
  const b = { ...porId("gru-passageiros"), id: "b", codigo: "AAA", valor: 10 };
  assert.deepEqual(ordenarDivulgacoes([a, b]).map((d) => d.codigo), ["AAA", "ZZZ"]);
});
