import { api } from "./api";
import type { Assinatura, Plano } from "@/@types/assinatura";

type RespostaAssinatura = { mensagem: string; assinatura: Assinatura };

// Planos (público) e assinatura da loja logada. Trocar, cancelar e gerar fatura: só o admin.
export const assinaturaService = {
  listarPlanos: () => api.get<Plano[]>("/api/Planos"),
  obter: () => api.get<Assinatura>("/api/Assinatura"),
  // Plano pago: a resposta traz o linkPagamento da primeira fatura
  trocarPlano: (planoId: string) => api.post<RespostaAssinatura>("/api/Assinatura/plano", { planoId }),
  // Volta para o plano sem cobrança (Demo)
  cancelar: () => api.post<RespostaAssinatura>("/api/Assinatura/cancelar"),
  gerarCobranca: () => api.post<RespostaAssinatura>("/api/Assinatura/gerar-cobranca"),
  // Só no servidor de demonstração: marca a fatura em aberto como paga no Asaas sandbox
  simularPagamento: () => api.post<RespostaAssinatura>("/api/Assinatura/simular-pagamento"),
};
