// app.mjs: interface. Sem HTML injetado: textContent + createElement.
import {
  contagensDoRecorte, estadoFrescor, filtrarDivulgacoes, formatarNumero,
  formatarPct, formatarValor, fracaoBarra, gerarCsvDivulgacoes,
  gerarResumoTexto, mediaDiaria, metricaPorId, ordenarDivulgacoes,
  participacaoRegiao, proximoMarco, regiaoPorId, rotuloContagem,
  seriePorRegiao, somarCompativeis,
} from "./analytics.mjs";
import {
  AVISO, DIVULGACOES, FONTE_MINISTERIO, FRESCOR, KPIS, MARCOS, REGIOES,
} from "./data.mjs";
import { analisarCsvViagens } from "./pipeline.mjs";
import { montarCarregando, linhaVazia } from "./estados.mjs";

if (window.top !== window.self) {
  try { window.top.location.href = window.self.location.href; } catch { /* cross-origin: segue */ }
}

/** @returns {HTMLElement & HTMLInputElement & HTMLSelectElement} */
const $ = (id) => /** @type {any} */ (document.getElementById(id));
function el(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  return no;
}

const hojeISO = new Date().toISOString().slice(0, 10);
const frescor = estadoFrescor(hojeISO);
$("frescor-aviso").textContent = frescor.dentroDaValidadeDoRecorte
  ? "Recorte dentro da validade de revisão: coletado em 21/12/2026, revisar até 06/01/2027. Previsão não é movimento realizado."
  : "Recorte vencido para decisão: a validade de revisão terminou em 06/01/2027. Confira a divulgação vigente da concessionária.";
$("hero-fonte").textContent =
  `Fonte principal: ${FONTE_MINISTERIO.nome} (período: ${FONTE_MINISTERIO.periodo}), ` +
  `cruzada com as divulgações de cada concessionária. Recorte coletado em 21/12/2026, revisar até 06/01/2027.`;

const kpis = $("kpis");
kpis.replaceChildren();
for (const k of KPIS) {
  const placa = el("article", "kpi");
  placa.append(
    el("div", "kpi-valor", k.valor),
    el("div", "kpi-rotulo", k.rotulo),
    el("p", "kpi-detalhe", k.detalhe),
    el("p", "kpi-fonte", `Fonte: ${k.fonte} · ${k.dataFonte}`),
  );
  kpis.append(placa);
}

// Linha do tempo: cada marco filtra a métrica correspondente.
const METRICA_DO_MARCO = ["passageiros", "passageiros", "passageiros", "todos",
  "passageiros", "assentos", "passageiros", "passageiros"];
const marcosCaixa = $("marcos");
MARCOS.forEach((marco, indice) => {
  const bloco = el("button", "marco");
  bloco.type = "button";
  bloco.dataset.passou = String(rotuloContagem(marco.dataISO, hojeISO).startsWith("passou"));
  bloco.append(
    el("div", "marco-data", marco.rotulo),
    el("div", "marco-titulo", marco.titulo),
    el("div", "marco-contagem", rotuloContagem(marco.dataISO, hojeISO)),
    el("span", "sr-only", ". Filtrar divulgações desta métrica."),
  );
  bloco.addEventListener("click", () => {
    $("filtro-tipo").value = METRICA_DO_MARCO[indice];
    renderizarFiltro();
    $("explorar").scrollIntoView({ block: "start" });
  });
  marcosCaixa.append(bloco);
});
const proximo = proximoMarco(hojeISO);
$("proximo-marco").textContent = proximo
  ? `Próximo marco: ${proximo.rotulo}, ${proximo.titulo.toLowerCase()} (${rotuloContagem(proximo.dataISO, hojeISO)}).`
  : "Todos os marcos do recorte já passaram: confira a divulgação vigente.";

const selectRegiao = $("filtro-nivel");
for (const r of REGIOES) {
  const opcao = el("option", null, r.rotulo);
  opcao.value = r.id;
  selectRegiao.append(opcao);
}
$("aviso").textContent = AVISO;

let exibidos = ordenarDivulgacoes(DIVULGACOES);
let metricaAtual = "passageiros";

function renderizarDetalhe(divulgacao) {
  const caixa = $("detalhe");
  caixa.replaceChildren();
  if (!divulgacao) {
    caixa.dataset.tipo = "";
    caixa.append(
      el("h3", null, "Nenhuma divulgação selecionada"),
      el("p", null, "Ajuste os filtros ou a busca e toque em Detalhe numa divulgação para ver período, métrica, pico e fonte."),
    );
    return;
  }
  caixa.dataset.tipo = divulgacao.metrica;
  const media = mediaDiaria(divulgacao);
  const picos = el("ul", "detalhe-prazos");
  if (divulgacao.picos.length) {
    for (const p of divulgacao.picos) {
      picos.append(el("li", null,
        `Pico em ${p.rotulo} (${rotuloContagem(p.dataISO, hojeISO)}): ` +
        `${p.valor !== null ? `${formatarNumero(p.valor)} ${divulgacao.metrica}` : "valor diário não publicado no recorte"}. ${p.nota}`));
    }
  } else {
    picos.append(el("li", null, "Pico diário não publicado no recorte. Não publicado nunca vira zero nem dia vazio."));
  }
  const outras = DIVULGACOES.filter((d) => d.codigo === divulgacao.codigo && d.id !== divulgacao.id);
  caixa.append(
    el("h3", null, `${divulgacao.codigo}: ${divulgacao.aeroporto}`),
    el("p", "medida",
      `${formatarValor(divulgacao.valor)} ${divulgacao.metrica} em ${divulgacao.periodoRotulo}` +
      `${media !== null ? `, média de ${formatarNumero(media)} por dia no período` : ""}. ` +
      `${regiaoPorId(divulgacao.regiao).rotulo}, ${divulgacao.cidade}.`),
    el("p", null, divulgacao.nota),
    el("p", null, "Picos publicados:"),
    picos,
  );
  if (outras.length) {
    caixa.append(el("p", "medida",
      `O mesmo código aparece em outra conta: ${outras.map((d) =>
        `${formatarValor(d.valor)} ${d.metrica} em ${d.periodoRotulo}`).join("; ")}. ` +
      "Grandeza ou período diferentes: não some nem compare direto."));
  }
  caixa.append(el("p", "fonte",
    `Fonte: ${divulgacao.fonte} · ${divulgacao.dataFonte}. Confirme horário e situação do voo com a companhia aérea.`));
}

function renderizarFiltro() {
  const metrica = $("filtro-tipo").value;
  metricaAtual = metrica === "todos" ? "passageiros" : metrica;
  const filtro = {
    metrica,
    regiao: $("filtro-nivel").value,
    situacao: $("filtro-uf").value,
    busca: $("busca").value,
  };
  exibidos = ordenarDivulgacoes(filtrarDivulgacoes(DIVULGACOES, filtro));
  const contagens = contagensDoRecorte();
  const resultado = $("resultado");
  let leituraSoma = "";
  if (exibidos.length) {
    try {
      const soma = somarCompativeis(exibidos);
      leituraSoma = ` Soma válida do filtro: ${formatarNumero(soma)} ${exibidos[0].metrica} no mesmo período (${exibidos[0].periodoRotulo}).`;
    } catch {
      leituraSoma = " Sem soma do filtro: métricas ou períodos diferentes não formam total comparável.";
    }
  }
  resultado.replaceChildren(el("p", null,
    exibidos.length
      ? `${exibidos.length} de ${contagens.total} divulgações (${contagens.porMetrica.passageiros.total} em passageiros, ${contagens.porMetrica.assentos.total} em assentos).${leituraSoma}`
      : "Nenhuma divulgação bate com esse filtro. Limpe a busca ou volte os filtros para todos."));
  const corpo = $("tabela-divulgacoes").querySelector("tbody");
  corpo.replaceChildren();
  if (!exibidos.length) {
    corpo.append(linhaVazia(document, 5, "Nenhuma divulgação nesse filtro.",
      "Ajuste métrica, região, situação ou busca para ver as 25 divulgações."));
    renderizarDetalhe(null);
    return;
  }
  for (const d of exibidos) {
    const tr = el("tr");
    const pico = d.picos[0];
    tr.append(
      el("td", null, `${d.codigo} ${d.aeroporto}`),
      el("td", null, `${metricaPorId(d.metrica).rotulo.replace(" previstos", "").replace(" ofertados", "")} · ${regiaoPorId(d.regiao).rotulo}`),
      el("td", "prazo-data", `${formatarValor(d.valor)} em ${d.periodoRotulo}`),
      el("td", pico ? null : "prazo-sem-data",
        pico ? `Pico ${pico.rotulo}` : "Pico não publicado"),
    );
    const tdBotao = el("td");
    const botao = el("button", "btn-detalhe", "Detalhe");
    botao.type = "button";
    botao.setAttribute("aria-label", `Ver detalhe de ${d.codigo} ${d.aeroporto} em ${d.metrica}`);
    botao.addEventListener("click", () => renderizarDetalhe(d));
    tdBotao.append(botao);
    tr.append(tdBotao);
    corpo.append(tr);
  }
  renderizarDetalhe(exibidos[0]);
}

for (const id of ["filtro-tipo", "filtro-nivel", "filtro-uf", "busca"]) {
  $(id).addEventListener("input", renderizarFiltro);
  $(id).addEventListener("change", renderizarFiltro);
}
renderizarFiltro();
$("resultado").setAttribute("aria-busy", "false");

$("btn-copiar").addEventListener("click", async () => {
  const status = $("acao-status");
  try {
    await navigator.clipboard.writeText(gerarResumoTexto(exibidos, AVISO, metricaAtual, hojeISO));
    status.textContent = "Resumo copiado.";
  } catch {
    status.textContent = "Não foi possível copiar neste navegador.";
  }
});
$("btn-csv").addEventListener("click", () => {
  const blob = new Blob([gerarCsvDivulgacoes(exibidos, metricaAtual)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = el("a");
  a.href = url;
  a.download = `aeroporto-vivo-divulgacoes-${metricaAtual}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  $("acao-status").textContent = "CSV baixado.";
});

const tetoRegiao = Math.max(...seriePorRegiao().map((r) => r.total));
// Gráfico de barras em canvas (dado também em lista acessível abaixo).
{
  const tela = /** @type {HTMLCanvasElement} */ (/** @type {unknown} */ ($("grafico-regioes")));
  const ctx = tela.getContext("2d");
  const serie = seriePorRegiao();
  const cores = ["#ffb703", "#4cc9f0", "#ff9e6e", "#b8f135", "#c77dff", "#eef3f6"];
  ctx.fillStyle = "#1e2531";
  ctx.fillRect(0, 0, tela.width, tela.height);
  const larguraBarra = tela.width / serie.length;
  serie.forEach((r, i) => {
    const altura = (r.total / tetoRegiao) * 190;
    ctx.fillStyle = cores[i % cores.length];
    ctx.fillRect(i * larguraBarra + 28, 230 - altura, larguraBarra - 56, altura);
    ctx.fillStyle = "#eef3f6";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.fillText(String(r.total), i * larguraBarra + larguraBarra / 2, 218 - altura);
    ctx.font = "16px sans-serif";
    ctx.fillText(r.rotulo, i * larguraBarra + larguraBarra / 2, 258);
  });
}
const contagensCaixa = $("contagens");
for (const r of seriePorRegiao()) {
  const linha = el("div", "contagem");
  linha.dataset.tipo = r.id;
  const texto = el("div");
  const nome = el("div", "contagem-nome");
  const ponto = el("span", "contagem-ponto");
  ponto.setAttribute("aria-hidden", "true");
  nome.append(ponto, el("span", null, r.rotulo));
  texto.append(nome, el("p", "contagem-leitura", r.codigos.join(", ")));
  const trilho = el("div", "contagem-trilho");
  trilho.setAttribute("role", "img");
  trilho.setAttribute("aria-label", `${r.rotulo}: ${formatarNumero(r.total)} divulgações`);
  const barra = el("div", "contagem-barra");
  barra.style.width = `${(fracaoBarra(r.total, tetoRegiao) * 100).toFixed(1)}%`;
  trilho.append(barra);
  const valor = el("div", "contagem-valor", formatarNumero(r.total));
  valor.append(el("small", null, `divulgações, ${formatarPct(participacaoRegiao(r.id))} das 25`));
  linha.append(texto, trilho, valor);
  contagensCaixa.append(linha);
}

function analisarLista(texto) {
  const status = $("csv-status");
  const corpo = $("tabela-importados").querySelector("tbody");
  const { linhas, rejeitadas, erro, comPrevisao } = analisarCsvViagens(texto);
  corpo.replaceChildren();
  if (erro) {
    status.textContent = `Importação recusada: ${erro}.`;
    corpo.append(linhaVazia(document, 3, "Nenhuma lista cruzada.",
      "Confira o CSV e tente de novo."));
    return;
  }
  for (const linha of linhas) {
    const tr = el("tr");
    for (const celula of [linha.codigo, linha.dataISO, linha.leitura]) {
      tr.append(el("td", null, celula));
    }
    corpo.append(tr);
  }
  if (!linhas.length) {
    corpo.append(linhaVazia(document, 3, "Nenhuma viagem válida no CSV.",
      "Confira o cabeçalho aeroporto;data e tente de novo."));
  }
  const rejeitadasTxt = rejeitadas.length
    ? ` ${rejeitadas.length} linha(s) rejeitada(s): ${rejeitadas.map((r) => `linha ${r.numero} (${r.motivo})`).join("; ")}.`
    : "";
  status.textContent = linhas.length
    ? `${linhas.length} viagem(ns) cruzada(s); ${comPrevisao} dentro de período divulgado.${rejeitadasTxt}`
    : `Nenhuma viagem válida.${rejeitadasTxt}`;
}
$("btn-importar").addEventListener("click", () => analisarLista($("csv-texto").value));
$("csv-arquivo").addEventListener("change", async (evento) => {
  const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
  if (!arquivo) return;
  if (arquivo.size > 1_000_000) {
    $("csv-status").textContent = "Importação recusada: arquivo acima do teto de 1 MB.";
    return;
  }
  const corpo = $("tabela-importados").querySelector("tbody");
  const tr = el("tr");
  const td = el("td");
  td.colSpan = 3;
  td.append(montarCarregando(document, "Carregando a lista do arquivo…"));
  tr.append(td);
  corpo.replaceChildren(tr);
  $("tabela-importados").setAttribute("aria-busy", "true");
  try {
    analisarLista(await arquivo.text());
  } catch {
    $("csv-status").textContent = "Não foi possível ler o arquivo. Confira o CSV e tente de novo.";
  } finally {
    $("tabela-importados").setAttribute("aria-busy", "false");
  }
});

const ITENS_CHECKLIST = [
  "Confira a métrica antes do número: passageiros previstos e assentos ofertados não se somam.",
  "Confira o período de cada conta: dezembro inteiro não é o período das festas.",
  "Em dia de pico publicado, chegue com pelo menos 2 horas em voo nacional e 3 horas em voo internacional.",
  "Faça o check-in on-line quando a companhia oferecer e confira documento e bagagem da tarifa.",
  "Pico não publicado não significa terminal vazio: significa que a fonte não divulgou o dia.",
  "Evite, se puder escolher, início da manhã e fim da tarde nos dias de ida e de volta.",
  `Guarde a fonte e a data de cada número conferido: recorte de ${FONTE_MINISTERIO.data}, revisar até 06/01/2027.`,
];
const lista = $("checklist");
for (const item of ITENS_CHECKLIST) {
  const li = el("li");
  const rotulo = el("label");
  const caixa = el("input");
  caixa.type = "checkbox";
  rotulo.append(caixa, el("span", null, item));
  li.append(rotulo);
  lista.append(li);
}
$("fontes").textContent =
  `Fontes: ${FONTE_MINISTERIO.nome} (fonte primária oficial: ${FONTE_MINISTERIO.url}); ` +
  `divulgações das concessionárias GRU Airport, Inframerica, Aeroportos Brasil Viracopos, ` +
  `Fraport Brasil, NOA, Centro-Oeste Airports, Aena Brasil e BH Airport, de 03 a 18/12/2026, ` +
  `reunidas e cruzadas em 21/12/2026; recorte com validade de ${FRESCOR.validadeDias} dias ` +
  `para revisão (revisar até 06/01/2027). ` + AVISO;
