# Spec: compositor de adicionar · v3
Origem: critique da folha (21/40) e fala de 2026-11-30 no formulário — jornada "compositor de um campo: chip ou Enter, preço depois"; escopo só a jornada de adicionar. Substitui R49 e CA-R49/CA-R50 da v2 nesse ponto. Não mexe em Ajustar, numpad de preço nem desfazer do item que acabou de entrar.

## Objetivo
No celular, colocar um item no carrinho é um campo e um toque. A folha não pede quantidade nem preço, e não fecha entre um item e o próximo.

## Requisitos
R56. "Adicionar" troca o rodapé pelo compositor. O compositor tem o campo "O que entrou?", o botão "Entrou" e "Pronto". Não tem campo de quantidade nem de preço. Enquanto o compositor está aberto, o botão "Adicionar" do rodapé não está na tela.
R57. "Entrou" (ou Enter) com nome grava o item adquirido, quantidade 1. Sem preço conhecido, o preço gravado é 0. O compositor continua aberto, o campo limpa e segue focado.
R58. Com o compositor aberto e o catálogo tendo um produto que não está na lista, um chip com esse nome aparece sem digitar. O toque no chip grava o item adquirido, quantidade 1, com o último preço do catálogo. O compositor continua aberto.
R59. Nome vazio não cria item e o erro fica visível.
R60. "Pronto" devolve o rodapé com "Adicionar". O campo deixa de estar visível.

## Critério de aceite
CA-R56: dado a compra aberta, quando toco "Adicionar", então existe "O que entrou?" e "Entrou", não existe campo "Preço" nem "Quantidade", e não existe botão "Adicionar".
CA-R57: dado o compositor aberto, quando informo "Sabão" e confirmo, então o item existe, está adquirido, quantidade 1, preço 0, e "O que entrou?" continua visível e vazio.
CA-R58: dado o catálogo com "Leite" a R$ 5,49 e a compra sem esse item, quando abro o compositor e toco o chip "Leite", então o item existe, adquirido, preço 549, e o compositor continua aberto.
CA-R59: dado o compositor aberto, quando confirmo sem nome, então nenhum item é criado e o erro fica visível.
CA-R60: dado o compositor aberto, quando toco "Pronto", então "Adicionar" volta e "O que entrou?" não está visível.

## Fora de escopo
- Teclado numérico para informar preço depois.
- Desfazer o item que acabou de entrar.
- Mudar "Ajustar", quantidade na linha, ou D-005.
