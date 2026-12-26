# SLO e recuperação: Aeroporto Vivo

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Critério para acionar uma pessoa (2026-12-26)

Chamar alguém por causa do Aeroporto Vivo exige urgência, ação
possível e estrago à vista ao mesmo tempo. Urgência aqui tem data:
período de festa chegando com a previsão fora do ar ou com número
errado por aeroporto. Ação possível é rollback da release anterior ou
correção da ingestão dos CSVs. Impacto visível é viajante decidindo
horário com base em movimento previsto que não se sustenta. Fora
dessa combinação, a falha do uptime horário abre issue e espera a
fila: oscilação única, fonte externa lenta ou captura visual fora do
padrão não tiram ninguém da cama, porque não mudam a decisão de quem
consulta a página.
