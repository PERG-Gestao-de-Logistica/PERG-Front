import { api } from "./api";
import type { ModalidadePedido } from "@/@types/pedido";
import type { Importacao, ImportacaoResumo } from "@/@types/importacao";

const URL_API = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

// Importação de pedidos por planilha: enviar → ligar colunas → confirmar → acompanhar
export const importacoesService = {
  // Sem origemId, a API usa a origem padrão da loja
  enviar: (arquivo: File, origemId?: string) => {
    const dados = new FormData();
    dados.append("arquivo", arquivo);
    if (origemId) dados.append("origemId", origemId);
    return api.post<{ mensagem: string; importacao: Importacao }>("/api/Importacoes", dados);
  },
  listar: () => api.get<ImportacaoResumo[]>("/api/Importacoes"),
  obter: (id: string) => api.get<Importacao>(`/api/Importacoes/${id}`),
  // mapeamento: campo do Perg → nome da coluna na planilha
  confirmar: (id: string, mapeamento: Record<string, string>, modalidadePadrao: ModalidadePedido) =>
    api.post<{ mensagem: string; importacao: Importacao }>(`/api/Importacoes/${id}/confirmar`, { mapeamento, modalidadePadrao }),
  // Planilha de exemplo (.csv que abre no Excel); não precisa de login
  urlModelo: `${URL_API}/api/Importacoes/modelo`,
};
