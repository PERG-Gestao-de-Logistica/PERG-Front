import CardEmpresa from "@/components/componentesAdmin/cardEmpresa/cardEmpresa";
import styles from "./empresas.module.css";

export default function Empresa() {
  return (
    <main className={styles.conteudo}>
      <section
        className={styles.kpis}
        aria-label="Indicadores de monitoramento"
      >
        <article className={styles.bloco}>
          <header className={styles.cabecalhoKpi}>
            <h3>Empresas Ativas</h3>
          </header>
          <div className={styles.informacao}>
            <data value="5">5</data>
          </div>
        </article>
        <article className={styles.bloco}>
          <header className={styles.cabecalhoKpi}>
            <h3>Requisições</h3>
          </header>
          <div className={styles.informacao}>
            <data value="5">5</data>
          </div>
        </article>
        <article className={styles.bloco}>
          <header className={styles.cabecalhoKpi}>
            <h3>Pedidos</h3>
          </header>
          <div className={styles.informacao}>
            <data value="5">5</data>
          </div>
        </article>
        <article className={styles.bloco}>
          <header className={styles.cabecalhoKpi}>
            <h3>Erros (média)</h3>
          </header>
          <div className={styles.informacao}>
            <data className={styles.erro} value="5">5</data>
          </div>
        </article>
      </section>
      <section className="">
        <CardEmpresa/>
      </section>
    </main>
  );

}
