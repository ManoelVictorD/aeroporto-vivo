// pipeline.mjs: ingestão defensiva da lista de viagens do usuário
// (CSV local aeroporto;data) cruzada com o recorte de previsões.
// Nada sai da máquina. Limites duros; linha inválida é rejeitada
// com motivo, nunca quebra a importação nem vira número inventado.
import { DIVULGACOES, LIMITES } from "./data.mjs";
import { formatarValor, normalizarTexto } from "./analytics.mjs";

export const MAX_BYTES_CSV = LIMITES.maxBytesCsv;
export const MAX_LINHAS_CSV = LIMITES.maxLinhasCsv;

export function parseCodigo(texto) {
  if (typeof texto !== "string") return null;
  const alvo = normalizarTexto(texto).toUpperCase();
  if (!alvo || alvo.length > LIMITES.maxNome) return null;
  const achada = DIVULGACOES.find((d) => d.codigo === alvo) ??
    DIVULGACOES.find((d) => normalizarTexto(d.aeroporto).toUpperCase() === alvo);
  return achada ? achada.codigo : null;
}

export function parseData(texto) {
  if (typeof texto !== "string") return null;
  const limpo = texto.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(limpo);
  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(limpo);
  const partes = iso ? [iso[1], iso[2], iso[3]] : br ? [br[3], br[2], br[1]] : null;
  if (!partes) return null;
  const dataISO = partes.join("-");
  const ms = Date.parse(`${dataISO}T12:00:00Z`);
  if (!Number.isFinite(ms)) return null;
  // Rejeita data inexistente (31/02 vira março no Date.parse).
  if (new Date(ms).toISOString().slice(0, 10) !== dataISO) return null;
  return dataISO;
}

export function parseCsvViagens(conteudo) {
  if (typeof conteudo !== "string") {
    return { itens: [], rejeitadas: [], erro: "conteúdo inválido" };
  }
  if (new TextEncoder().encode(conteudo).length > MAX_BYTES_CSV) {
    return { itens: [], rejeitadas: [], erro: "arquivo acima do teto de 1 MB" };
  }
  const linhas = conteudo.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (linhas.length > MAX_LINHAS_CSV) {
    return { itens: [], rejeitadas: [], erro: `acima do teto de ${MAX_LINHAS_CSV} linhas` };
  }
  const itens = [];
  const rejeitadas = [];
  const vistos = new Set();
  linhas.forEach((linha, indice) => {
    const numero = indice + 1;
    const partes = linha.split(";").map((p) => p.trim());
    if (indice === 0 && /^aeroporto$/i.test(normalizarTexto(partes[0]))) return;
    if (partes.length !== 2) {
      rejeitadas.push({ numero, motivo: "esperado aeroporto;data" });
      return;
    }
    const codigo = parseCodigo(partes[0]);
    if (codigo === null) {
      rejeitadas.push({ numero, motivo: "aeroporto fora do recorte (use o código, ex.: GRU)" });
      return;
    }
    const dataISO = parseData(partes[1]);
    if (dataISO === null) {
      rejeitadas.push({ numero, motivo: "data inválida (use AAAA-MM-DD ou DD/MM/AAAA)" });
      return;
    }
    const chave = `${codigo}|${dataISO}`;
    if (vistos.has(chave)) {
      rejeitadas.push({ numero, motivo: "viagem repetida no mesmo aeroporto e data" });
      return;
    }
    vistos.add(chave);
    itens.push({ codigo, dataISO });
  });
  itens.sort((a, b) => a.dataISO.localeCompare(b.dataISO) || a.codigo.localeCompare(b.codigo));
  return { itens, rejeitadas, erro: null };
}

export function cruzarComRecorte(itens) {
  return itens.map((item) => {
    const doAeroporto = DIVULGACOES.filter((d) => d.codigo === item.codigo);
    const nome = doAeroporto[0].aeroporto;
    const noPeriodo = doAeroporto.filter(
      (d) => item.dataISO >= d.periodoInicio && item.dataISO <= d.periodoFim);
    const picoDoDia = doAeroporto.flatMap((d) => d.picos)
      .find((p) => p.dataISO === item.dataISO);
    let leitura;
    if (picoDoDia) {
      leitura = `${item.codigo} em ${item.dataISO}: dia de pico publicado (${picoDoDia.rotulo}` +
        `${picoDoDia.valor !== null ? `, ${formatarValor(picoDoDia.valor)} previstos` : ", valor diário não publicado"}). ` +
        "Chegue com pelo menos 2 horas em voo nacional e 3 horas em voo internacional, e trate como mínimo.";
    } else if (noPeriodo.length) {
      const resumo = noPeriodo.map((d) =>
        `${formatarValor(d.valor)} ${d.metrica} em ${d.periodoRotulo}`).join("; ");
      leitura = `${item.codigo} em ${item.dataISO}: dentro do período divulgado (${resumo}). ` +
        "Pico específico deste dia não publicado no recorte, o que não significa dia vazio.";
    } else {
      leitura = `${item.codigo} em ${item.dataISO}: fora dos períodos divulgados no recorte ` +
        `(${doAeroporto.map((d) => d.periodoRotulo).join("; ")}). Sem previsão publicada para esta data, nunca zero.`;
    }
    return {
      ...item,
      aeroporto: nome,
      noPeriodo: noPeriodo.length > 0,
      diaDePico: Boolean(picoDoDia),
      leitura,
    };
  });
}

export function analisarCsvViagens(texto) {
  const { itens, rejeitadas, erro } = parseCsvViagens(texto);
  if (erro) return { linhas: [], rejeitadas, erro, comPrevisao: 0 };
  const linhas = cruzarComRecorte(itens);
  return {
    linhas,
    rejeitadas,
    erro: null,
    comPrevisao: linhas.filter((l) => l.noPeriodo).length,
  };
}
