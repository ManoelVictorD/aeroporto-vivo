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

## Árvore de oportunidade e solução (OST)

Método de Teresa Torres (Product Talk), baseline A131, registrado em
2026-12-22 na passada ESP-01. Resultado ligado à North Star já
declarada neste documento (consultas em que a pessoa abre o detalhe
de um aeroporto com período, pico e métrica lidos na mesma tela, sem
somar contas incompatíveis): quem viaja nas festas escolhe dia e
antecedência sabendo se o número do seu aeroporto conta passageiros
ou assentos, em qual período e com qual pico publicado.

Oportunidades do cliente, derivadas da dor documentada:

1. Listas de aeroportos mais cheios misturam passageiro com assento e
   dezembro inteiro com a semana das festas, sem fonte nem data.
2. O mesmo aeroporto aparece em duas contas diferentes (Confins com
   passageiros nas festas e assentos em dezembro) e a soma das duas
   engana quem planeja.
3. Pico não publicado é lido como dia vazio, e a pessoa relaxa
   justamente onde a fonte não disse nada.

Soluções comparadas para a oportunidade principal (a primeira):

| Solução | Como atacaria | Decisão e motivo |
|---|---|---|
| Mapa comparável por divulgação, com métrica, período, pico, fonte e data em cada número e soma só entre compatíveis (adotada) | 25 divulgações lado a lado, regra de soma como código testado e não publicado nunca como zero | Adotada: ataca a confusão na origem, sem inventar total que as fontes não sustentam |
| Ranking único dos aeroportos mais cheios das festas | Ordenar todos por um número só, normalizando períodos por média diária | Adiada: média diária de assento não vira passageiro; ranking único esconderia a incompatibilidade que o painel existe para mostrar |
| Republicar as notas das concessionárias em texto corrido | Juntar os comunicados oficiais numa página de leitura | Descartada: a pessoa continuaria somando de cabeça grandezas diferentes, sem filtro, busca nem detalhe comparável |

Teste de suposição antes da próxima evolução: a suposição mais
arriscada é que mostrar as duas contas de Confins lado a lado impede
a soma errada em vez de confundir mais. Antes de ampliar o recorte
para outra temporada, testar com o detalhe atual em sessões
acompanhadas. Limiar declarado como hipótese, antes do teste: pelo
menos 8 de 10 participantes dizem corretamente qual conta é de
passageiros, qual é de assentos e por que as duas não se somam.
Abaixo disso, corrige-se a apresentação do detalhe antes de adicionar
divulgação nova.

## Classificação de Kano das funcionalidades

Método de Kano e outros (1984), baseline A158. Origem desta
classificação: hipótese registrada com evidência do README e do
código, sem amostra de usuários; nenhum coeficiente de satisfação ou
de insatisfação é afirmado, e coeficientes só entram quando houver
amostra com o par de perguntas funcional e disfuncional. Regra de
decisão: funcionalidade obrigatória incompleta reprova o lançamento;
indiferente e reversa não entram sem justificativa registrada neste
documento.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Fonte, data, período e métrica em cada número | Obrigatória | Sem procedência o painel vira outra lista que mistura grandezas; é a guarda do produto |
| Soma do filtro só entre métrica e período iguais, como código testado | Obrigatória | Total incompatível é o erro que o produto promete impedir |
| Pico ou valor não publicado dito como não publicado, nunca zero | Obrigatória | Silêncio da fonte lido como dia vazio custa conexão perdida |
| Filtros por métrica, região e situação do pico, com busca tolerante a acento | Desempenho | Quanto mais rápido achar o próprio aeroporto, mais a consulta vira decisão |
| Linha do tempo das festas com contagem a partir de hoje e média diária no detalhe | Desempenho | Situa o pico no calendário real da viagem, não numa tabela solta |
| Suas viagens por CSV local lido só no navegador | Atrativa | Quem cola as próprias datas recebe leitura por viagem sem entregar dado a servidor |
| Frescor com validade declarada e previsão vencida dita em texto | Atrativa | Surpreende quem está acostumado com painel que nunca admite que envelheceu |
| Ranking único somando passageiros com assentos | Reversa | Produz exatamente o número enganoso que a dor descreve; fora, sem justificativa que supere esse custo |
| Alerta promocional de passagem barata | Indiferente | Não muda escolher dia e antecedência com o movimento previsto; fora até haver evidência de demanda |
