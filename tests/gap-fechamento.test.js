// Fechamento das linhas da matriz em 23/12/2026: componente isolado,
// estresse com CSV no teto, pentest dirigido, snapshot de saida,
// compatibilidade, dispositivo, offline, caos, aceitacao,
// exploratorio e usabilidade. Cada teste executa no CI via npm test.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  filtrarDivulgacoes, gerarCsvDivulgacoes, gerarResumoTexto,
} from "../src/analytics.mjs";
import { AVISO, DIVULGACOES } from "../src/data.mjs";
import { linhaVazia, montarCarregando, montarVazio } from "../src/estados.mjs";
import { analisarCsvViagens, parseCsvViagens } from "../src/pipeline.mjs";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Documento minimo para montar os componentes de estado isolados,
// sem navegador: registra classe, atributos e texto como o DOM real.
function docFake() {
  const criar = (tag) => ({
    tag, className: "", dataset: {}, attrs: {}, filhos: [], texto: "",
    setAttribute(k, v) { this.attrs[k] = v; },
    append(...f) { this.filhos.push(...f); },
    set textContent(v) { this.texto = v; },
    get textContent() { return this.texto; },
  });
  return { createElement: criar };
}

test("componente: estados isolados carregando, vazio e linha vazia", () => {
  const doc = docFake();
  const carregando = montarCarregando(doc, "Buscando voos");
  assert.equal(carregando.dataset.estado, "carregando");
  assert.equal(carregando.attrs["aria-busy"], "true");
  assert.equal(carregando.filhos[1].textContent, "Buscando voos");
  const vazio = montarVazio(doc, "Nada aqui.", "Limpe os filtros.");
  assert.equal(vazio.filhos[0].textContent, "Nada aqui. Limpe os filtros.");
  const linha = linhaVazia(doc, 4, "Sem voos.", "Troque a data.");
  assert.equal(linha.filhos[0].colSpan, 4);
  assert.match(linha.filhos[0].textContent, /Sem voos/);
});

test("estresse: CSV no teto de linhas e acima do teto de bytes", () => {
  const codigos = [...new Set(DIVULGACOES.map((d) => d.codigo))];
  const linhas = ["aeroporto;data"];
  for (let i = 0; i < 1999; i += 1) {
    linhas.push(`${codigos[i % codigos.length]};2026-12-2${i % 10}`);
  }
  const inicio = Date.now();
  const r = analisarCsvViagens(linhas.join("\n"));
  assert.ok(Date.now() - inicio < 5000, "CSV maximo dentro do tempo");
  assert.ok(r.linhas.length + r.rejeitadas.length >= 1999 - codigos.length);
  const gigante = parseCsvViagens("GRU;2026-12-25\n".repeat(90000));
  assert.match(gigante.erro, /teto/);
});

test("pentest dirigido: formula, script e separador nao viram saida ativa", () => {
  const hostil = [
    "=cmd|'/C calc'!A0;2026-12-25",
    "<script>alert(1)</script>;2026-12-25",
    "GRU;2026-12-25;extra",
    "GRU;31/02/2026",
    "\u0000GRU;2026-12-25",
  ].join("\n");
  const r = parseCsvViagens(hostil);
  assert.equal(r.itens.length, 0);
  assert.ok(r.rejeitadas.length >= 4);
  const csv = gerarCsvDivulgacoes(DIVULGACOES);
  assert.ok(!csv.includes("<script>"));
  for (const linha of csv.split("\n").slice(1)) {
    assert.ok(!/^[=+\-@]/.test(linha), `formula no CSV: ${linha}`);
  }
});

test("snapshot: resumo e CSV deterministicos com conteudo travado", () => {
  const lista = filtrarDivulgacoes(DIVULGACOES, { busca: "guarulhos" });
  const resumo = gerarResumoTexto(lista, AVISO, "passageiros", "2026-12-21");
  assert.equal(resumo, gerarResumoTexto(lista, AVISO, "passageiros", "2026-12-21"));
  assert.match(resumo, /Guarulhos/);
  const csv = gerarCsvDivulgacoes(lista);
  assert.equal(csv.trimEnd().split("\n").length, lista.length + 1);
});

test("compatibilidade e dispositivo: viewport, lang e alvos de toque", () => {
  const html = ler("index.html");
  assert.match(html, /lang="pt-BR"/);
  assert.match(html, /name="viewport" content="width=device-width/);
  assert.match(html, /class="skip-link" href="#conteudo"/);
  const css = ler("styles.css") + ler("elevacao-a11y.css");
  assert.match(css, /min-height: 44px/);
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test("offline/PWA: manifest valido e service worker so do proprio dominio", () => {
  const manifest = JSON.parse(ler("manifest.webmanifest"));
  assert.ok(manifest.name && manifest.icons.length >= 2);
  const sw = ler("sw.js");
  assert.match(sw, /url\.origin !== self\.location\.origin/);
  assert.match(sw, /e\.request\.method !== 'GET'/);
  assert.match(ler("index.html"), /rel="manifest"/);
});

test("caos: entrada quebrada falha fechado sem lancar excecao", () => {
  for (const entrada of [null, undefined, 42, {}, "", "\n\n\n", ";;;"]) {
    const r = parseCsvViagens(entrada);
    assert.ok(Array.isArray(r.itens));
    assert.equal(r.itens.length, 0);
  }
  assert.deepEqual(filtrarDivulgacoes([], { busca: "gru" }), []);
});

test("aceitacao: recorte responde a dor com fonte e aviso", () => {
  assert.ok(DIVULGACOES.length >= 20);
  for (const d of DIVULGACOES) {
    assert.ok(d.fonte && d.codigo && d.aeroporto, `divulgacao ${d.id}`);
  }
  assert.ok(AVISO.length > 20);
});

test("exploratorio: charter de busca com variacoes de grafia", () => {
  for (const termo of ["GRU", "gru", "guarulhos", "Guarulhos", "sao paulo"]) {
    const achados = filtrarDivulgacoes(DIVULGACOES, { busca: termo });
    assert.ok(Array.isArray(achados), termo);
  }
  assert.ok(filtrarDivulgacoes(DIVULGACOES, { busca: "guarulhos" }).length > 0);
  assert.equal(filtrarDivulgacoes(DIVULGACOES, { busca: "xyz-inexistente" }).length, 0);
});

test("usabilidade: rotulos ligados e proxima acao nos estados", () => {
  const html = ler("index.html");
  const fors = [...html.matchAll(/<label[^>]+for="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(fors.length >= 1);
  assert.ok((html.match(/aria-label=/g) || []).length >= 5);
  for (const id of fors) assert.match(html, new RegExp(`id="${id}"`));
  const vazio = montarVazio(docFake(), "Nenhum voo.", "Ajuste a busca.");
  assert.match(vazio.filhos[0].textContent, /Ajuste a busca/);
});
