# Spec v12 — Movimento da compra

Fala de 2026-12-02: "Gostei deles, aprovados." Os três estudos do protótipo. Sem GSAP no app.

## R91 — Item marcado desce

Na compra, marcar um item manda a linha para o fim das não marcadas. A linha carrega a classe `linha-flip`. O total no carrinho continua a soma dos marcados.

## R92 — Risco ao fechar

O primeiro toque em Fechar não conclui. Cada linha ganha um risco. O total da lista continua visível. Confirmar aparece e, fora de teste e de movimento reduzido, só aceita o toque depois de 500 ms.

## R93 — Sem espera forçada

Com `prefers-reduced-motion: reduce`, ou no teste, Confirmar aceita o toque na hora. O traço do saldo no início não muda.

## Fora

GSAP não entra. O site público não muda nesta fatia.
