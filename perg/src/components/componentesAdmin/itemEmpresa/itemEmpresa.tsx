import styles from "./itemEmpresa.module.css";
import { RiErrorWarningLine , RiCheckboxCircleLine } from "react-icons/ri";
import type { Empresa, StatusTipo } from "@/@types/empresa";
import { iniciais } from "@/utils/painel";
import { CSSProperties } from "react";

export const STATUS_CORES: Record<StatusTipo, string> = {
  normal: "var(--cor-sucesso)",
  atencao: "var(--cor-aviso)",
  alerta: "var(--cor-perigo)",
};

const formatadorNumero = new Intl.NumberFormat("pt-BR");
const formatarNumero = (n: number | null) => (n == null ? "—" : formatadorNumero.format(n));

export default function ItemEmpresa({ empresa }: { empresa: Empresa }) {
  const cor = STATUS_CORES[empresa.status];
  const Icone = empresa.status === "normal" ? RiCheckboxCircleLine : RiErrorWarningLine;

  return (
    <li className={styles.itemLista} style={{ "--cor-status": cor } as CSSProperties}>
      <section className={styles.linha}>
        <section className={styles.colunaEmpresa}>
          <span className={styles.avatar}>{iniciais(empresa.nome)}</span>
          <div className={styles.dadosPrincipais}>
            <h4>{empresa.nome}</h4>
          </div>
        </section>
        <section className={styles.colunaPlano}>
          <p>{empresa.plano}</p>
        </section>
        <section className={styles.colunaRequisicoes}>
          <p>{formatarNumero(empresa.requisicoes)}</p>
        </section>
        <section className={styles.colunaPedidos}>
          <p>{formatarNumero(empresa.pedidos)}</p>
        </section>
        <section className={styles.colunaUsoPlano}>
          <progress
            className={styles.progresso}
            style={{ accentColor: cor }}
            value={empresa.usoPlano ?? 0}
            max={100}
          />
        </section>
        <section className={styles.colunaStatus} style={{ color: cor }}>
          <Icone className={styles.icone} />
        </section>
      </section>
    </li>
  );
}