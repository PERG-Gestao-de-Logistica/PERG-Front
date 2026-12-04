import { api } from "./api";
import type {
  Empresa,
  EmpresaBackoffice,
  EmpresaBackofficeListaPaginada,
  EmpresasResumo,
  ResumoEmpresasBackoffice,
  StatusTipo,
  Trafego,
} from "@/@types/empresa";

export const getStatusPorUso = (uso: number): StatusTipo => {
  if (uso >= 85) return "alerta";
  if (uso >= 70) return "atencao";
  return "normal";
};

const resolverStatus = (dto: EmpresaBackoffice): StatusTipo => {
  const s = (dto.status ?? "").toLowerCase();
  const assinatura = (dto.assinaturaStatus ?? "").toLowerCase();

  if (/(suspens|cancel|inadimpl|bloq|crit|alert)/.test(s) || /(inadimpl|cancel|suspens)/.test(assinatura)) {
    return "alerta";
  }
  if (/(aten|pend|warn)/.test(s)) {
    return "atencao";
  }
  if (dto.usoPlanoPercentual != null) {
    return getStatusPorUso(dto.usoPlanoPercentual);
  }
  return "normal";
};

const paraEmpresa = (dto: EmpresaBackoffice): Empresa => {
  return {
    id: dto.id,
    nome: dto.nomeFantasia || dto.razaoSocial || "Sem nome",
    plano: dto.plano ?? "—",
    requisicoes: dto.requisicoes24h,
    pedidos: dto.pedidosTotal, 
    usoPlano: dto.usoPlanoPercentual,
    status: resolverStatus(dto),
  };
};

export async function carregarTelaEmpresas(): Promise<{
  resumo: EmpresasResumo;
  empresas: Empresa[];
}> {
  const [listaEmpresas, resumoEmpresas, trafego] = await Promise.all([
    api.get<EmpresaBackofficeListaPaginada>(
      "/api/backoffice/empresas?Pagina=1&TamanhoPagina=100"
    ),
    api.get<ResumoEmpresasBackoffice>("/api/backoffice/empresas/resumo"),
    api.get<Trafego>("/api/backoffice/trafego"),
  ]);

  return {
    resumo: {
      empresasAtivas: resumoEmpresas.ativas,
      requisicoes:resumoEmpresas.requisicoes24h,
      pedidos: resumoEmpresas.pedidosTotal,
      errosMedia: trafego.indicadores.taxaErro5xx,
    },
    empresas: (listaEmpresas.itens ?? []).map(paraEmpresa),
  };
}