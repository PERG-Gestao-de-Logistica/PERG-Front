import { useEffect } from "react";
import { useRouter } from "next/router";

// Endereço reservado do rastreio pelo navegador: a tela que funciona fica em /rastreio (mantém o ?token=)
export default function Rastreamento() {
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady) return;
    router.replace({ pathname: "/rastreio", query: router.query });
  }, [router]);

  return null;
}
