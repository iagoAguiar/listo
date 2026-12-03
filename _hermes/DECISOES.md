# Decisões — ListO

ADRs curtos, numerados `D-NNN`, mais recentes no fim.

## D-001 — Projeto novo entra no fluxo v5 com gate ativo

**Data:** 2026-11-22
**Contexto:** nenhum projeto existente em `Desktop/projetos` tem `.hermes-flow/`; todos são legado multi-agente (v3/v4), onde o hook `flow_gate.py` fica inerte.
**Decisão:** o ListO nasce com `.hermes-flow/` desde o primeiro commit, para que spec aprovada, oráculo congelado e bloqueio de escrita em código valham desde a fatia 1.
**Consequência:** escrever código antes de `spec.approved` é bloqueado pelo hook, não por disciplina.

## D-002 — Dinheiro em inteiro de centavos, quantidade em milésimos

**Data:** 2026-11-22
**Contexto:** preço, quantidade e total são o núcleo do ListO. `float` (IEEE-754 double) não
representa decimais exatos: `10 × 0,10` dá `0.9999999999999999`, `round(2.675, 2)` dá `2.67`,
e o saldo exibido vira `-17.060000000000002`.
**Decisão:** persistir e calcular `preco_centavos` como inteiro; `quantidade_milesimos`
como inteiro (1,5 kg = 1500); `parcial_centavos = round(qtd_milesimos * preco_centavos / 1000)`
com regra half-up, aplicada **uma vez por item**. Conversão para reais só na borda de
exibição, com `Intl.NumberFormat('pt-BR')`. Proibido `float`/`number` para dinheiro em
modelo, API, banco e store.
**Consequência:** comparação de orçamento é exata; total do dashboard e total da lista
fecham no mesmo centavo independente da ordem de soma; nenhum `0.30000000000000004` vaza
para a tela.

## D-003 — Stack do app: Vite + React + TypeScript + Dexie + Zustand + Tailwind

**Data:** 2026-11-22 · **Aprovação:** A-05 ("Ok, mas o backend não quero via Supabase…")
**Contexto:** o app é PWA mobile-first, offline-first, com estado local rico (lista, itens,
carrinho) e dinheiro em centavos. Precedente no disco: `Lista_de_Compras` (Vite + MD3 + PWA).
**Decisão:** `vite` 8 + `react` 19 + `typescript` 7 `strict`; dados em IndexedDB via `dexie` 4
com esquema versionado; estado de tela com `zustand` 5; CSS com `tailwindcss` 4 + tokens do
design system (a fechar na fase de design); validação com `zod` 4; testes com `vitest` 5 +
Testing Library e `@playwright/test` 1.65 (viewport de celular) para os fluxos de aceite;
PWA com Workbox.
**Consequência:** sem SSR (não serve app offline-first) e sem kit de UI genérico. TypeScript
`strict` é o que sustenta o D-002: `type Centavos` no código inteiro + teste estático que
reprova dinheiro como `number` solto.

## D-004 — Backend da V1: FastAPI + Postgres

**Data:** 2026-11-22 · **Aprovação:** A-05 ("ok aceito ser feito em FastAPI")
**Contexto:** Supabase descartado pelo Iago. Candidatos avaliados em `AVALIACAO-BACKEND.md`
(FastAPI, Fastify+Zod, NestJS). O domínio é pequeno (~6 recursos, CRUD + auth + 3 agregações)
e a casa já roda FastAPI no `Painel_SDLC`.
**Decisão:** FastAPI 0.165 + SQLAlchemy 2.1 + Alembic 1.20 + Pydantic 2.14 + `argon2-cffi`,
servido por uvicorn 0.54; Postgres 16 em Docker; pytest + httpx para API e Playwright para E2E.
Sessão por token opaco em cookie `HttpOnly` (sem JWT no cliente). Sync por
`POST /sync/push` + `GET /sync/pull?since=`, conflito resolvido por `updated_at`.
**Consequência:** backend entra só na V1 — o MVP não depende dele. NestJS fica reservado para
o cenário de colaboração em tempo real (V3-01) com time maior. Tipos do front vêm do OpenAPI
via `openapi-typescript`.

## D-005 — Item não marcado conta no valor final; só sai se excluído

**Data:** 2026-11-22 · **Aprovação:** Iago, fala literal: "Não, ele deve sempre contabilizar,
só não contabiliza se for excluido."
**Contexto:** no resumo de finalização, o doc base deixava o "Total no Carrinho" (itens
marcados) virar o valor gravado, e itens não marcados ficavam fora do gasto.
**Decisão:** `valor_final_centavos` é a soma dos parciais de **todos** os itens da lista,
marcados ou não. O checkbox passa a medir progresso, não dinheiro: `total_carrinho_centavos`
vira informativo. Para tirar um item do gasto, o caminho é excluir — pelo item (R13, desfazer
de 8 s) ou pela ação em lote "Excluir não marcados" no resumo (R45, nova).
**Consequência:** o gasto do mês reflete a lista inteira, não o que foi riscado no corredor.
Risco de leitura errada pelo usuário → o resumo escancara "X marcados / Y não marcados" e
oferece a exclusão em lote.
## D-006 — Integração em `main`, `develop` quando houver segundo colaborador

**Contexto:** o fluxo v5 da skill de QA manda integrar em `develop` com `--no-ff`. O ListO é
um repositório de agente único: `main` nasceu no commit inicial e é o que o Iago clona.
**Decisão:** enquanto o projeto tiver um único autor, `main` é a linha de integração e recebe
os commits de fatia direto (build + QA + push verificados antes). `develop` só passa a existir
quando houver segundo colaborador ou release para fora.
**Consequência:** sem branches descartáveis por fatia; o histórico linear de `main` é o
registro. Merge em `main` de release publicada continua exigindo fala do Iago.

## D-007 — Compra no corredor: recibo primeiro, formulário na folha

**Data:** 2026-11-29 · **Aprovação:** A-08, fala literal: "Sim está aprovado"
**Contexto:** o critique do celular (22/40) propôs inverter o pedido de 23/11 (formulário sempre no topo). O protótipo em `_hermes/prototipos/alta/compra-corredor/` foi o que ele viu.
**Decisão:** no modo compra o formulário não nasce aberto. O número grande é "ainda cabe" = orçamento − soma dos itens adquiridos; se negativo, "estourou". "Total estimado" e "Total no carrinho" continuam na tela, em segundo plano. Adicionar abre uma folha no polegar (nome, quantidade, preço, "Adicionar e marcar"). O catálogo grava em silêncio, sem checkbox. Quantidade e preço do item só aparecem em "Ajustar". "Nova lista" fica na zona do polegar em Início e Listas. D-005 não muda: `valor_final_centavos` segue a soma de todos os itens.
**Consequência:** dois testes congelados em `tests/aceite/restante.test.tsx` (R23, preço visível sem Ajustar; R24/R25, botão "+" e checkbox de catálogo) contradizem esta decisão. Fala de 2026-11-29 "Sim" autoriza `tests.unlock` só para esse arquivo. O oráculo volta a congelar depois da edição.

## D-008 — Adicionar no corredor é um campo, não um formulário

**Data:** 2026-11-30 · **Aprovação:** A-09, escolha no formulário: "Compositor de um campo: chip ou Enter, preço depois". Escopo: só a jornada de adicionar.
**Contexto:** a folha de D-007 pede nome, quantidade e preço e fecha a cada item. No celular (390×844) a folha tem 225px e o rodapé "Adicionar" continua embaixo, em y=736. Critique 21/40.
**Decisão:** "Adicionar" troca o rodapé por um compositor com um campo ("O que entrou?"), chips do catálogo que ainda não estão na lista, "Entrou" e "Pronto". Quantidade nasce 1. Preço não é pedido neste passo: chip usa o último preço do catálogo; nome digitado sem preço conhecido grava 0. O compositor não fecha entre itens. "Pronto" devolve o rodapé. Fora desta fatia: teclado de preço na linha e desfazer o item que acabou de entrar. D-005 e "Ajustar" não mudam.
**Consequência:** R49 da spec-v2 deixa de valer. Spec da fatia em `_hermes/spec-v3.md` (R56–R60). `tests.unlock` cobre `restante.test.tsx` e `corredor.test.tsx` só para trocar "Adicionar e marcar" e o preço digitado na folha.

## D-009 — Item e valor no mesmo gesto

**Data:** 2026-11-30 · **Aprovação:** A-10, fala: "Mas quero poder cadastrar o item e o valor juntos".
**Contexto:** D-008 gravava nome digitado com preço 0 e deixava o valor para depois. No corredor a linha aparecia "R$ 0,00".
**Decisão:** o compositor pede nome e preço antes de "Entrou". Quantidade continua 1. Preço digitado ganha do catálogo. Preço vazio usa o último preço conhecido, ou 0. Chip do catálogo continua um toque. "Ajustar" e D-005 não mudam.
**Consequência:** R56 deixa de proibir o campo de preço. Spec da fatia em `_hermes/spec-v4.md` (R61–R62).

## D-010 — Quantidade e preço unitário no mesmo gesto

**Data:** 2026-11-30 · **Aprovação:** A-11, fala: "na hora de acionar deve ter o preço unitário e quantidade".
**Contexto:** D-009 pedia nome e preço e fixava quantidade em 1. No celular isso impedia cadastrar 2 unidades ou 1,5 kg no momento de entrar.
**Decisão:** o compositor mostra Nome, Quantidade e Preço unitário, com rótulo visível. Quantidade nasce 1; − e + mudam de 1 em 1 e o campo aceita decimal. "Entrou" grava os três. Chip preenche nome e preço e não grava sozinho. "Ajustar" e D-005 não mudam.
**Consequência:** R61 deixa de proibir quantidade. Spec da fatia em `_hermes/spec-v5.md` (R63–R65).

## D-011 — O mês é um teto opcional, e o valor sai quando a lista fecha

**Data:** 2026-11-30
**Contexto:** cada lista tem orçamento próprio (R42). O início soma o valor final pela data de conclusão (R31). Não existe orçamento mensal. O pedido era deduzir do mês ao abrir a compra.
**Decisão:** o mês da lista é o mês da `data`, não o da conclusão. O orçamento do mês é opcional; ausência é sem limite. O que sai do mês é o valor final, e só quando a lista fica concluída. Lista aberta não reserva. Estourar avisa e não bloqueia. O orçamento da lista e o "ainda cabe" não mudam.
**Consequência:** R31 troca a data usada. R42 não se aplica ao mês. Spec da fatia em `_hermes/spec-v6.md` (R66–R75).

## D-012 — Orçamento do mês é uma tabela, e o backup continua na versão 1

**Data:** 2026-11-30 · **Fase:** arquitetura · **Status:** aceito
**Contexto:** R66–R75 pedem um teto por mês, calculado, e backup. O oráculo congelado de R43 exige `versao: 1`.
**Decisão:** tabela `orcamentos_mes`, chave `mes` (`YYYY-MM`), campo `orcamento_centavos` inteiro maior que zero. Sem registro, o mês não tem limite. Gasto e saldo não são gravados. O backup versão 1 ganha o campo opcional `orcamentos_mes`. Backup antigo, sem o campo, importa as listas e deixa os meses sem limite.
**Alternativas descartadas:** subir para versão 2 quebraria o oráculo de R43. Guardar o teto na lista misturaria o mês com a ida.
**Consequência:** Dexie sobe para a versão 2 só para criar a tabela. Importar não apaga teto que o backup antigo não conhece.

## D-013 — CA-R1 passa a contar a tabela do mês

**Data:** 2026-11-30 · **Fala:** "Sim"
**Contexto:** CA-R1 congelava o banco em `itens`, `listas` e `produtos`. D-012 acrescenta `orcamentos_mes`.
**Decisão:** o oráculo lista as quatro tabelas. O `tests.unlock` cobriu só `persistencia.test.ts` e foi removido antes do commit.

## D-014 — O teto do mês é uma linha, o saldo é o número

**Data:** 2026-12-01 · **Aprovação:** A-14, fala: "Aprovado, pode avançar".
**Contexto:** o campo "Orçamento" ficava no mesmo cartão do saldo. No celular não dava para achar onde cadastrar.
**Decisão:** na inicial, uma linha fixa "Teto do mês" com o campo sempre visível. O saldo é o número grande, e o gasto fica na frase abaixo. Mês sem teto mostra "Definir" no campo e "sem limite" no saldo.
**Consequência:** R66–R75 não mudam. O oráculo não foi aberto: o campo `inicio-orcamento` continua na tela.

## D-015 — Criar lista não pergunta tipo, mercado nem pagamento

**Data:** 2026-12-01 · **Fala:** "Remova os campos: Tipo, Mercado e Forma de pagamento".
**Contexto:** a nova lista pedia seis dados antes do primeiro item. Tipo, mercado e forma de pagamento não entram na compra.
**Decisão:** as telas de criar e editar ficam com nome, data e orçamento. Lista nova grava tipo `mensal`, mercado vazio e pagamento `pix`, sem mostrar. Editar não mexe nesses três. O que já estava gravado continua no aparelho.
**Consequência:** R1–R45 do spec aprovado não foram reescritos. O oráculo não cita esses rótulos, então não foi aberto.

## D-016 — A identidade é o caderno

**Data:** 2026-12-01 · **Fala:** "Quero a 3"
**Contexto:** o verde-menta era a paleta genérica de app de mercado. Cinco propostas em `/propostas`. A 3 é papel, margem vermelha e letra de livro.
**Decisão:** o app usa papel `#F7F1E4`, tinta `#1E2430`, margem `#B42318` e Instrument Serif no título e no saldo. O traço sob o saldo é Motion.dev. O verde sai. A galeria `/propostas` continua só para comparar.
**Consequência:** contraste medido nos pares novos, o menor é 5.84:1. O site público não muda até uma fala de publicar.

## D-017 — A edição fecha no Pronto, e a folha some ao gravar

**Data:** 2026-12-02 · **Fala:** "edite primeiro a spec e dps o sistema"
**Contexto:** no modo compra, Ajustar grava no blur e a linha fica aberta. A folha de adicionar continua aberta depois de gravar.
**Decisão:** Ajustar abre quantidade e preço e não grava no blur, no Tab, ao tocar fora ou ao abrir outro item. "Pronto" grava os dois juntos e fecha a edição. Não há diálogo perguntando se quer editar. "Adicionar" com nome grava e a folha some. Nome vazio mantém a folha e o erro. Chip não grava e não fecha.
**Consequência:** R64 deixa de limpar a folha aberta. R12 e R23 deixam de gravar no Tab. Spec da fatia em `_hermes/spec-v7.md` (R76–R79). A fala autoriza `tests.unlock` só para `restante.test.tsx` e `compositor.test.tsx`. O arquivo sai antes do commit de código.

## D-018 — A folha sobe de baixo

**Data:** 2026-12-02 · **Fala:** "Quero de baixo"
**Contexto:** a folha abria no topo, com raio 16, sombra e véu escuro. O protótipo mostrou a de baixo ao lado da de hoje.
**Decisão:** a folha de adicionar sobe do polegar. Papel, raio 2, sem sombra, véu leve. Fecha descendo. Movimento reduzido não desloca.
**Consequência:** spec da fatia em `_hermes/spec-v8.md` (R80). O app muda. O site público não.

## D-019 — Lista zerada usa o teto do mês

**Data:** 2026-12-02 · **Fala:** "Permitir criar lista sem orçamento e utilizar o valor do orçamento mensal quando estiver zerado, colocar um toggle de criar orçamento para a lista ou usar o orçamento mensal. Deixar explicito os campos obrigatórios."
**Contexto:** R42 recusa orçamento zero. A fala pede lista sem número próprio, usando o teto do mês.
**Decisão:** zero na lista significa o teto do mês da data dela. Não copia o valor ao salvar. Mês sem teto deixa a lista sem limite. "Para a lista" continua exigindo número maior que zero. Nome e data são sempre obrigatórios, com a palavra na tela.
**Consequência:** spec em `_hermes/spec-v9.md` (R81–R85). A fala reabre só `lista.test.ts` e `persistencia.test.ts`, nas afirmações que recusam zero. O unlock sai antes do commit de código.

## D-020 — Lista zerada usa a sobra do mês, e toda tarefa tem Voltar

**Data:** 2026-12-02 · **Fala:** "Ele deve pegar o valor atual disponível no mes, não o valor setado do mes, exemplo: o orçamento do mes é 500, mas já gastei 150, então na nova lista, quando selecionar valor do mes, deve usar os 350." E "Está faltando botões de voltar."
**Contexto:** D-019 usava o teto setado. A fala corrige: é a sobra. O detalhe da lista não tem saída.
**Decisão:** zero na lista usa a sobra atual do mês da data (teto menos o gasto das concluídas). Não copia o número. Mês sem teto continua sem limite. Sobra zero é R$ 0,00. Cada tela de tarefa tem Voltar à esquerda, 48px, de volta à tela anterior; aberto direto, cai no pai.
**Consequência:** spec em `_hermes/spec-v10.md` (R86–R87). Supera o R83 só no número. O R84 fica. Site público não muda.

## D-021 — Fechar fica no cabeçalho, e a compra mostra o total da lista

**Data:** 2026-12-02 · **Fala:** "Está faltando o total da lista, mas o melhor é o fechar ficar no cabeçalho."
**Contexto:** finalizar era um link no fim da compra, e o fluxo de fechar não mostrava a soma da lista.
**Decisão:** o total da lista (soma de todos os itens) fica visível na compra. Fechar fica no cabeçalho. O primeiro toque não conclui. Confirmar grava essa soma e volta ao início. Voltar desfaz o passo.
**Consequência:** spec em `_hermes/spec-v11.md` (R88–R90). A tela antiga de finalizar continua no endereço, para o oráculo congelado. Site público não muda.

## D-022 — Os três movimentos entram, sem GSAP

**Data:** 2026-12-02 · **Fala:** "Gostei deles, aprovados."
**Contexto:** o estudo mostrou Traço, Flip e Fecha. O Traço já está no início. GSAP pesa 28,3 KB gzip no núcleo, a licença é da Webflow, e o Motion.dev já está no app.
**Decisão:** Flip e Fecha entram na compra. O item marcado desce. Ao fechar, cada linha ganha um risco e o Confirmar espera 500 ms, salvo movimento reduzido. Sem GSAP.
**Consequência:** spec em `_hermes/spec-v12.md` (R91–R93). O oráculo de R90 não espera. Site público não muda.

## D-023 — O cabeçalho diz Finalizar

**Data:** 2026-12-02 · **Fala:** "Sim, finalizar."
**Contexto:** "Fechar" no cabeçalho parece fechar janela, não acabar a compra.
**Decisão:** o botão visível passa a "Finalizar". O passo seguinte se chama "Finalizar?". Confirmar não muda.
**Consequência:** spec em `_hermes/spec-v13.md` (R94). A fala reabre o nome nos oráculos de R89 e R92. Site público não muda.







