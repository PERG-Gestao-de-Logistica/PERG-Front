import { useEffect } from "react";
import { useRouter } from "next/router";

// Endereço reservado do rastreio pelo navegador: a tela que funciona fica em /entregue (mantém o ?token=)
export default function PedidoEntregue() {
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady) return;
    router.replace({ pathname: "/entregue", query: router.query });
  }, [router]);

  return null;
}
