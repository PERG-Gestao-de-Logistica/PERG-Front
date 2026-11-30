import Link from "next/link";
import { IoClose } from "react-icons/io5";
import type { PedidoForaDaRota } from "@/@types/rota";
import styles from "./pedidosForaRota.module.css";

interface PedidosForaRotaProps {
  pedidos: PedidoForaDaRota[];
  onFechar: () => void;
}

// Pedidos que a última roteirização deixou de fora, com o motivo de cada um
export default function PedidosForaRota({ pedidos, onFechar }: PedidosForaRotaProps) {
  if (pedidos.length === 0) return null;

  return (
    <details className={styles.bloco}>
      <summary className={styles.resumo}>
        <span>
          {pedidos.length} {pedidos.length === 1 ? "pedido ficou" : "pedidos ficaram"} de fora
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
        {pedidos.map((p) => (
          <li key={p.pedidoId}>
            <Link href={`/painelEmpresa/pedidos?pedido=${p.pedidoId}`} className={styles.item}>
              <span className={styles.titulo}>
                <span className={styles.numero}>#{p.numeroPedido}</span>
                {p.clienteNome && <span className={styles.cliente}>{p.clienteNome}</span>}
              </span>
              <span className={styles.motivo}>{p.motivo}</span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
