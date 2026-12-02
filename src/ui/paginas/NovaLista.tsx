import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { paraCentavos } from "../../dominio/dinheiro";
import { useRepositorio } from "../Provedor";
import { formatarBRL, mascararDinheiro, mensagemDeErro } from "../formato";
import OrigemTetoCampo, { type OrigemTeto } from "../OrigemTeto";

function hoje(): string {
  return new Date().toLocaleDateString("sv-SE");
}

export default function NovaLista() {
  const repo = useRepositorio();
  const navegar = useNavigate();

  const [nome, setNome] = useState("");
  const [data, setData] = useState(hoje());
  const [origem, setOrigem] = useState<OrigemTeto>("lista");
  const [orcamento, setOrcamento] = useState("");
  const [erro, setErro] = useState("");
  const [saldoMes, setSaldoMes] = useState<number | null | undefined>(undefined);
  const [tetoMes, setTetoMes] = useState<number | null | undefined>(undefined);

  useEffect(() => {
    const mes = data.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(mes)) return;
    let ativo = true;
    setSaldoMes(undefined);
    setTetoMes(undefined);
    void Promise.all([repo.saldoDoMes(mes), repo.obterOrcamentoDoMes(mes)]).then(([saldo, teto]) => {
      if (!ativo) return;
      setSaldoMes(saldo);
      setTetoMes(teto);
    });
    return () => {
      ativo = false;
    };
  }, [data, repo]);

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");

    const centavos = origem === "mes" ? 0 : orcamento ? paraCentavos(orcamento) : 0;
    if (origem === "lista" && centavos <= 0) {
      setErro("orçamento deve ser maior que zero");
      return;
    }

    try {
      const lista = await repo.criarLista({
        nome,
        data,
        tipo: "mensal",
        orcamentoCentavos: centavos,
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
        <div className="campo">
          <div className="rotulo-campo">
            <label htmlFor="nova-nome">Nome da lista</label>
            <span className="obrigatorio">obrigatório</span>
          </div>
          <input
            id="nova-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={60}
            aria-required="true"
          />
        </div>

        <OrigemTetoCampo valor={origem} onChange={setOrigem} />

        {origem === "lista" ? (
          <div className="campo">
            <div className="rotulo-campo">
              <label htmlFor="nova-orcamento">Orçamento</label>
              <span className="obrigatorio">obrigatório</span>
            </div>
            <input
              id="nova-orcamento"
              inputMode="numeric"
              value={orcamento}
              onChange={(e) => setOrcamento(mascararDinheiro(e.target.value))}
              placeholder="quanto cabe"
              aria-required="true"
            />
          </div>
        ) : (
          <p className="saldo-linha">
            {tetoMes == null
              ? "Este mês não tem teto. A lista fica sem limite."
              : `Esta lista usa o teto do mês, ${formatarBRL(tetoMes)}.`}
          </p>
        )}

        <div className="campo">
          <div className="rotulo-campo">
            <label htmlFor="nova-data">Data</label>
            <span className="obrigatorio">obrigatório</span>
          </div>
          <input
            id="nova-data"
            type="date"
            data-testid="nova-lista-data"
            value={data}
            onChange={(e) => setData(e.target.value)}
            aria-required="true"
          />
        </div>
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
