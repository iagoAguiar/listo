import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { criarBanco } from "../../src/dados/db";
import { criarRepositorio, type Repositorio } from "../../src/dados/repositorio";
import App from "../../src/ui/App";
import { ProvedorRepositorio } from "../../src/ui/Provedor";

let contador = 0;

async function novoAmbiente(): Promise<{ repo: Repositorio; user: ReturnType<typeof userEvent.setup> }> {
  const db = criarBanco(`ui-origem-${contador++}`);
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

describe("CA-R81 / CA-R85: origem do teto na nova lista", () => {
  it("mostra as duas opções, para a lista marcada, e a palavra obrigatório", async () => {
    const { repo } = await novoAmbiente();
    renderizar("/listas/nova", repo);

    expect(await screen.findByRole("radio", { name: "Para a lista" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Do mês" })).not.toBeChecked();
    expect(screen.getByLabelText(/^orçamento$/i)).toBeVisible();
    expect(screen.getAllByText("obrigatório").length).toBeGreaterThanOrEqual(3);
  });

  it("para a lista sem número não grava", async () => {
    const { repo, user } = await novoAmbiente();
    renderizar("/listas/nova", repo);

    await user.type(await screen.findByLabelText(/nome da lista/i), "Feira");
    await user.click(screen.getByRole("button", { name: /salvar lista/i }));

    expect(await screen.findByText(/orçamento deve ser maior que zero/i)).toBeInTheDocument();
    expect(await repo.listarListas()).toHaveLength(0);
  });
});

describe("CA-R82: do mês grava zero", () => {
  it("salva sem número próprio", async () => {
    const { repo, user } = await novoAmbiente();
    renderizar("/listas/nova", repo);

    await user.click(await screen.findByRole("radio", { name: "Do mês" }));
    await user.type(screen.getByLabelText(/nome da lista/i), "Feira");
    await user.click(screen.getByRole("button", { name: /salvar lista/i }));

    await screen.findByRole("heading", { name: "Feira" });
    const [lista] = await repo.listarListas();
    expect(lista?.orcamento_centavos).toBe(0);
    expect(screen.queryByText(/orçamento deve ser maior que zero/i)).not.toBeInTheDocument();
  });
});

describe("CA-R83 / CA-R84: zero usa o teto do mês da data", () => {
  it("detalhe e compra usam o teto, não o saldo gasto", async () => {
    const { repo, user } = await novoAmbiente();
    await repo.definirOrcamentoDoMes("2026-11", 80000);
    const lista = await repo.criarLista({
      nome: "Feira",
      data: "2026-11-10",
      tipo: "esporadica",
      orcamentoCentavos: 0,
      formaPagamento: "pix",
    });

    renderizar(`/listas/${lista.id}`, repo);

    expect(await screen.findByText(/orçamento do mês/i)).toBeInTheDocument();
    expect(screen.getByTestId("orcamento")).toHaveTextContent("R$ 800,00");

    await user.click(screen.getByRole("link", { name: /iniciar compra/i }));
    expect(await screen.findByText(/ainda cabe/i)).toBeInTheDocument();
    expect(screen.getByTestId("orcamento")).toHaveTextContent("R$ 800,00");
  });

  it("mês sem teto não vira estouro", async () => {
    const { repo } = await novoAmbiente();
    const lista = await repo.criarLista({
      nome: "Feira",
      data: "2026-12-02",
      tipo: "esporadica",
      orcamentoCentavos: 0,
      formaPagamento: "pix",
    });

    renderizar(`/listas/${lista.id}`, repo);

    expect(await screen.findByTestId("orcamento")).toHaveTextContent(/sem limite/i);
    expect(screen.getByTestId("orcamento")).not.toHaveTextContent("R$ 0,00");
    expect(screen.queryByText(/acima do orçamento/i)).not.toBeInTheDocument();
  });

  it("trocar a data troca o teto usado", async () => {
    const { repo, user } = await novoAmbiente();
    await repo.definirOrcamentoDoMes("2026-11", 80000);
    await repo.definirOrcamentoDoMes("2026-12", 20000);
    const lista = await repo.criarLista({
      nome: "Feira",
      data: "2026-11-10",
      tipo: "esporadica",
      orcamentoCentavos: 0,
      formaPagamento: "pix",
    });

    renderizar(`/listas/${lista.id}/editar`, repo);
    const data = await screen.findByLabelText(/data/i);
    fireEvent.change(data, { target: { value: "2026-12-02" } });
    await user.click(screen.getByRole("button", { name: /salvar alterações/i }));

    await waitFor(async () => {
      expect((await repo.obterLista(lista.id))?.data).toBe("2026-12-02");
    });
    expect(await screen.findByTestId("orcamento")).toHaveTextContent("R$ 200,00");
  });
});
