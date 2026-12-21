# Produto: Aeroporto Vivo

Painel imersivo do movimento previsto nos aeroportos brasileiros nas
festas de fim de ano de 2026/2027. O Ministério do Turismo estima
mais de 8,5 milhões de passageiros entre 19/12/2026 e 05/01/2027,
mas cada concessionária divulga período e métrica próprios:
Guarulhos conta 1,6 milhão de passageiros de 23/12 a 04/01, Brasília
conta 1,5 milhão em dezembro inteiro e a rede Aena divulga 2,8
milhões de assentos, não de passageiros. Somar esses números engana
quem planeja a viagem.

## Dor real

Escolher dia e aeroporto sem saber o pico custa fila, conexão
perdida e diária paga à toa. A busca por "aeroportos mais cheios no
Natal e no Ano Novo" devolve listas que misturam passageiro com
assento e dezembro inteiro com a semana das festas, sem fonte nem
data por número.

## O que o painel entrega

- 25 divulgações por aeroporto, período exato, pico e métrica, com
  fonte e data em cada número (14 em passageiros, 11 em assentos).
- Soma do filtro só quando métrica e período são os mesmos; a regra
  é código testado (`somarCompativeis`), não texto de aviso.
- Pico ou valor não publicado aparece como não publicado, nunca
  como zero nem como dia vazio.
- O mesmo aeroporto em duas contas (Confins: 480 mil passageiros
  nas festas pelo Ministério e 1,4 milhão de assentos em dezembro
  pela concessionária) é mostrado lado a lado, sem fundir.
- Linha do tempo das festas com contagem a partir de hoje, filtros
  por métrica, região e situação do pico, busca tolerante a acento,
  detalhe com média diária calculada do período, divulgações por
  região, exportação CSV com neutralização de fórmula, copiar
  resumo, CSV local `aeroporto;data` defensivo (tetos de 1 MB e
  2.000 linhas) e checklist de embarque.
- Frescor com validade de 16 dias (coletado em 21/12/2026, revisar
  até 06/01/2027): previsão vencida é dita em texto.

Jobs-to-be-done (JTBD): Quando vou viajar nas festas, quero saber o
movimento previsto do meu aeroporto no meu dia, com período e
métrica claros, para escolher dia e antecedência sem cair na soma
que mistura passageiro com assento.

Métrica North Star: consultas em que a pessoa abre o detalhe de um
aeroporto com período, pico e métrica lidos na mesma tela, sem
precisar somar contas incompatíveis para decidir.

Métrica de guarda: nenhum número aparece sem fonte, data, período e
métrica; soma só entre métrica e período iguais, e pico não
publicado nunca vira zero nem dia vazio.

## Limites declarados

Previsão de concessionária não é movimento realizado e pode mudar.
O recorte cobre as divulgações reunidas até 21/12/2026 das fontes
citadas; aeroporto sem divulgação no recorte não é aeroporto vazio.
Horário e situação do voo se confirmam com a companhia aérea.
