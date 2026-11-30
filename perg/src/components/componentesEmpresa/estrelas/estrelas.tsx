import { useState } from "react";
import { FaRegStar, FaStar } from "react-icons/fa";
import styles from "./estrelas.module.css";

interface EstrelasProps {
  nota: number;
  // Com onEscolher as estrelas viram botões (avaliar)
  onEscolher?: (nota: number) => void;
  desabilitado?: boolean;
  tamanho?: "pequeno" | "grande";
}

const ROTULOS = ["", "Péssimo", "Ruim", "Regular", "Bom", "Excelente"];

// Cinco estrelas: só mostra a nota ou deixa escolher de 1 a 5
export default function Estrelas({ nota, onEscolher, desabilitado = false, tamanho = "pequeno" }: EstrelasProps) {
  const [passando, setPassando] = useState(0);
  const exibida = passando || nota;
  const classe = `${styles.estrelas} ${tamanho === "grande" ? styles.grande : ""}`;

  if (!onEscolher) {
    return (
      <span className={classe} role="img" aria-label={`${nota} de 5 estrelas`}>
        {[1, 2, 3, 4, 5].map((n) => (n <= Math.round(nota) ? <FaStar key={n} aria-hidden="true" /> : <FaRegStar key={n} aria-hidden="true" />))}
      </span>
    );
  }

  return (
    <span className={classe} role="radiogroup" aria-label="Nota do entregador" onMouseLeave={() => setPassando(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={nota === n}
          aria-label={`${n} ${n === 1 ? "estrela" : "estrelas"}: ${ROTULOS[n]}`}
          title={ROTULOS[n]}
          className={styles.botao}
          disabled={desabilitado}
          onMouseEnter={() => setPassando(n)}
          onClick={() => onEscolher(n)}
        >
          {n <= exibida ? <FaStar aria-hidden="true" /> : <FaRegStar aria-hidden="true" />}
        </button>
      ))}
      {exibida > 0 && <span className={styles.rotulo}>{ROTULOS[exibida]}</span>}
    </span>
  );
}
