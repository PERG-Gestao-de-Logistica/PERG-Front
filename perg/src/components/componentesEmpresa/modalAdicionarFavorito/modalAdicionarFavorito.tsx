import { useEffect, useMemo, useRef, useState } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { TbSearch } from "react-icons/tb";
import base from "../modalNovoPedido/modalNovoPedido.module.css";
import styles from "./modalAdicionarFavorito.module.css";
import { ICONE_VEICULO, NOME_VEICULO, SITUACAO } from "../cardFavoritos/cardFavoritos";
import type { EntregadorRede } from "@/@types/rota";
import { iniciais } from "@/utils/rota";

interface ModalAdicionarFavoritoProps {
  aberto: boolean;
  // Entregadores da rede que ainda não são favoritos
  candidatos: EntregadorRede[];
  favoritandoId: string | null;
  onFavoritar: (entregador: EntregadorRede) => void;
  onFechar: () => void;
}

// Escolhe um entregador da rede para virar favorito (só quem já entregou para a loja)
export default function ModalAdicionarFavorito({ aberto, candidatos, favoritandoId, onFavoritar, onFechar }: ModalAdicionarFavoritoProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (aberto) {
      setBusca("");
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [aberto]);

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) onFechar();
  }

  // Quem já entregou para a loja aparece primeiro
  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return candidatos
      .filter((e) => !termo || e.nome.toLowerCase().includes(termo) || (e.veiculoPlaca ?? "").toLowerCase().includes(termo))
      .sort((a, b) => b.entregasComLoja - a.entregasComLoja || a.nome.localeCompare(b.nome, "pt-BR"));
  }, [candidatos, busca]);

  return (
    <dialog ref={dialogRef} className={base.modal} onClose={onFechar} onClick={handleBackdropClick} aria-labelledby="titulo-adicionar-favorito">
      <article className={`${base.conteudoModal} ${styles.conteudo}`}>
        <header className={base.cabecalhoModal}>
          <span className={base.iconeTitulo} aria-hidden="true">
            <FaHeart />
          </span>
          <hgroup className={base.titulosModal}>
            <h2 id="titulo-adicionar-favorito">Adicionar favorito</h2>
            <p>Favoritos recebem suas rotas antes da rede Perg. Só dá para favoritar quem já entregou para a sua loja.</p>
          </hgroup>
          <button type="button" onClick={onFechar} className={base.botaoFechar} aria-label="Fechar modal">
            <IoClose size={22} />
          </button>
        </header>

        <label className={styles.busca}>
          <TbSearch aria-hidden="true" />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome ou placa" aria-label="Buscar entregador" />
        </label>

        {lista.length === 0 ? (
          <p className={styles.vazio}>Nenhum entregador encontrado.</p>
        ) : (
          <ul className={styles.lista}>
            {lista.map((e) => {
              const Icone = e.veiculoTipo ? ICONE_VEICULO[e.veiculoTipo] : null;
              const situacao = SITUACAO[e.situacao] ?? SITUACAO.Offline;
              const podeFavoritar = e.entregasComLoja > 0;
              return (
                <li key={e.id} className={styles.item}>
                  <span className={styles.avatar} aria-hidden="true">{iniciais(e.nome)}</span>
                  <span className={styles.dados}>
                    <strong>{e.nome}</strong>
                    <small>
                      {Icone && <Icone aria-hidden="true" />}
                      {e.veiculoTipo ? NOME_VEICULO[e.veiculoTipo] : "Sem veículo"}
                      {e.veiculoPlaca ? ` · ${e.veiculoPlaca}` : ""} · {situacao.texto}
                    </small>
                  </span>
                  <span className={styles.entregas}>
                    {e.entregasComLoja} {e.entregasComLoja === 1 ? "entrega" : "entregas"} com você
                  </span>
                  <button
                    type="button"
                    className={styles.botaoFavoritar}
                    disabled={!podeFavoritar || favoritandoId === e.id}
                    onClick={() => onFavoritar(e)}
                    title={podeFavoritar ? "Adicionar aos favoritos" : "Ainda não entregou para a sua loja"}
                  >
                    <FaRegHeart aria-hidden="true" /> Favoritar
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </article>
    </dialog>
  );
}
