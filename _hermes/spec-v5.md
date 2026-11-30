# Spec v5 — quantidade e preço unitário no adicionar

Substitui o trecho de quantidade de `_hermes/spec-v4.md`. O resto da v4 continua.

## Requisitos

- **R63.** O botão do topo abre a modal com três rótulos visíveis: Nome, Quantidade e Preço unitário. Quantidade nasce em 1, com − e +. A modal mostra "ainda cabe" (ou "estourou") com o valor. O botão de gravar é "Adicionar", verde.
- **R64.** "Adicionar" grava o item já adquirido com a quantidade e o preço unitário digitados. Preço vazio usa o último do catálogo, ou 0. Quantidade vazia vale 1. Os três campos limpam e a quantidade volta a 1.
- **R65.** Chip do catálogo preenche nome e preço unitário. Não grava. Quem grava é "Adicionar".

## Critérios de aceite

- **CA-R63.** Os três rótulos existem. Quantidade vale 1. A modal mostra "ainda cabe" e o saldo. O botão Adicionar é o verde do design system.
- **CA-R64.** Sabão, quantidade 2, preço 9,99 grava 2000 milésimos e 999 centavos. Os campos voltam ao estado inicial.
- **CA-R65.** Toque no chip deixa a lista com zero itens e preenche nome e preço. "Adicionar" grava.

A-12 (2026-11-30, fala "Aprovado") substitui o rótulo "Entrou" e a regra "o botão Adicionar some".

## Fora de escopo

Desfazer o item que acabou de entrar. Numpad próprio. Publicar em `main`.
