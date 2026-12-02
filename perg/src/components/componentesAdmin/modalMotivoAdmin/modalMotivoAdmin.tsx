import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { IoClose } from "react-icons/io5";
import { TbCheck, TbMail } from "react-icons/tb";
import { artigoDocumento, nomeDocumento as nomeDoTipo } from "@/@types/entregador";
import type { MotivoPronto, TipoDocumento } from "@/@types/entregador";
import styles from "./modalMotivoAdmin.module.css";

const LIMITE_MENSAGEM = 500;

interface ModalMotivoAdminProps {
  aberto: boolean;
  titulo: string;
  subtitulo?: string;
  motivos: MotivoPronto[];
  // Documento das mensagens prontas (ex.: "CRLV" vira "do CRLV"; "CNH" vira "da CNH")
  documento?: TipoDocumento;
  // Texto do quadro de aviso, acima dos botões
  aviso?: ReactNode;
  textoConfirmar: string;
  onFechar: () => void;
  onConfirmar: (motivo: string, mensagem: string) => void;
}

// Modal de motivo: rejeitar documento, reprovar cadastro e suspender entregador
export default function ModalMotivoAdmin({
  aberto,
  titulo,
  subtitulo,
  motivos,
  documento,
  aviso,
  textoConfirmar,
  onFechar,
  onConfirmar,
}: ModalMotivoAdminProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [motivo, setMotivo] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState("");

  // Abre e fecha o <dialog> nativo; ao abrir, começa sem motivo escolhido
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (aberto) {
      setMotivo(null);
      setMensagem("");
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [aberto]);

  function escolherMotivo(opcao: MotivoPronto) {
    setMotivo(opcao.rotulo);
    const artigo = documento ? artigoDocumento(documento) : "o";
    const nome = documento ? nomeDoTipo(documento) : "documento";
    setMensagem(
      opcao.mensagem
        .replaceAll("{do documento}", `d${artigo} ${nome}`)
        .replaceAll("{O documento}", `${artigo.toUpperCase()} ${nome}`)
        .replaceAll("{o documento}", `${artigo} ${nome}`)
        .replaceAll("{o}", artigo)
    );
  }

  function fecharNoFundo(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) onFechar();
  }

  const outro = motivo === "Outro";
  const podeConfirmar = !!motivo && (!outro || mensagem.trim().length > 0);

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      onClose={onFechar}
      onClick={fecharNoFundo}
      aria-labelledby="titulo-modal-motivo"
    >
      <form
        className={styles.conteudo}
        onSubmit={(e) => {
          e.preventDefault();
          if (podeConfirmar && motivo) onConfirmar(motivo, mensagem.trim());
        }}
      >
        <header className={styles.cabecalho}>
          <div>
            <h2 id="titulo-modal-motivo" className={styles.titulo}>{titulo}</h2>
            {subtitulo && <span className={styles.subtitulo}>{subtitulo}</span>}
          </div>
          <button type="button" className={styles.botaoFechar} onClick={onFechar} aria-label="Fechar">
            <IoClose aria-hidden="true" />
          </button>
        </header>

        <fieldset className={styles.grupo}>
          <legend className={styles.rotulo}>Motivo</legend>
          <div className={styles.motivos}>
            {motivos.map((opcao) => {
              const ativo = motivo === opcao.rotulo;
              return (
                <button
                  key={opcao.rotulo}
                  type="button"
                  className={`${styles.motivo} ${ativo ? styles.motivoAtivo : ""}`}
                  aria-pressed={ativo}
                  onClick={() => escolherMotivo(opcao)}
                >
                  {ativo && <TbCheck aria-hidden="true" />}
                  {opcao.rotulo}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className={styles.grupo}>
          <label htmlFor="mensagem-motivo" className={styles.rotulo}>Mensagem para o entregador</label>
          <textarea
            id="mensagem-motivo"
            className={styles.mensagem}
            rows={3}
            maxLength={LIMITE_MENSAGEM}
            placeholder={outro ? "Explique o motivo para o entregador" : "Escolha um motivo acima"}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
          />
          <span className={styles.contador}>
            {outro ? "Obrigatório" : "Opcional"} · {mensagem.length}/{LIMITE_MENSAGEM}
          </span>
        </div>

        {aviso && (
          <p className={styles.aviso}>
            <TbMail aria-hidden="true" />
            <span>{aviso}</span>
          </p>
        )}

        <footer className={styles.rodape}>
          <button type="button" className={styles.botaoCancelar} onClick={onFechar}>
            Cancelar
          </button>
          <button type="submit" className={styles.botaoConfirmar} disabled={!podeConfirmar}>
            {textoConfirmar}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
