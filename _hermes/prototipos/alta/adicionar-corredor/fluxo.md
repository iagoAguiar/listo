# Fluxo: adicionar no corredor

Julgamento: a jornada de colocar item no carrinho, no polegar, com teclado aberto. Não é a tela de compra inteira.

1. Compra aberta: "ainda cabe", a lista, um botão Adicionar. Nenhum campo visível.
2. Toque em Adicionar: o rodapé some. Entra o compositor — chips do que você já compra, um campo "O que entrou?", um botão Entrou. O saldo continua visível acima.
3. Toque num chip: o item entra marcado, com o preço que o catálogo já sabe, o saldo cai, o campo segue focado. Não há segundo toque.
4. Nome digitado + Entrou (ou Enter): igual, quantidade 1. Sem preço conhecido, a linha diz "sem preço" e o saldo não finge que sabe.
5. Toque em "sem preço": só o número. Confirmar grava e o saldo cai. Quantidade não entra nesta jornada.
6. Cada entrada mostra "Desfazer" por alguns segundos. "Pronto" devolve o rodapé.
7. Nome vazio não cria linha. O erro fica no campo.
8. Estado vazio: a lista diz para tocar Adicionar. Não abre formulário sozinha.
