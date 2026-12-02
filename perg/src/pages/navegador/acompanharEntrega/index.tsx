import { useEffect } from "react";
import { useRouter } from "next/router";

// Endereço reservado do rastreio pelo navegador: a tela que funciona fica em /acompanhamento (mantém o ?token=)
export default function AcompanharEntrega() {
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady) return;
    router.replace({ pathname: "/acompanhamento", query: router.query });
  }, [router]);

  return null;
}
