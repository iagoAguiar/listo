# Spec v7 — fechar a edição e a folha

Origem: fala de 2026-12-02. Substitui o fecho de R64 e o commit no blur de R12/R23. O resto da v5 e da v6 continua.

Pedido: "Quando eu edito um item, ele não tem botão para finalizar a edição, não uma confirmação se quero editar, mas um botão que finalize a edição, atualmente o item fica sempre aberto para edição. E sim sobre a modal, prefiro que ela suma, edite primeiro a spec e dps o sistema."

Não é um diálogo perguntando se quer editar. É um botão que grava e fecha.

## Requisitos

- **R76.** No modo compra, "Ajustar" abre quantidade e preço daquele item. Os campos não gravam no blur nem no Tab. Sair do campo, tocar fora ou abrir outro item não grava.
- **R77.** Com a edição aberta, o botão "Pronto" grava quantidade e preço juntos e fecha a edição. A linha volta a mostrar nome, quantidade, preço e parcial. Não há pergunta "confirma a edição?".
- **R78.** "Adicionar" na folha, com nome preenchido, grava o item e a folha some. O rodapé "Adicionar" volta. Nome vazio não grava e a folha continua, com o erro.
- **R79.** Chip do catálogo continua só preenchendo. Não grava e não fecha a folha. Quem grava e fecha é "Adicionar".

## Critérios de aceite

- **CA-R76.** Item Arroz a R$ 12,50. Abrir "Ajustar", trocar o preço para 20,00 e sair do campo com Tab. O total continua R$ 25,00 e o preço gravado continua 1250 centavos. O campo de preço continua na tela.
- **CA-R77.** Na mesma edição, tocar "Pronto". O preço gravado passa a 2000 centavos, o total no carrinho passa a R$ 40,00 (2 × 20,00) e o campo de preço some.
- **CA-R78.** Folha aberta, Sabão, quantidade 2, preço 9,99, tocar "Adicionar". A lista ganha o item adquirido (2000 milésimos, 999 centavos) e o campo Nome não está mais na tela. O botão "Adicionar" do rodapé está.
- **CA-R79.** Toque no chip preenche nome e preço e a lista continua com zero itens. "Adicionar" grava e a folha some.

## Fora de escopo

Visual da folha (raio, sombra, de onde abre). Editar item na tela de detalhe. Publicar em `main`.
