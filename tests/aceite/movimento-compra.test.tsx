import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { criarBanco } from "../../src/dados/db";
import { criarRepositorio, type Repositorio } from "../../src/dados/repositorio";
import App from "../../src/ui/App";
import { ProvedorRepositorio } from "../../src/ui/Provedor";

let contador = 0;

async function novoAmbiente(): Promise<{ repo: Repositorio; user: ReturnType<typeof userEvent.setup> }> {
  const db = criarBanco(`ui-movimento-${contador++}`);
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
  vi.setSystemTime(new Date(2026, 11, 2, 12, 0, 0));
});

describe("CA-R91: item marcado desce", () => {
  it("manda a linha marcada para o fim, com a classe do movimento", async () => {
    const { repo, user } = await novoAmbiente();
    const lista = await repo.criarLista({
      nome: "Feira",
      data: "2026-12-02",
      tipo: "esporadica",
      orcamentoCentavos: 20000,
      formaPagamento: "pix",
    });
    await repo.adicionarItem(lista.id, {
      nome: "Arroz",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 6280,
    });
    await repo.adicionarItem(lista.id, {
      nome: "Banana",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 890,
    });
    await repo.iniciarCompra(lista.id);

    renderizar(`/listas/${lista.id}/compra`, repo);

    await user.click(await screen.findByRole("checkbox", { name: /arroz/i }));

    await waitFor(() => {
      const linhas = screen.getAllByRole("listitem");
      expect(linhas.at(-1)).toHaveTextContent("Arroz");
      expect(linhas.at(-1)).toHaveClass("linha-flip");
    });
    expect(screen.getByTestId("no-carrinho")).toHaveTextContent("R$ 62,80");
  });
});
