import ItemEmpresa from "../itemEmpresa/itemEmpresa";
import styles from "./cardEmpresa.module.css";
import type { Empresa } from "@/@types/empresa";

interface Props {
  empresas: Empresa[];
  carregando?: boolean;
}

export default function CardEmpresa({ empresas = [], carregando = false }: Props) {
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

      {carregando && <p className={styles.mensagemVazia}>Carregando empresas...</p>}
      {!carregando && empresas.length === 0 && <p className={styles.mensagemVazia}>Nenhuma empresa encontrada.</p>}

      <ul className={styles.lista}>
        {empresas.map((empresa) => (
          <ItemEmpresa key={empresa.id} empresa={empresa} />
        ))}
      </ul>
    </article>
  );
}