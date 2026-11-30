# ListO

Lista de compras com orçamento, no celular, offline. O mês é o teto opcional. A ida ao mercado continua sendo uma lista.

## Language

**Lista**:
Uma ida ao mercado, com data e itens. Fecha quando fica concluída.
_Avoid_: Compra, tipo mensal

**Mês**:
O mês-calendário da data da **Lista**. Não é o dia em que ela foi concluída.
_Avoid_: mês de conclusão, tipo mensal

**Orçamento do mês**:
Teto opcional de um **Mês**. Ausente quer dizer que o mês não tem limite. Se define e se muda na tela inicial, no mês que está na tela. A tela abre no mês corrente e troca um mês por vez.
_Avoid_: orçamento da lista, ilimitado

**Orçamento da lista**:
Teto daquela ida. O "ainda cabe" no corredor é este número.
_Avoid_: orçamento do mês

**Valor final**:
Soma de todos os itens da **Lista** concluída, marcados ou não. É o que sai do **Mês**, e só sai quando a lista fica concluída.
_Avoid_: total no carrinho, orçamento da lista

**Saldo do mês**:
**Orçamento do mês** menos a soma dos **Valores finais** das **Listas** concluídas daquele **Mês**. Lista aberta não conta. Sem orçamento, não há saldo. Apagar uma lista concluída devolve o valor, porque o saldo é recalculado.
_Avoid_: gasto do mês, ainda cabe

**Aviso de estouro**:
Na tela de finalizar, antes de confirmar. Diz quanto o **Saldo do mês** vai ficar negativo. Não trava. O saldo na tela inicial fica vermelho. Não aparece no corredor.
_Avoid_: bloqueio, ainda cabe
