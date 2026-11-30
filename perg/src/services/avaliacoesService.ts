import { api } from "./api";

// A loja avalia a ROTA (todos os pedidos daquela rota com o mesmo entregador), de 1 a 5
export const avaliacoesService = {
  avaliar: (rotaId: string, nota: number, comentario?: string) =>
    api.post<{ mensagem: string }>("/api/Avaliacoes", { rotaId, nota, comentario }),
};
