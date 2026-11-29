# Fluxo — compra no corredor (proposta, não decidida)

Protótipo de alta em `index.html`. Dados fictícios. Não é o app. Não muda o design system até o Iago julgar.

O pedido de 23/11 (formulário sempre no topo) está invertido aqui de propósito, para ele ver a alternativa do critique.

## Telas

1. **Início** — gasto do mês, cartão da próxima compra. "Nova lista" fica fixo acima da barra, no polegar. Não é uma terceira aba.
2. **Listas** — cartão inteiro abre a compra. Mesmo botão no polegar. Estado vazio tem frase e a mesma ação, não uma frase morta.
3. **Compra** (a tela difícil) — sem barra. Voltar no topo. O número grande é "ainda cabe" (orçamento − carrinho). Abaixo, o que falta pegar e o que já está no carrinho. Marcar move o item. "Ajustar" abre quantidade, preço e remover; os campos não nascem abertos. "Adicionar" abre uma folha no polegar. Sem checkbox de catálogo.
4. **Nova lista** — nome, data, orçamento. Criar cai numa compra vazia, com o + como único caminho para o primeiro item.

## Estados desenhados

- Compra com itens (sucesso de uso).
- Compra vazia, depois de remover tudo ou de criar lista.
- Listas vazias (`#vazio`).
- Erro no adicionar: nome vazio, frase no campo.
- Desfazer remover, 8 segundos.

## Componentes

- REUSE: tokens do design system, barra de 2 destinos, cartão, etiqueta, botão primário, campo com rótulo.
- EXTEND: linha de item (marcar na linha; editar só no Ajustar). Hero de saldo no lugar das 3 colunas iguais.
- CREATE: folha inferior. Não existe no app. É o que esconde o formulário do corredor.

## O que está em julgamento

- O saldo grande substitui o formulário no topo?
- "Adicionar" no polegar, com a folha, chega no lugar do "+" que só subia o foco?
- Campo de quantidade e preço só depois de "Ajustar" é melhor do que sempre abertos?
