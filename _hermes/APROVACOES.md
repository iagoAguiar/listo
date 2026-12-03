# Aprovações pendentes — ListO

| # | Decisão | Recomendo | Custo se mudar depois | Status |
|---|---|---|---|---|
| A-01 | Recorte de escopo MVP / V1 / V2 / V3 (8 + 7 + 7 blocos) | aprovar como está | alto | ✅ aprovado 2026-11-22 |
| A-02 | MVP **sem login** (conta só na V1) | sim, sem login | baixo | ✅ aprovado 2026-11-22 |
| A-03 | Dado do MVP **local no aparelho** (offline de verdade) | local-first | médio | ✅ aprovado 2026-11-22 |
| A-04 | Cortar **CPF, endereço, cidade/estado e celular** do cadastro | cortar | baixo | ✅ aprovado 2026-11-22 |
| A-06 | Renumerar RF duplicados (006/007) e padronizar o nome **ListO** no doc | sim | baixo | ✅ aprovado 2026-11-22 |
| A-05 | Stack técnica (detalhada em D-003) | Vite + React 19 + TS strict + Dexie + Zustand + Tailwind + Vitest/Playwright + PWA | alto depois de 1 fatia | ✅ aprovado 2026-11-22 |
| A-05b | Backend da V1 (detalhado em D-004) | FastAPI + Postgres (Supabase descartado pelo Iago) | alto depois de 1 fatia | ✅ aprovado 2026-11-22 |
| A-07 | Aprovar `_hermes/spec.md` do MVP (R1–R45 / CA-R1–CA-R45) | aprovar | alto | ✅ aprovado 2026-11-22 (fala "Aprovado"; gate `5867893f…`) |
| A-08 | Protótipo alta `compra-corredor`: recibo primeiro, saldo grande, adicionar na folha do polegar, sem checkbox de catálogo, ajustar só sob demanda | aprovar como mostrado | médio | ✅ aprovado 2026-11-29, fala "Sim está aprovado" |
| A-09 | Jornada de adicionar: compositor de um campo (chip ou Enter), preço fora do primeiro toque, só essa jornada | compositor, não a folha de 3 campos | médio | ✅ 2026-11-30, escolha no formulário |
| A-10 | Cadastrar item e valor no mesmo gesto | preço no compositor, quantidade continua 1 | baixo | ✅ 2026-11-30, fala "Mas quero poder cadastrar o item e o valor juntos" |
| A-11 | Quantidade e preço unitário no adicionar, rótulo visível, chip não grava sozinho | os três campos no compositor | baixo | ✅ 2026-11-30, fala "na hora de acionar deve ter o preço unitário e quantidade" |
| A-12 | Modal de adicionar: saldo "ainda cabe" visível; botão de gravar é "Adicionar", verde, não "Entrou" | como no link :8447 | baixo | ✅ 2026-11-30, fala "Aprovado" |
| A-13 | Fluxo do orçamento mensal, protótipo baixo :8447 | aprovar o fluxo | médio | ✅ 2026-11-30, fala "Aprovado" |
| A-14 | Colocação do teto na inicial: linha fixa "Teto do mês", saldo grande embaixo | Linha | baixo | ✅ 2026-12-01, fala "Aprovado, pode avançar" |
| A-15 | Tirar Tipo, Mercado e Forma de pagamento da criação e da edição | tirar | baixo | ✅ 2026-12-01, fala "Remova os campos" |
| A-16 | Identidade visual: caderno, não o verde de app de mercado | a 3 | médio | ✅ 2026-12-01, fala "Quero a 3" |
| A-17 | Edição do item fecha num botão; a folha some ao adicionar | Pronto grava e fecha; sem diálogo | baixo | ✅ 2026-12-02, spec na fala "edite primeiro a spec e dps o sistema"; tela na fala "estão aprovadas as mudanças" |
| A-18 | A folha de adicionar sobe de baixo | de baixo, papel, raio 2, sem sombra | baixo | ✅ 2026-12-02, fala "Quero de baixo" |
| A-19 | Lista sem orçamento próprio usa o teto do mês | toggle; zero = teto do mês, não o saldo | médio | ✅ 2026-12-02, fala "Permitir criar lista sem orçamento…" |
| A-20 | Lista zerada usa a sobra do mês, e as tarefas têm Voltar | sobra atual, não o teto; Voltar à esquerda | médio | ✅ 2026-12-02, fala "deve usar os 350" e "faltando botões de voltar" |
| A-21 | Fechar no cabeçalho, com o total da lista | cabeçalho, dois toques, soma de todos os itens | baixo | ✅ 2026-12-02, fala "o melhor é o fechar ficar no cabeçalho"; tela na fala "Aprovado" |
| A-22 | Movimentos Traço, Flip e Fecha, sem GSAP | Motion já no app; Confirmar espera 500 ms | baixo | ✅ 2026-12-02, fala "Gostei deles, aprovados" |
| A-23 | Cabeçalho da compra diz Finalizar | Finalizar, não Fechar | baixo | ✅ 2026-12-03, fala "Sim, finalizar"; tela na fala "Aprovado" |

Respostas do Iago aos 5 pontos da spec (2026-11-22): "1- Sim, mas aumente para 8s / 2- Sim. /
3- Não, ele deve sempre contabilizar, só não contabiliza se for excluido. / 4- Sim. / 5- Sim."
Aplicado: R13 e CA-R13 com desfazer de **8 s**; R27/R28/R30 e CAs reescritos para o valor final
somar **todos** os itens; R18 marcado como informativo; **R45/CA-R45 novos** ("Excluir não
marcados" no resumo); risco 6 registrado. ADR em `D-005`.

Falta a fala literal aprovando o artefato `spec.md` como está — sem ela não gravo
`.hermes-flow/gates/spec.approved` e o hook continua bloqueando código.