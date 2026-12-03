import { useEffect, useRef, useState, type FormEvent } from "react";
import { useReducedMotion } from "motion/react";
import { useNavigate, useParams } from "react-router-dom";
import type { ItemRegistro, ListaRegistro } from "../../dados/db";
import type { SugestaoProduto } from "../../dados/repositorio";
import { formatarBRL, paraCentavos, paraMilesimos, parcialCentavos } from "../../dominio/dinheiro";
import { tetoEfetivo, totalCarrinhoCentavos, totalEstimadoCentavos } from "../../dominio/lista";
import { useRepositorio } from "../Provedor";
import { formatarQuantidade, mascararDinheiro, mensagemDeErro, slug } from "../formato";
import Voltar from "../Voltar";

function ValorContado({ centavos, anima }: { centavos: number; anima: boolean }) {
  const mostrado = useRef(centavos);
  const [texto, setTexto] = useState(formatarBRL(centavos));
  const [visto, setVisto] = useState(centavos);

  if (!anima && visto !== centavos) {
    mostrado.current = centavos;
    setVisto(centavos);
    setTexto(formatarBRL(centavos));
  }

  useEffect(() => {
    if (!anima) return;
    const de = mostrado.current;
    if (de === centavos) return;
    const inicio = performance.now();
    let quadro = 0;
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - inicio) / 320);
      const valor = Math.round(de + (centavos - de) * (1 - (1 - t) ** 2));
      mostrado.current = valor;
      setTexto(formatarBRL(valor));
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [anima, centavos]);

  return texto;
}

export default function ModoCompra() {
  const { id = "" } = useParams();
  const repo = useRepositorio();
  const navigate = useNavigate();

  const campoNome = useRef<HTMLInputElement>(null);
  const campoQtd = useRef<HTMLInputElement>(null);
  const campoPreco = useRef<HTMLInputElement>(null);
  const iniciou = useRef(false);

  const [lista, setLista] = useState<ListaRegistro | null>(null);
  const [tetoMes, setTetoMes] = useState<number | null>(null);
  const [itens, setItens] = useState<ItemRegistro[]>([]);
  const [erro, setErro] = useState("");
  const [sugestoes, setSugestoes] = useState<SugestaoProduto[]>([]);
  const [chips, setChips] = useState<SugestaoProduto[]>([]);

  const [novoNome, setNovoNome] = useState("");
  const [novoPreco, setNovoPreco] = useState("");
  const [novaQuantidade, setNovaQuantidade] = useState("1");
  const [folhaAberta, setFolhaAberta] = useState(false);
  const [fechando, setFechando] = useState(false);
  const [saldoMes, setSaldoMes] = useState<number | null>(null);
  const [saindo, setSaindo] = useState(false);
  const [ajustandoId, setAjustandoId] = useState<string | null>(null);
  const [removido, setRemovido] = useState<ItemRegistro | null>(null);
  const [podeConfirmar, setPodeConfirmar] = useState(false);
  const antesDoFlip = useRef<Map<string, number> | null>(null);
  const reduz = useReducedMotion();
  const anima = !reduz && import.meta.env.MODE !== "test";
  if (!fechando && podeConfirmar) setPodeConfirmar(false);
  if (!anima && fechando && !podeConfirmar) setPodeConfirmar(true);

  async function recarregar() {
    const [registro, listaDeItens] = await Promise.all([repo.obterLista(id), repo.listarItens(id)]);
    const sobra = registro && registro.orcamento_centavos <= 0
      ? await repo.saldoDoMes(registro.data.slice(0, 7))
      : null;
    setTetoMes(sobra);
    setLista(registro ?? null);
    setItens(listaDeItens);
  }

  useEffect(() => {
    void recarregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, repo]);

  useEffect(() => {
    if (!removido) return undefined;
    const relogio = setTimeout(() => setRemovido(null), 8000);
    return () => clearTimeout(relogio);
  }, [removido]);

  useEffect(() => {
    if (!lista || lista.status !== "planejamento" || iniciou.current) return;
    iniciou.current = true;
    void repo.iniciarCompra(id).then(() => recarregar());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lista, id, repo]);

  useEffect(() => {
    let ativo = true;
    const texto = novoNome.trim();
    if (texto.length < 2) {
      setSugestoes([]);
      return undefined;
    }
    void (async () => {
      const achados = await repo.sugerirProdutos(texto);
      if (ativo) setSugestoes(achados.slice(0, 3));
    })();
    return () => {
      ativo = false;
    };
  }, [novoNome, repo]);

  useEffect(() => {
    if (folhaAberta) campoNome.current?.focus();
  }, [folhaAberta]);

  useEffect(() => {
    const antes = antesDoFlip.current;
    if (!antes) return;
    const quadro = requestAnimationFrame(() => {
      if (antesDoFlip.current !== antes) return;
      antesDoFlip.current = null;
      for (const el of document.querySelectorAll<HTMLElement>(".linha-flip")) {
        const topo = antes.get(el.dataset.testid ?? "");
        if (topo === undefined) continue;
        const dy = topo - el.getBoundingClientRect().top;
        if (Math.abs(dy) < 1) continue;
        el.animate(
          [{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }],
          { duration: 380, easing: "cubic-bezier(0.42, 0, 0.58, 1)" },
        );
      }
    });
    return () => cancelAnimationFrame(quadro);
  }, [itens]);

  useEffect(() => {
    if (!fechando) return;
    if (!anima) {
      setPodeConfirmar(true);
      return;
    }
    const espera = window.setTimeout(() => setPodeConfirmar(true), 500);
    return () => window.clearTimeout(espera);
  }, [anima, fechando]);

  useEffect(() => {
    if (!folhaAberta) return undefined;
    let ativo = true;
    void repo.listarProdutos().then((produtos) => {
      if (!ativo) return;
      const naLista = new Set(itens.map((item) => item.nome.toLowerCase()));
      setChips(
        produtos
          .filter((produto) => !naLista.has(produto.nome.toLowerCase()))
          .slice(0, 4)
          .map((produto) => ({
            nome: produto.nome,
            precoSugeridoCentavos: produto.ultimo_preco_centavos || produto.preco_padrao_centavos,
          })),
      );
    });
    return () => {
      ativo = false;
    };
  }, [folhaAberta, itens, repo]);

  if (!lista) return <main className="tela">Carregando…</main>;

  const ordenados = [...itens].sort(
    (a, b) => Number(a.adquirido) - Number(b.adquirido) || a.ordem - b.ordem,
  );

  const dominio = itens.map((item) => ({
    nome: item.nome,
    quantidadeMilesimos: item.quantidade_milesimos,
    precoUnitarioCentavos: item.preco_unitario_centavos,
    adquirido: item.adquirido,
  }));
  const totalEstimado = totalEstimadoCentavos(dominio);
  const noCarrinho = totalCarrinhoCentavos(dominio);

  async function alternar(item: ItemRegistro) {
    if (anima) {
      antesDoFlip.current = new Map(
        [...document.querySelectorAll<HTMLElement>(".linha-flip")].map((el) => [
          el.dataset.testid ?? "",
          el.getBoundingClientRect().top,
        ]),
      );
    }
    await repo.marcarAdquirido(item.id, !item.adquirido);
    await recarregar();
  }

  async function finalizarEdicao(item: ItemRegistro, quantidade: string, preco: string) {
    try {
      const quantidadeMilesimos = paraMilesimos(quantidade || "1");
      const precoUnitarioCentavos = preco ? paraCentavos(preco) : 0;
      if (
        quantidadeMilesimos !== item.quantidade_milesimos ||
        precoUnitarioCentavos !== item.preco_unitario_centavos
      ) {
        await repo.editarItem(item.id, { quantidadeMilesimos, precoUnitarioCentavos });
      }
      setErro("");
      setAjustandoId(null);
      await recarregar();
    } catch (problema) {
      setErro(mensagemDeErro(problema).replace(/^item inválido: /, ""));
    }
  }

  async function gravar(nome: string, preco: number, quantidade: string) {
    const limpo = nome.trim();
    if (!limpo) {
      setErro("Diga o nome.");
      campoNome.current?.focus();
      return;
    }
    setErro("");
    try {
      await repo.adicionarItem(
        id,
        {
          nome: limpo,
          quantidadeMilesimos: paraMilesimos(quantidade || "1"),
          precoUnitarioCentavos: preco,
        },
        { adquirido: true },
      );
      setNovoNome("");
      setNovoPreco("");
      setNovaQuantidade("1");
      setSugestoes([]);
      fecharFolha();
      await recarregar();
    } catch (problema) {
      setErro(mensagemDeErro(problema).replace(/^item inválido: /, ""));
    }
  }

  function precoConhecido(nome: string) {
    const chave = nome.trim().toLowerCase();
    return (
      chips.find((chip) => chip.nome.toLowerCase() === chave)?.precoSugeridoCentavos ??
      sugestoes.find((sugestao) => sugestao.nome.toLowerCase() === chave)?.precoSugeridoCentavos ??
      0
    );
  }

  async function adicionarRapido(evento: FormEvent) {
    evento.preventDefault();
    const preco = novoPreco ? paraCentavos(novoPreco) : precoConhecido(novoNome);
    await gravar(novoNome, preco, novaQuantidade);
  }

  function passoQuantidade(delta: number) {
    const atual = Number((novaQuantidade || "1").replace(",", "."));
    const base = Number.isFinite(atual) ? atual : 1;
    const proximo = Math.max(1, Math.round((base + delta) * 1000) / 1000);
    setNovaQuantidade(String(proximo).replace(".", ","));
  }

  async function remover(item: ItemRegistro) {
    setErro("");
    await repo.removerItem(item.id);
    setAjustandoId(null);
    setRemovido(item);
    await recarregar();
  }

  async function desfazer() {
    if (!removido) return;
    await repo.restaurarItem(removido);
    setRemovido(null);
    await recarregar();
  }

  async function armarFechar() {
    if (!lista) return;
    setSaldoMes(await repo.saldoDoMes(lista.data.slice(0, 7)));
    setFechando(true);
  }

  async function confirmarFechar() {
    await repo.concluirLista(id);
    navigate("/");
  }

  async function excluirNaoMarcados() {
    for (const item of itens.filter((registro) => !registro.adquirido)) {
      await repo.removerItem(item.id);
    }
    await recarregar();
  }

  const proprio = lista.status === "concluida" ? (lista.valor_final_centavos ?? 0) : 0;
  const teto = tetoEfetivo(lista.orcamento_centavos, tetoMes, proprio);
  const aindaCabe = teto == null ? null : teto - noCarrinho;
  const projetado = saldoMes == null ? null : saldoMes - totalEstimado;

  function fecharFolha() {
    if (import.meta.env.MODE === "test" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSaindo(false);
      setFolhaAberta(false);
      return;
    }
    setSaindo(true);
  }

  return (
    <main className="tela tarefa compra">
      <header className="cabecalho">
        {fechando ? (
          <button type="button" className="voltar" onClick={() => setFechando(false)}>
            Voltar
          </button>
        ) : (
          <Voltar fallback="/listas" />
        )}
        <h1>{fechando ? "Finalizar?" : lista.nome}</h1>
        {fechando || folhaAberta ? null : (
          <button type="button" className="fechar-lista" onClick={() => void armarFechar()}>
            Finalizar
          </button>
        )}
      </header>

      {fechando ? (
        <section className="hero-saldo" data-testid="total-da-lista">
          <span className="rotulo">Total da lista</span>
          <strong className="dinheiro-grande" data-testid="valor-final">
            {formatarBRL(totalEstimado)}
          </strong>
          {projetado != null && projetado < 0 ? (
            <p className="aviso-mes">
              O mês vai ficar {formatarBRL(Math.abs(projetado))} negativo. Dá para confirmar mesmo assim.
            </p>
          ) : null}
        </section>
      ) : (
        <>
          <section className="hero-saldo" data-testid="ainda-cabe">
            <span className="rotulo">
              {aindaCabe == null ? "sem limite" : aindaCabe < 0 ? "estourou" : "ainda cabe"}
            </span>
            <strong
              className={aindaCabe != null && aindaCabe < 0 ? "dinheiro-grande negativo" : "dinheiro-grande"}
              data-testid="orcamento"
            >
              {aindaCabe == null ? "sem limite" : formatarBRL(aindaCabe)}
            </strong>
          </section>
          <p className="total-lista" data-testid="total-da-lista">
            <span className="rotulo">Total da lista</span>
            <strong data-testid="valor-final">{formatarBRL(totalEstimado)}</strong>
          </p>
        </>
      )}

      {folhaAberta ? (
      <div className={saindo ? "pano saindo" : "pano"} onClick={fecharFolha}>
      <form
        className={saindo ? "formulario folha saindo" : "formulario folha"}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-adicionar"
        onClick={(evento) => evento.stopPropagation()}
        onAnimationEnd={(evento) => {
          if (evento.target !== evento.currentTarget || !saindo) return;
          setSaindo(false);
          setFolhaAberta(false);
        }}
        onKeyDown={(evento) => {
          if (evento.key === "Escape") fecharFolha();
        }}
        onSubmit={adicionarRapido}
        data-testid="compra-compositor"
      >
        <h2 id="titulo-adicionar">Adicionar item</h2>
        <p className={aindaCabe != null && aindaCabe < 0 ? "saldo-modal estourou" : "saldo-modal"}>
          <span>{aindaCabe == null ? "sem limite" : aindaCabe < 0 ? "estourou" : "ainda cabe"}</span>
          <strong>{aindaCabe == null ? "sem limite" : formatarBRL(aindaCabe)}</strong>
        </p>
        <div className="chips">
          {(novoNome.trim().length >= 2 ? sugestoes : chips).map((opcao) => (
            <button
              key={opcao.nome}
              type="button"
              onClick={() => {
                setNovoNome(opcao.nome);
                setNovoPreco(
                  opcao.precoSugeridoCentavos ? mascararDinheiro(String(opcao.precoSugeridoCentavos)) : "",
                );
                setNovaQuantidade("1");
                setErro("");
                campoQtd.current?.focus();
              }}
            >
              {opcao.nome} · {formatarBRL(opcao.precoSugeridoCentavos)}
            </button>
          ))}
        </div>
        <label className="rotulo-campo" htmlFor="campo-nome">
          Nome
        </label>
        <input
          id="campo-nome"
          ref={campoNome}
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            campoQtd.current?.focus();
          }}
          maxLength={80}
          autoComplete="off"
          enterKeyHint="next"
        />
        <div className="grade-medida">
          <div>
            <label className="rotulo-campo" htmlFor="campo-qtd">
              Quantidade
            </label>
            <div className="passo">
              <button type="button" aria-label="Diminuir quantidade" onClick={() => passoQuantidade(-1)}>
                −
              </button>
              <input
                id="campo-qtd"
                ref={campoQtd}
                inputMode="decimal"
                value={novaQuantidade}
                onChange={(e) => setNovaQuantidade(e.target.value.replace(/[^\d.,]/g, ""))}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  campoPreco.current?.focus();
                }}
                enterKeyHint="next"
              />
              <button type="button" aria-label="Aumentar quantidade" onClick={() => passoQuantidade(1)}>
                +
              </button>
            </div>
          </div>
          <div>
            <label className="rotulo-campo" htmlFor="campo-preco">
              Preço unitário
            </label>
            <input
              id="campo-preco"
              ref={campoPreco}
              inputMode="numeric"
              placeholder="0,00"
              value={novoPreco}
              onChange={(e) => setNovoPreco(mascararDinheiro(e.target.value))}
              enterKeyHint="done"
            />
          </div>
        </div>
        {erro ? (
          <p role="alert" className="erro">
            {erro}
          </p>
        ) : null}
        <button type="submit" className="botao">Adicionar</button>
        <button type="button" className="pronto" onClick={fecharFolha}>
          Pronto
        </button>
      </form>
      </div>
      ) : null}

      <section className="cartao totais duplo">
        <div>
          <span className="rotulo">Total estimado</span>
          <strong className="valor">{formatarBRL(totalEstimado)}</strong>
        </div>
        <div>
          <span className="rotulo">Total no carrinho</span>
          <strong className="valor" data-testid="no-carrinho">
            <ValorContado centavos={noCarrinho} anima={anima} />
          </strong>
        </div>
      </section>

      <ul className={fechando ? "lista-limpa fecha-sequencia" : "lista-limpa"}>
        {ordenados.map((item) => {
          return (
            <li
              key={item.id}
              className={item.adquirido ? "item item-compra marcado linha-flip" : "item item-compra linha-flip"}
              data-testid={`linha-item-${slug(item.nome)}`}
            >
              <label className="linha-principal">
                <input
                  type="checkbox"
                  checked={item.adquirido}
                  onChange={() => void alternar(item)}
                />
                <span className="item-corpo">
                  <span className={item.adquirido ? "nome riscado" : "nome"}>{item.nome}</span>
                  <span className="detalhe">
                    {formatarQuantidade(item.quantidade_milesimos)} ×{" "}
                    {formatarBRL(item.preco_unitario_centavos)}
                  </span>
                </span>
                <strong className="valor">
                  {formatarBRL(
                    parcialCentavos(item.quantidade_milesimos, item.preco_unitario_centavos),
                  )}
                </strong>
              </label>
              {fechando ? <span className="risco" aria-hidden="true" /> : null}

              <button
                type="button"
                className="acao-linha"
                onClick={() => setAjustandoId(ajustandoId === item.id ? null : item.id)}
              >
                Ajustar
              </button>
              {ajustandoId === item.id ? (
                <form
                  className="linha-edicao"
                  onSubmit={(evento) => {
                    evento.preventDefault();
                    const dados = new FormData(evento.currentTarget);
                    void finalizarEdicao(
                      item,
                      String(dados.get("quantidade") ?? ""),
                      String(dados.get("preco") ?? ""),
                    );
                  }}
                >
                  <input
                    name="quantidade"
                    key={`qtd-${item.id}-${item.quantidade_milesimos}`}
                    aria-label={`Quantidade de ${item.nome}`}
                    inputMode="decimal"
                    defaultValue={formatarQuantidade(item.quantidade_milesimos)}
                    onChange={(e) => {
                      e.target.value = e.target.value.replace(/[^\d.,]/g, "");
                    }}
                  />
                  <input
                    name="preco"
                    key={`preco-${item.id}-${item.preco_unitario_centavos}`}
                    aria-label={`Preço de ${item.nome}`}
                    inputMode="numeric"
                    defaultValue={mascararDinheiro(String(item.preco_unitario_centavos))}
                    onChange={(e) => {
                      e.target.value = mascararDinheiro(e.target.value);
                    }}
                  />
                  <button type="submit" className="botao">
                    Pronto
                  </button>
                  <button type="button" className="discreto" onClick={() => void remover(item)}>
                    Remover
                  </button>
                </form>
              ) : null}
            </li>
          );
        })}
      </ul>

      {removido ? (
        <div className="aviso acao-desfazer" role="status">
          Item removido.{" "}
          <button type="button" onClick={() => void desfazer()}>
            Desfazer
          </button>
        </div>
      ) : null}

      {folhaAberta ? null : (
      <footer className="rodape-acao">
        {fechando ? (
          <>
            {itens.some((item) => !item.adquirido) ? (
              <button type="button" className="discreto" onClick={() => void excluirNaoMarcados()}>
                Excluir não marcados
              </button>
            ) : null}
            <button type="button" className="botao confirma-sobe" disabled={!podeConfirmar} onClick={() => void confirmarFechar()}>
              Confirmar
            </button>
          </>
        ) : (
          <button type="button" className="botao" onClick={() => setFolhaAberta(true)}>
            Adicionar
          </button>
        )}
      </footer>
      )}
    </main>
  );
}
