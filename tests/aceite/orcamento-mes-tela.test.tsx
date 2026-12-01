import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { criarBanco } from "../../src/dados/db";
import { criarRepositorio, type Repositorio } from "../../src/dados/repositorio";
import App from "../../src/ui/App";
import { ProvedorRepositorio } from "../../src/ui/Provedor";

let contador = 0;

async function novoAmbiente(): Promise<{ repo: Repositorio; user: ReturnType<typeof userEvent.setup> }> {
  const db = criarBanco(`ui-mes-${contador++}`);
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

const listaBase = {
  nome: "Feira",
  data: "2026-11-10",
  tipo: "esporadica" as const,
  orcamentoCentavos: 8000,
  formaPagamento: "pix" as const,
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 10, 15, 12, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("CA-R67 / CA-R68: cartão do mês", () => {
  it("abre em novembro e a seta mostra o orçamento de dezembro", async () => {
    const { repo, user } = await novoAmbiente();
    await repo.definirOrcamentoDoMes("2026-11", 80000);
    await repo.definirOrcamentoDoMes("2026-12", 10000);
    const lista = await repo.criarLista(listaBase);
    await repo.adicionarItem(lista.id, {
      nome: "Arroz",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 19000,
    });
    await repo.concluirLista(lista.id, { dataConclusao: "2026-12-02" });

    renderizar("/", repo);

    expect(await screen.findByTestId("inicio-mes-rotulo")).toHaveTextContent(/novembro/i);
    expect(screen.getByTestId("inicio-orcamento")).toHaveValue("800,00");
    expect(screen.getByTestId("total-do-mes")).toHaveTextContent("R$ 190,00");
    expect(screen.getByTestId("inicio-saldo")).toHaveTextContent("R$ 610,00");

    await user.click(screen.getByTestId("inicio-mes-seguinte"));

    expect(await screen.findByTestId("inicio-mes-rotulo")).toHaveTextContent(/dezembro/i);
    expect(screen.getByTestId("inicio-orcamento")).toHaveValue("100,00");
    expect(screen.queryByText("R$ 610,00")).not.toBeInTheDocument();
  });

  it("mês sem número mostra sem limite e não mostra saldo", async () => {
    const { repo } = await novoAmbiente();
    renderizar("/", repo);

    expect(await screen.findByTestId("inicio-sem-limite")).toHaveTextContent(/sem limite/i);
    expect(screen.queryByTestId("inicio-saldo")).not.toBeInTheDocument();
  });
});

describe("CA-R72: saldo na nova lista", () => {
  it("mostra o saldo do mês da data e criar não reduz o mês", async () => {
    const { repo, user } = await novoAmbiente();
    await repo.definirOrcamentoDoMes("2026-11", 80000);
    const concluida = await repo.criarLista(listaBase);
    await repo.adicionarItem(concluida.id, {
      nome: "Arroz",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 19000,
    });
    await repo.concluirLista(concluida.id);

    renderizar("/listas/nova", repo);

    await waitFor(() =>
      expect(screen.getByTestId("nova-lista-saldo-mes")).toHaveTextContent("R$ 610,00"),
    );

    const data = screen.getByTestId("nova-lista-data");
    fireEvent.change(data, { target: { value: "2026-12-02" } });

    await waitFor(() =>
      expect(screen.getByTestId("nova-lista-saldo-mes")).toHaveTextContent(/sem limite/i),
    );

    await user.type(screen.getByLabelText(/nome da lista/i), "Natal");
    await user.type(screen.getByLabelText(/^orçamento$/i), "80,00");
    await user.click(screen.getByRole("button", { name: /salvar lista/i }));

    await screen.findByRole("heading", { name: "Natal" });
    expect(await repo.saldoDoMes("2026-11")).toBe(61000);
  });
});

describe("CA-R74: aviso na finalização", () => {
  it("avisa o estouro e não trava o confirmar", async () => {
    const { repo, user } = await novoAmbiente();
    await repo.definirOrcamentoDoMes("2026-11", 1000);
    const lista = await repo.criarLista({ ...listaBase, orcamentoCentavos: 8000 });
    await repo.adicionarItem(lista.id, {
      nome: "Arroz",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 3000,
    });

    renderizar(`/listas/${lista.id}/finalizar`, repo);

    expect(await screen.findByTestId("finalizar-aviso-mes")).toHaveTextContent(/R\$ 20,00 negativo/i);
    expect(screen.getByTestId("finalizar-confirmar")).toBeEnabled();

    await user.click(screen.getByTestId("finalizar-confirmar"));
    await waitFor(async () => expect((await repo.obterLista(lista.id))?.status).toBe("concluida"));
    expect(await repo.saldoDoMes("2026-11")).toBe(-2000);
  });

  it("mês sem teto não mostra aviso", async () => {
    const { repo } = await novoAmbiente();
    const lista = await repo.criarLista(listaBase);
    await repo.adicionarItem(lista.id, {
      nome: "Arroz",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 3000,
    });

    renderizar(`/listas/${lista.id}/finalizar`, repo);

    expect((await screen.findByTestId("valor-final")).textContent).toContain("R$ 30,00");
    expect(screen.queryByTestId("finalizar-aviso-mes")).not.toBeInTheDocument();
  });
});

describe("CA-R73: corredor sem número do mês", () => {
  it("a modal mostra o ainda cabe da lista e não o saldo do mês", async () => {
    const { repo, user } = await novoAmbiente();
    await repo.definirOrcamentoDoMes("2026-11", 80000);
    const lista = await repo.criarLista({ ...listaBase, orcamentoCentavos: 8000 });

    renderizar(`/listas/${lista.id}/compra`, repo);
    await user.click(await screen.findByRole("button", { name: "Adicionar" }));

    expect(screen.getAllByText(/ainda cabe/i).length).toBeGreaterThan(0);
    expect(screen.queryByTestId("inicio-saldo")).not.toBeInTheDocument();
    expect(screen.queryByText(/saldo de novembro/i)).not.toBeInTheDocument();
  });
});
