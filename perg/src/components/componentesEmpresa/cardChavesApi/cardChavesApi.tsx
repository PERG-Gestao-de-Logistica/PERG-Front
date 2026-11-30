import { useState } from "react";
import Link from "next/link";
import { TbExternalLink, TbKey } from "react-icons/tb";
import base from "../modalNovoPedido/modalNovoPedido.module.css";
import botoes from "@/pages/painelEmpresa/configuracao/empresas/empresasConfig.module.css";
import styles from "./cardChavesApi.module.css";
import Esqueleto from "@/components/esqueleto/esqueleto";
import SegredoUnico from "../segredoUnico/segredoUnico";
import { integracoesService } from "@/services/integracoesService";
import type { ChaveApi } from "@/@types/integracao";
import { dataHora } from "@/utils/pedido";

interface CardChavesApiProps {
  chaves: ChaveApi[] | null;
  onAlterado: (mensagem: string) => void;
}

// Chaves que o sistema de vendas usa para mandar pedidos (cabeçalho X-Api-Key)
export default function CardChavesApi({ chaves, onAlterado }: CardChavesApiProps) {
  const [nome, setNome] = useState("");
  const [criando, setCriando] = useState(false);
  const [chaveNova, setChaveNova] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [erro, setErro] = useState("");

  // Revogadas não servem mais para nada: só a contagem aparece
  const ativas = chaves?.filter((c) => c.ativa) ?? null;
  const revogadas = (chaves?.length ?? 0) - (ativas?.length ?? 0);

  async function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!nome.trim()) return;
    setErro("");
    setCriando(true);
    try {
      const r = await integracoesService.criarChave(nome.trim());
      setChaveNova(r.chaveCompleta);
      setNome("");
      onAlterado(`Chave "${r.chave.nome}" criada.`);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCriando(false);
    }
  }

  async function revogar(chave: ChaveApi) {
    // Primeiro clique pede confirmação; o segundo revoga
    if (confirmando !== chave.id) {
      setConfirmando(chave.id);
      return;
    }
    setErro("");
    setOcupado(chave.id);
    try {
      const r = await integracoesService.revogarChave(chave.id);
      onAlterado(r.mensagem);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setOcupado(null);
      setConfirmando(null);
    }
  }

  return (
    <article className={styles.card}>
      <header className={styles.cabecalho}>
        <span className={styles.iconeTitulo} aria-hidden="true">
          <TbKey />
        </span>
        <div>
          <h2>Chaves de API</h2>
          <span className={styles.subtitulo}>Seu sistema de vendas usa a chave para criar e consultar pedidos no Perg.</span>
        </div>
        <Link href="/integracao" target="_blank" className={styles.linkDocs}>
          Documentação <TbExternalLink aria-hidden="true" />
        </Link>
      </header>

      <form className={styles.formulario} onSubmit={criar}>
        <input
          className={base.input}
          maxLength={100}
          placeholder='Nome da chave (ex.: "ERP", "Site")'
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          aria-label="Nome da nova chave"
        />
        <button type="submit" className={botoes.botaoPrimario} disabled={criando || !nome.trim()}>
          {criando ? "Gerando..." : "Gerar chave"}
        </button>
      </form>

      {chaveNova && <SegredoUnico titulo="Nova chave de API" valor={chaveNova} onFechar={() => setChaveNova(null)} />}
      {erro && <p role="alert" className={styles.erro}>{erro}</p>}

      {ativas === null ? (
        <div className={styles.lista} aria-busy="true">
          <Esqueleto largura="100%" altura="3.2rem" />
          <Esqueleto largura="100%" altura="3.2rem" />
        </div>
      ) : ativas.length === 0 ? (
        <span className={styles.vazio}>Nenhuma chave ativa.</span>
      ) : (
        <ul className={styles.lista}>
          {ativas.map((c) => (
            <li key={c.id} className={styles.item}>
              <div className={styles.linhaItem}>
                <span className={styles.nome}>{c.nome}</span>
                <span className={styles.selo}>Ativa</span>
              </div>
              <span className={styles.detalhe}>
                <code>{c.inicio}…</code> · criada em {dataHora(c.criadoEm)} ·{" "}
                {c.ultimoUsoEm ? `último uso ${dataHora(c.ultimoUsoEm)}` : "nunca usada"}
              </span>
              <div className={styles.acoes}>
                <button
                  type="button"
                  className={`${styles.acao} ${styles.acaoPerigo}`}
                  onClick={() => revogar(c)}
                  onBlur={() => setConfirmando((atual) => (atual === c.id ? null : atual))}
                  disabled={ocupado === c.id}
                >
                  {ocupado === c.id ? "Revogando..." : confirmando === c.id ? "Confirmar revogação" : "Revogar"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {revogadas > 0 && (
        <span className={styles.vazio}>
          {revogadas} {revogadas === 1 ? "chave revogada" : "chaves revogadas"}
        </span>
      )}
    </article>
  );
}
