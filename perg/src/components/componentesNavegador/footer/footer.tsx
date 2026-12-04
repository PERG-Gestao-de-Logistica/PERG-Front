import Link from "next/link";
import styles from "./footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.logoContainer}>

        <Link href="/#inicio" aria-label="Voltar ao topo">
          <img
            src="/assets/logos/c5Verde.png"
            alt="Logo C5 Solutions"
            className={styles.logo}
          />
        </Link>
        <img
          src="/assets/logos/c5Verde.png"
          alt="Logo C5 Solutions"
          className={styles.logo}
        />
      </div>

      <div className={styles.information}>
        <p className={styles.mutedText}>
          Tecnologia para conectar toda a
          <br />
          operação de entrega.
        </p>
      </div>

      <nav className={styles.links} aria-label="Navegação do rodapé">
        <a href="#frentes">Soluções</a>
        <a href="#planos">Planos</a>
        <a href="#sobre">Sobre a C5</a>
      </nav>
    </footer>
  );
}