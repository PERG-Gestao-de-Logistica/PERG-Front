import { useState } from "react";
import { IoClose } from "react-icons/io5";
import { TbCheck, TbCopy } from "react-icons/tb";
import styles from "./segredoUnico.module.css";

interface SegredoUnicoProps {
  titulo: string;
  valor: string;
  onFechar: () => void;
}

// Chave ou segredo que a API mostra uma vez só: o usuário copia antes de fechar
export default function SegredoUnico({ titulo, valor, onFechar }: SegredoUnicoProps) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(valor);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <section className={styles.bloco} role="status">
      <header className={styles.cabecalho}>
        <strong>{titulo}</strong>
        <button type="button" className={styles.fechar} onClick={onFechar} aria-label="Já copiei, fechar">
          <IoClose aria-hidden="true" />
        </button>
      </header>
      <div className={styles.linha}>
        <code className={styles.valor}>{valor}</code>
        <button type="button" className={styles.copiar} onClick={copiar}>
          {copiado ? <TbCheck aria-hidden="true" /> : <TbCopy aria-hidden="true" />}
          {copiado ? "Copiado" : "Copiar"}
        </button>
      </div>
      <span className={styles.aviso}>Copie agora: ele não será mostrado de novo.</span>
    </section>
  );
}
