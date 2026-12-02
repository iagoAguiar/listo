import { Link, useNavigate, useNavigationType } from "react-router-dom";

/** R87: volta à tela de onde veio. Aberto direto, cai no pai. */
export default function Voltar({ fallback }: { fallback: string }) {
  const navigate = useNavigate();
  const tipo = useNavigationType();
  return (
    <Link
      className="voltar"
      to={fallback}
      onClick={(evento) => {
        if (tipo === "PUSH") {
          evento.preventDefault();
          navigate(-1);
        }
      }}
    >
      Voltar
    </Link>
  );
}
