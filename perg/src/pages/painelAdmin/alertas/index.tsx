import { corPorIndicador } from "@/@types/alerta";
import type {
  Alerta,
  AlertaDetalheApi,
  AlertaResumoApi,
  AdministradorAlertaApi,
  ContagemAlertasApi,
  ListaAlertasApi,
  SeveridadeAlertaApi,
} from "@/@types/alerta";
import { useEffect, useState } from "react";
import styles from "./alertas.module.css";
import { api } from "@/services/api";

const classePorSeveridade: Record<Alerta["severidade"], string> = {
  Crítico: styles.critico,
  Alto: styles.alto,
  Médio: styles.medio,
  Baixo: styles.baixo,
};

const severidadeParaTela: Record<SeveridadeAlertaApi, Alerta["severidade"]> = {
  Critico: "Crítico",
  Alto: "Alto",
  Medio: "Médio",
  Baixo: "Baixo",
};

function formatarHorario(valor: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(valor));
}

function formatarDataHora(valor?: string | null) {
  if (!valor) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(valor));
}

function mapearAlerta(alerta: AlertaResumoApi): Alerta {
  const severidade = alerta.severidade
    ? severidadeParaTela[alerta.severidade]
    : undefined;

  if (!severidade) {
    throw new Error(`Severidade não reconhecida no alerta ${alerta.id}.`);
  }

  return {
    id: alerta.id,
    severidade,
    titulo: alerta.titulo ?? "Alerta sem título",
    origem: alerta.origem ?? "Origem não informada",
    horario: formatarHorario(alerta.criadoEm),
    status: alerta.status ?? "Status não informado",
    empresasAfetadas: alerta.empresasAfetadas,
    atribuidoAId: alerta.atribuidoAId,
    atribuidoA: alerta.atribuidoA,
    criadoEm: alerta.criadoEm,
    atualizadoEm: alerta.atualizadoEm,
    resolvidoEm: alerta.resolvidoEm,
  };
}

function mensagemErro(erro: unknown, padrao: string) {
  return erro instanceof Error ? erro.message : padrao;
}

export default function AlertasIncidentes() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [alertaSelecionadoId, setAlertaSelecionadoId] = useState<string | null>(null);
  const [detalheSelecionado, setDetalheSelecionado] = useState<Alerta | null>(null);
  const [contagem, setContagem] = useState<ContagemAlertasApi | null>(null);
  const [administradores, setAdministradores] = useState<AdministradorAlertaApi[]>([]);
  const [administradorSelecionadoId, setAdministradorSelecionadoId] = useState<string | null>(null);
  const [editandoAtribuicao, setEditandoAtribuicao] = useState(true);
  const [carregando, setCarregando] = useState(true);
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [salvandoAcao, setSalvandoAcao] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [erroAdministradores, setErroAdministradores] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [revisaoLista, setRevisaoLista] = useState(0);
  const alertaSelecionado =
    alertas.find((alerta) => alerta.id === alertaSelecionadoId) ?? null;
  const idAlertaSelecionado = alertaSelecionado?.id;

  // ==========================================
  // CARREGAMENTO DOS ALERTAS
  // ==========================================

  useEffect(() => {
    let cancelado = false;

    async function carregarAlertas() {
      try {
        setCarregando(true);
        setErro(null);

        const resposta = await api.get<ListaAlertasApi>("/api/backoffice/alertas");

        if (cancelado) return;

        const alertasMapeados = (resposta.itens ?? []).map(mapearAlerta);
        setAlertas(alertasMapeados);
        setContagem(resposta.contagem);
        setAlertaSelecionadoId((atual) =>
          alertasMapeados.some((alerta) => alerta.id === atual)
            ? atual
            : alertasMapeados[0]?.id ?? null
        );
        if (alertasMapeados.length === 0) {
          setCarregandoDetalhe(false);
        } else if (revisaoLista === 0) {
          setCarregandoDetalhe(true);
        }
      } catch (e) {
        if (!cancelado) {
          setErro(mensagemErro(e, "Não foi possível carregar os alertas."));
        }
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }

    void carregarAlertas();
    return () => {
      cancelado = true;
    };
  }, [revisaoLista]);

  useEffect(() => {
    let cancelado = false;

    async function carregarAdministradores() {
      try {
        const lista = await api.get<AdministradorAlertaApi[]>("/api/backoffice/administradores");
        if (!cancelado) {
          setAdministradores(lista.filter((administrador) => administrador.ativo));
        }
      } catch (e) {
        if (!cancelado) {
          setErroAdministradores(mensagemErro(e, "Não foi possível carregar os administradores."));
        }
      }
    }

    void carregarAdministradores();
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    if (!idAlertaSelecionado) return;

    let cancelado = false;
    api
      .get<AlertaDetalheApi>(
        `/api/backoffice/alertas/${encodeURIComponent(idAlertaSelecionado)}`
      )
      .then((resposta) => {
        if (!cancelado) {
          setDetalheSelecionado({
            ...mapearAlerta(resposta),
            descricao: resposta.descricao,
            eventos: resposta.eventos,
          });
        }
      })
      .catch((e) => {
        if (!cancelado) setErro(mensagemErro(e, "Não foi possível carregar os detalhes do alerta."));
      })
      .finally(() => {
        if (!cancelado) setCarregandoDetalhe(false);
      });

    return () => {
      cancelado = true;
    };
  }, [idAlertaSelecionado, revisaoLista]);

  // ==========================================
  // MARCAR ALERTA COMO RESOLVIDO
  // ==========================================

  async function marcarComoResolvido() {
    if (!alertaSelecionado || salvandoAcao) return;

    setSalvandoAcao(true);
    setErro(null);
    setAviso(null);
    try {
      await api.patch(
        `/api/backoffice/alertas/${encodeURIComponent(alertaSelecionado.id)}/status`,
        { status: "Resolvido" }
      );
      setAviso("Alerta marcado como resolvido.");
      setCarregandoDetalhe(true);
      setRevisaoLista((atual) => atual + 1);
    } catch (e) {
      setErro(mensagemErro(e, "Não foi possível atualizar o alerta."));
    } finally {
      setSalvandoAcao(false);
    }
  }

  async function atribuirAlerta() {
    if (!alertaSelecionado || salvandoAcao) return;
    const administradorId =
      administradorSelecionadoId === null
        ? alertaSelecionado.atribuidoAId
        : administradorSelecionadoId;

    if (!administradorId) {
      setErro("Selecione um responsável antes de atribuir o alerta.");
      return;
    }

    setSalvandoAcao(true);
    setErro(null);
    setAviso(null);
    try {
      await api.patch(
        `/api/backoffice/alertas/${encodeURIComponent(alertaSelecionado.id)}/atribuir`,
        { administradorId }
      );
      setAviso(
        administradorId
          ? "Alerta atribuído ao administrador selecionado."
          : "Atribuição do alerta removida."
      );
      setAdministradorSelecionadoId(null);
      setEditandoAtribuicao(false);
      setCarregandoDetalhe(true);
      setRevisaoLista((atual) => atual + 1);
    } catch (e) {
      setErro(mensagemErro(e, "Não foi possível atribuir o alerta."));
    } finally {
      setSalvandoAcao(false);
    }
  }

  const indicadores = contagem
    ? [
        { chave: "Abertos" as const, titulo: "Abertos", valor: contagem.abertos },
        { chave: "Criticos" as const, titulo: "Críticos", valor: contagem.criticos },
        { chave: "Altos" as const, titulo: "Altos", valor: contagem.altos },
        { chave: "Médios" as const, titulo: "Médios", valor: contagem.medios },
        { chave: "Baixos" as const, titulo: "Baixos", valor: contagem.baixos },
      ]
    : [];
  const detalheExibido =
    detalheSelecionado?.id === alertaSelecionado?.id
      ? detalheSelecionado
      : alertaSelecionado;
  const alertaAtribuido = Boolean(alertaSelecionado?.atribuidoAId);
  const mostrarResolucao = alertaAtribuido && !editandoAtribuicao;

  // ==========================================
  // RENDERIZAÇÃO
  // ==========================================

  return (
    <section className={styles.paginaAlertas}>
      {aviso && <p className={styles.mensagemSucesso} role="status">{aviso}</p>}
      {erro && <p className={styles.mensagemErro} role="alert">{erro}</p>}

      {/* INDICADORES */}
      <div className={styles.indicadores}>
        {indicadores.map((indicador) => (
          <article
            className={styles.indicador}
            key={indicador.chave}
          >
            <span className={styles.indicadorTitulo}>
              {indicador.titulo}
            </span>

            <strong
              className={`${styles.indicadorNumero} ${
                styles[corPorIndicador[indicador.chave]]
              }`}
            >
              {indicador.valor}
            </strong>
          </article>
        ))}
      </div>

      {/* MENSAGENS DE CARREGAMENTO E ERRO */}
      {carregando && alertas.length === 0 && <p className={styles.mensagemEstado}>Carregando alertas...</p>}
      {!carregando && alertas.length === 0 && !erro && (
        <p className={styles.mensagemEstado}>Nenhum alerta encontrado.</p>
      )}

      {/* PAINEL DE ALERTAS */}
      {alertas.length > 0 && (
        <div className={styles.painelAlertas}>
          {/* LISTA DE ALERTAS */}
          <section
            className={styles.listaAlertas}
            aria-label="Lista de alertas"
          >
            <div className={styles.listaAlertasConteudo}>
              {alertas.map((alerta) => {
                const classeSeveridade =
                  classePorSeveridade[alerta.severidade];

                const selecionado =
                  alertaSelecionado?.id === alerta.id;

                return (
                  <button
                    className={`${styles.alertaItem} ${
                      selecionado ? styles.alertaSelecionado : ""
                    }`}
                    key={alerta.id}
                    onClick={() => {
                      setAlertaSelecionadoId(alerta.id);
                      setDetalheSelecionado(null);
                      setCarregandoDetalhe(true);
                      setAdministradorSelecionadoId(null);
                      setEditandoAtribuicao(true);
                      setErro(null);
                    }}
                    type="button"
                  >
                    <strong
                      className={`${styles.severidade} ${classeSeveridade}`}
                    >
                      {alerta.severidade}
                    </strong>

                    <span className={styles.informacoesAlerta}>
                      <strong className={styles.tituloAlerta}>
                        {alerta.titulo}
                      </strong>

                      <span className={styles.origemAlerta}>
                        {alerta.origem}
                      </span>
                    </span>

                    <span className={styles.horarioAlerta}>
                      {alerta.horario}
                    </span>

                    <span
                      className={`${styles.statusAlerta} ${classeSeveridade}`}
                    >
                      {alerta.status}
                    </span>
                  </button>
                );
              })}

              {alertas.length === 0 && (
                <p>Nenhum alerta encontrado.</p>
              )}
            </div>
          </section>

          {/* DETALHES DO ALERTA */}
          <section
            className={styles.detalheAlerta}
            aria-label="Detalhes do alerta"
          >
            <div className={styles.conteudoPainelDetalhe}>
              {alertaSelecionado && detalheExibido ? (
                <>
                  <div className={styles.conteudoDetalhe}>
                    <div className={styles.cabecalhoDetalhe}>
                      <strong
                        className={`${styles.severidade} ${
                          classePorSeveridade[detalheExibido.severidade]
                        }`}
                      >
                        {detalheExibido.severidade.toUpperCase()}
                      </strong>

                      <h2 className={styles.tituloDetalhe}>
                        {detalheExibido.titulo}
                      </h2>
                    </div>

                    {carregandoDetalhe && (
                      <p className={styles.mensagemEstado}>
                        Carregando detalhes...
                      </p>
                    )}

                    {detalheExibido.descricao && (
                      <p className={styles.descricaoDetalhe}>
                        {detalheExibido.descricao}
                      </p>
                    )}

                    <div className={styles.linhaTempo}>
                      <div className={styles.evento}>
                        <span>Origem</span>
                        <strong>{detalheExibido.origem}</strong>
                      </div>
                      <div className={styles.evento}>
                        <span>Status</span>
                        <strong>{detalheExibido.status}</strong>
                      </div>
                      <div className={styles.evento}>
                        <span>Empresas</span>
                        <strong>
                          {detalheExibido.empresasAfetadas ?? "Não informado"}
                        </strong>
                      </div>
                      <div className={styles.evento}>
                        <span>Atribuído</span>
                        <strong>
                          {detalheExibido.atribuidoA ?? "Sem responsável"}
                        </strong>
                      </div>
                      <div className={styles.evento}>
                        <span>Criado</span>
                        <strong>
                          {formatarDataHora(detalheExibido.criadoEm)}
                        </strong>
                      </div>
                      <div className={styles.evento}>
                        <span>Atualizado</span>
                        <strong>
                          {formatarDataHora(detalheExibido.atualizadoEm)}
                        </strong>
                      </div>
                      {detalheExibido.resolvidoEm && (
                        <div className={styles.evento}>
                          <span>Resolvido</span>
                          <strong>
                            {formatarDataHora(detalheExibido.resolvidoEm)}
                          </strong>
                        </div>
                      )}
                    </div>

                    {!!detalheExibido.eventos?.length && (
                      <section className={styles.historicoDetalhe}>
                        <h3 className={styles.tituloHistorico}>
                          Histórico do alerta
                        </h3>
                        <div className={styles.listaEventos}>
                          {detalheExibido.eventos.map((evento, index) => (
                            <article
                              className={styles.eventoHistorico}
                              key={`${evento.ocorridoEm}-${index}`}
                            >
                              <span>
                                {formatarDataHora(evento.ocorridoEm)}
                                {evento.autor ? ` · ${evento.autor}` : ""}
                              </span>
                              <strong>{evento.descricao}</strong>
                            </article>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>

                  {/* AÇÕES DO ALERTA */}
                  <div className={styles.acoesDetalhe}>
                    <div
                      className={`${styles.painelAcoes} ${
                        mostrarResolucao ? styles.painelAtribuido : ""
                      }`}
                    >
                      <div
                        className={styles.acaoResolver}
                        aria-hidden={!mostrarResolucao}
                      >
                        <span className={styles.rotuloAcao}>
                          RESOLVER OCORRÊNCIA
                        </span>
                        <button
                          className={styles.botaoResolver}
                          disabled={
                            !alertaAtribuido ||
                            detalheExibido.status === "Resolvido" ||
                            salvandoAcao
                          }
                          onClick={() => void marcarComoResolvido()}
                          type="button"
                        >
                          {detalheExibido.status === "Resolvido"
                            ? "Resolvido"
                            : salvandoAcao
                              ? "Salvando..."
                              : "Marcar como resolvido"}
                        </button>
                        {detalheExibido.status !== "Resolvido" && (
                          <button
                            className={styles.botaoEditarAtribuicao}
                            disabled={salvandoAcao}
                            onClick={() => {
                              setAdministradorSelecionadoId(
                                alertaSelecionado.atribuidoAId ?? null
                              );
                              setEditandoAtribuicao(true);
                            }}
                            type="button"
                          >
                            Alterar responsável
                          </button>
                        )}
                      </div>

                      <div
                        className={styles.formAtribuicao}
                        aria-hidden={mostrarResolucao}
                      >
                        <label
                          className={styles.rotuloAcao}
                          htmlFor="administrador-alerta"
                        >
                          Atribuir a
                        </label>
                        <select
                          id="administrador-alerta"
                          className={styles.campoAcao}
                          required
                          value={
                            administradorSelecionadoId ??
                            alertaSelecionado.atribuidoAId ??
                            ""
                          }
                          onChange={(evento) =>
                            setAdministradorSelecionadoId(evento.target.value)
                          }
                          disabled={
                            (alertaAtribuido && !editandoAtribuicao) ||
                            salvandoAcao ||
                            !!erroAdministradores
                          }
                        >
                          <option value="" disabled>
                            Selecione um responsável
                          </option>
                          {alertaSelecionado.atribuidoAId &&
                            !administradores.some(
                              (administrador) =>
                                administrador.id ===
                                alertaSelecionado.atribuidoAId
                            ) && (
                              <option
                                value={alertaSelecionado.atribuidoAId}
                                disabled
                              >
                                {alertaSelecionado.atribuidoA ??
                                  "Responsável atual (inativo)"}
                              </option>
                            )}
                          {administradores.map((administrador) => (
                            <option
                              key={administrador.id}
                              value={administrador.id}
                            >
                              {administrador.nome ??
                                administrador.email ??
                                "Administrador"}
                            </option>
                          ))}
                        </select>
                        {erroAdministradores && (
                          <span className={styles.mensagemErro}>
                            {erroAdministradores}
                          </span>
                        )}
                        <button
                          className={styles.botaoAtribuir}
                          type="button"
                          onClick={() => void atribuirAlerta()}
                          disabled={
                            (alertaAtribuido && !editandoAtribuicao) ||
                            !(
                              administradorSelecionadoId ??
                              alertaSelecionado.atribuidoAId
                            ) ||
                            salvandoAcao ||
                            !!erroAdministradores
                          }
                        >
                          {editandoAtribuicao ? "Salvar responsável" : "Atribuir"}
                        </button>
                        {editandoAtribuicao && alertaAtribuido && (
                          <button
                            className={styles.botaoEditarAtribuicao}
                            disabled={salvandoAcao}
                            onClick={() => {
                              setAdministradorSelecionadoId(null);
                              setEditandoAtribuicao(false);
                            }}
                            type="button"
                          >
                            Voltar para resolução
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <p className={styles.detalheVazio}>
                  Selecione um alerta para ver os detalhes.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
