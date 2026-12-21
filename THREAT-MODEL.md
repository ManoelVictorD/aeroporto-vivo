# Modelo de ameaças: Aeroporto Vivo

Superfície: site estático no GitHub Pages, sem back-end, sem contas,
sem coleta. O ativo é a integridade dos números exibidos e a
confiança de quem planeja a viagem a partir deles.

## Ameaças e controles (A57, A58, A59, A60, A61, A62, A63 e A64)

| Ameaça | Controle | Evidência |
|---|---|---|
| Número adulterado ou transcrito errado | Fonte única versionada, validação que reprova duplicidade, período invertido e zero inventado, revisão por segunda verificação | `src/data.mjs`, `validarDivulgacoes`, testes de nascimento |
| Soma enganosa de grandezas incompatíveis | `somarCompativeis` recusa métricas ou períodos diferentes e valor não publicado | `tests/analytics.test.js`, fuzz de soma |
| Previsão vencida lida como vigente | Frescor de 16 dias dito em texto e teste que reprova o CI após 06/01/2027 | `FRESCOR`, `tests/frescor.test.js` |
| CSV hostil do visitante | Tetos de 1 MB e 2.000 linhas, rejeição por linha com motivo, data inexistente recusada, leitura só no navegador | `src/pipeline.mjs`, `tests/pipeline.test.js` |
| XSS por busca, filtro ou CSV | Só `textContent` e `createElement`, sem `innerHTML` com dado externo, CSP com `connect-src 'none'` | `tests/security.test.js`, gate de console |
| Fórmula executável no CSV exportado | Neutralização de célula que começa com `=`, `+`, `-` ou `@` | `gerarCsvDivulgacoes`, fuzz de CSV |
| Cadeia de suprimentos | Actions pinadas por SHA com `actions.lock`, Dependabot, gitleaks, CodeQL, Semgrep, Trivy, SBOM e Scorecard no CI | `.github/workflows/` |
| Vazamento de segredo | Secret scanning com push protection, gitleaks no histórico, nenhum segredo em código ou log | `SECURITY.md`, CI |
| Acesso indevido a arquivo local pelo servidor de desenvolvimento | Servidor confinado ao diretório, host e origem só loopback, symlink para fora recusado | `scripts/serve.mjs`, `tests/serve.test.js` |
| Clique ou raspagem do canário | Canário A49 plantado e nunca acessado por nós; trava confere presença sem acessar | `canary-trava.yml` |

Canary token de detecção (A49), plantado em 21/12/2026:
https://azlfbn2xhbs3rx7q9ygbpn0a1.canarytokens.com/

Fora de escopo por superfície inexistente: autenticação, sessão,
banco de dados, pagamento e dado pessoal, porque nenhum existe
neste produto.
