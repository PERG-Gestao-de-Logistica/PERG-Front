import { useEffect } from "react";
import { useRouter } from "next/router";

// Link do e-mail que o back envia (Front:UrlRastreio = .../rastreio/{token}): abre direto o acompanhamento
export default function RastreioPorLink() {
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady) return;
    const token = String(router.query.token ?? "");
    router.replace(`/acompanhamento?token=${encodeURIComponent(token)}`);
  }, [router]);

  return null;
}
