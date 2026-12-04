export interface EmpresaBackoffice {
  id: string;
  nomeFantasia: string | null;
  razaoSocial: string | null;
  cnpj: string | null;
  email: string | null;
  cidade: string | null;
  uf: string | null;
  status: string | null;
  criadoEm: string;
  plano: string | null;
  planoCodigo: string | null;
  precoMensal: number;
  sobConsulta: boolean;
  limitePedidosMes: number | null;
  assinaturaStatus: string | null;
  proximoVencimento: string | null;
  pedidosHoje: number;
  pedidosMes: number;
  pedidosTotal: number;
  usoPlanoPercentual: number | null;
  requisicoes24h: number;
  ultimoPedidoEm: string | null;
}

export interface EmpresaBackofficeListaPaginada {
  itens: EmpresaBackoffice[] | null;
  total: number;
  pagina: number;
  tamanhoPagina: number;
}

export interface ResumoEmpresasBackoffice {
  totalEmpresas: number;
  ativas: number;
  suspensas: number;
  canceladas: number;
  novasNoMes: number;
  inadimplentes: number;
  pedidosHoje: number;
  pedidosMes: number;
  pedidosTotal: number;
  requisicoes24h: number;
  receitaMensalEstimada: number;
}

export interface Trafego {
  periodo: string | null;
  indicadores: {
    totalRequisicoes: number;
    rpsPico: number;
    latenciaP95Ms: number | null;
    taxaErro5xx: number;
  };
}

export type StatusTipo = "normal" | "atencao" | "alerta";

export interface Empresa {
  id: string;
  nome: string;
  plano: string;
  requisicoes: number | null;
  pedidos: number | null;
  usoPlano: number | null;
  status: StatusTipo;
}

export interface EmpresasResumo {
  empresasAtivas: number;
  requisicoes: number;
  pedidos: number | null;
  errosMedia: number;
}