import { useEffect } from "react";
import { useRouter } from "next/router";

// /rastreio continua valendo (links antigos e botões das telas de acompanhamento): a busca fica em /navegador/rastreamento
export default function Rastreio() {
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady) return;
    router.replace({ pathname: "/navegador/rastreamento", query: router.query });
  }, [router]);

  return null;
}
