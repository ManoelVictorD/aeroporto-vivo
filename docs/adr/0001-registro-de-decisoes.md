# ADR 0001: Registro de decisões de arquitetura

Status: aceito (2026-12-21, nascimento do lote 21/12).

## Contexto

Painel imersivo do movimento previsto nos aeroportos nas festas de
2026/2027, com período e métrica diferentes por fonte. O erro que o
produto existe para impedir é somar passageiros com assentos e
dezembro inteiro com a semana das festas.

## Decisões

1. Divulgação é a unidade do dado, não o aeroporto: o mesmo código
   aparece em mais de uma conta quando as fontes divergem.
2. Soma só dentro da mesma métrica e do mesmo período, recusada por
   código testado, nunca só por texto de aviso.
3. Não publicado é `null` do dado à tela, nunca zero.
4. Site estático sem build, módulos puros testáveis, zero
   dependência de runtime e CSP fechada.
5. Frescor curto de 16 dias com teste que reprova após o vencimento.

## Consequências

Comparações rápidas ficam mais honestas e um pouco menos cômodas:
o painel mostra por que certos totais não existem. Atualizar o
recorte é editar `src/data.mjs`, regenerar `data/` e passar nos
gates, sem tocar na interface.
