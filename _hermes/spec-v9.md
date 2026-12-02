# Spec v9 — teto da lista ou do mês

Origem: fala de 2026-12-02. "Permitir criar lista sem orçamento e utilizar o valor do orçamento mensal quando estiver zerado, colocar um toggle de criar orçamento para a lista ou usar o orçamento mensal. Deixar explicito os campos obrigatórios."

Não edita a spec do MVP. Supera o R42 só quando o orçamento da lista é zero. A última frase do R72 (orçamento da lista obrigatório) deixa de valer. O resto do R72 fica.

## Requisitos

- **R81.** Criar e editar lista escolhem uma origem de teto: "Para a lista" ou "Do mês". A frase visível diz as duas. Ao criar, "Para a lista" vem marcada, e o campo do número continua na tela.
- **R82.** "Do mês" grava o orçamento da lista como 0. Zero é válido. Negativo e não-inteiro continuam inválidos.
- **R83.** Teto, saldo e "ainda cabe" usam o orçamento da lista quando ele é maior que zero. Quando é zero, usam o teto do mês da data da lista — o orçamento do mês, não o saldo que sobrou. Mês sem teto: a lista não tem limite. Mostra "sem limite". Não trata o zero como estouro.
- **R84.** O zero não copia o número na hora de salvar. Trocar a data troca o mês. Mudar o teto do mês muda o número das listas zeradas.
- **R85.** Nome e data mostram a palavra "obrigatório". O número da lista só é obrigatório em "Para a lista", e também mostra a palavra. Vazio ou zero nessa origem não grava e avisa "orçamento deve ser maior que zero".

## Critérios de aceite

- **CA-R81.** Nova lista mostra as duas opções. "Para a lista" vem marcada. O campo Orçamento está visível.
- **CA-R82.** "Do mês", só o nome, salvar. A lista grava `orcamento_centavos` 0. Não aparece o erro de orçamento.
- **CA-R83.** Novembro com teto R$ 800,00. Lista zerada em 10/11. O detalhe mostra R$ 800,00 e diz que é o do mês. Na compra, sem carrinho, "ainda cabe" é R$ 800,00. Mês sem teto: o detalhe mostra "sem limite", não "R$ 0,00" e não "acima do orçamento".
- **CA-R84.** A lista zerada de novembro, ao mudar a data para um mês com teto R$ 200,00, passa a mostrar R$ 200,00.
- **CA-R85.** Nome, data e o número em "Para a lista" mostram "obrigatório". Salvar "Para a lista" sem número não cria a lista. Salvar "Do mês" sem número cria.

## Fora de escopo

Publicar em `main`. Usar o saldo que sobrou no mês no lugar do teto. Título à direita, ajuste no detalhe, data, frase e alvos.
