import { api } from "./api";
import type { Empresa, EmpresaAtencao, EmpresasAtencao, EmpresasResumo, StatusTipo, Trafego,} from "@/@types/empresa";


export const getStatusPorUso = (uso: number): StatusTipo => {
  if (uso >= 95) return "alerta";
  if (uso >= 80) return "atencao";
  return "normal";
};

const statusDaSaude = (saude: string | null, uso: number | null): StatusTipo => {
  const s = (saude ?? "").toLowerCase();
  if (/(crit|alert|vermelh)/.test(s)) return "alerta";
  if (/(aten|amarel|warn)/.test(s)) return "atencao";
  if (s) return "normal";
  return uso != null ? getStatusPorUso(uso) : "normal";
};

const parseUso = (indicador: string | null): number | null => {
  const n = parseFloat((indicador ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

const paraEmpresa = (dto: EmpresaAtencao): Empresa => {
  const uso = parseUso(dto.indicador);
  return {
    id: dto.empresaId,
    nome: dto.nome ?? "Sem nome", 
    plano: dto.plano ?? "—",
    requisicoes: null, // não esta no endpoint da API  - pedir para o Léo acrescentar total pedidos
    pedidos: null,     // não esta no endpoint da API   - pedir para o Léo acrescentar total requisições
    usoPlano: uso,
    status: statusDaSaude(dto.saude, uso),
  };
};

export async function carregarTelaEmpresas(): Promise<{
  resumo: EmpresasResumo;
  empresas: Empresa[];
}> {
  const [atencao, trafego] = await Promise.all([
    api.get<EmpresasAtencao>("/api/backoffice/empresas/atencao"),
    api.get<Trafego>("/api/backoffice/trafego"),
  ]);

  // console.log("itens:", atencao.itens?.length, "ativas:", atencao.totalEmpresasAtivas, "atenção:", atencao.comAtencao);

  return {
    resumo: {
      empresasAtivas: atencao.totalEmpresasAtivas,
      requisicoes: trafego.indicadores.totalRequisicoes,
      pedidos: null, // ainda não existe endpoint de admin
      errosMedia: trafego.indicadores.taxaErro5xx,
    },
    empresas: (atencao.itens ?? []).map(paraEmpresa),
  };
}