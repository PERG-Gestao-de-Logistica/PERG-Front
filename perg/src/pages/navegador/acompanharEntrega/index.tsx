import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { buscarRastreioPorToken } from "@/services/rastreioService";
import type { LerRastreio } from "@/@types/rastreio";

// Dentro do componente Acompanhamento:
const router = useRouter();
const token = typeof router.query.token === "string" ? router.query.token : "";

const [rastreio, setRastreio] = useState<LerRastreio | null>(null);
const [carregando, setCarregando] = useState(true);
const [erro, setErro] = useState<string | null>(null);

useEffect(() => {
  if (!router.isReady) return;
  if (!token) {
    router.replace("/rastreamento");
    return;
  }

  let ativo = true;

  const carregar = () => {
    buscarRastreioPorToken(token)
      .then((dados) => {
        if (ativo) {
          setRastreio(dados);
          setErro(null);
        }
      })
      .catch((e) => {
        if (ativo) setErro(e instanceof Error ? e.message : "Erro ao carregar rastreio.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
  };

  carregar();
  const intervalo = setInterval(carregar, 15000); // atualiza posição em tempo real

  return () => {
    ativo = false;
    clearInterval(intervalo);
  };
}, [router.isReady, token]);