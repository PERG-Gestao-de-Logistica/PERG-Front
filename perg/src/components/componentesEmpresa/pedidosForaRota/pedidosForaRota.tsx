import Link from "next/link";
import { IoClose } from "react-icons/io5";
import { TbAlertCircle, TbCalendarTime, TbInfoCircle } from "react-icons/tb";
import type { PedidoForaDaRota } from "@/@types/rota";
import styles from "./pedidosForaRota.module.css";

interface PedidosForaRotaProps {
  pedidos: PedidoForaDaRota[];
  onFechar: () => void;
}

// Nem todo pedido de fora é problema: agendado para outro dia, retirada, outra origem e os que não couberam
// (faltou entregador disponível) só ficam para depois. O resto (endereço sem confirmação, janela vencida...)
// pede um ajuste da loja.
function tipoMotivo(motivo: string): "esperando" | "ajuste" {
  const m = motivo.toLowerCase();
  const paraDepois =
    m.startsWith("agendado para") ||
    m.includes("retirada") ||
    m.includes("outra origem") ||
    m.startsWith("não coube") ||
    m.startsWith("passou do limite");
  return paraDepois ? "esperando" : "ajuste";
}

// Texto do back para "não coube": com a frota de agora, quase sempre é falta de entregador disponível
const textoMotivo = (motivo: string) =>
  motivo.toLowerCase().startsWith("não coube")
    ? "Não coube nas rotas de agora (faltou entregador disponível ou espaço). Roteirize de novo mais tarde."
    : motivo;

// Pedidos que a última roteirização deixou de fora, com o motivo de cada um
export default function PedidosForaRota({ pedidos, onFechar }: PedidosForaRotaProps) {
  if (pedidos.length === 0) return null;

  const ajuste = pedidos.filter((p) => tipoMotivo(p.motivo) === "ajuste");
  const esperando = pedidos.filter((p) => tipoMotivo(p.motivo) === "esperando");
  // Os que pedem ajuste aparecem primeiro
  const ordenados = [...ajuste, ...esperando];

  return (
    <details className={styles.bloco}>
      <summary className={styles.resumo}>
        <span className={styles.textoResumo}>
          <TbInfoCircle className={styles.iconeResumo} aria-hidden="true" />
          {pedidos.length} {pedidos.length === 1 ? "pedido não entrou" : "pedidos não entraram"} nesta roteirização
          {esperando.length > 0 && <span className={styles.parte}> · {esperando.length} para depois</span>}
          {ajuste.length > 0 && (
            <span className={`${styles.parte} ${styles.parteAjuste}`}>
              {" "}
              · {ajuste.length} {ajuste.length === 1 ? "precisa" : "precisam"} de ajuste
            </span>
          )}
        </span>
        <button
          type="button"
          className={styles.fechar}
          onClick={(e) => {
            e.preventDefault();
            onFechar();
          }}
          aria-label="Fechar lista"
        >
          <IoClose aria-hidden="true" />
        </button>
      </summary>

      <ul className={styles.lista}>
        {ordenados.map((p) => {
          const precisaAjuste = tipoMotivo(p.motivo) === "ajuste";
          return (
            <li key={p.pedidoId}>
              <Link href={`/painelEmpresa/pedidos?pedido=${p.pedidoId}`} className={styles.item}>
                <span className={styles.titulo}>
                  <span className={styles.numero}>#{p.numeroPedido}</span>
                  {p.clienteNome && <span className={styles.cliente}>{p.clienteNome}</span>}
                </span>
                <span className={`${styles.motivo} ${precisaAjuste ? styles.motivoAjuste : ""}`}>
                  {precisaAjuste ? <TbAlertCircle aria-hidden="true" /> : <TbCalendarTime aria-hidden="true" />}
                  {textoMotivo(p.motivo)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
