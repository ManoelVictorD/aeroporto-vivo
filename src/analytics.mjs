// analytics.mjs: leitura do recorte (filtros, contagens, médias,
// compatibilidade de soma, frescor, validação e exportações).
// Regra central: passageiros e assentos nunca se somam, e períodos
// diferentes nunca viram total comparável sem declaração.
import { DIVULGACOES, FRESCOR, MARCOS, METRICAS, REGIOES } from "./data.mjs";

function exigir(condicao, mensagem) {
  if (!condicao) throw new RangeError(mensagem);
}

export function normalizarTexto(texto) {
  if (typeof texto !== "string") return "";
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().trim().replace(/\s+/g, " ");
}

export function metricaPorId(id) {
  const metrica = METRICAS.find((m) => m.id === id);
  exigir(Boolean(metrica), `métrica desconhecida: ${id}`);
  return metrica;
}

export function regiaoPorId(id) {
  const regiao = REGIOES.find((r) => r.id === id);
  exigir(Boolean(regiao), `região desconhecida: ${id}`);
  return regiao;
}

export function divulgacoesPorCodigo(codigo) {
  const alvo = normalizarTexto(codigo).toUpperCase();
  const achadas = DIVULGACOES.filter((d) => d.codigo === alvo);
  exigir(achadas.length > 0, `aeroporto fora do recorte: ${codigo}`);
  return achadas;
}

export function diasPeriodo(divulgacao) {
  const inicio = Date.parse(`${divulgacao.periodoInicio}T12:00:00Z`);
  const fim = Date.parse(`${divulgacao.periodoFim}T12:00:00Z`);
  exigir(Number.isFinite(inicio) && Number.isFinite(fim) && fim >= inicio,
    "período da divulgação inválido");
  return Math.round((fim - inicio) / 86_400_000) + 1;
}

export function mediaDiaria(divulgacao) {
  if (divulgacao.valor === null) return null;
  return Math.round(divulgacao.valor / diasPeriodo(divulgacao));
}

export function temPicoPublicado(divulgacao) {
  return divulgacao.picos.length > 0;
}

// Filtro: métrica, região, situação do pico e busca (E lógico).
export function filtrarDivulgacoes(lista, { metrica = "todos", regiao = "todos", situacao = "todos", busca = "" } = {}) {
  exigir(Array.isArray(lista), "lista de divulgações inválida");
  if (metrica !== "todos") metricaPorId(metrica);
  if (regiao !== "todos") regiaoPorId(regiao);
  exigir(["todos", "com-pico", "sem-pico"].includes(situacao), `situação desconhecida: ${situacao}`);
  const termo = normalizarTexto(busca);
  return lista.filter((d) => {
    if (metrica !== "todos" && d.metrica !== metrica) return false;
    if (regiao !== "todos" && d.regiao !== regiao) return false;
    if (situacao === "com-pico" && !temPicoPublicado(d)) return false;
    if (situacao === "sem-pico" && temPicoPublicado(d)) return false;
    if (termo && !normalizarTexto(`${d.codigo} ${d.aeroporto} ${d.cidade} ${d.uf}`).includes(termo)) return false;
    return true;
  });
}

export function ordenarDivulgacoes(lista) {
  exigir(Array.isArray(lista), "lista de divulgações inválida");
  return [...lista].sort((a, b) =>
    a.metrica.localeCompare(b.metrica) || (b.valor ?? -1) - (a.valor ?? -1) ||
    a.codigo.localeCompare(b.codigo, "pt-BR"));
}

export function contagensDoRecorte() {
  const porMetrica = {};
  for (const metrica of METRICAS) {
    const daMetrica = DIVULGACOES.filter((d) => d.metrica === metrica.id);
    porMetrica[metrica.id] = {
      total: daMetrica.length,
      comPico: daMetrica.filter(temPicoPublicado).length,
      semPico: daMetrica.filter((d) => !temPicoPublicado(d)).length,
    };
  }
  return {
    total: DIVULGACOES.length,
    regioes: REGIOES.length,
    marcos: MARCOS.length,
    aeroportos: new Set(DIVULGACOES.map((d) => d.codigo)).size,
    porMetrica,
  };
}

export function seriePorRegiao() {
  return REGIOES.map((r) => ({
    id: r.id,
    rotulo: r.rotulo,
    total: DIVULGACOES.filter((d) => d.regiao === r.id).length,
    codigos: DIVULGACOES.filter((d) => d.regiao === r.id).map((d) => d.codigo),
  }));
}

// Soma só é permitida dentro da mesma métrica E do mesmo período.
// Misturar passageiros com assentos, ou dezembro inteiro com as
// festas, lança erro em vez de produzir um total que engana.
export function somarCompativeis(lista) {
  exigir(Array.isArray(lista) && lista.length > 0, "nada para somar");
  const primeira = lista[0];
  for (const d of lista) {
    exigir(d.metrica === primeira.metrica,
      "soma recusada: passageiros e assentos são grandezas incompatíveis");
    exigir(d.periodoInicio === primeira.periodoInicio && d.periodoFim === primeira.periodoFim,
      "soma recusada: períodos diferentes não formam total comparável");
    exigir(d.valor !== null, "soma recusada: valor não publicado nunca vira zero");
  }
  return lista.reduce((soma, d) => soma + d.valor, 0);
}

export function diasAte(dataISO, hojeISO) {
  const alvo = Date.parse(`${dataISO}T12:00:00Z`);
  const hoje = Date.parse(`${hojeISO}T12:00:00Z`);
  exigir(Number.isFinite(alvo), "data do marco inválida");
  exigir(Number.isFinite(hoje), "data de hoje inválida");
  return Math.round((alvo - hoje) / 86_400_000);
}

export function rotuloContagem(dataISO, hojeISO) {
  if (dataISO === null) return "sem data publicada no recorte";
  const dias = diasAte(dataISO, hojeISO);
  if (dias === 0) return "é hoje";
  if (dias === 1) return "falta 1 dia";
  if (dias > 1) return `faltam ${dias} dias`;
  if (dias === -1) return "passou há 1 dia";
  return `passou há ${-dias} dias`;
}

export function proximoMarco(hojeISO) {
  const futuros = MARCOS.filter((m) => diasAte(m.dataISO, hojeISO) >= 0)
    .sort((a, b) => a.dataISO.localeCompare(b.dataISO));
  return futuros[0] ?? null;
}

export function estadoFrescor(hojeISO) {
  const hoje = Date.parse(`${hojeISO}T12:00:00Z`);
  exigir(Number.isFinite(hoje), "data inválida");
  const coleta = Date.parse(`${FRESCOR.coletadoEm}T12:00:00Z`);
  const diasDesdeColeta = Math.round((hoje - coleta) / 86_400_000);
  return {
    diasDesdeColeta,
    dentroDaValidadeDoRecorte: diasDesdeColeta >= 0 && diasDesdeColeta <= FRESCOR.validadeDias,
    revisarAte: FRESCOR.revisarAte,
  };
}

export function fracaoBarra(valor, teto) {
  exigir(Number.isFinite(valor) && valor >= 0, "valor não pode ser negativo");
  exigir(Number.isFinite(teto) && teto > 0, "teto deve ser positivo");
  return Math.min(1, valor / teto);
}

const NUMERO = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
export function formatarNumero(valor) {
  exigir(Number.isFinite(valor), "valor não finito");
  return NUMERO.format(valor);
}

export function formatarValor(valor) {
  if (valor === null) return "não publicado no recorte";
  if (valor >= 1_000_000) {
    const milhoes = (valor / 1_000_000).toFixed(1).replace(".", ",").replace(",0", "");
    return `${milhoes} ${valor === 1_000_000 ? "milhão" : "milhões"}`;
  }
  if (valor >= 1000) {
    const mil = (valor / 1000).toFixed(1).replace(".", ",").replace(",0", "");
    return `${mil} mil`;
  }
  return formatarNumero(valor);
}

export function formatarPct(valor, casas = 1) {
  exigir(Number.isFinite(valor), "valor não finito");
  return `${valor.toFixed(casas).replace(".", ",")}%`;
}

export function participacaoRegiao(id) {
  regiaoPorId(id);
  const total = DIVULGACOES.filter((d) => d.regiao === id).length;
  return (total / DIVULGACOES.length) * 100;
}

export function validarDivulgacoes(lista) {
  const problemas = [];
  if (lista.length !== 25) problemas.push(`Recorte com ${lista.length} divulgações, esperado 25`);
  const ids = new Set();
  for (const d of lista) {
    if (!d.id || ids.has(d.id)) problemas.push(`Id ausente/duplicado: ${d.id}`);
    ids.add(d.id);
    if (!METRICAS.some((m) => m.id === d.metrica)) problemas.push(`${d.id}: métrica inválida ${d.metrica}`);
    if (!REGIOES.some((r) => r.id === d.regiao)) problemas.push(`${d.id}: região inválida ${d.regiao}`);
    if (!d.codigo || !d.aeroporto || !d.cidade) problemas.push(`${d.id} sem código, aeroporto ou cidade`);
    if (!d.fonte || !d.dataFonte) problemas.push(`${d.id} sem fonte/data`);
    if (!d.nota || !d.periodoRotulo) problemas.push(`${d.id} sem nota ou rótulo de período`);
    if (d.valor !== null && (!Number.isFinite(d.valor) || d.valor <= 0)) {
      problemas.push(`${d.id}: valor inválido ${d.valor} (não publicado é null, nunca zero)`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.periodoInicio) || !/^\d{4}-\d{2}-\d{2}$/.test(d.periodoFim)) {
      problemas.push(`${d.id}: período inválido`);
    } else if (d.periodoFim < d.periodoInicio) {
      problemas.push(`${d.id}: período invertido`);
    }
    for (const p of d.picos) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(p.dataISO)) problemas.push(`${d.id}: pico com data inválida`);
      if (p.valor !== null && (!Number.isFinite(p.valor) || p.valor <= 0)) {
        problemas.push(`${d.id}: pico com valor inválido (não publicado é null, nunca zero)`);
      }
      if (!p.rotulo || !p.nota) problemas.push(`${d.id}: pico sem rótulo ou nota`);
    }
  }
  return problemas;
}

export function validarMarcos(marcos) {
  const problemas = [];
  let anterior = "";
  for (const m of marcos) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(m.dataISO)) problemas.push(`Marco com data inválida: ${m.dataISO}`);
    if (m.dataISO < anterior) problemas.push(`Marco fora de ordem: ${m.dataISO}`);
    anterior = m.dataISO;
    if (!m.titulo || !m.detalhe) problemas.push(`Marco ${m.dataISO} sem título ou detalhe`);
    if (!m.fonte || !m.dataFonte) problemas.push(`Marco ${m.dataISO} sem fonte/data`);
  }
  return problemas;
}

export function validarKpis(kpis) {
  const problemas = [];
  const ids = new Set();
  for (const k of kpis) {
    if (!k.id || ids.has(k.id)) problemas.push(`KPI com id ausente/duplicado: ${k.id}`);
    ids.add(k.id);
    if (!k.rotulo || !k.valor) problemas.push(`KPI ${k.id} sem rótulo/valor`);
    if (!k.fonte || !k.dataFonte) problemas.push(`KPI ${k.id} sem fonte/data`);
  }
  return problemas;
}

function csvCelula(valor) {
  const texto = String(valor ?? "");
  const seguro = /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
  return seguro.replace(/;/g, ",").replace(/\r?\n/g, " ");
}

export function gerarCsvDivulgacoes(lista, metrica = "passageiros") {
  exigir(Array.isArray(lista), "lista de divulgações inválida");
  metricaPorId(metrica);
  const linhas = [
    "codigo;aeroporto;cidade;uf;regiao;metrica;valor;periodo_inicio;periodo_fim;periodo;picos;nota;fonte;data_fonte",
    ...ordenarDivulgacoes(lista).map((d) => [
      csvCelula(d.codigo), csvCelula(d.aeroporto), csvCelula(d.cidade), d.uf, d.regiao,
      d.metrica, d.valor ?? "", d.periodoInicio, d.periodoFim, csvCelula(d.periodoRotulo),
      csvCelula(d.picos.map((p) => `${p.rotulo}: ${p.valor ?? "não publicado"}`).join(" | ")),
      csvCelula(d.nota), csvCelula(d.fonte), d.dataFonte,
    ].join(";")),
  ];
  return linhas.join("\n") + "\n";
}

export function gerarResumoTexto(lista, aviso, metrica = "passageiros", hojeISO = "2026-12-21") {
  const c = contagensDoRecorte();
  const rotuloMetrica = metricaPorId(metrica).rotulo;
  const linhas = [
    `AEROPORTO VIVO: movimento previsto nas festas de 2026/2027 (${rotuloMetrica.toLowerCase()})`,
    `Divulgações no recorte: ${c.total} (${c.porMetrica.passageiros.total} em passageiros, ${c.porMetrica.assentos.total} em assentos). Nunca some as duas grandezas.`,
    `Divulgações exibidas: ${lista.length} de ${c.total}.`,
    ...ordenarDivulgacoes(lista).map((d) => {
      const pico = d.picos[0];
      return `${d.codigo} ${d.aeroporto}: ${formatarValor(d.valor)} ${d.metrica}, ${d.periodoRotulo}` +
        (pico ? `; pico ${pico.rotulo} (${rotuloContagem(pico.dataISO, hojeISO)})` : "; pico não publicado no recorte");
    }),
    aviso,
  ];
  return linhas.join("\n");
}
