export type OrigemTeto = "lista" | "mes";

export default function OrigemTetoCampo({
  valor,
  onChange,
}: {
  valor: OrigemTeto;
  onChange: (origem: OrigemTeto) => void;
}) {
  return (
    <fieldset className="origem-teto">
      <legend>Criar um orçamento para a lista ou usar o orçamento do mês</legend>
      <label>
        <input
          type="radio"
          name="origem-teto"
          checked={valor === "lista"}
          onChange={() => onChange("lista")}
        />
        Para a lista
      </label>
      <label>
        <input
          type="radio"
          name="origem-teto"
          checked={valor === "mes"}
          onChange={() => onChange("mes")}
        />
        Do mês
      </label>
    </fieldset>
  );
}
