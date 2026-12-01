import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/600.css";
import "@fontsource/fraunces/500.css";
import "@fontsource/bebas-neue/400.css";
import "../propostas.css";

const MUNDOS = [
  { id: "talao", nome: "Talão" },
  { id: "gondola", nome: "Gôndola" },
  { id: "caderno", nome: "Caderno" },
  { id: "lampada", nome: "Lâmpada" },
  { id: "corte", nome: "Corte" },
] as const;

type MundoId = (typeof MUNDOS)[number]["id"];

const MESES = [
  { rotulo: "Dezembro de 2026", curto: "Dezembro", ano: "de 2026", teto: "800,00", gasto: "190,00", saldo: "610,00", livre: false },
  { rotulo: "Janeiro de 2027", curto: "Janeiro", ano: "de 2027", teto: "Definir", gasto: "0,00", saldo: "sem limite", livre: true },
];

const chegar = [0.16, 1, 0.3, 1] as const;

function Seta({ dir, onClick }: { dir: "antes" | "depois"; onClick: () => void }) {
  const esquerda = dir === "antes";
  return (
    <button type="button" className="seta" aria-label={esquerda ? "Mês anterior" : "Mês seguinte"} onClick={onClick}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path
          d={esquerda ? "M11 3 L5 9 L11 15" : "M7 3 L13 9 L7 15"}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function Valor({ texto, className }: { texto: string; className?: string }) {
  const reduz = useReducedMotion();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={texto}
        className={className}
        initial={reduz ? false : { opacity: 0.35, y: 10, filter: "blur(3px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={reduz ? undefined : { opacity: 0, y: -8, filter: "blur(2px)" }}
        transition={{ duration: 0.2, ease: chegar }}
      >
        {texto}
      </motion.span>
    </AnimatePresence>
  );
}

export default function Propostas() {
  const [mundo, setMundo] = useState<MundoId>("talao");
  const [mes, setMes] = useState(0);
  const reduz = useReducedMotion();
  const atual = MESES[mes] ?? {
    rotulo: "Dezembro de 2026",
    curto: "Dezembro",
    ano: "de 2026",
    teto: "800,00",
    gasto: "190,00",
    saldo: "610,00",
    livre: false,
  };
  const trocar = (delta: number) => setMes((n) => (n + delta + MESES.length) % MESES.length);

  return (
    <div className="propostas">
      <div className="chrome">
        <div className="chrome-botoes" role="tablist" aria-label="Identidades">
          {MUNDOS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mundo === item.id}
              aria-pressed={mundo === item.id}
              onClick={() => setMundo(item.id)}
            >
              {mundo === item.id ? (
                <motion.span className="marca-ativa" layoutId="marca-proposta" transition={{ type: "spring", bounce: 0, duration: 0.35 }} />
              ) : null}
              <span>{item.nome}</span>
            </button>
          ))}
        </div>
        <p>Números de demonstração. O app não mudou.</p>
      </div>
      <div className="mundo">
        {mundo === "talao" ? <Talao mes={atual} reduz={reduz} onMes={trocar} /> : null}
        {mundo === "gondola" ? <Gondola mes={atual} reduz={reduz} onMes={trocar} /> : null}
        {mundo === "caderno" ? <Caderno mes={atual} reduz={reduz} onMes={trocar} /> : null}
        {mundo === "lampada" ? <Lampada mes={atual} reduz={reduz} onMes={trocar} /> : null}
        {mundo === "corte" ? <Corte mes={atual} reduz={reduz} onMes={trocar} /> : null}
      </div>
    </div>
  );
}

type Tela = {
  mes: (typeof MESES)[number];
  reduz: boolean | null;
  onMes: (delta: number) => void;
};

function Talao({ mes, reduz, onMes }: Tela) {
  return (
    <main className="talao" key={mes.rotulo}>
      <article className="talao-slip">
        <motion.div
          className="talao-cabeca"
          initial={reduz ? false : { y: -36, opacity: 0.85 }}
          animate={{ y: 230, opacity: 0 }}
          transition={{ duration: 0.85, ease: chegar }}
        />
        <div className="talao-marca">ListO</div>
        <div className="mes">
          <Seta dir="antes" onClick={() => onMes(-1)} />
          <strong>{mes.rotulo}</strong>
          <Seta dir="depois" onClick={() => onMes(1)} />
        </div>
        <p className="talao-linha"><span>Teto do mês</span><b>{mes.teto}</b></p>
        <p className="talao-linha"><span>Gasto</span><b>{mes.gasto}</b></p>
        <hr className="talao-corte" />
        <p className="talao-total"><span>Saldo</span><Valor texto={mes.saldo} /></p>
        <button type="button" className="acao">Nova lista</button>
      </article>
    </main>
  );
}

function Gondola({ mes, reduz, onMes }: Tela) {
  return (
    <main className="gondola">
      <div className="gondola-trilho">
        <svg className="gondola-fio" viewBox="0 0 2 56" aria-hidden="true">
          <motion.line
            x1="1"
            y1="0"
            x2="1"
            y2="56"
            stroke="#f6d44a"
            strokeWidth="2"
            initial={reduz ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, ease: chegar }}
          />
        </svg>
        <div className="gondola-furo" />
      </div>
      <div className="gondola-miolo">
        <div className="mes">
          <Seta dir="antes" onClick={() => onMes(-1)} />
          <strong>{mes.rotulo}</strong>
          <Seta dir="depois" onClick={() => onMes(1)} />
        </div>
        <div className={mes.livre ? "gondola-preco longo" : "gondola-preco"}>
          {mes.livre ? (
            <Valor className="valor" texto="sem limite" />
          ) : (
            <>
              <Valor className="valor" texto="610" />
              <span className="cent">,00</span>
            </>
          )}
        </div>
        <p className="gondola-frase">{mes.livre ? "Este mês não tem teto." : `ainda cabem em ${mes.curto.toLocaleLowerCase("pt-BR")}`}</p>
        <div className="gondola-fatos">
          <span>Teto {mes.teto}</span>
          <span>Gasto {mes.gasto}</span>
        </div>
        <button type="button" className="acao">Nova lista</button>
      </div>
    </main>
  );
}

function Caderno({ mes, reduz, onMes }: Tela) {
  return (
    <main className="caderno">
      <div className="mes">
        <Seta dir="antes" onClick={() => onMes(-1)} />
        <strong>{mes.rotulo}</strong>
        <Seta dir="depois" onClick={() => onMes(1)} />
      </div>
      <p className="caderno-fato">Teto do mês, {mes.teto}</p>
      <p className="caderno-fato">Gasto, {mes.gasto}</p>
      <p className="caderno-soma">
        <Valor texto={mes.saldo} />
        <svg className="caderno-traco" viewBox="0 0 220 8" aria-hidden="true">
          <motion.path
            d="M2 5 C 40 2, 80 7, 120 4 S 180 2, 218 5"
            fill="none"
            stroke="#1e2430"
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={reduz ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, ease: chegar, delay: 0.05 }}
          />
        </svg>
      </p>
      <button type="button" className="acao">Nova lista</button>
    </main>
  );
}

function Lampada({ mes, reduz, onMes }: Tela) {
  return (
    <main className="lampada">
      <div className="mes">
        <Seta dir="antes" onClick={() => onMes(-1)} />
        <strong>{mes.rotulo}</strong>
        <Seta dir="depois" onClick={() => onMes(1)} />
      </div>
      <div className="lampada-palco">
        <motion.div
          className="lampada-glow"
          initial={reduz ? { opacity: 0.45, scale: 1 } : { opacity: 0, scale: 0.72 }}
          animate={{ opacity: 0.7, scale: 1 }}
          transition={{ duration: 0.7, ease: chegar }}
        />
        <div className="lampada-numero">
          <Valor texto={mes.livre ? "sem limite" : "610,00"} />
        </div>
        <p className="lampada-frase">
          {mes.livre ? "Este mês não tem teto." : "Ainda cabem neste mês."}
        </p>
      </div>
      <div className="lampada-fatos">
        <span>Teto {mes.teto}</span>
        <span>Gasto {mes.gasto}</span>
      </div>
      <button type="button" className="acao">Nova lista</button>
    </main>
  );
}

function Corte({ mes, reduz, onMes }: Tela) {
  return (
    <main className="corte">
      <div className="corte-topo">
        <h1>
          {mes.curto}
          <small>{mes.ano}</small>
        </h1>
        <div className="corte-setas">
          <Seta dir="antes" onClick={() => onMes(-1)} />
          <Seta dir="depois" onClick={() => onMes(1)} />
        </div>
      </div>
      <motion.hr
        className="corte-linha"
        initial={reduz ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.45, ease: chegar }}
      />
      <div className="corte-numero">
        <Valor texto={mes.livre ? "sem limite" : "610,00"} />
      </div>
      <p className="corte-frase">
        {mes.livre ? "Este mês não tem teto." : "Ainda cabem 610 reais neste mês."}
      </p>
      <button type="button" className="acao">Nova lista</button>
    </main>
  );
}
