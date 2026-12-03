import Button from "@/components/botao";
import styles from "./header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <img
          src="/assets/logos/logoCinza.png"
          alt="Logo PERG Cinza"
          className={styles.logo}
        />

        <div className={styles.actions}>
          <Button variant="principal" href="/#planos">
            Assine Agora
          </Button>

          <Button variant="texto" href="/login">
            Entrar
          </Button>
        </div>
      </div>
    </header>
  );
}