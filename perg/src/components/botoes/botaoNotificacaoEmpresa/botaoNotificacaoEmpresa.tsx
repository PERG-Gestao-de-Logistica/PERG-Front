import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useRouter } from "next/router";
import { IoNotificationsOutline } from "react-icons/io5";
import { ToastContainer, toast } from "react-toastify";
import styles from "./botaoNotificacaoEmpresa.module.css";
import PainelNotificacoes, { ConteudoToast, destino } from "@/components/componentesEmpresa/painelNotificacoes/painelNotificacoes";
import type { Notificacao, TipoNotificacao } from "@/@types/notificacao";
import { notificacoesService } from "@/services/notificacoesService";

const INTERVALO_MS = 20_000;

// Notificações que também aparecem como aviso no canto da tela (as mais importantes)
const TIPOS_AVISO = new Set<TipoNotificacao>(["RotaConcluida", "Ocorrencia", "EntregadorAceitou", "RotaAtrasada", "Importacao"]);

// Cores e fonte do painel nos avisos do react-toastify
const ESTILO_AVISOS = {
  "--toastify-font-family": "var(--fonte-texto)",
  "--toastify-color-light": "var(--cor-superficie-branca)",
  "--toastify-text-color-light": "var(--cor-primaria-verde-escuro)",
  "--toastify-color-progress-light": "var(--cor-secundaria-verde)",
} as CSSProperties;

// Sino do cabeçalho: número de não lidas (a cada 20 s), a lista ao clicar e avisos (toast) das notificações importantes
export default function BotaoNotificacaoEmpresa() {
  const [naoLidas, setNaoLidas] = useState(0);
  const [aberto, setAberto] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  // Notificações mais novas que esta data viram aviso (começa na mais recente que já existia)
  const ultimaVista = useRef<number | null>(null);
  const contagemAnterior = useRef<number | null>(null);

  function avisar(n: Notificacao) {
    const rota = destino(n);
    toast(<ConteudoToast notificacao={n} />, {
      toastId: n.id,
      type: n.tipo === "Ocorrencia" || n.tipo === "RotaAtrasada" ? "warning" : "default",
      onClick: () => {
        notificacoesService.marcarComoLida(n.id).catch(() => {});
        setNaoLidas((atual) => Math.max(0, atual - 1));
        if (rota) router.push(rota);
      },
    });
  }

  useEffect(() => {
    let ativo = true;

    // Ponto de partida: a notificação mais recente de agora (as antigas não viram aviso)
    notificacoesService
      .listar(false, 1, 1)
      .then((r) => {
        ultimaVista.current = r.itens[0] ? Date.parse(r.itens[0].criadoEm) : Date.now();
      })
      .catch(() => {
        ultimaVista.current = Date.now();
      });

    const buscar = () =>
      notificacoesService
        .contagem()
        .then(async (r) => {
          if (!ativo) return;
          const subiu = contagemAnterior.current != null && r.naoLidas > contagemAnterior.current;
          contagemAnterior.current = r.naoLidas;
          setNaoLidas(r.naoLidas);
          if (!subiu || ultimaVista.current == null) return;

          const { itens } = await notificacoesService.listar(true, 1, 10);
          const desde = ultimaVista.current;
          const novas = itens.filter((n) => Date.parse(n.criadoEm) > desde);
          if (novas.length > 0) ultimaVista.current = Math.max(...novas.map((n) => Date.parse(n.criadoEm)));
          novas
            .filter((n) => TIPOS_AVISO.has(n.tipo))
            .reverse()
            .forEach(avisar);
        })
        .catch(() => {});
    buscar();
    const intervalo = setInterval(buscar, INTERVALO_MS);
    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, []);

  // Fecha clicando fora ou com Esc
  useEffect(() => {
    if (!aberto) return;
    const clicarFora = (e: MouseEvent) => {
      if (areaRef.current && !areaRef.current.contains(e.target as Node)) setAberto(false);
    };
    const teclar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", clicarFora);
    document.addEventListener("keydown", teclar);
    return () => {
      document.removeEventListener("mousedown", clicarFora);
      document.removeEventListener("keydown", teclar);
    };
  }, [aberto]);

  const rotulo = naoLidas > 0 ? `Notificações: ${naoLidas} não lidas` : "Notificações";

  return (
    <div className={styles.area} ref={areaRef}>
      <button
        type="button"
        className={`${styles.botao} ${aberto ? styles.botaoAberto : ""}`}
        aria-label={rotulo}
        title={rotulo}
        aria-expanded={aberto}
        onClick={() => setAberto((a) => !a)}
      >
        <IoNotificationsOutline size={28} />
        {naoLidas > 0 && (
          <span className={styles.contador} aria-hidden="true">
            {naoLidas > 99 ? "99+" : naoLidas}
          </span>
        )}
      </button>

      {aberto && <PainelNotificacoes onFechar={() => setAberto(false)} onLidas={setNaoLidas} />}

      <ToastContainer
        position="top-right"
        autoClose={7000}
        newestOnTop
        closeOnClick
        pauseOnHover
        limit={4}
        icon={false}
        theme="light"
        style={ESTILO_AVISOS}
      />
    </div>
  );
}
