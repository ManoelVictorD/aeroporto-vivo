# Especialistas por disciplina: aeroporto-vivo (A110)

Camada adicional aos 9 auditores AUD-01 a AUD-09 e à auditoria
mecânica: nenhum substitui o outro, ambos crescem, nada diminui.
Achado de especialista que vira critério geral entra também no
auditor ou detector correspondente na mesma passada.

**Amarração:** nascimento em 21/12/2026; vereditos conferidos sobre o
código do nascimento e re-verificados no CI do HEAD publicado.
Referência, decisão e evidência em cada linha; departamento sem
superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | dor real de 18/12/2026: mais de 8,5 milhões de passageiros com período e métrica diferentes por aeroporto; recorte declarado sem soma incompatível nem zero inventado |
| ESP-02 | Arquitetura de software | PASSA | site estático zero-dep runtime: data, analytics, pipeline, estados e app em módulos puros; ADR 0001 |
| ESP-03 | UX/UI/design system | PASSA | painel de partidas noturno, split-flap em CSS, tokens versionados, cor sempre com rótulo, estados completos |
| ESP-04 | Front-end | PASSA | JS com typecheck checkJs, textContent-only, CSP connect-src none, console zero |
| ESP-05 | Back-end/API | N/A | sem servidor, API ou banco: superfície inexistente |
| ESP-06 | Dados/BI | PASSA | fonte e data em cada prazo, validade de 30 dias que faz teste falhar, data/ gerado de src/, null para não publicado |
| ESP-07 | Mobile | PASSA | responsivo 390×844 conferido visualmente, manifest e service worker versionado |
| ESP-08 | Desktop | N/A | sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | sem firmware ou hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | Pages, CI completo e uptime; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | CSV hostil rejeitado por linha, busca e filtros fuzz, fórmula de planilha neutralizada |
| ESP-12 | Segurança defensiva/AppSec | PASSA | serve local com realpath e denylist de dotfiles, anti-rebinding, canário A49 plantado |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | CSV só no aparelho; sem conta nem envio |
| ESP-14 | QA/testes todas camadas | PASSA | cobertura com threshold, mutação com break, axe, regressão visual 3 viewports, matriz completa |
| ESP-15 | Performance | PASSA | budget de bytes medido e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | axe 0 critical/serious, cor com rótulo, foco visível, aria-busy liberado |
| ESP-17 | Código limpo/higiene | PASSA | lint e typecheck checkJs reais; maior arquivo de UI abaixo de 500 linhas |
| ESP-18 | Documentação/DX | PASSA | arquitetura, pipeline, design, matriz, adversarial, auditoria, arsenal e ADR |
| ESP-19 | Release/supply chain | PASSA | lockfile com integrity, SBOM, actions pinadas por SHA e actions.lock |
| ESP-20 | Observabilidade/incidente | PASSA | uptime com issue de alerta, INCIDENT-RESPONSE, sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | sem modelo, ML ou IA própria: superfície inexistente |

Canário A49 presente em README, THREAT-MODEL e SECURITY, conferido por
leitura de arquivo; URL nunca acessada.

## Práticas itemizadas ESP-08 a ESP-14 (baseline A127/A128, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-08 Desktop: N/A, sem aplicativo desktop empacotado: superfície inexistente.
- ESP-09 IoT/embarcado: N/A, sem firmware nem hardware: superfície inexistente.

- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
  multi-AZ, IAM, cofre de segredo de nuvem, drift e FinOps são N/A por
  superfície inexistente (custo zero, GitHub Pages e Actions). SLO e
  orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md`,
  entrega progressiva com canary de tráfego é N/A sem tráfego próprio:
  a promoção é o merge com CI verde e o rollback é a release anterior.
  Game day de resiliência é N/A sem serviço operado; a resiliência
  provada é a recuperação pela release anterior.
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
  `THREAT-MODEL.md` (leitura STRIDE por ativo e fronteira), classes
  IDOR, corrida e exfiltração tratadas conforme a superfície abaixo,
  red team do próprio produto registrado em `docs/TESTE-ADVERSARIO.md`
  quando existe e purple team como validação de detecção pelo canário
  A49 e pelos scanners bloqueantes do CI.
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
  ferramenta e gate nomeados no CI (Dependabot com cooldown, Socket,
  Trivy e auditoria do ecossistema), DAST ZAP com `fail_action: true` e
  `.zap/rules.tsv` só com header impossível no GitHub Pages, lockfile
  íntegro conferido na instalação do CI, assinatura de artefato pela
  atestação do workflow de release com SBOM. VEX é N/A sem advisory não
  aplicável aberto; havendo um, o VEX nasce com ele. Análise de
  alcançabilidade: CodeQL e Semgrep no código próprio; govulncheck é
  N/A sem Go. Revisão obrigatória de pull request é N/A sem time: o
  gate é o CI bloqueante com CODEOWNERS.
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
  unidade, integração e adversarial no meio, E2E e visual no topo),
  flaky zero: quarentena só com dono e prazo escritos na matriz, nunca
  teste desligado em silêncio; dados de teste isolados, sintéticos e
  limpos após a rodada; teste exploratório por sessão com charter
  registrado na matriz quando a superfície de UI muda.
- ESP-11 (superfície deste repositório): sem conta nem servidor, IDOR é N/A; corrida N/A sem estado compartilhado; exfiltração bloqueada por CSP `connect-src 'none'` e CSV só no aparelho, fórmula de planilha neutralizada na exportação.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: CSV só no aparelho, base legal, retenção e direitos em `PRIVACY.md`, zero telemetria de terceiros, cálculo determinístico declarado sem IA própria e com revisão humana como canal do art. 20 da LGPD, Shadow AI N/A sem ferramenta de IA no produto.

## Práticas itemizadas ESP-15 a ESP-21 (baseline A129/A130, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-15 Performance: aplicado. Orçamento medido no CI e
  `lighthouserc.json` com LCP até 2,5 s, CLS até 0,1, bloqueio até
  200 ms e teto de JavaScript e CSS do resumo de recursos.
  Core Web Vitals de campo medidos no aparelho por
  `observabilidade-ui.js`, com diagnóstico de INP por Long Animation
  Frames: quadro acima de 50 ms com bloqueio e script causador.
  RAIL, CSS crítico, preload, cache e perfil antes de otimizar
  declarados em `docs/PERFORMANCE.md`; teste de carga com p95 e p99 além do erro em `tests/carga.k6.js`. HTTP/2 ou superior é o
  do GitHub Pages onde a demonstração mora, sem servidor próprio
  para declarar; índice de banco e N+1 são N/A sem banco próprio.
- ESP-16 Acessibilidade: aplicado e verificado. Skip link com âncora
  real, landmarks, rótulos e regiões vivas nomeados, foco visível,
  alvo de toque de 44 por 44 px e linguagem simples. Critérios novos
  da WCAG 2.2 conferidos um a um: foco não obscurecido (2.4.11) sem
  elemento fixo cobrindo o foco e com margem de rolagem nos alvos,
  arrastar com alternativa de toque simples (2.5.7) sem gesto de
  arrastar obrigatório, alvo mínimo (2.5.8) acima do piso interno de
  44, ajuda consistente (3.2.6) no mesmo lugar em toda tela, entrada
  redundante evitada (3.3.7) sem pedir de novo o que já foi dado e
  autenticação acessível (3.3.8) sem teste de memória onde houver
  entrada. Axe executável e teclado conferidos no CI.
- ESP-17 Código limpo: aplicado. `.editorconfig` e `.gitattributes`
  presentes, lint, formato e typecheck reais reprovando no CI,
  cache e artefato gerado fora do versionamento, conventional
  commits declarados no `CONTRIBUTING.md`, refatoração protegida por
  teste de caracterização antes de mexer no comportamento. Knip executável no CI com entradas declaradas em `knip.json`, achado removido ou justificado um a um, com exceções declaradas para o axe-core lido de node_modules e para o runtime externo do k6.
- ESP-18 Documentação e DX: aplicado. README com o que é, por que,
  como usar e captura da interface; `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, templates de issue e de pull request,
  `CHANGELOG.md` no formato Keep a Changelog e `SUPPORT.md`.
  Documentação nos quatro modos do Diátaxis declarada em
  `docs/DOCUMENTACAO.md`, exemplo executável como está escrito,
  link relativo quebrado zero conferido por ferramenta no CI e
  onboarding pelo caminho do README em minutos. Documentação
  versionada separada é N/A sem versão pública paralela: o documento
  acompanha a release.
- ESP-19 Release e supply chain: aplicado. Tag SemVer com release e
  notas por versão, SBOM anexado e atestação de proveniência do
  workflow de release. Canal estável e de prévia declarados em
  `docs/RELEASE.md`, com verificação da atestação por quem consome
  em `scripts/verificar-atestacao.sh`, identidade do assinante
  conferida e caminho offline com bundle registrado.
- ESP-20 Observabilidade: aplicado. Fronteira de erro acessível na
  interface por `observabilidade-ui.js`, sem vazar dado pessoal.
  Runbook em `docs/RUNBOOK.md` com sinais, recuperação, postmortem
  sem culpa, painel de operação e custo de observabilidade zero
  declarado. Alerta de uptime que fecha só na recuperação e alerta
  por taxa de queima do orçamento de erro em janelas múltiplas no
  runbook e em `docs/SLO.md`, com calculadora executável. Métricas
  RED em serviço e USE em recurso declaradas por superfície no
  runbook; tracing distribuído é N/A sem serviço próprio em rede e
  log estruturado vale onde há serviço, sem dado pessoal.
- ESP-21 Dados, ML e IA Aplicada: aplicado: cartão do conjunto de dados em `docs/DATASET-CARD.md` com origem, cobertura e viés declarado, precisão medida por teste e deriva por frescor; sem modelo de ML, cartão de modelo é N/A por superfície inexistente. Avaliação humana amostral com rubrica e avaliador independente declarada no cartão.

## ESP-16 Acessibilidade: cores forçadas (2026-12-22)

- Veredito: PASSA. Suporte real a `@media (forced-colors: active)` em
  `elevacao-a11y.css`, folha que a interface já carrega, sem redesenho e sem tocar
  na identidade fora desse modo.
- Critério: borda em `CanvasText`, fundo `Canvas`, link `LinkText`,
  botão `ButtonFace`/`ButtonText`, campo `Field`/`FieldText`, foco
  `:focus-visible` com contorno de 3px em `Highlight`, estado atual e
  selecionado com contorno `Highlight`, desabilitado em `GrayText`,
  selo/status/alerta com borda própria para nenhuma informação depender
  só de cor de fundo, e `canvas`/`svg`/`img` com
  `forced-color-adjust: auto`. Nenhum `forced-color-adjust: none`: a
  paleta escolhida pela pessoa nunca é anulada.
- Gate executável: `tests/forced-colors-esp16.test.js` cobra a media query, o foco visível em
  `Highlight`, as cores do sistema e a ligação da folha na página, na
  suíte de testes que o CI já executa. Remover o bloco reprova o CI.
- Prova de render: Chromium headless local com emulação
  `forced-colors: active` via CDP sobre a página real do repositório,
  com `matchMedia` ativo e estilos computados conferidos; números e
  HEAD final no relatório da passada de 2026-12-22 16:30, frente B.

## Passada ESP-18 e ESP-19 de 2026-12-23

- ESP-18 Documentação e DX: PASSA nesta passada. Criado `llms.txt` na raiz com título, resumo coerente com o README e links só para arquivos existentes, conferidos um a um. Índice Diátaxis em `docs/DOCUMENTACAO.md` separando tutorial, guia de tarefa, referência e explicação sobre os documentos que existem, com modo ausente registrado quando for o caso, sem conteúdo inventado.
- ESP-19 Release e supply chain: PASSA nesta passada no recorte conferido. `SECURITY.md` ganhou tabela de versões suportadas verdadeira para a versão real do repo (1.0.0), preservado o canal de reporte já existente. CHANGELOG conferido contra essa versão. Guia de release existente em docs/RELEASE.md.

## ESP-20 Observabilidade e incidente: correção pós-re-auditoria de 2026-12-23

- Veredito ESP-20: PASSA nesta correção. A re-auditoria da passada de 2026-12-23 16:30 reprovou `docs/RUNBOOK.md` por similaridade de molde com runbooks de outros repositórios. O documento foi reescrito específico deste serviço: runbook reescrito em torno da armadilha de somar divulgações com períodos diferentes e da cadeia de ingestão dos CSVs. Temas de subida, saúde, diagnóstico, rollback e escalação presentes, com comandos reais do repositório.

## ESP-15 a ESP-21, conferência de 2026-12-26

Passada sobre previsão de movimento nas festas: a pergunta que guiou
cada veredito foi se o viajante continua decidindo com número íntegro.

- ESP-15: N/A nomeado. Nenhuma imagem de conteúdo é exibida na
  página; ícones e capturas do manifesto não são conteúdo, e os
  gráficos nascem de dados, não de arquivo de imagem. Sem elemento
  de imagem, srcset não tem onde morar.
- ESP-16: PASSA. Título único e descritivo, nomeando movimento
  previsto nas festas de 2026/2027 por aeroporto, período e métrica;
  página única, sem vista que troque por baixo do título.
- ESP-17: PASSA com correção. A varredura achou o registro do service
  worker engolindo a falha em silêncio; agora o catch declara em
  comentário que offline é bônus e a previsão segue online. Os demais
  blocos já justificavam a decisão, como a cópia que avisa na tela
  quando o navegador recusa.
- ESP-18: PASSA com correção. `.env.example` novo documenta
  CHROME_PATH e o CI da plataforma, que são as únicas leituras de
  ambiente, ambas dos scripts de conferência.
- ESP-19: PASSA. Dependency review presente no ci.yml, restrito a
  pull request, action por SHA completo no actions.lock e corte em
  severidade alta para dependência nova ou atualizada.
- ESP-20: PASSA com correção. O SLO passou a dizer quando uma pessoa
  é acionada: festa chegando, previsão fora ou errada, rollback ou
  correção da ingestão dos CSVs ao alcance. Oscilação isolada fica na
  issue.
- ESP-21: N/A nomeado. Não existe treino nem serviço de modelo; a
  previsão é cálculo determinístico sobre divulgações oficiais, sem
  dado de treino para validar esquema.

## Correção semanal de 28/12/2026: skip-link único

A varredura profunda semanal dos especialistas de 28/12/2026 achou dois links de pular sobrepostos no mesmo ponto nas dez larguras capturadas. Ficou um só, para o conteúdo principal, com foco visível ao tabular e altura mínima de 44 px. O destino secundário segue alcançável pela navegação e pela rolagem da página, sem segundo link escondido competindo pelo mesmo ponto. Identidade, layout e o restante da página foram preservados.
