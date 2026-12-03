# Histórico — ListO

Append-only. Uma linha por evento relevante, com data.

- 2026-11-22 — Fase 0: pasta `Desktop/projetos/ListO` criada, `git init` em `main`, estrutura v5 (`.hermes-flow/`, `_hermes/`, `src/`, `tests/`, `docs/`), `AGENTS.md`, `README.md`, `.gitignore`. Repo privado `iagoAguiar/listo` criado no GitHub. Aguardando detalhes do produto.
- 2026-11-22 — Fase 1: doc base do ListO lido (923 linhas, em `G:/My Drive/.../00_Ideias/ListO.md`) e copiado para `docs/base/ListO-base.md`. `intent.md` preenchido. Recorte de escopo em `ROADMAP.md`: MVP 8 blocos, V1 7, V2 7, V3 backlog 6. Seis decisões abertas (A-01..A-06) em `APROVACOES.md`.
- 2026-11-22 — Fase 2: `spec.md` escrito (R1–R45 / CA-R1–CA-R45, 9 blocos M-01..M-09), D-002 (centavos inteiros), D-003 (Vite 8 + React 19 + TS 7 + Dexie 4), D-004 (FastAPI na V1), D-005 (item não marcado conta no valor final). Três rodadas de correção do Iago na spec (desfazer 8 s; checkbox sem efeito financeiro; R45 "excluir não marcados"). **Spec aprovada** em 2026-11-22 com a fala "Aprovado" → `.hermes-flow/gates/spec.approved` gravado com sha256 `5867893f…`. Commit `b8384ba` (spec final) e `0b3b5a1`/`7b2fccc` (gate + oráculo).
- 2026-11-22 — Fase 3 (início): `.gitattributes` força LF (o gate usa sha256 do arquivo em disco). Oráculo de aceite escrito a partir dos CA-R antes de qualquer código de produção: 3 arquivos, 41 testes, vermelho confirmado (29/29 falhando no build inicial — 12 testes ficaram invisíveis até o fim porque o fixture do describe chamava o stub), congelado em `.hermes-flow/frozen-tests.txt`. Domínio implementado em `src/dominio/` (dinheiro, lista, item, produto): **41/41 verdes**, `tsc --noEmit` limpo.- 2026-11-22 — Fase 3 (fatias de persistência, UI e restante do MVP): oráculo congelado cresceu para 8 arquivos e **92 testes**. Persistência Dexie v1 + repositório transacional (55/55). Telas `Inicio`, `Listas`, `NovaLista`, `DetalheLista`, `EditarLista`, `ModoCompra`, `Finalizar`, `Ajustes` (82/82). Restante: editar/excluir lista com confirmação, iniciar compra (status `comprando`), cabeçalho duplo no modo compra com item marcado no fim, preço/quantidade editáveis, item rápido "+" já adquirido, detalhe de concluída com marcas, saldo com sinal, autocomplete com último preço, backup JSON exportar/importar (89/89). PWA: `manifest.webmanifest`, ícones PNG gerados por script, `sw.js` com app shell + navegação offline, registro em produção (92/92).
- 2026-11-22 — Fase 4 (QA): suíte reexecutada limpa em `6fdb566` → **92/92 em 28,5 s**, `tsc --noEmit` ok, `npm run build` ok. Aceite executado em navegador real (`vite preview` + Chrome/CDP): lista de `R$ 300,00`, itens 2×24,90 + 4,49 = `R$ 54,29`, modo compra com carrinho `R$ 49,80`, edição de preço 4,49 → 21,50, finalize com `VALOR FINAL R$ 21,50`, gasto do mês conferido. Offline testado com `Network.emulateNetworkConditions offline=true`: app shell abre do service worker, `/listas` e detalhe navegam sem rede. Prova de mutação: quebrar D-005 derrubou **7 testes**. Achados: 3 CAs sem teste nomeado (CA-R5/R19/R29, cobertos em `6fdb566`), commit de preço no blur consertado em `9e6b9d7`, ícones provisórios e iPhone real pendente. `_hermes/REVIEW.md` → **REVIEW: passou**. D-006 registrada (integração em `main`).

## 2026-11-23 — redesign mobile-first (pedido do Iago após validar o MVP)

- Direção em `_hermes/DESIGN_SYSTEM.md`: "recibo de mercado, não planilha"; o número grande é a
  informação. Fonte do sistema (offline-first). Contraste medido: 11 pares, todos ≥ 4.5:1.
- Barra inferior com ícone e rótulo só nas rotas de consulta; telas de tarefa ficam com a ação
  principal fixa no rodapé (Iniciar compra, Finalizar compra).
- Itens em grade de duas linhas; no modo compra o valor parcial fica na linha do nome e os
  campos de edição compactos abaixo.
- Verificado em viewport 390×844 (6 telas fotografadas) e suíte **92/92** verde, `tsc` limpo,
  build ok. Publicado em `https://notebook-server.tail3cd1af.ts.net/`.

## 2026-11-23 — repo público e GitHub Pages

- Repo `iagoAguiar/listo` passou de privado para público, a pedido do Iago.
- Site no ar: `https://iagoaguiar.github.io/listo/` (branch `gh-pages`, build com base `/listo/`).
  Conferido: raiz, JS, CSS, service worker e ícone em HTTP 200; rota `/listas` entrega o app.
- As listas continuam só no IndexedDB do aparelho. Publicar o site não publica os dados.

## 2026-11-23 — lista aberta com menos cliques

- Pedido: com a lista aberta, opções de preencher já visíveis e fluxo mais direto.
- Lista não concluída abre direto no modo compra. Nome, quantidade e preço ficam no topo,
  sem o toque no "+". O "+" só devolve o foco ao nome. Depois de adicionar, o foco volta.
- Lista concluída continua no detalhe. 92/92 verdes. Classificação: REUSE do formulário.

## 2026-11-29 — board alinhado ao estado real

- BOARD reescrito: site Pages no ar (HTTP 200), HEAD `5c1d9b3`, gate ainda válido (`5867893f…`). "Publicar o MVP" saiu do próximo — já feito. Próximo é planejar UX. Grafo local de 2026-11-25, não versionado.

## 2026-11-29 — protótipo de alta da compra no corredor

- Critique do celular (22/40) virou proposta visual, não código. HTML em `_hermes/prototipos/alta/compra-corredor/`. Dados fictícios. Inverte o pedido de 23/11 (form no topo) de propósito, para julgamento.
- Publicado em https://notebook-server.tail3cd1af.ts.net:8447/#compra (app em 127.0.0.1:8912, HTTP 200). Design system não muda até o veredito.

## 2026-11-29 — layout aprovado, build parado no oráculo

- Fala: "Sim está aprovado" (A-08, D-007). Preview :8447 despublicado, servidor 8912 derrubado.
- Spec da fatia em `_hermes/spec-v2.md` (R46–R55). Não substitui o spec do MVP. "Ainda cabe" na compra = orçamento − carrinho. Valor final gravado continua D-005.
- Trava: `tests/aceite/restante.test.tsx` congelado exige preço visível sem Ajustar (R23) e botão "+" com checkbox de catálogo (R24/R25). Sem fala para `tests.unlock`, o código não entra.

## 2026-11-29 — compra no corredor construída

- Fala "Sim" liberou o oráculo. `tests.unlock` existiu só durante a edição e foi removido.
- R23 e R24 reescritos. Novos CA em `tests/aceite/corredor.test.tsx`, congelados antes do código.
- `npm test`: 98/98. `tsc --noEmit`: limpo. Commit de teste `f9436a3`. Código ainda local: sem push, o site publicado não muda.

## 2026-11-30 — critique da jornada de adicionar

- Alvo: folha de adicionar em `src/ui/paginas/ModoCompra.tsx`, vista em 390×844. Score 21/40. Detector do Impeccable ausente neste host.
- Protótipo da alternativa em `_hermes/prototipos/alta/adicionar-corredor/`. Publicado em https://notebook-server.tail3cd1af.ts.net:8448 (app em 127.0.0.1:8916). O app em :8447 não muda. Sem código até o veredito — R49 ainda exige a folha de 3 campos.

## 2026-11-30 — compositor no lugar da folha

- Fala no formulário: compositor de um campo, preço depois, só a jornada de adicionar (A-09, D-008).
- Oráculo `98b6274`. Código `143a2ff`. `node --run test`: 103/103. `tsc --noEmit` limpo.
- Medido em 390×844 no preview local: folha fixa no pé (169px), campo a 52px, rodapé some, Enter grava e limpa, nome vazio avisa, Pronto devolve Adicionar. Chip da lista seguinte apareceu.
- Critique do fluxo pronto, mesma rubrica (10 heurísticas, 0–4). Detector ausente. Score 26/40.

## 2026-11-30 — nome e preço no mesmo gesto

- Fala: "Mas quero poder cadastrar o item e o valor juntos" (A-10, D-009).
- Oráculo `0d09d2f`. Código `997f242`. `node --run test`: 103/103. `tsc --noEmit` limpo.
- Preço fica no compositor, ao lado de Entrou. Quantidade continua 1. Chip segue um toque.

## 2026-11-30 — quantidade e preço unitário

- Fala: "na hora de acionar deve ter o preço unitário e quantidade" (A-11, D-010).
- Oráculo `b64222a`. Código `4e65a9c`.
- Medido em 390×844: folha 309px, hero visível, rótulos Nome / Quantidade / Preço unitário, alvos de 48px. Sabão 2 × 9,99 gravou R$ 19,98 e o saldo foi de 80,00 para 60,02.
- Shape (10 dimensões): 29/40. Subiu reconhecimento e controle. Continua sem desfazer o item que acabou de entrar.

## 2026-11-30 — modal de adicionar

- Fala: os campos pulam com o teclado; prefere uma modal para digitar.
- A folha saiu do pé da tela. Agora é uma modal no topo, com fundo escuro. O viewport deixou de encolher com o teclado, que era o que empurrava os campos.
- Código `c1f090f`. Sem push.

## 2026-11-30 — saldo e Adicionar na modal

- Fala: ver quanto ainda cabe na modal; o botão é "Adicionar", verde, não "Entrou".
- Oráculo `284c5af`. Código `095539e`. O saldo usa o verde do design system (`--ok` / `--destaque` `#047857`).
- Veredito: fala "Aprovado" (A-12). Preview :8447 despublicado.
- Publicado a pedido ("Sim publique"). `main` `c8a349f` no remoto. `gh-pages` `5faf780`. Pages status `built` às 21:15Z. O HTML público aponta `index-Cqyu04Bb.js` e `index-DhUnRYmQ.css`, ambos HTTP 200, com "Adicionar item", "ainda cabe" e `.pano`.

## 2026-11-30 — README público

- O README ainda dizia que a stack não estava decidida. Reescrito com o que o repo roda.
- Descrição e homepage do GitHub atualizadas. `graphify-out/` entrou no `.gitignore`.
- `node --run build` saiu 0. `npm test` neste host continua sem achar o `vitest`.

## 2026-11-30 — orçamento do mês

- Grill fechado. O valor sai do mês quando a lista fica concluída, pelo mês da data dela. Mês sem número não tem limite. Estourar avisa e não bloqueia.
- D-011. Spec em `_hermes/spec-v6.md` (R66–R75).
- Build na branch `feature/orcamento-mes`. Fala "Sim" liberou o CA-R1 (D-013). Oráculo `114eaa8`. Telas `f4432f9`. Unlock removido. Sem push em `main`.

## 2026-12-01 — colocação do teto

- O campo "Orçamento" na inicial não foi achado. Protótipo em `_hermes/prototipos/baixa/orcamento-mes/colocacao.html`: Hoje, Botão, Recibo, Linha. Superfície de consulta; o número grande continua sendo o saldo.
- A-14, fala "Aprovado, pode avançar". D-014. A linha "Teto do mês" entrou na inicial. Oráculo do mês 6/6. CA-R31 continua no total pela conclusão; não foi aberto.
- A-15, fala "Remova os campos". Tipo, Mercado e Forma de pagamento saíram de criar e editar. D-015. Testes das telas 13/13.
- Identidade: o verde-menta atual é a paleta genérica de app de mercado. Duas direções em `_hermes/prototipos/identidade/v1/`. Sem pintar o app até a escolha.
- 2026-12-01 — Cinco propostas em `/propostas`, Motion.dev (`motion` 14.14.0). O app de verdade não mudou. Esperando o número.
- 2026-12-01 — A-16, fala "Quero a 3". Caderno entrou no app. Testes de tela 20/20. Site público intacto.
- 2026-12-02 — Ajustar na compra não empilha mais o nome. A linha mede 358px; "Tomate" ficou 242×23.
- 2026-12-02 — A-17, fala "edite primeiro a spec e dps o sistema". Spec v7 (R76–R79): Pronto fecha a edição; a folha some ao adicionar.
- 2026-12-02 — R76–R79 no modo compra. Tab não grava. Pronto grava e fecha. Folha some ao adicionar. `restante` + `compositor` + `corredor`: 25/25. Unlock removido.
- 2026-12-02 — Iago validou a tela, fala "estão aprovadas as mudanças". REVIEW: passou em `6525b03`. Suíte 112/113; a falha é CA-R31, fora da fatia. `main` não.
- 2026-12-02 — Protótipo do movimento da folha em `_hermes/prototipos/baixa/folha-abrir/`. Sobe de baixo, papel, raio 2, sem sombra. Link :8448. App não mudou.
- 2026-12-02 — A-18, fala "Quero de baixo". R80 no app. Folha medida: raio 2, sombra none, base em y=418. Compra 25/25. `main` não.
- 2026-12-02 — Fala "Aprovado, pode subir". `main` `b514fb8` no remoto. `gh-pages` `7305796`. Pages `built`. HTML público aponta `index-Dnpk8sXX.js` e `index-B2SaShN9.css`, ambos HTTP 200. O CSS público tem `folha-sobe` e raio `2px 2px 0 0`.
- 2026-12-02 — A-19, fala do toggle. Spec v9 (R81–R85). Lista zerada usa o teto do mês da data, não o saldo. Mês sem teto: "sem limite". Unlock só em `lista.test.ts` e `persistencia.test.ts`, saiu antes do commit de código. Suíte 118/119; CA-R31 continua. `main` não.
- 2026-12-02 — A-20, fala da sobra e do voltar. Spec v10 (R86–R87). Zero usa a sobra atual, não o teto. Voltar à esquerda nas tarefas. `main` não.
- 2026-12-02 — Fala do título e das últimas compras. Título no centro da tela (medido: centro 195 em 390). Nome com peso, valor em serif à direita. `main` não.
- 2026-12-02 — Fala "veja com o Claude design o fluxo de finalizar". Três opções no protótipo `_hermes/prototipos/baixa/fechar-lista/`. Sem código de produção.
- 2026-12-02 — Fala "o melhor é o fechar ficar no cabeçalho" e "faltando o total da lista". Spec v11 (R88–R90). Fechar no cabeçalho, 48px medido. Total da lista R$ 71,70 na compra. Primeiro toque não conclui. `main` não.
- 2026-12-02 — Fala "Aprovado" sobre o fechar no cabeçalho e o total da lista. Preview `:8448` despublicado. `main` não.
- 2026-12-02 — Fala "Sim pode subir tudo". `main` `099c90a` no remoto. `gh-pages` `d2ab250`. Pages `built`. HTML público aponta `index-D33MR0X9.js` e `index-CKV0C5Gl.css`, ambos HTTP 200. O JS público tem "Total da lista". O CSS público tem `fechar-lista`. CA-R31 continua.
- 2026-12-02 — Fala "planejar com o claude design" o GSAP. Estudo em `_hermes/prototipos/baixa/gsap/`, preview `:8448`. Sem código de produção. `main` não.
- 2026-12-02 — Fala "Gostei deles, aprovados". Lido como os três movimentos, não a biblioteca. D-022 / A-22. Spec v12 (R91–R93). GSAP fora. Preview do app em `:8448`. `main` não.
- 2026-12-02 — Fala "Sim, finalizar". D-023 / A-23. Spec v13 (R94). O botão do cabeçalho e o título do passo passam a Finalizar. Unlock só no nome dos oráculos de R89 e R92, saiu antes do commit de código. `fechar-cabecalho` e `fecha-movimento` verdes. `main` não.
- 2026-12-03 — Fala "Aprovado" sobre Finalizar. REVIEW: passou, código `f3b42f7`. Preview `:8448` despublicado. `main` não.
- 2026-12-03 — Fala "Publique a alteração no site publico". `main` `f7b909e` no remoto. `gh-pages` `683f864`. Pages `built`. HTML público aponta `index-Dt1AMScP.js` e `index-h2z3eMJS.css`, ambos HTTP 200. O JS público tem "Finalizar" e não tem "Fechar?". O CSS público tem `fechar-lista` e `linha-flip`.
- 2026-12-03 — Fala "1. Aprovado." REVIEW: passou, código `2b4e570`. Publica o chip. O primeiro oráculo lia `getComputedStyle` e o jsdom devolve cinza; reescrito para ler a regra no CSS, com unlock antes do código. `feature/chip-finalizar`: teste `85c4fff`, chip `2b4e570`. 4 testes verdes. No app publicado, 390px: fundo `rgb(30, 36, 48)`, texto `rgb(247, 241, 228)`, 44px, raio 2px. "Feira de sábado" inteiro, chip de 83px. `main` não.
- 2026-12-03 — Fala "2- abri o link e ele não fez nada", e de novo no Chrome do computador. Causa medida: a aba abria escondida e o Chrome reduz o relógio a um disparo por segundo. Com a aba na frente, o risco desenha e desfaz (10 → 318 → 0 px) e o total atravessa. O estudo não usa mais animação de CSS. GSAP continua fora (D-025).











