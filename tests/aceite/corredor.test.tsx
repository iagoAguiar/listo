import "fake-indexeddb/auto";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { criarBanco } from "../../src/dados/db";
import { criarRepositorio, type Repositorio } from "../../src/dados/repositorio";
import App from "../../src/ui/App";
import { ProvedorRepositorio } from "../../src/ui/Provedor";

let contador = 0;

async function novoAmbiente(): Promise<{ repo: Repositorio; user: ReturnType<typeof userEvent.setup> }> {
  const db = criarBanco(`ui-corredor-${contador++}`);
  await db.open();
  return { repo: criarRepositorio(db), user: userEvent.setup() };
}

function renderizar(rota: string, repo: Repositorio) {
  render(
    <ProvedorRepositorio repo={repo}>
      <MemoryRouter initialEntries={[rota]}>
        <App />
      </MemoryRouter>
    </ProvedorRepositorio>,
  );
}

const listaBase = {
  nome: "Compras da semana",
  data: "2026-11-29",
  tipo: "mensal" as const,
  orcamentoCentavos: 12000,
  formaPagamento: "pix" as const,
};

describe("CA-R47: ainda cabe no modo compra", () => {
  it("mostra orçamento menos o carrinho", async () => {
    const { repo } = await novoAmbiente();
    const lista = await repo.criarLista(listaBase);
    await repo.adicionarItem(
      lista.id,
      { nome: "Leite", quantidadeMilesimos: 1000, precoUnitarioCentavos: 5576 },
      { adquirido: true },
    );

    renderizar(`/listas/${lista.id}/compra`, repo);

    expect(await screen.findByTestId("ainda-cabe")).toHaveTextContent("R$ 64,24");
    expect(screen.getByText(/ainda cabe/i)).toBeInTheDocument();
  });

  it("troca o rótulo para estourou quando o carrinho passa do orçamento", async () => {
    const { repo } = await novoAmbiente();
    const lista = await repo.criarLista(listaBase);
    await repo.adicionarItem(
      lista.id,
      { nome: "Leite", quantidadeMilesimos: 1000, precoUnitarioCentavos: 5576 },
      { adquirido: true },
    );
    await repo.adicionarItem(
      lista.id,
      { nome: "Arroz", quantidadeMilesimos: 1000, precoUnitarioCentavos: 7000 },
      { adquirido: true },
    );

    renderizar(`/listas/${lista.id}/compra`, repo);
    expect(await screen.findByText(/estourou/i)).toBeInTheDocument();
  });
});

describe("CA-R50: nome vazio não cria item", () => {
  it("mostra o erro e não grava", async () => {
    const { repo, user } = await novoAmbiente();
    const lista = await repo.criarLista(listaBase);

    renderizar(`/listas/${lista.id}/compra`, repo);
    await user.click(await screen.findByRole("button", { name: "Adicionar" }));
    await user.click(screen.getByRole("button", { name: /adicionar e marcar/i }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(await repo.listarItens(lista.id)).toHaveLength(0);
  });
});

describe("CA-R53: remover no Ajustar e desfazer", () => {
  it("tira o item e devolve ao desfazer", async () => {
    const { repo, user } = await novoAmbiente();
    const lista = await repo.criarLista(listaBase);
    await repo.adicionarItem(lista.id, { nome: "Arroz", quantidadeMilesimos: 1000, precoUnitarioCentavos: 2500 });

    renderizar(`/listas/${lista.id}/compra`, repo);
    await user.click(await screen.findByRole("button", { name: /ajustar/i }));
    await user.click(screen.getByRole("button", { name: /remover/i }));

    await waitFor(async () => expect(await repo.listarItens(lista.id)).toHaveLength(0));
    await user.click(screen.getByRole("button", { name: /desfazer/i }));
    await waitFor(async () => expect(await repo.listarItens(lista.id)).toHaveLength(1));
  });
});

describe("CA-R54: nova lista no polegar", () => {
  it("o link de Início não é o botão pequeno do topo", async () => {
    const { repo } = await novoAmbiente();
    renderizar("/", repo);
    const link = await screen.findByRole("link", { name: /nova lista/i });
    expect(link).toHaveAttribute("data-testid", "inicio-nova-lista");
    expect(link.className).not.toContain("botao-topo");
  });

  it("o link de Listas não é o botão pequeno do topo", async () => {
    const { repo } = await novoAmbiente();
    renderizar("/listas", repo);
    const link = await screen.findByRole("link", { name: /nova lista/i });
    expect(link).toHaveAttribute("data-testid", "listas-nova-lista");
    expect(link.className).not.toContain("botao-topo");
  });
});
