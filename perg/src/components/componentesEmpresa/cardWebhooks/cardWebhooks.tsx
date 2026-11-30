import { useState } from "react";
import Link from "next/link";
import { TbExternalLink, TbPlayerPause, TbPlayerPlay, TbSend, TbTrash, TbWebhook } from "react-icons/tb";
import base from "../modalNovoPedido/modalNovoPedido.module.css";
import botoes from "@/pages/painelEmpresa/configuracao/empresas/empresasConfig.module.css";
import styles from "../cardChavesApi/cardChavesApi.module.css";
import Esqueleto from "@/components/esqueleto/esqueleto";
import SegredoUnico from "../segredoUnico/segredoUnico";
import { integracoesService } from "@/services/integracoesService";
import type { EntregaWebhook, Webhook } from "@/@types/integracao";
import { dataHora } from "@/utils/pedido";

const LIMITE = 5;

const CLASSE_ENTREGA: Record<string, string> = {
  entregue: styles.entregaOk,
  falhou: styles.entregaFalha,
  pendente: styles.entregaPendente,
};

interface CardWebhooksProps {
  webhooks: Webhook[] | null;
  onAlterado: (mensagem: string) => void;
}

// Endereços que recebem os eventos dos pedidos (criado, roteirizado, entregue...)
export default function CardWebhooks({ webhooks, onAlterado }: CardWebhooksProps) {
  const [url, setUrl] = useState("");
  const [criando, setCriando] = useState(false);
  const [segredo, setSegredo] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [entregas, setEntregas] = useState<EntregaWebhook[] | null>(null);
  const [erro, setErro] = useState("");

  const noLimite = (webhooks?.length ?? 0) >= LIMITE;

  async function executar(id: string, acao: () => Promise<{ mensagem: string }>) {
    setErro("");
    setOcupado(id);
    try {
      const r = await acao();
      onAlterado(r.mensagem);
      return true;
    } catch (e) {
      setErro((e as Error).message);
      return false;
    } finally {
      setOcupado(null);
    }
  }

  async function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!url.trim()) return;
    setErro("");
    setCriando(true);
    try {
      const r = await integracoesService.criarWebhook(url.trim());
      setSegredo(r.webhook.segredo);
      setUrl("");
      onAlterado(r.mensagem);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCriando(false);
    }
  }

  async function carregarEntregas(id: string) {
    setEntregas(null);
    try {
      setEntregas(await integracoesService.listarEntregas(id));
    } catch (e) {
      setEntregas([]);
      setErro((e as Error).message);
    }
  }

  function alternarEntregas(id: string) {
    if (abertoId === id) {
      setAbertoId(null);
      return;
    }
    setAbertoId(id);
    carregarEntregas(id);
  }

  async function testar(w: Webhook) {
    const ok = await executar(w.id, () => integracoesService.testarWebhook(w.id));
    // O envio roda em segundo plano (a cada 5 s): abre as entregas e atualiza depois
    if (ok) {
      setAbertoId(w.id);
      carregarEntregas(w.id);
      setTimeout(() => carregarEntregas(w.id), 7000);
    }
  }

  async function remover(w: Webhook) {
    if (confirmando !== w.id) {
      setConfirmando(w.id);
      return;
    }
    await executar(w.id, () => integracoesService.removerWebhook(w.id));
    setConfirmando(null);
    if (abertoId === w.id) setAbertoId(null);
  }

  return (
    <article className={styles.card}>
      <header className={styles.cabecalho}>
        <span className={styles.iconeTitulo} aria-hidden="true">
          <TbWebhook />
        </span>
        <div>
          <h2>Webhooks</h2>
          <span className={styles.subtitulo}>O Perg avisa seu sistema quando um pedido muda (até {LIMITE} endereços, só https).</span>
        </div>
        <Link href="/integracao#webhooks" target="_blank" className={styles.linkDocs}>
          Documentação <TbExternalLink aria-hidden="true" />
        </Link>
      </header>

      <form className={styles.formulario} onSubmit={criar}>
        <input
          className={base.input}
          type="url"
          placeholder="https://seusistema.com.br/webhooks/perg"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={noLimite}
          aria-label="URL do novo webhook"
        />
        <button type="submit" className={botoes.botaoPrimario} disabled={criando || noLimite || !url.trim()}>
          {criando ? "Adicionando..." : "Adicionar"}
        </button>
      </form>

      {segredo && <SegredoUnico titulo="Segredo do webhook" valor={segredo} onFechar={() => setSegredo(null)} />}
      {erro && <p role="alert" className={styles.erro}>{erro}</p>}

      {webhooks === null ? (
        <div className={styles.lista} aria-busy="true">
          <Esqueleto largura="100%" altura="3.2rem" />
          <Esqueleto largura="100%" altura="3.2rem" />
        </div>
      ) : webhooks.length === 0 ? (
        <span className={styles.vazio}>Nenhum webhook cadastrado.</span>
      ) : (
        <ul className={styles.lista}>
          {webhooks.map((w) => (
            <li key={w.id} className={`${styles.item} ${w.ativo ? "" : styles.itemInativo}`}>
              <div className={styles.linhaItem}>
                <span className={styles.nome} title={w.url}>{w.url}</span>
                <span className={`${styles.selo} ${w.ativo && w.falhasSeguidas === 0 ? "" : styles.seloAlerta}`}>
                  {!w.ativo ? "Pausado" : w.falhasSeguidas > 0 ? `${w.falhasSeguidas} falha(s)` : "Ativo"}
                </span>
              </div>
              <span className={styles.detalhe}>Criado em {dataHora(w.criadoEm)}</span>
              <div className={styles.acoes}>
                <button type="button" className={styles.acao} onClick={() => testar(w)} disabled={ocupado === w.id || !w.ativo}>
                  <TbSend aria-hidden="true" /> Testar
                </button>
                <button type="button" className={styles.acao} onClick={() => alternarEntregas(w.id)} aria-expanded={abertoId === w.id}>
                  {abertoId === w.id ? "Ocultar envios" : "Ver envios"}
                </button>
                <button
                  type="button"
                  className={styles.acao}
                  disabled={ocupado === w.id}
                  onClick={() => executar(w.id, () => integracoesService.atualizarWebhook(w.id, w.url, !w.ativo))}
                >
                  {w.ativo ? <TbPlayerPause aria-hidden="true" /> : <TbPlayerPlay aria-hidden="true" />}
                  {w.ativo ? "Pausar" : "Ativar"}
                </button>
                <button
                  type="button"
                  className={`${styles.acao} ${styles.acaoPerigo}`}
                  disabled={ocupado === w.id}
                  onClick={() => remover(w)}
                  onBlur={() => setConfirmando((atual) => (atual === w.id ? null : atual))}
                >
                  <TbTrash aria-hidden="true" /> {confirmando === w.id ? "Confirmar remoção" : "Remover"}
                </button>
              </div>

              {abertoId === w.id && (
                <ul className={styles.entregas} aria-label="Últimos envios">
                  {entregas === null ? (
                    <li className={styles.detalhe}>Carregando...</li>
                  ) : entregas.length === 0 ? (
                    <li className={styles.detalhe}>Nenhum envio ainda. Use “Testar” para mandar um ping.</li>
                  ) : (
                    entregas.map((en) => (
                      <li key={en.id} className={styles.entrega}>
                        <span>{en.evento}</span>
                        <span className={CLASSE_ENTREGA[en.status] ?? ""}>
                          {en.status}
                          {en.ultimoStatusHttp ? ` (${en.ultimoStatusHttp})` : ""}
                        </span>
                        <span>{dataHora(en.entregueEm ?? en.criadoEm)}</span>
                        {en.status !== "entregue" && en.ultimoErro && <small>{en.ultimoErro}</small>}
                      </li>
                    ))
                  )}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
