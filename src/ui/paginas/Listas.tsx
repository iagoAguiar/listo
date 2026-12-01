import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useRepositorio } from "../Provedor";
import { formatarBRL } from "../formato";

interface ListaComTotal {
  id: string;
  nome: string;
  data: string;
  status: string;
  valor_final_centavos: number | null;
  totalEstimadoCentavos: number;
}

const rotuloStatus: Record<string, string> = {
  planejamento: "Planejando",
  comprando: "Comprando",
  concluida: "Concluída",
};

export default function Listas() {
  const repo = useRepositorio();
  const [listas, setListas] = useState<ListaComTotal[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    let ativo = true;
    void (async () => {
      const dados = await repo.listarListasComTotais();
      if (!ativo) return;
      setListas(dados);
      setCarregado(true);
    })();
    return () => {
      ativo = false;
    };
  }, [repo]);

  return (
    <main className="tela com-polegar">
      <header className="cabecalho">
        <h1>Listas</h1>
      </header>

      {!carregado ? (
        <p>Carregando…</p>
      ) : listas.length === 0 ? (
        <p className="vazio">Nenhuma lista criada ainda. A primeira começa em Nova lista.</p>
      ) : (
        <ul className="lista-limpa">
          {listas.map((lista) => {
            const valor =
              lista.status === "concluida"
                ? (lista.valor_final_centavos ?? 0)
                : lista.totalEstimadoCentavos;
            return (
              <li key={lista.id} data-testid="card-lista">
                <Link
                  to={lista.status === "concluida" ? `/listas/${lista.id}` : `/listas/${lista.id}/compra`}
                  className="cartao cartao-link"
                >
                  <span>
                    <span className="nome">{lista.nome}</span>
                    <span className="data">{lista.data}</span>
                  </span>
                  <span className="bloco-direita">
                    <span className={`etiqueta ${lista.status}`}>{rotuloStatus[lista.status] ?? lista.status}</span>
                    <strong className="valor">{formatarBRL(valor)}</strong>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <Link className="botao acao-polegar" data-testid="listas-nova-lista" to="/listas/nova">
        Nova lista
      </Link>
    </main>
  );
}
