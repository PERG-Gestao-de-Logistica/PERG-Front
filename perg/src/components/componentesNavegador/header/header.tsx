import Link from "next/link";
import Button from "@/components/botao/index";
import styles from "./header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/#inicio" aria-label="Ir para o início">
          <img
            src="/assets/logos/logoCinza.png"
            alt="Logo PERG"
            className={styles.logo}
          />
        </Link>

        <div className={styles.actions}>
          <Button variant="verde-destaque" size="medio" href="/onboarding/cadastroConta">
            Assine Agora
          </Button>

          <Button variant="texto" size="medio" href="/login">
            Entrar
          </Button>
        </div>
      </div>
    </header>
  );
}