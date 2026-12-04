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