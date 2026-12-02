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
  const db = criarBanco(`ui-compositor-${contador++}`);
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
  data: "2026-11-30",
  tipo: "mensal" as const,
  orcamentoCentavos: 12000,
  formaPagamento: "pix" as const,
};

describe("CA-R63: nome, quantidade e preço unitário", () => {
  it("mostra os três campos com rótulo, sem o botão Adicionar", async () => {
    const { repo, user } = await novoAmbiente();
    const lista = await repo.criarLista(listaBase);

    renderizar(`/listas/${lista.id}/compra`, repo);
    await user.click(await screen.findByRole("button", { name: "Adicionar" }));

    expect(screen.getByLabelText(/^nome$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^quantidade$/i)).toHaveValue("1");
    expect(screen.getByLabelText(/^preço unitário$/i)).toBeInTheDocument();
    const modal = screen.getByRole("dialog");
    expect(modal).toHaveTextContent(/ainda cabe/i);
    expect(modal).toHaveTextContent("R$ 120,00");
    expect(screen.getByRole("button", { name: "Adicionar" })).toHaveClass("botao");
    expect(screen.queryByRole("link", { name: /finalizar/i })).not.toBeInTheDocument();
  });
});

describe("CA-R64: Adicionar grava quantidade e preço unitário", () => {
  it("grava 2 × R$ 9,99 e devolve quantidade 1", async () => {
    const { repo, user } = await novoAmbiente();
    const lista = await repo.criarLista(listaBase);

    renderizar(`/listas/${lista.id}/compra`, repo);
    await user.click(await screen.findByRole("button", { name: "Adicionar" }));
    await user.type(screen.getByLabelText(/^nome$/i), "Sabão");
    await user.clear(screen.getByLabelText(/^quantidade$/i));
    await user.type(screen.getByLabelText(/^quantidade$/i), "2");
    await user.type(screen.getByLabelText(/^preço unitário$/i), "9,99");
    await user.click(screen.getByRole("button", { name: "Adicionar" }));

    await waitFor(async () => expect(await repo.listarItens(lista.id)).toHaveLength(1));
    const [item] = await repo.listarItens(lista.id);
    expect(item?.nome).toBe("Sabão");
    expect(item?.adquirido).toBe(true);
    expect(item?.quantidade_milesimos).toBe(2000);
    expect(item?.preco_unitario_centavos).toBe(999);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^nome$/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Adicionar" })).toBeInTheDocument();
  });
});

describe("CA-R58: chip do catálogo adiciona na hora", () => {
  it("mostra Leite sem digitar e grava o último preço", async () => {
    const { repo, user } = await novoAmbiente();
    const outra = await repo.criarLista({ ...listaBase, nome: "Outra" });
    await repo.adicionarItem(outra.id, { nome: "Leite", quantidadeMilesimos: 1000, precoUnitarioCentavos: 549 });
    const lista = await repo.criarLista(listaBase);

    renderizar(`/listas/${lista.id}/compra`, repo);
    await user.click(await screen.findByRole("button", { name: "Adicionar" }));
    await user.click(await screen.findByRole("button", { name: /leite/i }));

    expect(screen.getByLabelText(/^nome$/i)).toHaveValue("Leite");
    expect(screen.getByLabelText(/^preço unitário$/i)).toHaveValue("5,49");
    expect(screen.getByLabelText(/^quantidade$/i)).toHaveValue("1");
    expect(await repo.listarItens(lista.id)).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "Adicionar" }));

    await waitFor(async () => expect(await repo.listarItens(lista.id)).toHaveLength(1));
    const [item] = await repo.listarItens(lista.id);
    expect(item?.nome).toBe("Leite");
    expect(item?.adquirido).toBe(true);
    expect(item?.preco_unitario_centavos).toBe(549);
    expect(screen.queryByLabelText(/^nome$/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Adicionar" })).toBeInTheDocument();
  });
});

describe("CA-R59: nome vazio", () => {
  it("não grava e mostra o erro", async () => {
    const { repo, user } = await novoAmbiente();
    const lista = await repo.criarLista(listaBase);

    renderizar(`/listas/${lista.id}/compra`, repo);
    await user.click(await screen.findByRole("button", { name: "Adicionar" }));
    await user.click(screen.getByRole("button", { name: "Adicionar" }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(await repo.listarItens(lista.id)).toHaveLength(0);
  });
});

describe("CA-R60: Pronto devolve o rodapé", () => {
  it("esconde o campo e mostra Adicionar", async () => {
    const { repo, user } = await novoAmbiente();
    const lista = await repo.criarLista(listaBase);

    renderizar(`/listas/${lista.id}/compra`, repo);
    await user.click(await screen.findByRole("button", { name: "Adicionar" }));
    await user.click(screen.getByRole("button", { name: "Pronto" }));

    expect(screen.queryByLabelText(/^nome$/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Adicionar" })).toBeInTheDocument();
  });
});
