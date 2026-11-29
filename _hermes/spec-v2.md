# Spec: compra no corredor · v2
Origem: protótipo `_hermes/prototipos/alta/compra-corredor/` aprovado em 2026-11-29 (A-08). Não substitui `_hermes/spec.md` (R1–R45). Só cobre o que a tela muda.

## Objetivo
No celular, a compra mostra o saldo e a lista para marcar. Adicionar item é uma ação do polegar, não um formulário ocupando o topo.

## Requisitos
R46. Ao abrir o modo compra, o formulário de novo item não está visível.
R47. O número em destaque (34px) é "ainda cabe" = orçamento − soma dos parciais dos itens adquiridos. Se o resultado for negativo, o rótulo é "estourou" e o número usa a cor de perigo.
R48. A mesma tela continua exibindo os textos "Total estimado" e "Total no carrinho", com os valores de hoje (estimado = todos os itens; carrinho = adquiridos).
R49. O botão fixo "Adicionar" abre uma folha com nome, quantidade, preço e "Adicionar e marcar". Não há checkbox de catálogo. O padrão continua salvando no catálogo.
R50. Nome vazio não cria item e mostra erro no campo.
R51. Item adicionado por essa folha entra adquirido e soma no carrinho.
R52. Quantidade e preço de um item já da lista só aparecem depois de "Ajustar" nesse item.
R53. "Remover" fica dentro de "Ajustar" e oferece desfazer por 8 segundos.
R54. Em Início e em Listas, "Nova lista" é um botão fixo acima da barra inferior, com alvo de pelo menos 48px. O link continua existindo.
R55. D-005 permanece: o valor final gravado ao concluir é a soma de todos os itens, marcados ou não.

## Critério de aceite
CA-R46: dado uma lista com itens, quando abro `/listas/:id/compra`, então não existe campo "novo item" visível e existe o botão "Adicionar".
CA-R47: dado orçamento R$ 120,00 e R$ 55,76 em itens adquiridos, quando abro a compra, então o destaque mostra R$ 64,24. Quando o carrinho passa do orçamento, o rótulo é "estourou".
CA-R48: dado a mesma lista, quando abro a compra, então "Total estimado" e "Total no carrinho" estão na tela.
CA-R49: dado a compra aberta, quando toco "Adicionar", então aparecem nome, quantidade e preço, e não aparece "salvar este produto no meu catálogo".
CA-R50: dado a folha aberta, quando confirmo sem nome, então nenhum item é criado e o erro fica visível.
CA-R51: dado a folha aberta, quando informo nome e preço e confirmo, então o item existe, está adquirido, e "Total no carrinho" inclui o preço.
CA-R52: dado um item na compra, quando a tela abre, então o campo "preço de <item>" não está visível. Quando toco "Ajustar", o campo aparece.
CA-R53: dado "Ajustar" aberto, quando removo o item, então ele sai da lista e "Desfazer" aparece. Quando desfaço dentro de 8 s, o item volta.
CA-R54: dado Início ou Listas, quando a tela abre, então "Nova lista" está presente e não é o único conteúdo de um canto de 40px.

## Fora de escopo
- Dark mode, código de barras, voz, chips de recente além do que o catálogo já sugere.
- Mudar `valor_final_centavos` (D-005).
- Conta, sync, FastAPI.

## Bloqueio
CA-R52 e CA-R49 contradizem testes congelados em `tests/aceite/restante.test.tsx` (R23 e R24/R25). Não implementar até fala autorizando `tests.unlock` para esse arquivo.
