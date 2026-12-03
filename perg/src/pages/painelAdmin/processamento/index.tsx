
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/services/api";
import type { ProcessamentoApi } from "@/types/processamento";
import styles from "./processamento.module.css";

function mensagemErro(erro: unknown) {
  return erro instanceof Error
    ? erro.message
    : "Não foi possível carregar os dados de processamento.";
}

function formatarNumero(valor: number) {
  return valor.toLocaleString("pt-BR");
}

function formatarDuracaoMs(valor: number | null) {
  if (valor === null) return "—";
  if (valor < 1000) return `${formatarNumero(valor)} ms`;
  return `${(valor / 1000).toLocaleString("pt-BR", {
    maximumFractionDigits: 1,
  })} s`;
}

function formatarDuracaoSegundos(valor: number | null) {
  if (valor === null) return "—";
  if (valor < 60) {
    return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} s`;
  }
  return `${(valor / 60).toLocaleString("pt-BR", {
    maximumFractionDigits: 1,
  })} min`;
}

function formatarHorario(valor: unknown) {
  if (typeof valor !== "string" && typeof valor !== "number") return "";
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return String(valor);
  return data.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Processamento() {
  const [dados, setDados] = useState<ProcessamentoApi | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;

    async function carregarProcessamento() {
      setCarregando(true);
      setErro(null);

      try {
        const resposta = await api.get<ProcessamentoApi>(
          "/api/backoffice/processamento"
        );
        if (!cancelado) setDados(resposta);
      } catch (falha) {
        if (!cancelado) {
          setDados(null);
          setErro(mensagemErro(falha));
        }
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }

    void carregarProcessamento();
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const metricas = dados
    ? [
        {
          titulo: "Tempo Médio",
          valor: formatarDuracaoMs(dados.indicadores.tempoMedioMs),
        },
        {
          titulo: "Mais Antiga",
          valor: formatarDuracaoSegundos(
            dados.indicadores.maisAntigaSegundos
          ),
          cor: "laranja",
        },
        {
          titulo: "Falhas/Tentativas",
          valor: `${formatarNumero(dados.indicadores.falhas)} falhas`,
          cor: "vermelho",
        },
      ]
    : [
        { titulo: "Tempo Médio", valor: "—" },
        { titulo: "Mais Antiga", valor: "—", cor: "laranja" },
        { titulo: "Falhas/Tentativas", valor: "—", cor: "vermelho" },
      ];

  function formatarStatus(status: string) {
    const normalizado = status
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR");

    if (normalizado === "normal") {
      return { texto: "Normal", classe: styles.statusNormal };
    }
    if (normalizado === "atencao") {
      return { texto: "Atenção", classe: styles.statusAtencao };
    }
    if (normalizado === "revisao") {
      return { texto: "Revisão", classe: styles.statusRevisao };
    }
    return { texto: status, classe: "" };
  }

  return (
    <main className={styles.pagina}>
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

      <section className={styles.metricas} aria-label="Métricas de processamento">
        {metricas.map((metrica) => (
          <article className={styles.cardMetrica} key={metrica.titulo}>
            <span>{metrica.titulo}</span>
            <strong
              className={
                metrica.cor === "laranja"
                  ? styles.valorLaranja
                  : metrica.cor === "vermelho"
                    ? styles.valorVermelho
                    : ""
              }
            >
              {metrica.valor}
            </strong>
          </article>
        ))}
      </section>

      <section className={styles.conteudo}>
        <article className={styles.cardGrafico}>
          <h2>Tamanho das filas</h2>
          {dados && (
            <span className={styles.atualizadoEm}>
              Atualizado às {formatarHorario(dados.atualizadoEm)}
            </span>
          )}

          <div className={styles.grafico}>
            {carregando ? (
              <p className={styles.estado}>Carregando dados...</p>
            ) : dados?.serie.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dados.serie}>
                  <defs>
                    <linearGradient
                      id="preenchimentoFila"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#00c8bd" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#00c8bd" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <XAxis
                    dataKey="horario"
                    tickFormatter={formatarHorario}
                    tick={{ fill: "#c2d0d0", fontSize: 11 }}
                    axisLine={{ stroke: "#476164" }}
                    tickLine={false}
                  />
                  <YAxis hide />
                  <Tooltip
                    labelFormatter={formatarHorario}
                    contentStyle={{
                      backgroundColor: "#062b2e",
                      border: "1px solid #075b5c",
                      borderRadius: 8,
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="entradas"
                    name="Entradas"
                    stroke="#00c8bd"
                    strokeWidth={2}
                    fill="url(#preenchimentoFila)"
                  />
                  <Area
                    type="monotone"
                    dataKey="processadas"
                    name="Processadas"
                    stroke="#f4ffff"
                    strokeWidth={1.5}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className={styles.estado}>
                {erro ? "Dados indisponíveis." : "Sem dados no período."}
              </p>
            )}
          </div>
        </article>

        <article className={styles.cardFilas}>
          <h2>Filas de processamento</h2>

          <div className={styles.tabelaContainer}>
            <table className={styles.tabela}>
              <thead>
                <tr>
                  <th>Fila</th>
                  <th>Tempo</th>
                  <th>Falhas</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {carregando ? (
                  <tr>
                    <td className={styles.estadoTabela} colSpan={4}>
                      Carregando filas...
                    </td>
                  </tr>
                ) : dados?.filas.length ? (
                  dados.filas.map((fila) => {
                    const status = formatarStatus(fila.status);
                    return (
                      <tr key={fila.nome}>
                        <th scope="row">{fila.nome}</th>
                        <td>{formatarDuracaoMs(fila.tempoMedioMs)}</td>
                        <td className={fila.falhas > 5 ? styles.falhaAlta : ""}>
                          {formatarNumero(fila.falhas)}
                        </td>
                        <td>
                          <span className={status.classe}>{status.texto}</span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td className={styles.estadoTabela} colSpan={4}>
                      {erro ? "Filas indisponíveis." : "Nenhuma fila disponível."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </main>
  );
}