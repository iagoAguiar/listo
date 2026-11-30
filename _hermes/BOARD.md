# BOARD — ListO

**Fase:** Compositor de adicionar no ar, local. Critique 26/40. Sem push.
**Quando:** 2026-11-30
**Repo:** `github.com/iagoAguiar/listo` (público) · HEAD local `143a2ff`, sem push
**Site:** https://iagoaguiar.github.io/listo/ — ainda a versão antiga.
**Gate:** aberto. `spec.approved` segue o spec do MVP. Fatia nova em `_hermes/spec-v3.md` (A-09, D-008).

## Estado
- 103/103 testes. `tsc --noEmit` limpo.
- Adicionar troca o rodapé por um campo. Chip ou Enter grava e o campo continua aberto. Preço não é pedido.
- Validação: https://notebook-server.tail3cd1af.ts.net:8447 (app em 127.0.0.1:8914).

## Pendências
1. Veredito do Iago no link acima.
2. Preço desconhecido aparece como `R$ 0,00`. Próxima fatia, se ele quiser: "sem preço" e o número na linha.
3. Teste no iPhone real. V1 fora.

## Próximo
Validação no celular, mesmo link. Despublicar com `--off 8447` depois do veredito. Sem push.
