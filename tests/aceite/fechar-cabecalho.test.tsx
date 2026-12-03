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
  const db = criarBanco(`ui-fechar-${contador++}`);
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

describe("CA-R88 / CA-R89 / CA-R90: fechar no cabeçalho com o total da lista", () => {
  it("mostra o total, não conclui no primeiro toque e grava a soma de todos os itens", async () => {
    const { repo, user } = await novoAmbiente();
    const lista = await repo.criarLista({
      nome: "Feira",
      data: "2026-12-02",
      tipo: "esporadica",
      orcamentoCentavos: 20000,
      formaPagamento: "pix",
    });
    const arroz = await repo.adicionarItem(lista.id, {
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
    await repo.marcarAdquirido(arroz.id, true);

    renderizar(`/listas/${lista.id}/compra`, repo);

    expect(await screen.findByTestId("total-da-lista")).toHaveTextContent("R$ 71,70");
    expect(screen.queryByRole("link", { name: /finalizar/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Finalizar" })).toHaveClass("fechar-lista");

    await user.click(screen.getByRole("button", { name: "Finalizar" }));
    expect((await repo.obterLista(lista.id))?.status).toBe("comprando");
    expect(screen.getByRole("heading", { name: "Finalizar?" })).toBeInTheDocument();
    expect(screen.getByTestId("total-da-lista")).toHaveTextContent("R$ 71,70");

    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect((await repo.obterLista(lista.id))?.status).toBe("comprando");
    expect(screen.getByRole("heading", { name: "Feira" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Finalizar" }));
    await user.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(async () => expect((await repo.obterLista(lista.id))?.status).toBe("concluida"));
    expect((await repo.obterLista(lista.id))?.valor_final_centavos).toBe(7170);
  });
});
