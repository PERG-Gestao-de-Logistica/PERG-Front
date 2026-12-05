import type { SegmentoEmpresa } from "@/@types/autenticacao";
import type { TipoVeiculo } from "@/@types/painel";

export interface ConfiguracaoEmpresa {
  id: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  email: string;
  telefone: string | null;
  segmento: SegmentoEmpresa;
  faixaPedidosDia: string;
  entregaMesmoDia: boolean;
  entregaAgendada: boolean;
  retiradaLoja: boolean;
  usaCarro: boolean;
  usaMoto: boolean;
  usaVanCaminhao: boolean;
  somenteFavoritos: boolean;
  tempoOfertaFavoritosS: number;
  metaNoPrazoPct: number;
}

// PUT /api/Empresas/eu (o CNPJ não muda)
export type AtualizarEmpresa = Omit<ConfiguracaoEmpresa, "id" | "cnpj" | "telefone"> & { telefone?: string };

export const FAIXAS_PEDIDOS_DIA = ["50 a 100", "100 a 500", "500 a 1.000", "Acima de 1.000"];

// GET /api/Empresas/eu/valores-entregador: quanto o entregador recebe, por tipo de veículo
export interface ValorVeiculo {
  tipo: TipoVeiculo;
  baseRota: number;
  porKm: number;
  porEntrega: number;
  personalizado: boolean;
  padraoBaseRota: number;
  padraoPorKm: number;
  padraoPorEntrega: number;
}

export interface EmpresaAtencao {
  empresaId: string;
  nome: string | null;
}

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

export interface EmpresaAtencao {
  empresaId: string;
  nome: string | null;
  plano: string | null;
  motivo: string | null;
  indicador: string | null;
  saude: string | null;
}

export interface EmpresasAtencao {
  totalEmpresasAtivas: number;
  semProblemas: number;
  comAtencao: number;
  itens: EmpresaAtencao[] | null;
}

