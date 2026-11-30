import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { criarBanco, type BancoListo } from "../../src/dados/db";
import { criarRepositorio, type Repositorio } from "../../src/dados/repositorio";

let contador = 0;

async function cenario(): Promise<{ db: BancoListo; repo: Repositorio }> {
  const db = criarBanco(`listo-mes-${contador++}`);
  await db.open();
  return { db, repo: criarRepositorio(db) };
}

const listaBase = {
  nome: "Feira",
  data: "2026-11-10",
  tipo: "esporadica" as const,
  orcamentoCentavos: 8000,
  formaPagamento: "pix" as const,
};

describe("CA-R66: orçamento do mês", () => {
  it("grava um teto e apaga com vazio ou zero", async () => {
    const { db, repo } = await cenario();

    await repo.definirOrcamentoDoMes("2026-11", 80000);
    expect(await repo.obterOrcamentoDoMes("2026-11")).toBe(80000);

    await repo.definirOrcamentoDoMes("2026-11", null);
    expect(await repo.obterOrcamentoDoMes("2026-11")).toBeNull();

    await repo.definirOrcamentoDoMes("2026-11", 0);
    expect(await repo.obterOrcamentoDoMes("2026-11")).toBeNull();
    db.close();
  });
});

describe("CA-R68 / CA-R69: gasto pela data da lista", () => {
  it("soma só listas concluídas do mês da data, não da conclusão", async () => {
    const { db, repo } = await cenario();
    await repo.definirOrcamentoDoMes("2026-11", 80000);

    const novembro = await repo.criarLista({ ...listaBase, data: "2026-11-10" });
    await repo.adicionarItem(novembro.id, {
      nome: "Arroz",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 19000,
    });
    await repo.concluirLista(novembro.id, { dataConclusao: "2026-12-02" });

    const dezembro = await repo.criarLista({ ...listaBase, nome: "Dezembro", data: "2026-12-02" });
    await repo.adicionarItem(dezembro.id, {
      nome: "Feijão",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 4000,
    });
    await repo.concluirLista(dezembro.id, { dataConclusao: "2026-12-02" });

    const aberta = await repo.criarLista({ ...listaBase, nome: "Aberta", data: "2026-11-20" });
    await repo.adicionarItem(aberta.id, {
      nome: "Açúcar",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 5000,
    });

    expect(await repo.gastoDoMes("2026-11")).toBe(19000);
    expect(await repo.saldoDoMes("2026-11")).toBe(61000);
    expect(await repo.saldoDoMes("2026-12")).toBeNull();
    db.close();
  });
});

describe("CA-R70 / CA-R71: saldo recalculado", () => {
  it("muda com o teto novo e devolve o valor quando a lista é apagada", async () => {
    const { db, repo } = await cenario();
    const lista = await repo.criarLista(listaBase);
    await repo.adicionarItem(lista.id, {
      nome: "Arroz",
      quantidadeMilesimos: 1000,
      precoUnitarioCentavos: 19000,
    });
    await repo.concluirLista(lista.id);

    await repo.definirOrcamentoDoMes("2026-11", 80000);
    expect(await repo.saldoDoMes("2026-11")).toBe(61000);

    await repo.definirOrcamentoDoMes("2026-11", 15000);
    expect(await repo.saldoDoMes("2026-11")).toBe(-4000);

    await repo.excluirLista(lista.id);
    expect(await repo.gastoDoMes("2026-11")).toBe(0);
    expect(await repo.saldoDoMes("2026-11")).toBe(15000);
    db.close();
  });
});

describe("CA-R75: backup do mês", () => {
  it("exporta e importa o teto, e um backup antigo deixa o mês sem limite", async () => {
    const origem = await cenario();
    await origem.repo.definirOrcamentoDoMes("2026-11", 80000);
    const bruto = await origem.repo.exportarBackup();
    const json = JSON.parse(bruto) as { versao: number; orcamentos_mes?: unknown[] };

    expect(json.versao).toBe(1);
    expect(json.orcamentos_mes).toEqual([
      expect.objectContaining({ mes: "2026-11", orcamento_centavos: 80000 }),
    ]);

    const destino = await cenario();
    await destino.repo.importarBackup(bruto);
    expect(await destino.repo.obterOrcamentoDoMes("2026-11")).toBe(80000);

    const antigo = JSON.stringify({ versao: 1, listas: [], itens: [], produtos: [] });
    const semTeto = await cenario();
    await semTeto.repo.importarBackup(antigo);
    expect(await semTeto.repo.obterOrcamentoDoMes("2026-11")).toBeNull();

    origem.db.close();
    destino.db.close();
    semTeto.db.close();
  });
});
