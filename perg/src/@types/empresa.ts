import type { SegmentoEmpresa } from "@/@types/autenticacao";
import type { TipoVeiculo } from "@/@types/painel";

// GET /api/Empresas/eu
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
  plano: string | null;
  motivo: string | null;
  indicador: string | null;
  saude: string | null;
  outrosMotivos: string[] | null;
}

export interface EmpresasAtencao {
  totalEmpresasAtivas: number;
  semProblemas: number;
  comAtencao: number;
  itens: EmpresaAtencao[] | null;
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

