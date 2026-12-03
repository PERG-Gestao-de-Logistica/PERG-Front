import styles from "./itemEmpresa.module.css";
import { FaRegCheckCircle } from "react-icons/fa";
import { PiWarningCircle } from "react-icons/pi";

export const STATUS_CORES = {
  normal: "#03BFB5",
  atencao: "#BF8D03",
  alerta: "#820C0C",
} as const;


const getStatus = (uso: number): StatusTipo => {
    if (uso >= 95) return "alerta";
    if (uso >= 80) return "atencao";
    return "normal";
  };

  type StatusTipo = keyof typeof STATUS_CORES;


//TODO: implementar lógica de mudar cor dos icones conforme validacao do plano
export default function ItemEmpresa() {
  return (
    <li className={styles.itemLista}>
      <section className={styles.linha}>
        <section className={styles.colunaEmpresa}>
          <span className={styles.avatar}>JJ</span>
          <div className={styles.dadosPrincipais}>
            <h4>Juninho & Juninha</h4>
          </div>
        </section>
        <section className={styles.colunaPlano}>
          <p>PRO</p>
        </section>
        <section className={styles.colunaRequisicoes}>
          <p>12355468</p>
        </section>
        <section className={styles.colunaPedidos}>
          <p>54823665</p>
        </section>
        <section className={styles.colunaUsoPlano}>
          <progress className={styles.progresso} value="80" max="100"/>
        </section>
        <section className={styles.colunaStatus} style={{ color: 'normal' }}>
          {/* {statusAtual === "normal" ? ( */}
            <FaRegCheckCircle className={styles.icone} />
          {/* ) : (
            <PiWarningCircle className={styles.icone} />
          )} */}
        </section>
      </section>
    </li>
  );
}
