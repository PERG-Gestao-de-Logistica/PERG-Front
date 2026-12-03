import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import type { IconType } from "react-icons";
import {
  TbAlertTriangle,
  TbCircleCheck,
  TbClockExclamation,
  TbFileUpload,
  TbInfoCircle,
  TbReceipt,
  TbUserCheck,
} from "react-icons/tb";
import styles from "./painelNotificacoes.module.css";
import Esqueleto from "@/components/esqueleto/esqueleto";
import { notificacoesService } from "@/services/notificacoesService";
import type { Notificacao, TipoNotificacao } from "@/@types/notificacao";

const POR_PAGINA = 15;

export const ICONE: Record<TipoNotificacao, { Icone: IconType; classe: string }> = {
  Ocorrencia: { Icone: TbAlertTriangle, classe: "alerta" },
  RotaAtrasada: { Icone: TbClockExclamation, classe: "alerta" },
  RotaConcluida: { Icone: TbCircleCheck, classe: "sucesso" },
  EntregadorAceitou: { Icone: TbUserCheck, classe: "sucesso" },
  Importacao: { Icone: TbFileUpload, classe: "neutro" },
  Cobranca: { Icone: TbReceipt, classe: "neutro" },
  Sistema: { Icone: TbInfoCircle, classe: "neutro" },
};

// "Hoje, 14:32" / "Ontem, 09:10" / "27/11, 08:05"
export function dataHora(iso: string) {
  const d = new Date(iso);
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);
  if (d.toDateString() === hoje.toDateString()) return `Hoje, ${hora}`;
  if (d.toDateString() === ontem.toDateString()) return `Ontem, ${hora}`;
  return `${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}, ${hora}`;
}

// Link da API -> tela do painel
export function destino(n: Notificacao): string | null {
  const [, recurso, id] = (n.link ?? "").split("/");
  if (recurso === "pedidos" && id) return `/painelEmpresa/pedidos?pedido=${id}`;
  if (recurso === "importacoes") return "/painelEmpresa/pedidos";
  // Cobrança da assinatura (pagamento em atraso, pagamento recebido)
  if (recurso === "configuracoes" && id === "plano") return "/painelEmpresa/configuracao/plano";
  if (recurso === "rotas") {
    if (n.tipo === "RotaConcluida") return "/painelEmpresa/pedidos?aba=entregues"; // dá para avaliar o entregador
    if (n.tipo === "Sistema") return "/painelEmpresa/roteirizacao"; // ninguém aceitou: ofertar de novo
    return "/painelEmpresa/monitoramento";
  }
  return null;
}

interface PainelNotificacoesProps {
  onFechar: () => void;
  // Avisa o sino quando a quantidade de não lidas muda
  onLidas: (naoLidas: number | ((atual: number) => number)) => void;
}

// Lista que abre embaixo do sino do cabeçalho
export default function PainelNotificacoes({ onFechar, onLidas }: PainelNotificacoesProps) {
  const router = useRouter();
  const [somenteNaoLidas, setSomenteNaoLidas] = useState(false);
  const [itens, setItens] = useState<Notificacao[] | null>(null);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erro, setErro] = useState("");

  const carregar = useCallback(
    (paginaDesejada: number) =>
      notificacoesService.listar(somenteNaoLidas, paginaDesejada, POR_PAGINA).then((r) => {
        setItens((atual) => (paginaDesejada === 1 ? r.itens : [...(atual ?? []), ...r.itens]));
        setTotal(r.total);
        setPagina(paginaDesejada);
        setErro("");
      }),
    [somenteNaoLidas]
  );

  useEffect(() => {
    setItens(null);
    carregar(1).catch((e) => setErro((e as Error).message));
  }, [carregar]);

  async function verMais() {
    setCarregandoMais(true);
    try {
      await carregar(pagina + 1);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregandoMais(false);
    }
  }

  async function abrir(n: Notificacao) {
    if (!n.lida) {
      setItens((lista) => lista?.map((x) => (x.id === n.id ? { ...x, lida: true } : x)) ?? lista);
      onLidas((atual) => Math.max(0, atual - 1));
      notificacoesService.marcarComoLida(n.id).catch(() => {});
    }
    const rota = destino(n);
    if (rota) {
      onFechar();
      router.push(rota);
    }
  }

  async function marcarTodas() {
    try {
      await notificacoesService.marcarTodasComoLidas();
      setItens((lista) => (somenteNaoLidas ? [] : lista?.map((x) => ({ ...x, lida: true })) ?? lista));
      if (somenteNaoLidas) setTotal(0);
      onLidas(0);
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  const temNaoLidas = (itens ?? []).some((n) => !n.lida);

  return (
    <section className={styles.painel} role="dialog" aria-label="Notificações">
      <header className={styles.cabecalho}>
        <h2>Notificações</h2>
        <button type="button" className={styles.link} onClick={marcarTodas} disabled={!temNaoLidas}>
          Marcar todas como lidas
        </button>
      </header>

      <nav className={styles.abas} aria-label="Filtrar notificações">
        <button type="button" className={`${styles.aba} ${!somenteNaoLidas ? styles.abaAtiva : ""}`}
          aria-pressed={!somenteNaoLidas} onClick={() => setSomenteNaoLidas(false)}>
          Todas
        </button>
        <button type="button" className={`${styles.aba} ${somenteNaoLidas ? styles.abaAtiva : ""}`}
          aria-pressed={somenteNaoLidas} onClick={() => setSomenteNaoLidas(true)}>
          Não lidas
        </button>
      </nav>

      {itens === null ? (
        erro ? (
          <p className={styles.vazio} role="alert">Não foi possível carregar as notificações: {erro}</p>
        ) : (
          <div className={styles.carregando} aria-busy="true">
            {[1, 2, 3].map((i) => <Esqueleto key={i} altura="3.5rem" />)}
          </div>
        )
      ) : itens.length === 0 ? (
        <p className={styles.vazio}>{somenteNaoLidas ? "Nenhuma notificação não lida." : "Nenhuma notificação ainda."}</p>
      ) : (
        <ul className={styles.lista}>
          {itens.map((n) => {
            const { Icone, classe } = ICONE[n.tipo] ?? ICONE.Sistema;
            return (
              <li key={n.id}>
                <button type="button" className={`${styles.item} ${n.lida ? "" : styles.naoLida}`} onClick={() => abrir(n)}>
                  <span className={`${styles.icone} ${styles[classe]}`} aria-hidden="true">
                    <Icone />
                  </span>
                  <span className={styles.texto}>
                    <strong>{n.titulo}</strong>
                    {n.mensagem && <small>{n.mensagem}</small>}
                    <time dateTime={n.criadoEm}>{dataHora(n.criadoEm)}</time>
                  </span>
                  {!n.lida && <span className={styles.bolinha} aria-label="Não lida" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {itens !== null && itens.length < total && (
        <footer className={styles.rodape}>
          <button type="button" className={styles.link} onClick={verMais} disabled={carregandoMais}>
            {carregandoMais ? "Carregando..." : "Ver mais"}
          </button>
        </footer>
      )}
    </section>
  );
}

// Conteúdo do aviso (toast) que aparece no canto da tela quando chega uma notificação importante
export function ConteudoToast({ notificacao }: { notificacao: Notificacao }) {
  const { Icone, classe } = ICONE[notificacao.tipo] ?? ICONE.Sistema;
  return (
    <div className={styles.toast}>
      <span className={`${styles.icone} ${styles[classe]}`} aria-hidden="true">
        <Icone />
      </span>
      <span className={styles.texto}>
        <strong>{notificacao.titulo}</strong>
        {notificacao.mensagem && <small>{notificacao.mensagem}</small>}
        {destino(notificacao) && <span className={styles.verMais}>Clique para ver</span>}
      </span>
    </div>
  );
}
