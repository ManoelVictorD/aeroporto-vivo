// Regressões de nascimento (21/12/2026): os números da dor real e as
// travas que o painel promete. Se um destes quebrar, o painel mente.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contagensDoRecorte, somarCompativeis } from "../src/analytics.mjs";
import { AVISO, DIVULGACOES, MARCOS } from "../src/data.mjs";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const porId = (id) => DIVULGACOES.find((d) => d.id === id);

test("25 divulgações: 14 em passageiros, 11 em assentos, marco final 05/01/2027", () => {
  const c = contagensDoRecorte();
  assert.equal(c.total, 25);
  assert.equal(c.porMetrica.passageiros.total, 14);
  assert.equal(c.porMetrica.assentos.total, 11);
  assert.equal(MARCOS.at(-1).dataISO, "2027-01-05");
});

test("nunca soma passageiros com assentos nem períodos diferentes", () => {
  assert.throws(() => somarCompativeis([porId("cnf-passageiros-ministerio"), porId("cnf-assentos-dezembro")]),
    /incompatíveis/);
  assert.throws(() => somarCompativeis([porId("for-passageiros-ministerio"), porId("for-dezembro")]),
    /períodos diferentes/);
});

test("não publicado nunca vira zero", () => {
  for (const d of DIVULGACOES) {
    assert.notEqual(d.valor, 0, d.id);
    for (const p of d.picos) assert.notEqual(p.valor, 0, d.id);
  }
  assert.match(AVISO, /nunca vira zero/);
  const html = ler("index.html");
  assert.match(html, /pico não publicado/);
  assert.match(html, /nenhuma soma de grandezas incompatíveis/);
});

test("cor nunca é o único sinal: métrica e situação escritos", () => {
  const app = ler("src/app.mjs");
  assert.match(app, /prazo-sem-data/);
  assert.match(app, /Pico não publicado/);
  const html = ler("index.html");
  assert.match(html, /Situação do pico/);
});

test("recorte vencido é dito em texto, com caminho oficial", () => {
  const app = ler("src/app.mjs");
  assert.match(app, /Recorte vencido para decisão/);
  assert.match(AVISO, /companhia aérea/);
});

test("zero rede: CSP fechada e CSS sem recurso externo", () => {
  const html = ler("index.html");
  assert.match(html, /connect-src 'none'/);
  const css = ler("styles.css");
  assert.match(css, /\.marcos/);
  assert.ok(!/url\(https?:/.test(css), "CSS sem recurso externo");
});

test("regiões roláveis focáveis por teclado nos 3 viewports", () => {
  const html = ler("index.html");
  const regioes = html.match(/<div class="tabela-rolavel"[^>]*>/g) ?? [];
  assert.equal(regioes.length, 2);
  for (const regiao of regioes) {
    assert.match(regiao, /tabindex="0"/);
    assert.match(regiao, /role="region"/);
    assert.match(regiao, /aria-label="Tabela rolável:/);
  }
  const axe = ler("scripts/axe-check.mjs");
  assert.match(axe, /width: 390/);
  assert.match(axe, /width: 768/);
  assert.match(axe, /width: 1440/);
});

test("celular: contagem em largura total, sem palavra por linha", () => {
  const css = ler("styles.css");
  const mobile = css.slice(css.indexOf("@media (max-width: 860px)"));
  const regra = mobile.match(/\.contagem \{[^}]*\}/)?.[0] ?? "";
  assert.match(regra, /grid-template-columns: 1fr/);
  const valor = mobile.match(/\.contagem-valor \{[^}]*\}/)?.[0] ?? "";
  assert.match(valor, /text-align: left/);
});

test("identidade própria: painel de partidas noturno, sem Armadaine nem modelo", () => {
  const css = ler("styles.css");
  for (const token of ["#141820", "#ffb703", "#ff9e6e", "#4cc9f0"]) {
    assert.ok(css.includes(token), `token ausente: ${token}`);
  }
  assert.ok(!css.toLowerCase().includes("armadaine"));
  assert.ok(!css.includes("#0a1628") && !css.includes("#00d4b8"));
  assert.ok(!css.includes("#f4efe0") && !css.includes("#1f6b4a"), "sem paleta do modelo");
});

test("sem form GET: spider não gera atributo controlável (ZAP 10031)", () => {
  const html = ler("index.html");
  assert.ok(!/<form[\s>]/.test(html), "filtros são div, não form submetível");
});
