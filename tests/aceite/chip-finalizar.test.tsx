import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/ui/estilos.css", "utf8");
const regra = css.match(/\.fechar-lista\s*\{[^}]*\}/)?.[0] ?? "";

describe("CA-R95: o Finalizar do cabeçalho é um chip", () => {
  it("dá ao botão fundo de tinta, texto de papel, 44px e canto de 2px", () => {
    expect(regra).toMatch(/background:\s*var\(--texto\)/);
    expect(regra).toMatch(/color:\s*var\(--fundo\)/);
    expect(regra).toMatch(/min-height:\s*44px/);
    expect(regra).toMatch(/border-radius:\s*2px/);
    expect(regra).not.toMatch(/background:\s*none/);
  });
});
