import { api } from "./api";
import type { ListaNotificacoes } from "@/@types/notificacao";

export const notificacoesService = {
  contagem: () => api.get<{ naoLidas: number }>("/api/Notificacoes/contagem"),
  listar: (somenteNaoLidas = false, pagina = 1, tamanhoPagina = 15) =>
    api.get<ListaNotificacoes>(
      `/api/Notificacoes?somenteNaoLidas=${somenteNaoLidas}&pagina=${pagina}&tamanhoPagina=${tamanhoPagina}`
    ),
  marcarComoLida: (id: string) => api.post(`/api/Notificacoes/${id}/lida`, {}),
  marcarTodasComoLidas: () => api.post<{ mensagem: string; quantidade: number }>("/api/Notificacoes/lidas", {}),
};
