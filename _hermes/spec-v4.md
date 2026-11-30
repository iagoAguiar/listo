# Spec: item e valor no mesmo gesto · v4
Origem: fala de 2026-11-30, "Mas quero poder cadastrar o item e o valor juntos". Substitui o trecho de preço de R56 e R57 da v3. Quantidade segue 1. Chip do catálogo segue um toque.

## Objetivo
No celular, nome e preço cabem no mesmo compositor, antes de confirmar.

## Requisitos
R61. O compositor tem o campo "O que entrou?" e o campo "Preço". Não tem campo de quantidade.
R62. "Entrou" grava o item adquirido, quantidade 1, com o preço digitado. Se o preço ficou vazio, usa o último preço do catálogo, ou 0 se não houver. Os dois campos limpam e o compositor continua aberto.

## Critério de aceite
CA-R61: dado a compra aberta, quando toco "Adicionar", então existem "O que entrou?" e "Preço", e não existe "Quantidade".
CA-R62: dado o compositor aberto, quando informo "Sabão" e "9,99" e confirmo, então o item existe, adquirido, quantidade 1, preço 999, e os dois campos ficam vazios.

## Fora de escopo
- Quantidade no compositor.
- Desfazer o item que acabou de entrar.
- Mudar "Ajustar" ou D-005.
