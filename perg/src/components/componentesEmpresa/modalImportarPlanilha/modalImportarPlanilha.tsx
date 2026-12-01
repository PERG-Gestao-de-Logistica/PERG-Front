import { useEffect, useRef, useState } from "react";
import { IoClose } from "react-icons/io5";
import { TbCheck, TbDownload, TbFileSpreadsheet, TbUpload } from "react-icons/tb";
// Mesmo visual do modal de novo pedido; o arquivo próprio só traz o que é desta tela
import base from "../modalNovoPedido/modalNovoPedido.module.css";
import styles from "./modalImportarPlanilha.module.css";
import { importacoesService } from "@/services/importacoesService";
import { origensService } from "@/services/origensService";
import type { Importacao, ImportacaoResumo } from "@/@types/importacao";
import type { ModalidadePedido } from "@/@types/pedido";
import type { Origem } from "@/@types/origem";

interface ModalImportarPlanilhaProps {
  aberto: boolean;
  onFechar: () => void;
  // Avisado quando a importação termina (para a tela recarregar os pedidos)
  onConcluida: () => void;
}

type Passo = "enviar" | "colunas" | "importando";

const TAMANHO_MAXIMO = 5 * 1024 * 1024;
const INTERVALO_PROGRESSO = 2000;
const MODALIDADES: { valor: ModalidadePedido; nome: string }[] = [
  { valor: "MesmoDia", nome: "Mesmo dia" },
  { valor: "Agendada", nome: "Agendada" },
  { valor: "Retirada", nome: "Retirada" },
];
const NOME_STATUS: Record<string, string> = {
  enviada: "Enviada",
  mapeando: "Lendo",
  aguardando_confirmacao: "Aguardando confirmação",
  processando: "Importando",
  concluida: "Concluída",
  falhou: "Falhou",
};
const NAO_USAR = "";

const dataHora = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export default function ModalImportarPlanilha({ aberto, onFechar, onConcluida }: ModalImportarPlanilhaProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const entradaArquivo = useRef<HTMLInputElement>(null);

  const [passo, setPasso] = useState<Passo>("enviar");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [arrastando, setArrastando] = useState(false);
  const [origens, setOrigens] = useState<Origem[]>([]);
  const [origemId, setOrigemId] = useState("");
  const [recentes, setRecentes] = useState<ImportacaoResumo[]>([]);
  const [importacao, setImportacao] = useState<Importacao | null>(null);
  const [mapeamento, setMapeamento] = useState<Record<string, string>>({});
  const [modalidade, setModalidade] = useState<ModalidadePedido>("MesmoDia");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Ao abrir: volta para o primeiro passo, carrega as origens e as importações recentes
  useEffect(() => {
    if (!aberto) return;
    setPasso("enviar");
    setArquivo(null);
    setImportacao(null);
    setMapeamento({});
    setModalidade("MesmoDia");
    setErro("");
    origensService
      .listar()
      .then((lista) => {
        setOrigens(lista);
        setOrigemId(lista.find((o) => o.padrao)?.id ?? lista[0]?.id ?? "");
      })
      .catch(() => setOrigens([]));
    importacoesService
      .listar()
      .then((lista) => setRecentes(lista.slice(0, 4)))
      .catch(() => setRecentes([]));
  }, [aberto]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (aberto) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [aberto]);

  // Enquanto importa: consulta o progresso a cada 2 s
  useEffect(() => {
    if (!aberto || passo !== "importando" || !importacao || importacao.status !== "processando") return;
    const timer = setTimeout(async () => {
      try {
        const atual = await importacoesService.obter(importacao.id);
        setImportacao(atual);
        if (atual.status === "concluida") onConcluida();
      } catch {
        // tenta de novo na próxima volta
      }
    }, INTERVALO_PROGRESSO);
    return () => clearTimeout(timer);
  }, [aberto, passo, importacao, onConcluida]);

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) onFechar();
  }

  function escolherArquivo(lista: FileList | null) {
    const escolhido = lista?.[0];
    if (!escolhido) return;
    const extensao = escolhido.name.toLowerCase().split(".").pop();
    if (extensao !== "xlsx" && extensao !== "csv") {
      setErro("Formato não aceito. Envie .xlsx (Excel) ou .csv. Se for .xls antigo, salve como .xlsx.");
      return;
    }
    if (escolhido.size > TAMANHO_MAXIMO) {
      setErro("A planilha pode ter no máximo 5 MB.");
      return;
    }
    setErro("");
    setArquivo(escolhido);
  }

  // Passo 2 com o que a API leu: colunas, sugestão de ligação e amostra
  function irParaColunas(lida: Importacao) {
    setImportacao(lida);
    setMapeamento({ ...(lida.mapeamentoSugerido ?? {}) });
    setPasso("colunas");
  }

  async function enviar() {
    if (!arquivo) return setErro("Escolha a planilha.");
    setErro("");
    setEnviando(true);
    try {
      const { importacao: lida } = await importacoesService.enviar(arquivo, origemId || undefined);
      irParaColunas(lida);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  // Reabre uma importação recente: continua de onde parou
  async function abrirRecente(id: string) {
    setErro("");
    try {
      const atual = await importacoesService.obter(id);
      if (atual.status === "aguardando_confirmacao") irParaColunas(atual);
      else {
        setImportacao(atual);
        setPasso("importando");
      }
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function confirmar() {
    if (!importacao) return;
    const faltando = (importacao.campos ?? []).filter((c) => c.obrigatorio && !mapeamento[c.campo]).map((c) => c.descricao);
    if (faltando.length > 0) return setErro(`Escolha a coluna de: ${faltando.join(", ")}.`);

    const somenteUsados: Record<string, string> = Object.fromEntries(
      Object.entries(mapeamento).filter(([, coluna]) => coluna !== NAO_USAR)
    ) as Record<string, string>;
    setErro("");
    setEnviando(true);
    try {
      const { importacao: atual } = await importacoesService.confirmar(importacao.id, somenteUsados, modalidade);
      setImportacao(atual);
      setPasso("importando");
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  const colunasUsadas = Object.values(mapeamento).filter(Boolean);
  const total = importacao?.totalLinhas ?? 0;
  const processadas = (importacao?.linhasImportadas ?? 0) + (importacao?.linhasComErro ?? 0);
  const porcentagem = total > 0 ? Math.min(100, Math.round((processadas / total) * 100)) : 0;
  const PASSOS: { chave: Passo; nome: string }[] = [
    { chave: "enviar", nome: "Enviar planilha" },
    { chave: "colunas", nome: "Ligar colunas" },
    { chave: "importando", nome: "Importação" },
  ];
  const indicePasso = PASSOS.findIndex((p) => p.chave === passo);

  return (
    <dialog
      ref={dialogRef}
      className={`${base.modal} ${styles.modal}`}
      onClose={onFechar}
      onClick={handleBackdropClick}
      aria-labelledby="titulo-modal-importar"
    >
      <article className={base.conteudoModal}>
        <header className={base.cabecalhoModal}>
          <span className={base.iconeTitulo} aria-hidden="true">
            <TbFileSpreadsheet />
          </span>
          <hgroup className={base.titulosModal}>
            <h2 id="titulo-modal-importar">Importar planilha</h2>
            <p>Crie vários pedidos de uma vez a partir de um Excel ou CSV.</p>
          </hgroup>
          <button type="button" onClick={onFechar} className={base.botaoFechar} aria-label="Fechar modal">
            <IoClose size={22} />
          </button>
        </header>

        <ol className={styles.passos} aria-label="Etapas da importação">
          {PASSOS.map((p, i) => (
            <li
              key={p.chave}
              className={`${styles.passo} ${i === indicePasso ? styles.passoAtual : ""} ${i < indicePasso ? styles.passoFeito : ""}`}
              aria-current={i === indicePasso ? "step" : undefined}
            >
              <span className={styles.numeroPasso}>{i < indicePasso ? <TbCheck aria-hidden="true" /> : i + 1}</span>
              {p.nome}
            </li>
          ))}
        </ol>

        {/* ----- 1. Enviar ----- */}
        {passo === "enviar" && (
          <section className={base.formulario}>
            <button
              type="button"
              className={`${styles.areaArquivo} ${arrastando ? styles.areaArrastando : ""} ${arquivo ? styles.areaComArquivo : ""}`}
              onClick={() => entradaArquivo.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setArrastando(true);
              }}
              onDragLeave={() => setArrastando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastando(false);
                escolherArquivo(e.dataTransfer.files);
              }}
            >
              <TbUpload className={styles.iconeArea} aria-hidden="true" />
              {arquivo ? (
                <>
                  <strong>{arquivo.name}</strong>
                  <span>{(arquivo.size / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} KB · clique para trocar</span>
                </>
              ) : (
                <>
                  <strong>Arraste a planilha aqui ou clique para escolher</strong>
                  <span>.xlsx ou .csv, até 5 MB. A primeira linha precisa ter o nome das colunas.</span>
                </>
              )}
            </button>
            <input
              ref={entradaArquivo}
              type="file"
              accept=".xlsx,.csv"
              hidden
              onChange={(e) => {
                escolherArquivo(e.target.files);
                e.target.value = "";
              }}
            />

            <div className={styles.linhaOpcoes}>
              {origens.length > 1 && (
                <label className={base.campo}>
                  <span className={base.rotulo}>Origem de coleta</span>
                  <select className={base.input} value={origemId} onChange={(e) => setOrigemId(e.target.value)}>
                    {origens.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.nome}
                        {o.padrao ? " (padrão)" : ""}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <a href={importacoesService.urlModelo} className={styles.linkModelo} download>
                <TbDownload aria-hidden="true" />
                Baixar planilha modelo
              </a>
            </div>

            {recentes.length > 0 && (
              <div className={styles.recentes}>
                <span className={styles.tituloRecentes}>Importações recentes</span>
                <ul>
                  {recentes.map((r) => (
                    <li key={r.id}>
                      <button type="button" className={styles.itemRecente} onClick={() => abrirRecente(r.id)}>
                        <span className={styles.nomeRecente}>{r.arquivoNome}</span>
                        <span className={styles.detalheRecente}>
                          {dataHora(r.criadoEm)}
                          {r.status === "concluida" && ` · ${r.linhasImportadas} pedidos`}
                          {r.linhasComErro > 0 && ` · ${r.linhasComErro} com erro`}
                        </span>
                        <span className={`${styles.statusRecente} ${styles[`status_${r.status}`] ?? ""}`}>
                          {NOME_STATUS[r.status] ?? r.status}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* ----- 2. Ligar colunas ----- */}
        {passo === "colunas" && importacao && (
          <section className={base.formulario}>
            <p className={styles.explicacao}>
              <strong>{importacao.arquivoNome}</strong>
              {importacao.totalLinhas != null && ` · ${importacao.totalLinhas} ${importacao.totalLinhas === 1 ? "linha" : "linhas"}`}. Diga qual
              coluna da planilha corresponde a cada informação do pedido. Já deixamos sugerido o que deu para reconhecer.
            </p>

            <div className={styles.gradeCampos}>
              {(importacao.campos ?? []).map((c) => (
                <label key={c.campo} className={base.campo}>
                  <span className={base.rotulo}>
                    {c.descricao}
                    {c.obrigatorio && <span className={styles.obrigatorio}> *</span>}
                  </span>
                  <select
                    className={`${base.input} ${c.obrigatorio && !mapeamento[c.campo] ? styles.selectPendente : ""}`}
                    value={mapeamento[c.campo] ?? NAO_USAR}
                    onChange={(e) => setMapeamento((atual) => ({ ...atual, [c.campo]: e.target.value }))}
                  >
                    <option value={NAO_USAR}>{c.obrigatorio ? "Escolha a coluna" : "Não usar"}</option>
                    {(importacao.colunas ?? []).map((coluna) => (
                      <option key={coluna} value={coluna}>
                        {coluna}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <div className={base.campo}>
              <span className={base.rotulo}>Modalidade quando a planilha não informar</span>
              <div className={base.seletorTipo} role="group" aria-label="Modalidade padrão">
                {MODALIDADES.map((m) => (
                  <button
                    key={m.valor}
                    type="button"
                    aria-pressed={modalidade === m.valor}
                    className={`${base.botaoTipo} ${modalidade === m.valor ? base.botaoTipoAtivo : ""}`}
                    onClick={() => setModalidade(m.valor)}
                  >
                    {m.nome}
                  </button>
                ))}
              </div>
            </div>

            {(importacao.amostra?.length ?? 0) > 0 && colunasUsadas.length > 0 && (
              <div className={styles.amostra}>
                <span className={styles.tituloRecentes}>Prévia das primeiras linhas</span>
                <div className={styles.tabelaRolagem}>
                  <table className={styles.tabela}>
                    <thead>
                      <tr>
                        {(importacao.campos ?? [])
                          .filter((c) => mapeamento[c.campo])
                          .map((c) => (
                            <th key={c.campo}>{c.descricao}</th>
                          ))}
                      </tr>
                    </thead>
                    <tbody>
                      {importacao.amostra!.map((linha, i) => (
                        <tr key={i}>
                          {(importacao.campos ?? [])
                            .filter((c) => mapeamento[c.campo])
                            .map((c) => (
                              <td key={c.campo}>{linha[mapeamento[c.campo]] || "—"}</td>
                            ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ----- 3. Importação ----- */}
        {passo === "importando" && importacao && (
          <section className={base.formulario} aria-live="polite">
            {importacao.status === "processando" && (
              <>
                <p className={styles.explicacao}>
                  Importando <strong>{importacao.arquivoNome}</strong>. Os pedidos aparecem aos poucos na tela; cada endereço é localizado no
                  mapa. Pode fechar esta janela: você recebe uma notificação quando terminar.
                </p>
                <div className={styles.barra} role="progressbar" aria-valuenow={porcentagem} aria-valuemin={0} aria-valuemax={100}>
                  <span style={{ width: `${porcentagem}%` }} />
                </div>
                <span className={styles.contagem}>
                  {processadas} de {total || "?"} linhas · {importacao.linhasImportadas} importadas
                  {importacao.linhasComErro > 0 && ` · ${importacao.linhasComErro} com erro`}
                </span>
              </>
            )}

            {importacao.status === "concluida" && (
              <div className={styles.resultado}>
                <TbCheck className={styles.iconeResultado} aria-hidden="true" />
                <div>
                  <strong>
                    {importacao.linhasImportadas} {importacao.linhasImportadas === 1 ? "pedido importado" : "pedidos importados"}
                  </strong>
                  <span>
                    {importacao.linhasComErro > 0
                      ? `${importacao.linhasComErro} ${importacao.linhasComErro === 1 ? "linha ficou" : "linhas ficaram"} de fora. Corrija na planilha e importe só essas de novo.`
                      : "Nenhuma linha com erro."}
                  </span>
                </div>
              </div>
            )}

            {importacao.status === "falhou" && (
              <p role="alert" className={styles.erro}>
                A importação não pôde ser concluída. Confira o arquivo e tente de novo.
              </p>
            )}

            {importacao.erros.length > 0 && (
              <div className={styles.erros}>
                <span className={styles.tituloRecentes}>Linhas com erro</span>
                <ul>
                  {importacao.erros.map((e) => (
                    <li key={`${e.linha}-${e.motivo}`}>
                      <strong>Linha {e.linha}</strong>
                      <span>{e.motivo}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {erro && (
          <p role="alert" className={styles.erro}>
            {erro}
          </p>
        )}

        <footer className={base.rodapeModal}>
          <div className={base.botoes}>
            {passo === "enviar" && (
              <>
                <button type="button" onClick={onFechar} className={base.botaoCancelar}>
                  Cancelar
                </button>
                <button type="button" onClick={enviar} className={base.botaoSalvarAlteracao} disabled={!arquivo || enviando}>
                  <TbUpload aria-hidden="true" />
                  {enviando ? "Enviando..." : "Enviar planilha"}
                </button>
              </>
            )}
            {passo === "colunas" && (
              <>
                <button type="button" onClick={() => setPasso("enviar")} className={base.botaoCancelar}>
                  Voltar
                </button>
                <button type="button" onClick={confirmar} className={base.botaoSalvarAlteracao} disabled={enviando}>
                  <TbCheck aria-hidden="true" />
                  {enviando
                    ? "Confirmando..."
                    : importacao?.totalLinhas
                      ? `Importar ${importacao.totalLinhas} ${importacao.totalLinhas === 1 ? "pedido" : "pedidos"}`
                      : "Importar pedidos"}
                </button>
              </>
            )}
            {passo === "importando" && (
              <button type="button" onClick={onFechar} className={base.botaoSalvarAlteracao}>
                {importacao?.status === "processando" ? "Fechar e continuar em segundo plano" : "Ver pedidos"}
              </button>
            )}
          </div>
        </footer>
      </article>
    </dialog>
  );
}
