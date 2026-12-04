import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { api } from "@/services/api";
import type { AlertaResumoApi, ListaAlertasApi } from "@/types/alerta";
import type {
  EmpresasAtencaoApi,
  ServicosApiResponse,
} from "@/types/visaoGeral";
import styles from "./visaoGeralAdmin.module.css";

function formatarNumero(valor: number) {
  return valor.toLocaleString("pt-BR");
}

function formatarHorario(valor: string | null) {
  if (!valor) return "Horário não informado";

  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "Horário não informado";

  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);
}

function gerarIniciais(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toLocaleUpperCase("pt-BR") ?? "")
    .join("");
}

function formatarSeveridade(severidade: string | null) {
  switch (severidade?.toLocaleLowerCase("pt-BR")) {
    case "critico":
      return "Crítico";
    case "medio":
      return "Médio";
    case "alto":
      return "Alto";
    case "baixo":
      return "Baixo";
    default:
      return severidade ?? "Sem severidade";
  }
}

function classeSaude(saude: string) {
  switch (saude.toLocaleLowerCase("pt-BR")) {
    case "risco":
      return styles.saudeRisco;
    case "atenção":
    case "atencao":
      return styles.saudeAtencao;
    case "teste":
      return styles.saudeTeste;
    default:
      return styles.saudeNeutra;
  }
}

function mensagemErro(erro: unknown) {
  return erro instanceof Error
    ? erro.message
    : "Não foi possível carregar os dados.";
}

export default function VisaoGeralAdmin() {
  const [empresasAtencao, setEmpresasAtencao] =
    useState<EmpresasAtencaoApi | null>(null);
  const [servicos, setServicos] = useState<ServicosApiResponse | null>(null);
  const [alertas, setAlertas] = useState<AlertaResumoApi[]>([]);
  const [carregandoEmpresas, setCarregandoEmpresas] = useState(true);
  const [carregandoServicos, setCarregandoServicos] = useState(true);
  const [carregandoAlertas, setCarregandoAlertas] = useState(true);
  const [erroEmpresas, setErroEmpresas] = useState<string | null>(null);
  const [erroServicos, setErroServicos] = useState<string | null>(null);
  const [erroAlertas, setErroAlertas] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;

    async function carregarEmpresas() {
      setCarregandoEmpresas(true);
      setErroEmpresas(null);

      try {
        const resposta = await api.get<EmpresasAtencaoApi>(
          "/api/backoffice/empresas/atencao"
        );
        if (!cancelado) setEmpresasAtencao(resposta);
      } catch (erro) {
        if (!cancelado) {
          setEmpresasAtencao(null);
          setErroEmpresas(mensagemErro(erro));
        }
      } finally {
        if (!cancelado) setCarregandoEmpresas(false);
      }
    }

    async function carregarServicos() {
      setCarregandoServicos(true);
      setErroServicos(null);

      try {
        const resposta = await api.get<ServicosApiResponse>(
          "/api/backoffice/servicos"
        );
        if (!cancelado) setServicos(resposta);
      } catch (erro) {
        if (!cancelado) {
          setServicos(null);
          setErroServicos(mensagemErro(erro));
        }
      } finally {
        if (!cancelado) setCarregandoServicos(false);
      }
    }

    async function carregarAlertas() {
      setCarregandoAlertas(true);
      setErroAlertas(null);

      try {
        const resposta = await api.get<ListaAlertasApi>(
          "/api/backoffice/alertas?limite=2"
        );
        if (!cancelado) setAlertas(resposta.itens ?? []);
      } catch (erro) {
        if (!cancelado) {
          setAlertas([]);
          setErroAlertas(mensagemErro(erro));
        }
      } finally {
        if (!cancelado) setCarregandoAlertas(false);
      }
    }

    void carregarEmpresas();
    void carregarServicos();
    void carregarAlertas();

    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const empresas = empresasAtencao?.itens ?? [];

  return (
    <main className={styles.paginaVisaoGeral}>
      <section className={styles.gradePrincipal}>
        <section
          className={styles.gradeSuperior}
          aria-label="Resumo da operação"
        >
          <article className={styles.cardEmpresas}>
            <div className={styles.cabecalho_visao}>
              <h1>Empresas que pedem atenção</h1>
              <a href="#">Ver todos</a>
            </div>

            <div className={styles.colunas}>
              <p>EMPRESAS</p>
              <p>MOTIVO</p>
              <p>INDICADOR</p>
              <p>SAÚDE</p>
              <span aria-hidden="true"></span>
            </div>

            <div className={styles.empresasLinhas}>
              {carregandoEmpresas ? (
                <p className={styles.mensagemEstado} role="status">
                  Carregando empresas...
                </p>
              ) : erroEmpresas ? (
                <div className={styles.mensagemErro} role="alert">
                  <p>{erroEmpresas}</p>
                  <button
                    onClick={() => setTentativa((atual) => atual + 1)}
                    type="button"
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : empresas.length === 0 ? (
                <p className={styles.mensagemEstado}>
                  Nenhuma empresa retornada com necessidade de atenção.
                </p>
              ) : (
                empresas.map((empresa) => (
                  <div className={styles.linha} key={empresa.empresaId}>
                    <div className={styles.empresa}>
                      <p className={styles.avatar}>
                        {gerarIniciais(empresa.nome)}
                      </p>
                      <div className={styles.area_empresa}>
                        <strong title={empresa.nome}>{empresa.nome}</strong>
                        <p className={styles.plano}>{empresa.plano}</p>
                      </div>
                    </div>

                    <p
                      className={styles.motivo}
                      data-label="Motivo"
                      aria-label={`Motivo: ${empresa.motivo}`}
                      title={empresa.motivo}
                    >
                      {empresa.motivo}
                    </p>

                    <p
                      className={styles.indicador}
                      data-label="Indicador"
                      aria-label={`Indicador: ${empresa.indicador}`}
                      title={empresa.indicador}
                    >
                      {empresa.indicador}
                    </p>

                    <p
                      className={classeSaude(empresa.saude)}
                      data-label="Saúde"
                      aria-label={`Saúde: ${empresa.saude}`}
                    >
                      {empresa.saude}
                    </p>

                    <p className={styles.seta} aria-hidden="true">
                      ›
                    </p>
                  </div>
                ))
              )}
            </div>
          </article>

          <article className={styles.cardServicos}>
            <div className={styles.cabecalho_visao}>
              <h1>Status dos serviços</h1>
              {servicos && (
                <p className={styles.atualizadoAgora}>
                  Atualizado às {formatarHorario(servicos.atualizadoEm)}
                </p>
              )}
            </div>

            <div className={styles.listaServicos}>
              {carregandoServicos ? (
                <p className={styles.mensagemEstado} role="status">
                  Carregando serviços...
                </p>
              ) : erroServicos ? (
                <div className={styles.mensagemErro} role="alert">
                  <p>{erroServicos}</p>
                  <button
                    onClick={() => setTentativa((atual) => atual + 1)}
                    type="button"
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : servicos?.servicos?.length ? (
                servicos.servicos.map((servico, indice) => {
                  const online =
                    servico.status?.trim().toLocaleLowerCase("pt-BR") ===
                    "online";
                  const statusDisponivel = Boolean(servico.status?.trim());

                  return (
                    <div
                      className={styles.linhaServico}
                      key={`${servico.servico ?? "servico"}-${indice}`}
                      title={servico.detalhe ?? undefined}
                    >
                      <div className={styles.nomeServico}>
                        <span
                          className={
                            !statusDisponivel
                              ? styles.pontoIndisponivel
                              : online
                                ? styles.pontoOnline
                                : styles.pontoDegradado
                          }
                          aria-hidden="true"
                        />
                        <p>{servico.servico?.trim() || "Serviço sem nome"}</p>
                      </div>
                      <p
                        className={
                          !statusDisponivel
                            ? styles.statusIndisponivel
                            : online
                              ? styles.statusOnline
                              : styles.statusDegradado
                        }
                      >
                        {servico.status?.trim() || "Status não informado"}
                      </p>
                    </div>
                  );
                })
              ) : (
                <p className={styles.mensagemEstado}>
                  Nenhum serviço retornado.
                </p>
              )}
            </div>
          </article>
        </section>

        <section
          className={styles.gradeInferior}
          aria-label="Atividade recente"
        >
          <article className={styles.cardAlertas}>
            <div className={styles.cabecalho_visao}>
              <h1>Alertas Recentes</h1>
              <Link href="/painelAdmin/alertas">Ver todos</Link>
            </div>

            <div className={styles.areaCard}>
              {carregandoAlertas ? (
                <p className={styles.mensagemEstado} role="status">
                  Carregando alertas...
                </p>
              ) : erroAlertas ? (
                <div className={styles.mensagemErro} role="alert">
                  <p>{erroAlertas}</p>
                  <button
                    onClick={() => setTentativa((atual) => atual + 1)}
                    type="button"
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : alertas.length === 0 ? (
                <p className={styles.mensagemEstado}>
                  Nenhum alerta recente.
                </p>
              ) : (
                alertas.map((alerta) => {
                  const severidade = formatarSeveridade(alerta.severidade);

                  return (
                    <div className={styles.mini_card} key={alerta.id}>
                      <div
                        className={styles.area_status}
                        data-estado={severidade}
                      >
                        <p className={styles.estadoBadge}>{severidade}</p>
                        <p>{formatarHorario(alerta.criadoEm)}</p>
                        <p>{alerta.status ?? "Status não informado"}</p>
                      </div>

                      <p className={styles.afetadas_texto}>
                        {alerta.titulo ?? "Título não informado"}
                      </p>

                      <p className={styles.descricao_texto}>
                        {alerta.empresasAfetadas == null
                          ? "Empresas afetadas não informadas"
                          : `${formatarNumero(alerta.empresasAfetadas)} empresas afetadas`}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </article>

          <article className={styles.cardResumo}>
            <div className={styles.resumoArea}>
              <Image
                src="/assets/images/empresas.png"
                alt="Ilustração de empresas"
                width={100}
                height={100}
                className={styles.imagemResumo}
              />

              <div className={styles.resumoTexto}>
                <h1>
                  {carregandoEmpresas
                    ? "Carregando resumo..."
                    : empresasAtencao
                      ? `${formatarNumero(empresasAtencao.semProblemas)} empresas sem problemas`
                      : "Resumo indisponível"}
                </h1>
                {empresasAtencao && (
                  <p className={styles.descricao_texto}>
                    {formatarNumero(empresasAtencao.totalEmpresasAtivas)}{" "}
                    empresas ativas ·{" "}
                    {formatarNumero(empresasAtencao.comAtencao)} com atenção
                  </p>
                )}
              </div>
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
