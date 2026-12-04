export type PeriodoTrafegoApi = "1h" | "6h" | "24h";

export interface TrafegoApiResponse {
  periodo: PeriodoTrafegoApi;
  indicadores: {
    totalRequisicoes: number;
    rpsPico: number;
    latenciaP95Ms: number;
    taxaErro5xx: number;
  };
  serie: Array<{
    horario: string;
    requisicoes: number;
    latenciaP95Ms: number | null;
  }>;
  distribuicao: {
    sucesso2xx: number;
    cliente4xx: number;
    servidor5xx: number;
  };
  endpoints: Array<{
    endpoint: string;
    requisicoes: number;
    latenciaP95Ms: number;
    erros5xx: number;
  }>;
  dadosDesde: string;
}
