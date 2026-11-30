# ListO

Lista de compras com orçamento. O uso é no celular, no corredor: monta a lista, vê quanto ainda cabe e registra o que entrou. Funciona offline. Não tem conta. Os dados ficam no aparelho, não no servidor.

**Site:** https://iagoaguiar.github.io/listo/

## O que faz

- Cria a lista com orçamento.
- Adiciona item com nome, quantidade e preço unitário.
- Na compra, mostra quanto ainda cabe. Se estourar, o valor fica vermelho.
- Fecha a compra e guarda o valor gasto.
- Instala como PWA.

## Stack

Vite 8, React 19, TypeScript, Dexie (IndexedDB), Zustand, Zod. Testes com Vitest e Testing Library. CSS próprio. Service worker escrito à mão, em `public/sw.js`.

Não tem backend. Conta e sincronização ficam para uma versão futura.

## Rodar

Node 22 ou mais novo.

```bash
npm install
node --run dev
```

Abre em http://127.0.0.1:5173.

```bash
node --run test
node --run typecheck
```

Neste Windows, `npm test` não acha o `vitest`. `node --run` acha. O build também: `node --run build` (conferido, saiu 0).

## Publicar o site

O GitHub Pages serve a branch `gh-pages`, com base `/listo/`. O `dist/` não entra no git.

```bash
VITE_BASE=/listo/ node --run build
```

O build prefixa rotas, manifesto e service worker só no `dist`.

## Dados

Nada sai do aparelho. Publicar o site não publica as listas.

## Processo

Spec, decisões e o estado da fatia ficam em [`_hermes/`](_hermes/). Isso é o registro do desenvolvimento, não o manual do app.
