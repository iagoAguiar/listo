import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { paraCentavos } from "../../dominio/dinheiro";
import { useRepositorio } from "../Provedor";
import { formatarBRL, mascararDinheiro, mensagemDeErro } from "../formato";

function hoje(): string {
  return new Date().toLocaleDateString("sv-SE");
}

export default function NovaLista() {
  const repo = useRepositorio();
  const navegar = useNavigate();

  const [nome, setNome] = useState("");
  const [data, setData] = useState(hoje());
  const [orcamento, setOrcamento] = useState("");
  const [erro, setErro] = useState("");
  const [saldoMes, setSaldoMes] = useState<number | null | undefined>(undefined);

  useEffect(() => {
    const mes = data.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(mes)) return;
    let ativo = true;
    setSaldoMes(undefined);
    void repo.saldoDoMes(mes).then((valor) => {
      if (ativo) setSaldoMes(valor);
    });
    return () => {
      ativo = false;
    };
  }, [data, repo]);

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");

    try {
      const lista = await repo.criarLista({
        nome,
        data,
        tipo: "mensal",
        orcamentoCentavos: orcamento ? paraCentavos(orcamento) : 0,
        mercado: "",
        formaPagamento: "pix",
      });
      navegar(`/listas/${lista.id}/compra`);
    } catch (problema) {
      setErro(mensagemDeErro(problema).replace(/^lista inválida: /, ""));
    }
  }

  return (
    <main className="tela tarefa">
      <header className="cabecalho">
        <h1>Nova lista</h1>
        <nav className="acoes">
          <Link to="/">Cancelar</Link>
        </nav>
      </header>

      <form className="formulario" onSubmit={salvar}>
        <label>
          Nome da lista
          <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} />
        </label>

        <label>
          Orçamento
          <input
            inputMode="numeric"
            value={orcamento}
            onChange={(e) => setOrcamento(mascararDinheiro(e.target.value))}
            placeholder="quanto cabe"
          />
        </label>

        <label>
          Data
          <input
            type="date"
            data-testid="nova-lista-data"
            value={data}
            onChange={(e) => setData(e.target.value)}
          />
        </label>
        <p className="saldo-linha" data-testid="nova-lista-saldo-mes">
          {saldoMes === undefined
            ? "…"
            : saldoMes == null
              ? "Este mês está sem limite."
              : `Ainda cabe ${formatarBRL(saldoMes)} neste mês.`}
        </p>

        {erro ? (
          <p role="alert" className="erro">
            {erro}
          </p>
        ) : null}

        <button type="submit" className="primario">Salvar lista</button>
      </form>
    </main>
  );
}
