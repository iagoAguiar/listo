import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import type { ListaRegistro } from "../../dados/db";
import { paraCentavos } from "../../dominio/dinheiro";
import { useRepositorio } from "../Provedor";
import { formatarBRL, mascararDinheiro } from "../formato";

function mesAtual(): string {
  return new Date().toLocaleDateString("sv-SE").slice(0, 7);
}

function deslocarMes(mes: string, delta: number): string {
  const [ano = 0, numero = 1] = mes.split("-").map(Number);
  const data = new Date(ano, numero - 1 + delta, 1);
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${dois(data.getMonth() + 1)}`;
}

function rotuloMes(mes: string): string {
  const [ano = 0, numero = 1] = mes.split("-").map(Number);
  const texto = new Date(ano, numero - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  return texto.charAt(0).toLocaleUpperCase("pt-BR") + texto.slice(1);
}

function Traco() {
  const reduz = useReducedMotion();
  return (
    <svg className="soma-traco" viewBox="0 0 220 8" aria-hidden="true">
      <motion.path
        d="M2 5 C 40 2, 80 7, 120 4 S 180 2, 218 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={reduz ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

export default function Inicio() {
  const repo = useRepositorio();
  const [mes, setMes] = useState(mesAtual);
  const [campo, setCampo] = useState("");
  const [gasto, setGasto] = useState(0);
  const [saldo, setSaldo] = useState<number | null>(null);
  const [recentes, setRecentes] = useState<ListaRegistro[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    let ativo = true;

    void (async () => {
      const [teto, soma, sobra, ultimas] = await Promise.all([
        repo.obterOrcamentoDoMes(mes),
        repo.gastoDoMes(mes),
        repo.saldoDoMes(mes),
        repo.ultimasConcluidas(5),
      ]);
      if (!ativo) return;
      setCampo(teto == null ? "" : mascararDinheiro(String(teto)));
      setGasto(soma);
      setSaldo(sobra);
      setRecentes(ultimas);
      setCarregado(true);
    })();

    return () => {
      ativo = false;
    };
  }, [mes, repo]);

  async function gravarOrcamento() {
    const centavos = campo.trim() ? paraCentavos(campo) : 0;
    await repo.definirOrcamentoDoMes(mes, centavos > 0 ? centavos : null);
    setSaldo(await repo.saldoDoMes(mes));
    setGasto(await repo.gastoDoMes(mes));
    const teto = await repo.obterOrcamentoDoMes(mes);
    setCampo(teto == null ? "" : mascararDinheiro(String(teto)));
  }

  return (
    <main className="tela com-polegar">
      <header className="cabecalho">
        <h1>ListO</h1>
      </header>

      {!carregado ? (
        <p>Carregando…</p>
      ) : (
        <>
          <div className="mes-nav">
            <button
              type="button"
              data-testid="inicio-mes-anterior"
              aria-label="Mês anterior"
              onClick={() => setMes(deslocarMes(mes, -1))}
            >
              ‹
            </button>
            <strong data-testid="inicio-mes-rotulo">{rotuloMes(mes)}</strong>
            <button
              type="button"
              data-testid="inicio-mes-seguinte"
              aria-label="Mês seguinte"
              onClick={() => setMes(deslocarMes(mes, 1))}
            >
              ›
            </button>
          </div>

          <div className="linha-teto">
            <label htmlFor="inicio-orcamento">Teto do mês</label>
            <input
              id="inicio-orcamento"
              data-testid="inicio-orcamento"
              inputMode="numeric"
              placeholder="Definir"
              value={campo}
              onChange={(evento) => setCampo(mascararDinheiro(evento.target.value))}
              onBlur={() => void gravarOrcamento()}
            />
          </div>

          <div className="soma">
            {saldo == null ? (
              <strong className="dinheiro-grande" data-testid="inicio-sem-limite">
                sem limite
              </strong>
            ) : (
              <strong
                className={saldo < 0 ? "dinheiro-grande estourou" : "dinheiro-grande"}
                data-testid="inicio-saldo"
              >
                {formatarBRL(saldo)}
              </strong>
            )}
            <Traco />
          </div>
            <p className="frase-gasto">
              Gasto{" "}
              <strong data-testid="total-do-mes">
                <span data-testid="inicio-gasto">{formatarBRL(gasto)}</span>
              </strong>
            </p>

          <section>
            <h2>Últimas compras</h2>
            {recentes.length === 0 ? (
              <p className="vazio">
                Nenhuma compra concluída ainda. <Link to="/listas/nova">Criar primeira lista</Link>
              </p>
            ) : (
              <ul className="lista-limpa">
                {recentes.map((lista) => (
                  <li key={lista.id} data-testid="compra-recente" className="cartao compra-recente">
                    <span className="nome">{lista.nome}</span>
                    <span className="data">{lista.data_conclusao}</span>
                    <strong className="valor">{formatarBRL(lista.valor_final_centavos ?? 0)}</strong>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
      <Link className="botao acao-polegar" data-testid="inicio-nova-lista" to="/listas/nova">
        Nova lista
      </Link>
    </main>
  );
}
