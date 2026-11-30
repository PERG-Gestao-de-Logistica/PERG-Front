import { api } from "./api";
import type { ChaveApi, EntregaWebhook, Webhook } from "@/@types/integracao";

// Configurações > Integrações (só o admin da loja)
export const integracoesService = {
  listarChaves: () => api.get<ChaveApi[]>("/api/Integracoes/chaves"),
  // A chave completa vem só nesta resposta
  criarChave: (nome: string) =>
    api.post<{ mensagem: string; chave: ChaveApi; chaveCompleta: string }>("/api/Integracoes/chaves", { nome }),
  revogarChave: (id: string) => api.delete<{ mensagem: string }>(`/api/Integracoes/chaves/${id}`),

  listarWebhooks: () => api.get<Webhook[]>("/api/Integracoes/webhooks"),
  // O segredo para conferir a assinatura vem só nesta resposta
  criarWebhook: (url: string) =>
    api.post<{ mensagem: string; webhook: Webhook }>("/api/Integracoes/webhooks", { url, ativo: true }),
  atualizarWebhook: (id: string, url: string, ativo: boolean) =>
    api.put<{ mensagem: string; webhook: Webhook }>(`/api/Integracoes/webhooks/${id}`, { url, ativo }),
  removerWebhook: (id: string) => api.delete<{ mensagem: string }>(`/api/Integracoes/webhooks/${id}`),
  testarWebhook: (id: string) => api.post<{ mensagem: string }>(`/api/Integracoes/webhooks/${id}/testar`),
  listarEntregas: (id: string) => api.get<EntregaWebhook[]>(`/api/Integracoes/webhooks/${id}/entregas`),
};
