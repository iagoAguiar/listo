# Spec v6 — orçamento do mês

Origem: grill de 2026-11-30. Substitui a data usada no R31. R42 continua valendo para a lista, não para o mês.

Pedido: "Todo mês deve ter um orçamento e posso abrir compras naquele mês, deduzindo direto do orçamento mensal, e quando crio uma lista mostra quanto tem de saldo do orçamento mensal."

O grill fechou o "deduzindo direto": o valor sai do mês quando a lista fica concluída, não quando ela nasce.

## Requisitos

- **R66.** Um mês-calendário pode ter um orçamento em centavos, inteiro e maior que zero. Campo vazio ou zero apaga o orçamento. Mês sem orçamento não tem limite.
- **R67.** A tela inicial abre no mês corrente. Dá para ir ao mês anterior e ao seguinte, um por vez. O orçamento editado é o do mês que está na tela.
- **R68.** O cartão do mês mostra orçamento, gasto e saldo quando há orçamento. Gasto é a soma de `valor_final_centavos` das listas `concluida` cuja `data` cai naquele mês, não a `data_conclusao`. Saldo é orçamento menos gasto. Saldo negativo aparece como estouro, com o valor negativo. Sem orçamento, o cartão mostra o gasto e "sem limite", e não mostra saldo.
- **R69.** Lista aberta (`planejamento` ou `comprando`) não entra no gasto nem no saldo. O valor sai do mês só quando a lista fica `concluida`.
- **R70.** Mudar o orçamento de um mês recalcula o saldo na hora. Listas já concluídas daquele mês contam contra o número novo.
- **R71.** Apagar uma lista concluída tira o valor final dela do gasto daquele mês.
- **R72.** Criar lista não reduz o mês. A tela de nova lista mostra o saldo do mês da data do formulário. Trocar a data troca o saldo mostrado. Sem orçamento naquele mês, mostra "sem limite" e a lista é criada. O orçamento da lista continua obrigatório e maior que zero (R42).
- **R73.** O "ainda cabe" do corredor continua sendo o saldo da lista. A modal de adicionar e o modo compra não mostram número do mês.
- **R74.** Na tela de finalizar, antes de confirmar: se concluir deixaria o saldo do mês negativo, aparece um aviso com esse saldo negativo. "Confirmar compra" continua habilitado. Sem orçamento no mês, ou se o saldo não ficaria negativo, não há aviso. Confirmar conclui a lista como hoje (R28).
- **R75.** O backup exportado inclui os orçamentos dos meses. Importar um backup antigo, sem esses orçamentos, não apaga listas e deixa os meses sem limite.

## Critérios de aceite

- **CA-R66.** Mês sem orçamento, campo vazio salvo, continua sem limite. Salvar 0 também deixa sem limite. Salvar 800,00 grava 80000 centavos.
- **CA-R67.** Tela inicial em novembro, ao avançar um mês, mostra dezembro e o orçamento de dezembro, não o de novembro.
- **CA-R68.** Novembro com orçamento R$ 800,00, lista concluída em 10/11 com valor final R$ 190,00 e outra concluída em 02/12. Em novembro o gasto é R$ 190,00 e o saldo é R$ 610,00. A lista de dezembro não entra. Uma lista datada em março e concluída em abril entra em março.
- **CA-R69.** Lista em planejamento com R$ 50,00 de itens não reduz o saldo do mês. Ao concluir, os R$ 50,00 saem.
- **CA-R70.** Mês com orçamento R$ 800,00 e gasto R$ 190,00, ao mudar o orçamento para R$ 150,00, o saldo fica R$ 40,00 negativo e marcado como estouro.
- **CA-R71.** Nesse estouro, ao apagar a lista concluída, o gasto volta a zero e o estouro some.
- **CA-R72.** Novembro com saldo R$ 610,00 e dezembro sem orçamento. Nova lista com data 15/11 mostra saldo R$ 610,00. Ao mudar a data para 02/12, mostra "sem limite". Criar a lista não muda o saldo de novembro.
- **CA-R73.** No modo compra, a modal de adicionar mostra "ainda cabe" da lista e não mostra o saldo do mês.
- **CA-R74.** Mês com saldo R$ 10,00 e lista com valor final R$ 30,00: finalizar mostra que o mês ficará R$ 20,00 negativo, e "Confirmar compra" segue habilitado. Confirmar conclui a lista e o saldo do mês fica negativo. Mês sem orçamento não mostra aviso, e confirmar conclui.
- **CA-R75.** Orçamento de novembro salvo, exportado e importado, continua o mesmo. Backup antigo, sem orçamentos de mês, restaura as listas e deixa os meses sem limite.

## Telas

`data-testid`: `inicio-mes-anterior`, `inicio-mes-seguinte`, `inicio-mes-rotulo`, `inicio-orcamento`, `inicio-gasto`, `inicio-saldo`, `inicio-sem-limite`, `nova-lista-saldo-mes`, `nova-lista-data`, `finalizar-aviso-mes`, `finalizar-confirmar`.

## Dados

Orçamento do mês: chave `YYYY-MM`, campo `orcamento_centavos` inteiro maior que zero. Sem registro, o mês não tem limite. Gasto e saldo são calculados, não gravados.

## Fora de escopo

Bloquear a conclusão. Número do mês no corredor. Copiar o orçamento do mês anterior. Calendário. Conta e sync. Mudar a lista das últimas compras (R32). Publicar.
