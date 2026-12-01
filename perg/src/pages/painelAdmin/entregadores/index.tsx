import { useEffect, useMemo, useState } from "react";
import { TbAlertCircle, TbCircleCheckFilled, TbClock, TbFileText, TbSearch } from "react-icons/tb";
import ModalArquivoAdmin from "@/components/componentesAdmin/modalArquivoAdmin/modalArquivoAdmin";
import ModalMotivoAdmin from "@/components/componentesAdmin/modalMotivoAdmin/modalMotivoAdmin";
import { entregadoresExemplo } from "@/mocks/entregadores";
import {
  MOTIVOS_CADASTRO,
  MOTIVOS_DOCUMENTO,
  MOTIVOS_SUSPENSAO,
  NOME_ABA,
  NOME_STATUS,
} from "@/types/entregador";
import { artigoDocumento, nomeDocumento } from "@/types/entregador";
import type { AbaFila, DocumentoEntregador, EntregadorAdmin, TipoDocumento } from "@/types/entregador";
import styles from "./entregadores.module.css";

// Nome do admin logado (o menu ainda usa dados de exemplo)
const ADMIN_LOGADO = "Lucas";
const ABAS: AbaFila[] = ["EmAnalise", "Ativo", "Suspenso"];

type Modal =
  | { tipo: "documento"; documento: DocumentoEntregador }
  | { tipo: "reprovar" }
  | { tipo: "suspender" }
  | null;

type Pendencia = { tipo: TipoDocumento | "Celular"; falta: string };
type ItemChecklist = { texto: string; situacao: "ok" | "aguardando" | "problema" };

// ----- Formatação -----
const iniciais = (nome: string) =>
  nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

const data = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");
const diaMes = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

function tempoRelativo(iso: string) {
  const minutos = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.round(horas / 24);
  return dias === 1 ? "há 1 dia" : `há ${dias} dias`;
}

const somenteDigitos = (valor: string) => valor.replace(/\D/g, "");

// ----- Regras da análise -----
// Bike não tem placa: dispensa o CRLV
const documentosExigidos = (e: EntregadorAdmin): TipoDocumento[] =>
  e.tipoVeiculo === "Bike" ? ["Selfie", "CNH"] : ["Selfie", "CNH", "CRLV"];

const cnhVencida = (d: DocumentoEntregador | undefined) =>
  !!d?.validade && new Date(`${d.validade}T23:59:59`) < new Date();

function pendencias(e: EntregadorAdmin): Pendencia[] {
  const lista: Pendencia[] = [];
  for (const tipo of documentosExigidos(e)) {
    const d = e.documentos.find((x) => x.tipo === tipo);
    // "a selfie", "a CNH", "o CRLV"
    const artigo = tipo === "CRLV" ? "o" : "a";
    const nome = tipo === "Selfie" ? "selfie" : tipo;
    if (!d) lista.push({ tipo, falta: `o envio d${artigo} ${nome}` });
    else if (d.status === "Pendente") lista.push({ tipo, falta: `aprovar ${artigo} ${nome}` });
    else if (d.status === "Rejeitado") lista.push({ tipo, falta: `o reenvio d${artigo} ${nome}` });
    else if (tipo === "CNH" && cnhVencida(d)) lista.push({ tipo, falta: "uma CNH dentro da validade" });
  }
  if (!e.telefoneConfirmado) lista.push({ tipo: "Celular", falta: "confirmar o celular" });
  return lista;
}

function checklist(e: EntregadorAdmin): ItemChecklist[] {
  const situacaoDoc = (tipo: TipoDocumento): ItemChecklist["situacao"] => {
    const d = e.documentos.find((x) => x.tipo === tipo);
    if (!d || d.status === "Rejeitado" || (tipo === "CNH" && cnhVencida(d))) return "problema";
    return d.status === "Aprovado" ? "ok" : "aguardando";
  };
  const texto = (tipo: TipoDocumento, aprovado: string) => {
    const d = e.documentos.find((x) => x.tipo === tipo);
    const fim = tipo === "CRLV" ? "o" : "a";
    if (!d) return `${tipo} não enviad${fim}`;
    if (d.status === "Rejeitado") return `${tipo} rejeitad${fim}, aguardando reenvio`;
    if (d.status === "Pendente") return `${tipo} aguardando análise`;
    return aprovado;
  };

  const itens: ItemChecklist[] = [
    { texto: texto("Selfie", "Selfie aprovada"), situacao: situacaoDoc("Selfie") },
    {
      texto: e.telefoneConfirmado ? "Celular confirmado" : "Celular não confirmado",
      situacao: e.telefoneConfirmado ? "ok" : "problema",
    },
    {
      texto: cnhVencida(e.documentos.find((x) => x.tipo === "CNH"))
        ? "CNH vencida"
        : texto("CNH", "CNH aprovada e dentro da validade"),
      situacao: situacaoDoc("CNH"),
    },
  ];
  if (e.tipoVeiculo !== "Bike") itens.push({ texto: texto("CRLV", "CRLV aprovado"), situacao: situacaoDoc("CRLV") });
  return itens;
}

// Etiqueta da linha na fila
function etiquetaFila(e: EntregadorAdmin): { texto: string; classe: string } {
  if (e.status === "Ativo") return { texto: "Ativo", classe: styles.etiquetaOk };
  if (e.status === "Suspenso") return { texto: "Suspenso", classe: styles.etiquetaPerigo };
  if (e.documentos.length === 0) return { texto: "Sem documentos", classe: styles.etiquetaNeutra };
  if (e.documentos.some((d) => d.status === "Rejeitado")) return { texto: "Documento rejeitado", classe: styles.etiquetaPerigo };
  const total = pendencias(e).length;
  if (total === 0) return { texto: "Pronto para aprovar", classe: styles.etiquetaOk };
  return { texto: total === 1 ? "1 pendência" : `${total} pendências`, classe: styles.etiquetaAviso };
}

const ETIQUETA_DOCUMENTO: Record<DocumentoEntregador["status"], { texto: string; classe: string }> = {
  Aprovado: { texto: "Aprovado", classe: styles.etiquetaOk },
  Pendente: { texto: "Aguardando", classe: styles.etiquetaAviso },
  Rejeitado: { texto: "Rejeitado", classe: styles.etiquetaPerigo },
};

export default function EntregadoresAdmin() {
  const [entregadores, setEntregadores] = useState<EntregadorAdmin[]>(entregadoresExemplo);
  const [aba, setAba] = useState<AbaFila>("EmAnalise");
  const [busca, setBusca] = useState("");
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [arquivo, setArquivo] = useState<DocumentoEntregador | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  // Fila da aba: em análise do mais antigo para o mais novo; as outras por nome
  const fila = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const digitos = somenteDigitos(termo);
    return entregadores
      .filter((e) => e.status === aba)
      .filter(
        (e) =>
          !termo ||
          e.nome.toLowerCase().includes(termo) ||
          (digitos.length > 0 && somenteDigitos(e.cpf).includes(digitos)) ||
          (e.placa ?? "").toLowerCase().includes(termo)
      )
      .sort((a, b) => (aba === "EmAnalise" ? a.criadoEm.localeCompare(b.criadoEm) : a.nome.localeCompare(b.nome)));
  }, [entregadores, aba, busca]);

  const contagem = (status: AbaFila) => entregadores.filter((e) => e.status === status).length;
  const selecionado = fila.find((e) => e.id === selecionadoId) ?? null;

  // Sempre deixa alguém aberto quando a fila tem gente
  useEffect(() => {
    if (!fila.some((e) => e.id === selecionadoId)) setSelecionadoId(fila[0]?.id ?? null);
  }, [fila, selecionadoId]);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(timer);
  }, [aviso]);

  function atualizar(id: string, mudar: (e: EntregadorAdmin) => EntregadorAdmin) {
    setEntregadores((lista) => lista.map((e) => (e.id === id ? mudar(e) : e)));
  }

  function mudarDocumento(e: EntregadorAdmin, documentoId: string, mudanca: Partial<DocumentoEntregador>) {
    const atualizado: EntregadorAdmin = {
      ...e,
      documentos: e.documentos.map((d) =>
        d.id === documentoId
          ? { ...d, ...mudanca, analisadoPor: ADMIN_LOGADO, analisadoEm: new Date().toISOString() }
          : d
      ),
    };
    atualizar(e.id, () => atualizado);
    return atualizado;
  }

  function aprovarDocumento(e: EntregadorAdmin, d: DocumentoEntregador) {
    const atualizado = mudarDocumento(e, d.id, { status: "Aprovado", motivoRejeicao: null });
    const texto = `${d.tipo} aprovad${artigoDocumento(d.tipo)}.`;
    setAviso(pendencias(atualizado).length === 0 ? `${texto} O cadastro já pode ser aprovado.` : texto);
  }

  function confirmarModal(motivo: string, mensagem: string) {
    if (!selecionado || !modal) return;
    const texto = mensagem || motivo;

    if (modal.tipo === "documento") {
      mudarDocumento(selecionado, modal.documento.id, { status: "Rejeitado", motivoRejeicao: texto });
      setAviso(`${modal.documento.tipo} rejeitad${artigoDocumento(modal.documento.tipo)}. ${selecionado.nome} recebeu o motivo por e-mail.`);
    } else if (modal.tipo === "reprovar") {
      atualizar(selecionado.id, (e) => ({ ...e, status: "Reprovado" }));
      setAviso(`Cadastro de ${selecionado.nome} reprovado. O motivo foi enviado por e-mail.`);
    } else {
      atualizar(selecionado.id, (e) => ({ ...e, status: "Suspenso" }));
      setAviso(`Cadastro de ${selecionado.nome} suspenso: não recebe mais ofertas.`);
    }
    setModal(null);
  }

  function aprovarCadastro(e: EntregadorAdmin) {
    atualizar(e.id, (x) => ({ ...x, status: "Ativo" }));
    setAviso(`Cadastro de ${e.nome} aprovado. O aviso foi enviado por e-mail.`);
  }

  function reativar(e: EntregadorAdmin) {
    atualizar(e.id, (x) => ({ ...x, status: "Ativo" }));
    setAviso(`Cadastro de ${e.nome} reativado.`);
  }

  const pend = selecionado ? pendencias(selecionado) : [];
  const enviados = selecionado?.documentos.length ?? 0;

  return (
    <section className={styles.paginaEntregadores}>
      {aviso && (
        <p className={styles.aviso} role="status">
          <TbCircleCheckFilled aria-hidden="true" />
          {aviso}
        </p>
      )}

      <div className={styles.painel}>
        {/* ----- Fila ----- */}
        <section className={styles.fila} aria-label="Fila de análise">
          <header className={styles.cabecalhoFila}>
            <h2 className={styles.tituloCard}>Fila de análise</h2>
            {aba === "EmAnalise" && <span className={styles.dica}>mais antigos primeiro</span>}
          </header>

          <div className={styles.abas} role="tablist" aria-label="Situação do cadastro">
            {ABAS.map((opcao) => (
              <button
                key={opcao}
                type="button"
                role="tab"
                aria-selected={aba === opcao}
                className={`${styles.aba} ${aba === opcao ? styles.abaAtiva : ""}`}
                onClick={() => setAba(opcao)}
              >
                <span>{NOME_ABA[opcao]}</span>
                <strong>{contagem(opcao)}</strong>
              </button>
            ))}
          </div>

          <label className={styles.busca}>
            <TbSearch aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar por nome, CPF ou placa"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              aria-label="Buscar entregador"
            />
          </label>

          <div className={styles.listaFila}>
            {fila.length === 0 ? (
              <p className={styles.vazio}>{busca ? "Ninguém encontrado com essa busca." : "Nenhum entregador nesta situação."}</p>
            ) : (
              fila.map((e) => {
                const etiqueta = etiquetaFila(e);
                const ativo = e.id === selecionado?.id;
                return (
                  <button
                    key={e.id}
                    type="button"
                    className={`${styles.itemFila} ${ativo ? styles.itemSelecionado : ""}`}
                    onClick={() => setSelecionadoId(e.id)}
                    aria-current={ativo ? "true" : undefined}
                  >
                    <span className={styles.avatar}>{iniciais(e.nome)}</span>
                    <span className={styles.infoItem}>
                      <span className={styles.linhaNome}>
                        <strong>{e.nome}</strong>
                        <span className={styles.tempo}>{tempoRelativo(e.criadoEm)}</span>
                      </span>
                      <span className={styles.veiculoItem}>
                        {e.tipoVeiculo} · {e.placa ?? "sem placa"} · {e.cidade}
                      </span>
                      <span className={`${styles.etiqueta} ${etiqueta.classe}`}>{etiqueta.texto}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* ----- Detalhe ----- */}
        <section className={styles.detalhe} aria-label="Cadastro do entregador">
          {!selecionado ? (
            <p className={styles.detalheVazio}>Selecione um entregador para ver o cadastro.</p>
          ) : (
            <>
              <div className={styles.conteudoDetalhe}>
                <header className={styles.cabecalhoDetalhe}>
                  <span className={`${styles.avatar} ${styles.avatarGrande}`}>{iniciais(selecionado.nome)}</span>
                  <div>
                    <div className={styles.linhaTitulo}>
                      <h2 className={styles.nomeDetalhe}>{selecionado.nome}</h2>
                      <span className={`${styles.etiqueta} ${styles.etiquetaNeutra}`}>{NOME_STATUS[selecionado.status]}</span>
                    </div>
                    <span className={styles.dica}>
                      CPF {selecionado.cpf} · cadastro em {data(selecionado.criadoEm)}
                    </span>
                  </div>
                </header>

                <div className={styles.dados}>
                  <div className={styles.dado}>
                    <span className={styles.rotuloDado}>Veículo</span>
                    <strong>
                      {selecionado.tipoVeiculo}
                      {selecionado.modeloVeiculo && ` · ${selecionado.modeloVeiculo}`}
                    </strong>
                    <span className={styles.dica}>
                      {selecionado.placa ? `Placa ${selecionado.placa} · ${selecionado.anoVeiculo ?? ""}` : "Sem placa"}
                    </span>
                  </div>
                  <div className={styles.dado}>
                    <span className={styles.rotuloDado}>Celular</span>
                    <strong>{selecionado.telefone}</strong>
                    {selecionado.telefoneConfirmado ? (
                      <span className={styles.confirmado}>✓ confirmado por SMS</span>
                    ) : (
                      <span className={styles.naoConfirmado}>não confirmado</span>
                    )}
                  </div>
                  <div className={styles.dado}>
                    <span className={styles.rotuloDado}>Cidade</span>
                    <strong>{selecionado.cidade}</strong>
                    <span className={styles.dica}>
                      {selecionado.uf} · {selecionado.email}
                    </span>
                  </div>
                </div>

                <div className={styles.secao}>
                  <div className={styles.linhaTitulo}>
                    <h3 className={styles.tituloSecao}>Para aprovar o cadastro</h3>
                    <span className={`${styles.etiqueta} ${pend.length === 0 ? styles.etiquetaOk : styles.etiquetaAviso}`}>
                      {pend.length === 0 ? "Tudo certo" : pend.length === 1 ? "1 pendência" : `${pend.length} pendências`}
                    </span>
                  </div>
                  <ul className={styles.checklist}>
                    {checklist(selecionado).map((item) => (
                      <li key={item.texto} className={styles[`check_${item.situacao}`]}>
                        {item.situacao === "ok" ? (
                          <TbCircleCheckFilled aria-hidden="true" />
                        ) : item.situacao === "aguardando" ? (
                          <TbClock aria-hidden="true" />
                        ) : (
                          <TbAlertCircle aria-hidden="true" />
                        )}
                        {item.texto}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.secao}>
                  <div className={styles.linhaTitulo}>
                    <h3 className={styles.tituloSecao}>Documentos</h3>
                    <span className={styles.dica}>
                      {enviados} {enviados === 1 ? "enviado" : "enviados"}
                      {enviados > 0 && " · clique na miniatura para ampliar"}
                    </span>
                  </div>

                  <div className={styles.documentos}>
                    {documentosExigidos(selecionado).map((tipo) => {
                      const d = selecionado.documentos.find((x) => x.tipo === tipo);
                      if (!d) {
                        return (
                          <article key={tipo} className={`${styles.documento} ${styles.documentoFaltando}`}>
                            <div className={styles.miniatura}>
                              <TbFileText aria-hidden="true" />
                              <span>Aguardando envio</span>
                            </div>
                            <div className={styles.linhaDocumento}>
                              <strong>{tipo}</strong>
                              <span className={`${styles.etiqueta} ${styles.etiquetaNeutra}`}>Não enviado</span>
                            </div>
                          </article>
                        );
                      }

                      const etiqueta = ETIQUETA_DOCUMENTO[d.status];
                      const agora = d.analisadoEm && Date.now() - new Date(d.analisadoEm).getTime() < 60_000;
                      return (
                        <article
                          key={d.id}
                          className={`${styles.documento} ${d.status === "Pendente" ? styles.documentoPendente : ""}`}
                        >
                          <button type="button" className={styles.miniatura} onClick={() => setArquivo(d)}>
                            <TbFileText aria-hidden="true" />
                            <span>Ver arquivo</span>
                          </button>
                          <div className={styles.linhaDocumento}>
                            <strong>{d.tipo}</strong>
                            <span className={`${styles.etiqueta} ${etiqueta.classe}`}>{etiqueta.texto}</span>
                          </div>
                          <span className={styles.dica}>{d.detalhe ?? `Enviada em ${data(d.criadoEm)}`}</span>

                          {d.status === "Aprovado" && (
                            <span className={styles.dica}>
                              {agora ? "Aprovado agora" : `Aprovado por ${d.analisadoPor} · ${diaMes(d.analisadoEm!)}`}
                            </span>
                          )}
                          {d.status === "Rejeitado" && <span className={styles.motivoRejeicao}>{d.motivoRejeicao}</span>}
                          {d.status === "Pendente" && (
                            <div className={styles.acoesDocumento}>
                              <button
                                type="button"
                                className={styles.botaoRejeitar}
                                onClick={() => setModal({ tipo: "documento", documento: d })}
                              >
                                Rejeitar
                              </button>
                              <button type="button" className={styles.botaoAprovar} onClick={() => aprovarDocumento(selecionado, d)}>
                                Aprovar
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>

              <footer className={styles.rodapeDetalhe}>
                {selecionado.status === "EmAnalise" && (
                  <>
                    <div className={styles.resumo}>
                      {pend.length === 0 ? (
                        <strong className={styles.resumoOk}>Tudo conferido</strong>
                      ) : (
                        <strong className={styles.resumoAviso}>
                          {pend.length === 1 ? `Falta ${pend[0].falta}` : `Faltam ${pend.length} itens`}
                        </strong>
                      )}
                      <span className={styles.dica}>O entregador recebe um e-mail a cada decisão.</span>
                    </div>
                    <button type="button" className={styles.botaoReprovar} onClick={() => setModal({ tipo: "reprovar" })}>
                      Reprovar
                    </button>
                    <button
                      type="button"
                      className={styles.botaoAprovarCadastro}
                      disabled={pend.length > 0}
                      onClick={() => aprovarCadastro(selecionado)}
                    >
                      Aprovar cadastro
                    </button>
                  </>
                )}

                {selecionado.status === "Ativo" && (
                  <>
                    <div className={styles.resumo}>
                      <strong className={styles.resumoOk}>Cadastro ativo</strong>
                      <span className={styles.dica}>Recebe ofertas das lojas da rede.</span>
                    </div>
                    <button type="button" className={styles.botaoReprovar} onClick={() => setModal({ tipo: "suspender" })}>
                      Suspender
                    </button>
                  </>
                )}

                {selecionado.status === "Suspenso" && (
                  <>
                    <div className={styles.resumo}>
                      <strong className={styles.resumoAviso}>Cadastro suspenso</strong>
                      <span className={styles.dica}>Não recebe ofertas até ser reativado.</span>
                    </div>
                    <button type="button" className={styles.botaoAprovarCadastro} onClick={() => reativar(selecionado)}>
                      Reativar
                    </button>
                  </>
                )}
              </footer>
            </>
          )}
        </section>
      </div>

      {selecionado && (
        <ModalMotivoAdmin
          aberto={modal !== null}
          titulo={
            modal?.tipo === "documento"
              ? `Rejeitar ${modal.documento.tipo}`
              : modal?.tipo === "suspender"
                ? "Suspender entregador"
                : "Reprovar cadastro"
          }
          subtitulo={
            modal?.tipo === "documento"
              ? [selecionado.nome, modal.documento.detalhe].filter(Boolean).join(" · ")
              : `${selecionado.nome} · CPF ${selecionado.cpf}`
          }
          motivos={
            modal?.tipo === "documento" ? MOTIVOS_DOCUMENTO : modal?.tipo === "suspender" ? MOTIVOS_SUSPENSAO : MOTIVOS_CADASTRO
          }
          documento={modal?.tipo === "documento" ? modal.documento.tipo : undefined}
          aviso={
            modal?.tipo === "documento" ? (
              <>
                O motivo vai por e-mail para {selecionado.email}. No app, {artigoDocumento(modal.documento.tipo)} {nomeDocumento(modal.documento.tipo)} volta
                para &quot;enviar de novo&quot; e o cadastro continua em análise.
              </>
            ) : modal?.tipo === "suspender" ? (
              <>O motivo vai por e-mail para {selecionado.email}. Enquanto estiver suspenso, ele não recebe ofertas.</>
            ) : (
              <>O motivo vai por e-mail para {selecionado.email}. O cadastro sai da fila e ele não poderá entregar pelo Perg.</>
            )
          }
          textoConfirmar={
            modal?.tipo === "documento" ? "Rejeitar documento" : modal?.tipo === "suspender" ? "Suspender" : "Reprovar cadastro"
          }
          onFechar={() => setModal(null)}
          onConfirmar={confirmarModal}
        />
      )}

      <ModalArquivoAdmin
        aberto={arquivo !== null}
        titulo={arquivo ? `${arquivo.tipo} · ${selecionado?.nome ?? ""}` : ""}
        subtitulo={arquivo ? (arquivo.detalhe ?? `Enviada em ${data(arquivo.criadoEm)}`) : undefined}
        onFechar={() => setArquivo(null)}
      />
    </section>
  );
}
