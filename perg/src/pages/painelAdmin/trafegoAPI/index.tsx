
import { useEffect, useState } from "react";
import { api } from "@/services/api";
import type { TrafegoApiResponse } from "@/@types/trafegoAPI";
import styles from "./trafegoAPI.module.css";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function formatarNumero(valor: number) {
  return valor.toLocaleString("pt-BR");
}

function formatarPercentual(valor: number) {
  return `${valor.toLocaleString("pt-BR", {
    maximumFractionDigits: 1,
  })}%`;
}

function classeMetodoEndpoint(metodo: string) {
  switch (metodo.toUpperCase()) {
    case "GET": return styles.metodoGet;
    case "POST": return styles.metodoPost;
    case "PUT": return styles.metodoPut;
    case "PATCH": return styles.metodoPatch;
    case "DELETE": return styles.metodoDelete;
    default: return styles.metodoOutro;
  }
}

function formatarLatencia(valor: number | null) {
  return valor === null ? "—" : `${formatarNumero(valor)} ms`;
}

function formatarLatenciaEndpoint(valor: number | null) {
  if (valor === null) return "—";
  if (valor >= 1000) {
    return `${(valor / 1000).toLocaleString("pt-BR", {
      maximumFractionDigits: 3,
    })}\u00a0s`;
  }
  return `${formatarNumero(valor)}\u00a0ms`;
}

function formatarHorario(valor: string | number) {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return String(valor);
  return data.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TrafegoAPI() {
  const [dados, setDados] = useState<TrafegoApiResponse | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);


  useEffect(() => {
    let cancelado = false;

    async function carregarTrafego() {
      setCarregando(true);
      setErro(null);

      try {
        const resposta = await api.get<TrafegoApiResponse>(
          "/api/backoffice/trafego"
        );
        if (!cancelado) setDados(resposta);
      } catch (falha) {
        if (!cancelado) {
          setDados(null);
          setErro(
            falha instanceof Error
              ? falha.message
              : "Não foi possível carregar os dados de tráfego."
          );
        }
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }

    void carregarTrafego();
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const indicadores = [
    {
      id: "total-requisicoes",
      titulo: "Total de Requisições",
      valor: dados
        ? formatarNumero(dados.indicadores.totalRequisicoes)
        : "—",
      classe: "",
    },
    {
      id: "rps-pico",
      titulo: "RPS (pico)",
      valor: dados ? formatarNumero(dados.indicadores.rpsPico) : "—",
      classe: "",
    },
    {
      id: "latencia-p95",
      titulo: "Latência P95",
      valor: dados
        ? formatarLatencia(dados.indicadores.latenciaP95Ms)
        : "—",
      classe: styles.latencia,
    },
    {
      id: "taxa-erro-5xx",
      titulo: "Taxa de Erro 5xx",
      valor: dados
        ? formatarPercentual(dados.indicadores.taxaErro5xx)
        : "—",
      classe: styles.erro,
    },
  ];

  const dadosGrafico = dados?.serie ?? [];
  const totalDistribuicao = dados
    ? dados.distribuicao.sucesso2xx +
      dados.distribuicao.cliente4xx +
      dados.distribuicao.servidor5xx
    : 0;
  const dadosErros = dados
    ? [
        {
          nome: "2xx - sucesso",
          valor: dados.distribuicao.sucesso2xx,
          cor: "#03bfb5",
        },
        {
          nome: "4xx - cliente",
          valor: dados.distribuicao.cliente4xx,
          cor: "#ffa43d",
        },
        {
          nome: "5xx - servidor",
          valor: dados.distribuicao.servidor5xx,
          cor: "#fd6554",
        },
      ].map((item) => ({
        ...item,
        percentual:
          totalDistribuicao > 0
            ? (item.valor / totalDistribuicao) * 100
            : 0,
      }))
    : [];
  const dadosErrosGrafico = dadosErros.filter((item) => item.valor > 0);
  const dadosEndpoints = dados?.endpoints ?? [];

  // ==========================================
  // COMPONENTE
  // ==========================================

  return (
    <main className={styles.paginaTrafego}>
      {carregando && (
        <p className={styles.mensagemEstado} role="status">
          Carregando dados de tráfego...
        </p>
      )}
      {erro && (
        <div className={styles.erroApi} role="alert">
          <span>{erro}</span>
          <button
            onClick={() => setTentativa((atual) => atual + 1)}
            type="button"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* ======================================
          INDICADORES DE TRÁFEGO
      ====================================== */}

      <section
        className={styles.indices}
        aria-label="Indicadores de tráfego"
      >
        {indicadores.map((indice) => (
          <article
            className={styles.indicador}
            key={indice.id}
          >
            <span className={styles.indicadorTitulo}>
              {indice.titulo}
            </span>

            <strong
              className={`${styles.indicadorNumero} ${indice.classe}`}
            >
              {indice.valor}
            </strong>
          </article>
        ))}
      </section>

      {/* ======================================
          CONTEÚDO PRINCIPAL
      ====================================== */}

      <section className={styles.conteudo}>

        {/* ======================================
            PAINEL DE GRÁFICOS
        ====================================== */}

        <section
          className={styles.painelGraficos}
          aria-label="Dados de tráfego"
        >

          {/* GRÁFICO DE REQUISIÇÕES E LATÊNCIA */}

          <article className={styles.grafico}>
            <h2>Requisições e Latência P95</h2>

            <div className={styles.graficoVisual}>
              {carregando ? (
                <p className={styles.mensagemEstado}>
                  Carregando gráfico...
                </p>
              ) : !dados ? (
                <p className={styles.mensagemEstado}>
                  Dados do gráfico indisponíveis.
                </p>
              ) : dadosGrafico.length === 0 ? (
                <p className={styles.mensagemEstado}>
                  Sem dados no período.
                </p>
              ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dadosGrafico}
                  margin={{
                    top: 8,
                    right: 8,
                    left: -12,
                    bottom: 8,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="requisicoesFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#b9d1d2"
                        stopOpacity={0.3}
                      />

                      <stop
                        offset="100%"
                        stopColor="#b9d1d2"
                        stopOpacity={0.02}
                      />
                    </linearGradient>

                    <linearGradient
                      id="latenciaFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#078c84"
                        stopOpacity={0.3}
                      />

                      <stop
                        offset="100%"
                        stopColor="#078c84"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    stroke="#174548"
                  />

                  <XAxis
                    dataKey="horario"
                    tickFormatter={formatarHorario}
                    angle={-45}
                    fontFamily="var(--fonte-texto)"
                    textAnchor="end"
                    height={55}
                    tick={{
                      fill: "#c2d0d0",
                      fontSize: 11,
                    }}
                    axisLine={{
                      stroke: "#476164",
                    }}
                    tickLine={false}
                  />

                  <YAxis
                    yAxisId="requisicoes"
                    domain={[0, "auto"]}
                    tick={{
                      fill: "#c2d0d0",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    yAxisId="latencia"
                    orientation="right"
                    domain={[0, "auto"]}
                    tick={{
                      fill: "#c2d0d0",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip />

                  <Legend
                    verticalAlign="bottom"
                    align="center"
                    iconType="plainline"
                    
                    wrapperStyle={{
                      color: "#c2d0d0",
                      fontSize: 13,
                      fontFamily:"var(--fonte-titulo)",
                      paddingTop: 8,
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="requisicoes"
                    name="Requisições"
                    yAxisId="requisicoes"
                    stroke="#b9d1d2"
                    strokeWidth={2}
                    fill="url(#requisicoesFill)"
                    dot={false}
                  />

                  <Area
                    type="monotone"
                    dataKey="latenciaP95Ms"
                    name="Latência P95 (ms)"
                    yAxisId="latencia"
                    stroke="#078c84"
                    strokeWidth={2}
                    fill="url(#latenciaFill)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
              )}
            </div>
          </article>

          {/* ======================================
              GRÁFICO CIRCULAR
          ====================================== */}

          <article className={styles.cardCircular}>

            <div className={styles.graficoCircular}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dadosErrosGrafico}
                    dataKey="valor"
                    nameKey="nome"
                    innerRadius="58%"
                    outerRadius="82%"
                    paddingAngle={2}
                    stroke="none"
                  >
                    {dadosErrosGrafico.map((item) => (
                      <Cell
                        key={item.nome}
                        fill={item.cor}
                      />
                    ))}
                  </Pie>

                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="var(--cor-texto-branco)"
                    fontSize="16"
                    fontWeight="600"
                  >
                    <tspan
                      x="50%"
                      dy="-0.35em"
                    >
                      {dados
                        ? formatarNumero(dados.indicadores.totalRequisicoes)
                        : "—"}
                    </tspan>

                    <tspan
                      x="50%"
                      dy="1.2em"
                    >
                      Total
                    </tspan>
                  </text>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* LEGENDA DO GRÁFICO */}

            <ul className={styles.legendaCircular}>
              <h2>Código de Resposta</h2>

              {dadosErros.map((item) => (
                <li key={item.nome}>
                  <span className={styles.parteResposta}>
                    <i
                      style={{
                        backgroundColor: item.cor,
                      }}
                    />

                    {item.nome}
                  </span>

                  <strong>
                    {formatarPercentual(item.percentual)}
                  </strong>
                </li>
              ))}
            </ul>

          </article>
        </section>

        {/* ======================================
            TABELA DE ENDPOINTS
        ====================================== */}

        <article
          className={styles.endpoints}
          aria-label="Requisições por endpoint"
        >
          <div className={styles.cabecalhoEndpoints}>
            <h2>Top Endpoint Por Volume</h2>
            <button
              className={styles.botaoAtualizar}
              type="button"
              onClick={() => setTentativa((atual) => atual + 1)}
              disabled={carregando}
              aria-label="Atualizar dados de tráfego"
            >
              {carregando ? "Atualizando..." : "Atualizar"}
            </button>
          </div>

          <div className={styles.tabelaEndpointsContainer}>
            <table className={styles.tabelaEndpoints}>
              <thead className={styles.linhaEndPoints}>
                <tr>
                  <th scope="col">Endpoint</th>
                  <th scope="col">Req.</th>
                  <th scope="col">P95</th>
                </tr>
              </thead>

              <tbody>
                {dadosEndpoints.map((item) => {
                  const [metodo, ...caminho] = item.endpoint
                    .trim()
                    .split(/\s+/);
                  const caminhoCompleto = caminho.join(" ");
                  const caminhoExibido = caminhoCompleto.replace(
                    /^\/api(?=\/|$)/i,
                    ""
                  );

                  return (
                    <tr key={item.endpoint}>
                      <td>
                        <div className={styles.endpointConteudo}>
                          <span
                            className={`${styles.metodoEndpoint} ${classeMetodoEndpoint(metodo)}`}
                          >
                            {metodo}
                          </span>
                          <span
                            className={styles.caminhoEndpoint}
                            title={caminhoExibido}
                          >
                            {caminhoExibido}
                          </span>
                        </div>
                      </td>
                      <td>{formatarNumero(item.requisicoes)}</td>
                      <td>{formatarLatenciaEndpoint(item.latenciaP95Ms)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>

      </section>
    </main>
  );
}
