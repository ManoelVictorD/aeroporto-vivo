// data.mjs: recorte versionado das previsões de movimento dos
// aeroportos brasileiros nas festas de fim de ano de 2026/2027.
// Fonte única: painel, testes e exportador leem daqui; data/ é
// gerado a partir deste arquivo.
//
// RECORTE DECLARADO: cada divulgação carrega aeroporto, período
// exato, métrica, fonte e data. Passageiros e assentos são
// grandezas diferentes e nunca são somados. O que a fonte não
// publica entra como não publicado (null), nunca como zero.
// O mesmo aeroporto pode aparecer mais de uma vez quando fontes
// diferentes divulgam métrica ou período diferentes: é o ponto
// do painel, não duplicidade.

export const FONTE_MINISTERIO = Object.freeze({
  nome: "Ministério do Turismo, levantamento com projeções das concessionárias, publicado em 18/12/2026",
  data: "18/12/2026",
  periodo: "19/12/2026 a 05/01/2027 nos principais aeroportos do Brasil",
  tipo: "primária",
  url: "https://www.gov.br/turismo/pt-br/assuntos/noticias/mais-de-8-5-milhoes-de-passageiros-devem-circular-pelos-aeroportos-brasileiros-entre-o-natal-e-o-ano-novo-estima-ministerio-do-turismo",
});

export const FONTE_AEROMOCO = Object.freeze({
  nome: "O Aeromoço, reunião das previsões das concessionárias com período exato de cada conta, publicado em 18/12/2026",
  data: "18/12/2026",
});

// Frescor (A85): previsão de festa vence rápido; validade curta
// obriga revisar o recorte em vez de exibir número velho.
export const FRESCOR = Object.freeze({
  coletadoEm: "2026-12-21",
  validadeDias: 16,
  revisarAte: "2027-01-06",
});

export const METRICAS = Object.freeze([
  Object.freeze({ id: "passageiros", rotulo: "Passageiros previstos", detalhe: "Gente esperada no terminal no período divulgado" }),
  Object.freeze({ id: "assentos", rotulo: "Assentos ofertados", detalhe: "Capacidade dos voos programados; assento pode viajar vazio" }),
]);

export const REGIOES = Object.freeze([
  Object.freeze({ id: "sudeste", rotulo: "Sudeste" }),
  Object.freeze({ id: "sul", rotulo: "Sul" }),
  Object.freeze({ id: "nordeste", rotulo: "Nordeste" }),
  Object.freeze({ id: "centro-oeste", rotulo: "Centro-Oeste" }),
  Object.freeze({ id: "norte", rotulo: "Norte" }),
  Object.freeze({ id: "rede", rotulo: "Rede de aeroportos" }),
]);

const MIN = FONTE_MINISTERIO;
function divulgacao(id, codigo, aeroporto, cidade, uf, regiao, metrica, valor,
  periodoInicio, periodoFim, periodoRotulo, picos, nota, fonte, dataFonte) {
  return Object.freeze({
    id, codigo, aeroporto, cidade, uf, regiao, metrica, valor,
    periodoInicio, periodoFim, periodoRotulo,
    picos: Object.freeze(picos.map((p) => Object.freeze(p))),
    nota, fonte, dataFonte,
  });
}
const pico = (dataISO, rotulo, valor, nota) => ({ dataISO, rotulo, valor, nota });

export const DIVULGACOES = Object.freeze([
  divulgacao("gru-passageiros", "GRU", "Guarulhos", "Guarulhos (SP)", "SP", "sudeste",
    "passageiros", 1600000, "2026-12-23", "2027-01-04", "23/12/2026 a 04/01/2027",
    [pico("2026-12-28", "28/12/2026", 147000, "Retorno do Natal, média de 138 mil por dia no período natalino."),
     pico("2027-01-04", "04/01/2027", 152000, "Retorno do Réveillon, média de 141 mil por dia; maior pico do recorte.")],
    "Mais de 9.900 voos no período, alta de 7% sobre o mesmo período anterior. Natal com 833 mil e Ano Novo com 850 mil passageiros nas contas separadas da concessionária.",
    "GRU Airport, divulgação de 17/12/2026 reunida por O Aeromoço em 18/12/2026", "17/12/2026"),
  divulgacao("bsb-passageiros", "BSB", "Brasília", "Brasília (DF)", "DF", "centro-oeste",
    "passageiros", 1500000, "2026-12-01", "2026-12-31", "dezembro de 2026 inteiro",
    [pico("2026-12-22", "22/12/2026", 51000, "Cerca de 51 mil pessoas; na semana do Réveillon, cerca de 50 mil por dia em 29 e 30/12, com voos concentrados das 6h às 10h e das 18h às 21h.")],
    "Embarques, desembarques e conexões, alta de cerca de 9% sobre dezembro de 2025, com 120 voos extras. A conta vale para o mês inteiro, não só para as festas: comparar com Guarulhos sem olhar o período engana.",
    "Inframerica, divulgação reunida por O Aeromoço em 18/12/2026 (Metrópoles e R7, 14 e 16/12/2026)", "16/12/2026"),
  divulgacao("vcp-passageiros", "VCP", "Viracopos", "Campinas (SP)", "SP", "sudeste",
    "passageiros", 603000, "2026-12-18", "2027-01-04", "18/12/2026 a 04/01/2027",
    [pico("2026-12-22", "18, 21, 22 e 23/12/2026", null, "Dias mais cheios do Natal sem valor diário publicado; no Ano Novo, mais movimento em 28, 29 e 30/12 e em 04/01, no início da manhã e no fim da tarde.")],
    "5.768 pousos e decolagens. Natal com 335 mil passageiros entre 18 e 27/12; Ano Novo com 267 mil entre 28/12 e 04/01.",
    "Aeroportos Brasil Viracopos, divulgação de 16/12/2026 reunida por O Aeromoço", "16/12/2026"),
  divulgacao("for-dezembro", "FOR", "Fortaleza", "Fortaleza (CE)", "CE", "nordeste",
    "passageiros", 606000, "2026-12-01", "2026-12-31", "dezembro de 2026 inteiro",
    [],
    "Maior movimentação de dezembro desde a pandemia segundo a concessionária, com 59,6 mil passageiros internacionais no mês. Pico diário não publicado no recorte.",
    "Fraport Brasil (Fortaleza Airport), divulgação de 03/12/2026 reunida por O Aeromoço", "03/12/2026"),
  divulgacao("cnf-passageiros-ministerio", "CNF", "Belo Horizonte (Confins)", "Confins (MG)", "MG", "sudeste",
    "passageiros", 480000, "2026-12-19", "2027-01-05", "19/12/2026 a 05/01/2027",
    [],
    "Número do levantamento do Ministério do Turismo para Belo Horizonte. A concessionária divulga outra grandeza, assentos, em dezembro inteiro: veja o registro CNF em assentos e não some os dois.",
    MIN.nome, MIN.data),
  divulgacao("ssa-passageiros", "SSA", "Salvador", "Salvador (BA)", "BA", "nordeste",
    "passageiros", 378700, "2026-12-19", "2027-01-05", "19/12/2026 a 05/01/2027",
    [], "Pico diário não publicado no recorte.", MIN.nome, MIN.data),
  divulgacao("poa-passageiros", "POA", "Porto Alegre", "Porto Alegre (RS)", "RS", "sul",
    "passageiros", 324600, "2026-12-19", "2027-01-05", "19/12/2026 a 05/01/2027",
    [], "Pico diário não publicado no recorte.", MIN.nome, MIN.data),
  divulgacao("for-passageiros-ministerio", "FOR", "Fortaleza", "Fortaleza (CE)", "CE", "nordeste",
    "passageiros", 297100, "2026-12-19", "2027-01-05", "19/12/2026 a 05/01/2027",
    [],
    "Número do Ministério para o período das festas. A concessionária divulga 606 mil para dezembro inteiro: períodos diferentes, contas diferentes.",
    MIN.nome, MIN.data),
  divulgacao("cwb-passageiros", "CWB", "Curitiba (Afonso Pena)", "São José dos Pinhais (PR)", "PR", "sul",
    "passageiros", 230000, "2026-12-19", "2027-01-05", "19/12/2026 a 05/01/2027",
    [], "Cerca de 230 mil passageiros; pico diário não publicado no recorte.", MIN.nome, MIN.data),
  divulgacao("bel-passageiros", "BEL", "Belém", "Belém (PA)", "PA", "norte",
    "passageiros", 189500, "2026-12-19", "2027-01-03", "19/12/2026 a 03/01/2027",
    [],
    "1.251 voos. Belém e Macapá somam 219,6 mil passageiros e 1.457 operações, alta de 4,5% sobre as festas anteriores, com 32 voos extras.",
    "NOA (Belém e Macapá), divulgação de 16/12/2026 reunida por O Aeromoço", "16/12/2026"),
  divulgacao("mao-passageiros", "MAO", "Manaus", "Manaus (AM)", "AM", "norte",
    "passageiros", 137700, "2026-12-19", "2027-01-05", "19/12/2026 a 05/01/2027",
    [], "Pico diário não publicado no recorte.", MIN.nome, MIN.data),
  divulgacao("cgb-passageiros", "CGB", "Cuiabá", "Várzea Grande (MT)", "MT", "centro-oeste",
    "passageiros", 114400, "2026-12-19", "2027-01-03", "19/12/2026 a 03/01/2027",
    [],
    "Os quatro aeroportos da Centro-Oeste Airports (Cuiabá, Sinop, Rondonópolis e Alta Floresta) somam cerca de 148 mil passageiros em 1.059 voos, alta de 7%.",
    "Centro-Oeste Airports, divulgação de 15/12/2026 reunida por O Aeromoço", "15/12/2026"),
  divulgacao("mcp-passageiros", "MCP", "Macapá", "Macapá (AP)", "AP", "norte",
    "passageiros", 30000, "2026-12-19", "2027-01-03", "19/12/2026 a 03/01/2027",
    [], "206 voos, na conta conjunta de Belém e Macapá da NOA.",
    "NOA (Belém e Macapá), divulgação de 16/12/2026 reunida por O Aeromoço", "16/12/2026"),
  divulgacao("ops-passageiros", "OPS", "Sinop", "Sinop (MT)", "MT", "centro-oeste",
    "passageiros", 25800, "2026-12-19", "2027-01-03", "19/12/2026 a 03/01/2027",
    [], "Na conta dos quatro aeroportos da Centro-Oeste Airports em Mato Grosso.",
    "Centro-Oeste Airports, divulgação de 15/12/2026 reunida por O Aeromoço", "15/12/2026"),
  divulgacao("aena-rede-assentos", "AENA", "Rede Aena (18 aeroportos)", "Brasil", "BR", "rede",
    "assentos", 2800000, "2026-12-23", "2027-01-03", "23/12/2026 a 03/01/2027",
    [pico("2027-01-03", "03/01/2027", 257000, "Dia com mais assentos ofertados na rede, na volta das festas; 23 e 29/12 têm cerca de 256 mil cada.")],
    "Oferta de assentos dos voos programados, crescimento de 5,8% (cerca de 159 mil lugares a mais). Assento ofertado não é passageiro: parte pode viajar vazia.",
    "Aena Brasil, divulgação de 17/12/2026 reunida por O Aeromoço", "17/12/2026"),
  divulgacao("cnf-assentos-dezembro", "CNF", "Belo Horizonte (Confins)", "Confins (MG)", "MG", "sudeste",
    "assentos", 1400000, "2026-12-01", "2026-12-31", "dezembro de 2026 inteiro",
    [],
    "Oferta 5,2% maior que dezembro de 2025, com 250 voos extras e 9,6 mil pousos e decolagens. É assento em dezembro inteiro: não compare com os 480 mil passageiros do Ministério para as festas.",
    "BH Airport, release de 03/12/2026", "03/12/2026"),
  divulgacao("cgh-assentos", "CGH", "Congonhas", "São Paulo (SP)", "SP", "sudeste",
    "assentos", 1000000, "2026-12-23", "2027-01-03", "23/12/2026 a 03/01/2027",
    [], "Mais de 1 milhão de assentos na conta da Aena; pico diário do aeroporto não publicado no recorte.",
    "Aena Brasil via Ministério do Turismo, 18/12/2026", "18/12/2026"),
  divulgacao("gig-assentos", "GIG", "Galeão", "Rio de Janeiro (RJ)", "RJ", "sudeste",
    "assentos", 880000, "2026-12-23", "2027-01-03", "23/12/2026 a 03/01/2027",
    [], "Oferta estimada de 880 mil lugares; pico diário não publicado no recorte.",
    "Aena Brasil via Ministério do Turismo, 18/12/2026", "18/12/2026"),
  divulgacao("fln-nat-vix-assentos", "FLN+NAT+VIX", "Florianópolis, Natal e Vitória (juntos)", "SC, RN e ES", "BR", "rede",
    "assentos", 840900, "2026-12-19", "2027-01-05", "19/12/2026 a 05/01/2027",
    [],
    "Oferta conjunta dos três aeroportos. Valor por aeroporto não publicado no recorte: dividir por três inventaria número, e este painel não inventa.",
    MIN.nome, MIN.data),
  divulgacao("rec-assentos", "REC", "Recife", "Recife (PE)", "PE", "nordeste",
    "assentos", 413000, "2026-12-23", "2027-01-03", "23/12/2026 a 03/01/2027",
    [], "Pico diário não publicado no recorte.",
    "Aena Brasil via Ministério do Turismo, 18/12/2026", "18/12/2026"),
  divulgacao("cnf-assentos-natal", "CNF", "Belo Horizonte (Confins)", "Confins (MG)", "MG", "sudeste",
    "assentos", 256000, "2026-12-23", "2026-12-28", "23 a 28/12/2026 (Natal)",
    [], "Cerca de 256 mil assentos no recorte do Natal da concessionária.",
    "BH Airport, release de 03/12/2026", "03/12/2026"),
  divulgacao("cnf-assentos-reveillon", "CNF", "Belo Horizonte (Confins)", "Confins (MG)", "MG", "sudeste",
    "assentos", 254000, "2026-12-30", "2027-01-04", "30/12/2026 a 04/01/2027 (Réveillon)",
    [], "Cerca de 254 mil assentos no recorte do Réveillon da concessionária.",
    "BH Airport, release de 03/12/2026", "03/12/2026"),
  divulgacao("mcz-assentos", "MCZ", "Maceió", "Maceió (AL)", "AL", "nordeste",
    "assentos", 164000, "2026-12-23", "2027-01-03", "23/12/2026 a 03/01/2027",
    [], "Pico diário não publicado no recorte.",
    "Aena Brasil via Ministério do Turismo, 18/12/2026", "18/12/2026"),
  divulgacao("jpa-assentos", "JPA", "João Pessoa", "João Pessoa (PB)", "PB", "nordeste",
    "assentos", 102000, "2026-12-23", "2027-01-03", "23/12/2026 a 03/01/2027",
    [], "Pico diário não publicado no recorte.",
    "Aena Brasil via Ministério do Turismo, 18/12/2026", "18/12/2026"),
  divulgacao("cgr-assentos", "CGR", "Campo Grande", "Campo Grande (MS)", "MS", "centro-oeste",
    "assentos", 62000, "2026-12-23", "2027-01-03", "23/12/2026 a 03/01/2027",
    [], "Alta de 14,3% na oferta de lugares no período da Aena.",
    "Aena Brasil, divulgação de 17/12/2026 reunida por O Aeromoço", "17/12/2026"),
]);

export const MARCOS = Object.freeze([
  Object.freeze({ dataISO: "2026-12-18", rotulo: "18/12/2026", titulo: "Viracopos abre a conta das festas", detalhe: "Início do período de 603 mil passageiros de Viracopos, o recorte que começa mais cedo.", fonte: "Aeroportos Brasil Viracopos, 16/12/2026", dataFonte: "16/12/2026" }),
  Object.freeze({ dataISO: "2026-12-19", rotulo: "19/12/2026", titulo: "Começa o período do Ministério do Turismo", detalhe: "Mais de 8,5 milhões de passageiros esperados nos principais aeroportos até 05/01/2027.", fonte: MIN.nome, dataFonte: MIN.data }),
  Object.freeze({ dataISO: "2026-12-22", rotulo: "22/12/2026", titulo: "Pico de Brasília", detalhe: "Cerca de 51 mil pessoas no dia mais cheio previsto para a capital.", fonte: "Inframerica via O Aeromoço, 18/12/2026", dataFonte: "18/12/2026" }),
  Object.freeze({ dataISO: "2026-12-23", rotulo: "23/12/2026", titulo: "Guarulhos e rede Aena entram no recorte", detalhe: "Começam as contas de Guarulhos (passageiros) e da Aena (assentos), grandezas diferentes no mesmo dia.", fonte: "GRU Airport e Aena Brasil, 17/12/2026", dataFonte: "17/12/2026" }),
  Object.freeze({ dataISO: "2026-12-28", rotulo: "28/12/2026", titulo: "Pico de retorno do Natal em Guarulhos", detalhe: "147 mil passageiros previstos na segunda-feira de volta.", fonte: "GRU Airport, 17/12/2026", dataFonte: "17/12/2026" }),
  Object.freeze({ dataISO: "2027-01-03", rotulo: "03/01/2027", titulo: "Dia de mais assentos na rede Aena", detalhe: "257 mil assentos ofertados nos 18 aeroportos da rede, na volta das festas.", fonte: "Aena Brasil, 17/12/2026", dataFonte: "17/12/2026" }),
  Object.freeze({ dataISO: "2027-01-04", rotulo: "04/01/2027", titulo: "Maior pico do recorte: Guarulhos", detalhe: "152 mil passageiros previstos no retorno do Réveillon.", fonte: "GRU Airport, 17/12/2026", dataFonte: "17/12/2026" }),
  Object.freeze({ dataISO: "2027-01-05", rotulo: "05/01/2027", titulo: "Fecha o período do Ministério", detalhe: "Último dia da janela de 19/12/2026 a 05/01/2027 dos mais de 8,5 milhões de passageiros.", fonte: MIN.nome, dataFonte: MIN.data }),
]);

export const KPIS = Object.freeze([
  Object.freeze({ id: "total-85", rotulo: "Passageiros esperados nas festas", valor: "mais de 8,5 milhões", detalhe: "Nos principais aeroportos, de 19/12/2026 a 05/01/2027, a partir das projeções das concessionárias.", fonte: MIN.nome, dataFonte: MIN.data }),
  Object.freeze({ id: "gru-16", rotulo: "Guarulhos, maior fluxo em passageiros", valor: "1,6 milhão", detalhe: "De 23/12/2026 a 04/01/2027, com picos de 147 mil em 28/12 e 152 mil em 04/01.", fonte: "GRU Airport, 17/12/2026", dataFonte: "17/12/2026" }),
  Object.freeze({ id: "aena-28", rotulo: "Rede Aena, em assentos (não passageiros)", valor: "2,8 milhões", detalhe: "Assentos ofertados em 18 aeroportos, de 23/12/2026 a 03/01/2027. Somar com passageiros engana.", fonte: "Aena Brasil, 17/12/2026", dataFonte: "17/12/2026" }),
  Object.freeze({ id: "cnf-dois", rotulo: "Confins aparece em duas grandezas", valor: "480 mil x 1,4 milhão", detalhe: "480 mil passageiros nas festas pelo Ministério; 1,4 milhão de assentos em dezembro inteiro pela concessionária.", fonte: "Ministério do Turismo, 18/12/2026, e BH Airport, 03/12/2026", dataFonte: "18/12/2026" }),
  Object.freeze({ id: "antecedencia", rotulo: "Antecedência em Confins: nacional / internacional", valor: "2h / 3h", detalhe: "Orientação do BH Airport para a alta temporada; em dia de pico, trate como mínimo.", fonte: "BH Airport, release de 03/12/2026", dataFonte: "03/12/2026" }),
]);

export const AVISO =
  "Recorte declarado de 21/12/2026: previsão de concessionária não é movimento realizado e pode mudar. " +
  "Passageiros e assentos são grandezas diferentes, com períodos diferentes por aeroporto, e este painel " +
  "nunca soma as duas. Pico ou valor marcado como não publicado no recorte não foi divulgado na fonte " +
  "consultada, e aqui ele nunca vira zero. Confirme horário e situação do voo com a companhia aérea.";

export const LIMITES = Object.freeze({ maxBytesCsv: 1_000_000, maxLinhasCsv: 2000, maxNome: 80 });
