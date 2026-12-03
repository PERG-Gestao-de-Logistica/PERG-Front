import ItemEmpresa from '../itemEmpresa/itemEmpresa';
import styles from './cardEmpresa.module.css'

export default function CardEmpresa() {
  return (
    <article className={styles.cardLista}>
     <header className={styles.cabecalhoColunas}>
        <h4>EMPRESA</h4>
        <h4 className={styles.colunaCentral}>PLANO</h4>
        <h4 className={styles.colunaCentral}>REQUISIÇÕES</h4>
        <h4 className={styles.colunaCentral}>PEDIDOS</h4>
        <h4 className={styles.colunaCentral}>USO DO PLANO</h4>
        <h4 className={styles.colunaCentral}>STATUS</h4>
      </header>
       <ul className={styles.lista}>
            <ItemEmpresa />
            <ItemEmpresa />
            <ItemEmpresa />
            <ItemEmpresa />
            <ItemEmpresa />
            <ItemEmpresa />
            <ItemEmpresa />
        </ul>
    </article>
  );
}
