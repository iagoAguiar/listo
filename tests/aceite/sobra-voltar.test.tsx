import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { criarBanco } from "../../src/dados/db";
import { criarRepositorio, type Repositorio } from "../../src/dados/repositorio";
import App from "../../src/ui/App";
import { ProvedorRepositorio } from "../../src/ui/Provedor";

let contador = 0;

async function novoAmbiente(): Promise<{ repo: Repositorio; user: ReturnType<typeof userEvent.setup> }> {
  const db = criarBanco(`ui-sobra-${contador++}`);
  await db.open();
  return { repo: criarRepositorio(db), user: userEvent.setup({ advanceTimers: vi.advanceTimersByTime }) };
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

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 10, 15, 12, 0, 0));
});

describe("CA-R86: zero usa a sobra do mês, não o teto", () => {
  it("mostra R$ 350,00 quando o teto é 500 e já se gastou 150", async () => {
    const { repo, user } = await novoAmbiente();
    await repo.definirOrcamentoDoMes("2026-11", 50000);
    const antiga = await repo.criarLista({
      nome: "Antiga",
      data: "2026-11-01",
      tipo: "esporadica",
      orcamentoCentavos: 20000,
      formaPagamento: "pix",
    });
    await repo.adicionarItem(antiga.id, {
      nome: "Arroz",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 15000,
    });
    await repo.concluirLista(antiga.id);

    renderizar("/listas/nova", repo);
    await user.click(await screen.findByRole("radio", { name: "Do mês" }));

    expect(await screen.findByText(/usa a sobra do mês, R\$ 350,00/i)).toBeInTheDocument();
    expect(screen.queryByText(/R\$ 500,00/)).not.toBeInTheDocument();
    cleanup();

    const nova = await repo.criarLista({
      nome: "Feira",
      data: "2026-11-10",
      tipo: "esporadica",
      orcamentoCentavos: 0,
      formaPagamento: "pix",
    });
    expect(nova.orcamento_centavos).toBe(0);

    renderizar(`/listas/${nova.id}`, repo);
    expect(await screen.findByTestId("orcamento")).toHaveTextContent("R$ 350,00");

    await user.click(screen.getByRole("link", { name: /iniciar compra/i }));
    expect(await screen.findByText(/ainda cabe/i)).toBeInTheDocument();
    expect(screen.getByTestId("orcamento")).toHaveTextContent("R$ 350,00");
  });
});

describe("CA-R87: voltar nas telas de tarefa", () => {
  it("de listas, nova lista volta para listas", async () => {
    const { repo, user } = await novoAmbiente();
    renderizar("/listas", repo);

    await user.click(await screen.findByTestId("listas-nova-lista"));
    expect(await screen.findByRole("heading", { name: "Nova lista" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /^voltar$/i }));

    expect(await screen.findByRole("heading", { name: "Listas" })).toBeInTheDocument();
  });

  it("detalhe aberto direto volta para listas", async () => {
    const { repo, user } = await novoAmbiente();
    const lista = await repo.criarLista({
      nome: "Feira",
      data: "2026-11-10",
      tipo: "esporadica",
      orcamentoCentavos: 1000,
      formaPagamento: "pix",
    });

    renderizar(`/listas/${lista.id}`, repo);
    await user.click(await screen.findByRole("link", { name: /^voltar$/i }));

    expect(await screen.findByRole("heading", { name: "Listas" })).toBeInTheDocument();
  });

  it("compra aberta pela lista de listas volta para listas", async () => {
    const { repo, user } = await novoAmbiente();
    await repo.criarLista({
      nome: "Feira",
      data: "2026-11-10",
      tipo: "esporadica",
      orcamentoCentavos: 1000,
      formaPagamento: "pix",
    });

    renderizar("/listas", repo);
    await user.click(await screen.findByRole("link", { name: /feira/i }));
    expect(await screen.findByText(/ainda cabe/i)).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /^voltar$/i }));

    expect(await screen.findByRole("heading", { name: "Listas" })).toBeInTheDocument();
  });
});
