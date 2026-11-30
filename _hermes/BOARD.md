# BOARD — ListO

**Fase:** Compra no corredor construída. 98 testes verdes. Ainda não publicado.
**Quando:** 2026-11-29 20:54
**Repo:** `github.com/iagoAguiar/listo` (público) · fatia local em `6056049`, sem push
**Site:** https://iagoaguiar.github.io/listo/ — HTTP 200 conferido hoje.
**Gate:** aberto. `spec.approved` sha256 `5867893f…` bate com `_hermes/spec.md`.

## Estado
- Spec R1–R45 aprovada. QA `REVIEW: passou` no SHA `6fdb566` (92/92, mutação e offline).
- Stack: Vite 8.3.8 + React 19.3.1 + TS 7.0.2 + Dexie 4.4.7 + Zustand 5.1.0 + Zod 4.6.7 + Vitest 5.1.1. V1: FastAPI (D-004, fora).
- App: 100% do MVP. Lista aberta entra direto no modo compra (`5c1d9b3`). Dados só no IndexedDB do aparelho.
- Grafo local em `graphify-out/` (não versionado). CI de Pages (`.github/workflows/pages.yml`) existe e não está no git.

## Pendências
1. Teste no iPhone real (Safari, instalar, offline) — único item que a máquina não prova.
2. Ícones provisórios. README ainda diz "stack não decidida".
3. V1 (conta + sync) fora desta frente.

## Próximo
Validação no celular: https://notebook-server.tail3cd1af.ts.net:8447 (app em 127.0.0.1:8914). Despublicar com `--off 8447` depois do veredito. Sem push.
