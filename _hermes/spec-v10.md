# Spec v10 — sobra do mês e voltar

Origem: fala de 2026-12-02. "Ele deve pegar o valor atual disponível no mes, não o valor setado do mes." E "Está faltando botões de voltar."

Não edita a spec do MVP nem a v9. Supera o R83 só no número usado quando a lista está zerada. O R84 continua: o zero não copia o valor.

## Requisitos

- **R86.** Lista com orçamento zero usa a sobra atual do mês da data, não o teto setado. Sobra = teto do mês menos o que as listas concluídas daquele mês já gastaram. Exemplo: teto R$ 500,00 e R$ 150,00 já gastos, a lista usa R$ 350,00. Mês sem teto continua "sem limite". Sobra zero é R$ 0,00, não "sem limite". Sobra negativa aparece como estouro. A lista concluída não desconta o próprio valor duas vezes.
- **R87.** Toda tela de tarefa tem "Voltar" à esquerda, com alvo de 48px. O toque volta à tela de onde veio. Aberto direto, cai no pai: nova lista no início, detalhe e compra nas listas, editar no detalhe, finalizar na compra.

## Critérios de aceite

- **CA-R86.** Novembro com teto R$ 500,00 e uma lista concluída de R$ 150,00. A nova lista em "Do mês" diz a sobra R$ 350,00, não R$ 500,00. O detalhe e o "ainda cabe" da lista zerada mostram R$ 350,00. O gravado continua 0.
- **CA-R87.** De Listas, Nova lista, Voltar volta para Listas. O detalhe aberto direto tem Voltar e chega em Listas. A compra aberta pela lista de listas, Voltar volta para Listas.

## Fora de escopo

Publicar em `main`. Título à direita nas telas de consulta, ajuste no detalhe, data, frase e alvos.
