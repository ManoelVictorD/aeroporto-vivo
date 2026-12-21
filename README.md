# Aeroporto Vivo

Painel imersivo do movimento previsto nos aeroportos brasileiros
nas festas de fim de ano de 2026/2027. São **mais de 8,5 milhões de
passageiros** esperados entre 19/12/2026 e 05/01/2027, mas **cada
aeroporto divulga período e métrica diferentes**: Guarulhos conta
1,6 milhão de passageiros de 23/12 a 04/01, Brasília conta 1,5
milhão em dezembro inteiro e a rede Aena divulga 2,8 milhões de
**assentos**, não de passageiros. Este painel é o mapa comparável:
por aeroporto, período exato, pico e métrica, **sem somar grandezas
incompatíveis**, com fonte e data em cada número.

**Demonstração:** https://manoelvictord.github.io/aeroporto-vivo/

![Tela principal no computador](screenshots/desktop.png)

![Tela principal no celular](screenshots/celular.png)

## O que tem dentro

- **25 divulgações** (14 em passageiros, 11 em assentos) com
  aeroporto, período exato, pico publicado, nota de comparação,
  fonte e data. Confins aparece em duas grandezas (480 mil
  passageiros nas festas pelo Ministério do Turismo e 1,4 milhão de
  assentos em dezembro inteiro pelo BH Airport) sem fundir as
  contas.
- **Soma que se recusa a enganar:** o total do filtro só aparece
  quando métrica e período são os mesmos. Passageiros com assentos,
  ou dezembro inteiro com a semana das festas, não formam total, e
  a recusa é código testado, não texto de aviso.
- **Não publicado nunca vira zero:** pico ou valor que a fonte não
  divulgou aparece como não publicado no recorte.
- **Linha do tempo das festas** com oito marcos e contagem a partir
  de hoje: pico de Brasília em 22/12, retorno do Natal em Guarulhos
  em 28/12 com 147 mil passageiros e maior pico do recorte em
  04/01/2027 com 152 mil.
- **Filtros** por métrica, região e situação do pico, busca
  tolerante a acento, detalhe com média diária calculada do
  período, divulgações por região, exportação CSV com neutralização
  de fórmula e copiar resumo.
- **Suas viagens (CSV local):** cole `aeroporto;data` e receba a
  leitura de cada viagem, dia de pico, dentro do período divulgado
  ou fora do recorte. O arquivo é lido só no seu navegador.
- **Frescor com validade:** recorte coletado em 21/12/2026, revisar
  até 06/01/2027. Previsão vencida é dita em texto, e o teste de
  frescor reprova o CI depois do vencimento.

## Fontes

Ministério do Turismo, levantamento com projeções das
concessionárias publicado em 18/12/2026, cruzado com as divulgações
de GRU Airport, Inframerica, Aeroportos Brasil Viracopos, Fraport
Brasil, NOA, Centro-Oeste Airports, Aena Brasil e BH Airport, de 03
a 18/12/2026. Previsão de concessionária não é movimento realizado
e pode mudar. Confirme horário e situação do voo com a companhia
aérea.

## Como usar

Abra a demonstração ou sirva a pasta com qualquer servidor estático:

```sh
npm run serve
```

Para trabalhar no código:

```sh
npm ci
npm test
npm run test:coverage
npm run export-data
```

## Estrutura

- `src/data.mjs`: recorte versionado, fonte única dos números.
- `src/analytics.mjs`: filtros, contagens, soma compatível, média
  diária, frescor, validação e exportações.
- `src/pipeline.mjs`: ingestão defensiva do CSV local de viagens.
- `src/app.mjs`: interface sem HTML injetado.
- `data/`: gerado de `src/` por `scripts/export-data.mjs`.
- `docs/`: produto, design, dicionário de dados, pipeline,
  arquitetura, `docs/MATRIZ-TESTES.md` e especialistas.

## Segurança

Site estático, zero dependência de runtime, CSP com
`connect-src 'none'`, nenhum dado sai do navegador. Política em
`SECURITY.md` e modelo de ameaças em `THREAT-MODEL.md`.

Canary token de detecção (A49), plantado em 21/12/2026 e nunca
acessado por nós: https://azlfbn2xhbs3rx7q9ygbpn0a1.canarytokens.com/

## Licença

MIT. Veja `LICENSE`.
