export interface EmpresasAtencaoApi {
  totalEmpresasAtivas: number;
  semProblemas: number;
  comAtencao: number;
  itens: Array<{
    empresaId: string;
    nome: string;
    plano: string;
    motivo: string;
    indicador: string;
    saude: string;
    outrosMotivos: string[];
  }>;
}

export interface ServicosApiResponse {
  servicos: Array<{
    servico: string | null;
    status: string | null;
    detalhe: string | null;
    latenciaMs: number | null;
  }> | null;
  atualizadoEm: string;
}
