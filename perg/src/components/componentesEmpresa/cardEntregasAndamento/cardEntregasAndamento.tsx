import { TbCircleCheck } from "react-icons/tb";
import styles from "./cardEntregasAndamento.module.css";
import Esqueleto from "@/components/esqueleto/esqueleto";
import type { Rota } from "@/@types/rota";
import { hojeIso, horaCurta, iniciais } from "@/utils/rota";

interface CardEntregasAndamentoProps {
  // Rotas com entregadores favoritos: em andamento e concluídas (hoje e ontem)
  emAndamento: Rota[] | null;
  concluidas: Rota[];
}

const validas = (r: Rota) => r.paradas.filter((p) => p.status !== "Cancelada");
const feitas = (r: Rota) => validas(r).filter((p) => p.status === "Entregue" || p.status === "Falhou").length;

// Rotas em andamento e concluídas recentemente com os entregadores favoritos
export default function CardEntregasAndamento({ emAndamento, concluidas }: CardEntregasAndamentoProps) {
  return (
    <article className={styles.card}>
      <header className={styles.cabecalho}>
        <h2>Entregas em andamento</h2>
        <p>Com seus entregadores favoritos.</p>
      </header>

      {emAndamento === null ? (
        <div className={styles.lista} aria-busy="true">
          {[1, 2].map((i) => <Esqueleto key={i} altura="4.5rem" raio="var(--raio-pequeno)" />)}
        </div>
      ) : emAndamento.length === 0 ? (
        <p className={styles.vazio}>Nenhuma entrega em andamento com seus favoritos agora.</p>
      ) : (
        <ul className={styles.lista}>
          {emAndamento.map((rota) => {
            const total = validas(rota).length;
            const concluidasRota = feitas(rota);
            const progresso = total === 0 ? 0 : Math.round((concluidasRota / total) * 100);
            return (
              <li key={rota.id} className={styles.rota}>
                <div className={styles.linhaRota}>
                  <span className={styles.avatar} aria-hidden="true">{iniciais(rota.entregadorNome ?? rota.codigo)}</span>
                  <span className={styles.dados}>
                    <strong>{rota.codigo} · {rota.entregadorNome ?? "Entregador"}</strong>
                    <small>{concluidasRota} de {total} paradas</small>
                  </span>
                  <span className={styles.fim}>fim {horaCurta(rota.fimPrevistoEm)}</span>
                </div>
                <div className={styles.barra} role="progressbar" aria-valuenow={progresso} aria-valuemin={0} aria-valuemax={100}
                  aria-label={`Progresso da rota ${rota.codigo}`}>
                  <span style={{ width: `${progresso}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {concluidas.length > 0 && (
        <section className={styles.concluidas} aria-label="Concluídas recentemente">
          <h3>Concluídas recentemente</h3>
          <ul>
            {concluidas.map((rota) => (
              <li key={rota.id}>
                <TbCircleCheck aria-hidden="true" />
                <span className={styles.textoConcluida}>
                  {rota.codigo} · {rota.entregadorNome ?? "Entregador"} · {validas(rota).length} paradas
                </span>
                <small>{rota.dataOperacao === hojeIso() ? "hoje" : "ontem"}</small>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
