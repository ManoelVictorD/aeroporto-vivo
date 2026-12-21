# Design: Aeroporto Vivo

Identidade própria, distinta dos dashboards anteriores e do modelo:
**painel de partidas noturno**. Hero em asfalto de pista com painel
split-flap desenhado em CSS (linhas que viram ao carregar, com
`prefers-reduced-motion` respeitado), selo de pista com a regra do
produto, placas de terminal nos KPIs e faixa de pista na linha do
tempo. Nada de papel creme, carimbo ou serifada editorial do modelo:
estrutura, layout e tipografia mudaram de verdade, não só a cor.

## Tokens versionados

| Token | Valor | Uso |
|---|---|---|
| `--asfalto` | `#141820` | fundo de pista |
| `--asfalto-claro` | `#1e2531` | placas e cartões |
| `--gelo` | `#eef3f6` | texto principal |
| `--gelo-suave` | `#c3ced6` | texto secundário |
| `--sinal` | `#ffb703` | sinalização de pista, títulos e valores |
| `--cone` | `#ff6b35` | alerta, pico e não publicado |
| `--ceu` | `#4cc9f0` | período, média e links |
| `--linha` | `#39434f` | bordas e divisórias |

Tipografia do sistema, sem fonte externa: título condensado em caixa
alta (`Arial Narrow` e equivalentes), texto em `Segoe UI`/system-ui
e números em monoespacada de painel (`Consolas`/`SF Mono`). Contraste
WCAG AA conferido pelo gate axe nos três viewports.

## Referências criativas (baseline A140 a A147, regras 65 a 67)

Consultadas antes de codar: Henry Desroches, Ines Cherif, Bruno
Arizio, Luis Bizarro, David Heckhoff, ITom, Naresh Khatri, Jay
Perry, GSAP ScrollTrigger, Lenis, Three.js, OGL e as skills oil-ui,
superdesign-skill, ui-craft e designtaste. Decisões:

| Decisão | Referência | Adotado, adaptado ou rejeitado |
|---|---|---|
| Identidade | Painéis split-flap de aeroporto e sinalização de pista, na linha de identidade forte de Bruno Arizio e David Heckhoff | Adaptado: objeto assinatura é o painel de partidas, coerente com BI de aeroportos |
| Layout | Grade editorial densa de Ines Cherif e Luis Bizarro | Adaptado: hero assimétrico com painel à direita, seções numeradas por função única |
| Movimento | GSAP ScrollTrigger e Lenis como régua de suavidade | Adaptado sem biblioteca: virada split-flap em CSS com movimento reduzido; rejeitado scroll hijacking por acessibilidade e orçamento |
| Tipografia | Monoespacada de painel como voz de dado, referência Jay Perry | Adotado: código, valor e período em monoespacada |
| 3D | Three.js e OGL | Rejeitado neste tipo: dashboard de decisão pede leitura rápida; WebGL custaria performance de celular sem servir à dor |
| Anti-referências | Dashboard genérico de cards recolordidos, identidade do repo modelo, paleta Armadaine, gradiente roxo de IA, travessão visível | Rejeitados e travados por teste de identidade e varredura de sinais |

Licenças: nenhuma referência sem licença foi copiada; código, texto
e ícones são próprios, fontes são do sistema e as bibliotecas de
desenvolvimento têm licença registrada no lockfile. A skill interna
de design manda sobre as externas.

## Stack justificada (A149)

Alternativas comparadas: Astro ou Vite com GSAP/Lenis dariam build e
animações ricas, mas este painel é uma página de dados versionados
sem rota, sem estado de servidor e com orçamento de celular apertado.
HTML, CSS e JavaScript puros em módulos são a escolha certa aqui
porque o gate de performance mede bytes reais, o conteúdo funciona
sem JavaScript nos KPIs estáticos e não há bundler para auditar.
Não é teto criativo: o movimento split-flap, o painel e a identidade
são autorais em CSS. Orçamento declarado: LCP até 2,5 s, CLS até
0,1, INP até 200 ms em celular intermediário; JavaScript inicial até
200 KB gzip, CSS até 50 KB gzip, fontes do sistema (0 KB), imagem
principal nenhuma (ícones pequenos). Degrada sem JavaScript, sem
WebGL (não há WebGL), com movimento reduzido e economia de dados.

## Responsividade e alinhamento (A149, A150)

Matriz de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px,
mais paisagem de celular e tablet: rolagem até o fim, zero rolagem
horizontal, alvo de toque de pelo menos 44 por 44 px, nenhuma ação
essencial em hover, margens pareadas e texto dentro da caixa. O gate
visual executável cobre 1440, 768 e 390 com baseline versionada,
axe e console zero; as demais larguras são conferidas no nascimento
com capturas olhadas e registro no relatório do lote.

## Estados e dados extremos

Carregando com skeleton e `aria-busy`, vazio com próxima ação, erro
com recuperação, sucesso, desabilitado, hover, focus e active.
Busca sem resultado, CSV hostil e valor extremo não quebram o
layout: tabela rola na própria região focável por teclado.
