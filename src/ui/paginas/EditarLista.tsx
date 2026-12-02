import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { ListaRegistro } from "../../dados/db";
import { formatarBRL, paraCentavos } from "../../dominio/dinheiro";
import { useRepositorio } from "../Provedor";
import { mascararDinheiro, mensagemDeErro } from "../formato";
import OrigemTetoCampo, { type OrigemTeto } from "../OrigemTeto";

export default function EditarLista() {
  const { id = "" } = useParams();
  const repo = useRepositorio();
  const navegar = useNavigate();

  const [lista, setLista] = useState<ListaRegistro | null>(null);
  const [nome, setNome] = useState("");
  const [data, setData] = useState("");
  const [origem, setOrigem] = useState<OrigemTeto>("lista");
  const [orcamento, setOrcamento] = useState("");
  const [tetoMes, setTetoMes] = useState<number | null | undefined>(undefined);
  const [erro, setErro] = useState("");

  useEffect(() => {
    void (async () => {
      const registro = await repo.obterLista(id);
      if (!registro) return;
      setLista(registro);
      setNome(registro.nome);
      setData(registro.data);
      setOrigem(registro.orcamento_centavos > 0 ? "lista" : "mes");
      setOrcamento(
        registro.orcamento_centavos > 0 ? mascararDinheiro(String(registro.orcamento_centavos)) : "",
      );
    })();
  }, [id, repo]);

  useEffect(() => {
    const mes = data.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(mes)) return;
    let ativo = true;
    setTetoMes(undefined);
    void repo.obterOrcamentoDoMes(mes).then((teto) => {
      if (ativo) setTetoMes(teto);
    });
    return () => {
      ativo = false;
    };
  }, [data, repo]);

  if (!lista) return <main className="tela">Carregando…</main>;

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");
    const centavos = origem === "mes" ? 0 : orcamento ? paraCentavos(orcamento) : 0;
    if (origem === "lista" && centavos <= 0) {
      setErro("orçamento deve ser maior que zero");
      return;
    }
    try {
      await repo.editarLista(id, {
        nome,
        data,
        orcamentoCentavos: centavos,
      });
      navegar(`/listas/${id}`);
    } catch (problema) {
      setErro(mensagemDeErro(problema).replace(/^lista inválida: /, ""));
    }
  }

  return (
    <main className="tela tarefa">
      <header className="cabecalho">
        <h1>Editar lista</h1>
        <nav className="acoes">
          <Link to={`/listas/${id}`}>Cancelar</Link>
        </nav>
      </header>

      <form className="formulario" onSubmit={salvar}>
        <div className="campo">
          <div className="rotulo-campo">
            <label htmlFor="editar-nome">Nome da lista</label>
            <span className="obrigatorio">obrigatório</span>
          </div>
          <input
            id="editar-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={60}
            aria-required="true"
          />
        </div>
        <div className="campo">
          <div className="rotulo-campo">
            <label htmlFor="editar-data">Data</label>
            <span className="obrigatorio">obrigatório</span>
          </div>
          <input
            id="editar-data"
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            aria-required="true"
          />
        </div>
        <OrigemTetoCampo valor={origem} onChange={setOrigem} />
        {origem === "lista" ? (
          <div className="campo">
            <div className="rotulo-campo">
              <label htmlFor="editar-orcamento">Orçamento</label>
              <span className="obrigatorio">obrigatório</span>
            </div>
            <input
              id="editar-orcamento"
              inputMode="numeric"
              value={orcamento}
              onChange={(e) => setOrcamento(mascararDinheiro(e.target.value))}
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
        {erro ? (
          <p role="alert" className="erro">
            {erro}
          </p>
        ) : null}
        <button type="submit" className="primario">Salvar alterações</button>
      </form>
    </main>
  );
}
