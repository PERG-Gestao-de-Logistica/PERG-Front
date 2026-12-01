import { useEffect, useRef } from "react";
import { IoClose } from "react-icons/io5";
import { TbFileText } from "react-icons/tb";
import styles from "./modalArquivoAdmin.module.css";

interface ModalArquivoAdminProps {
  aberto: boolean;
  titulo: string;
  subtitulo?: string;
  // Com a API, vira a URL do arquivo (GET /api/Backoffice/documentos/{id}/arquivo)
  urlArquivo?: string | null;
  onFechar: () => void;
}

// Ampliação do documento enviado pelo entregador
export default function ModalArquivoAdmin({ aberto, titulo, subtitulo, urlArquivo, onFechar }: ModalArquivoAdminProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (aberto && !dialog.open) dialog.showModal();
    if (!aberto && dialog.open) dialog.close();
  }, [aberto]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      onClose={onFechar}
      onClick={(e) => e.target === dialogRef.current && onFechar()}
      aria-labelledby="titulo-modal-arquivo"
    >
      <header className={styles.cabecalho}>
        <div>
          <h2 id="titulo-modal-arquivo" className={styles.titulo}>{titulo}</h2>
          {subtitulo && <span className={styles.subtitulo}>{subtitulo}</span>}
        </div>
        <button type="button" className={styles.botaoFechar} onClick={onFechar} aria-label="Fechar">
          <IoClose aria-hidden="true" />
        </button>
      </header>

      <div className={styles.visualizacao}>
        {urlArquivo ? (
          <img src={urlArquivo} alt={titulo} className={styles.imagem} />
        ) : (
          <div className={styles.semArquivo}>
            <TbFileText aria-hidden="true" />
            <span>Pré-visualização do arquivo</span>
            <small>Os dados desta tela ainda são de exemplo</small>
          </div>
        )}
      </div>
    </dialog>
  );
}
