import { api } from "./api";
import type { Rota } from "@/@types/rota";

type RespostaRota = { mensagem: string; rota: Rota };

export const rotasService = {
  // data no formato AAAA-MM-DD (dia de operação da loja)
  listarDoDia: (data: string) => api.get<Rota[]>(`/api/Rotas?data=${data}`),
  // Monitoramento: rotas do dia + as de outros dias que ainda estão aceitas ou em andamento
  listarDoDiaEAtivas: (data: string) => api.get<Rota[]>(`/api/Rotas?data=${data}&incluirAtivas=true`),
  obter: (id: string) => api.get<Rota>(`/api/Rotas/${id}`),
  // Manda a rota para os entregadores (favoritos primeiro, depois a rede)
  ofertar: (id: string) => api.post<RespostaRota>(`/api/Rotas/${id}/ofertar`, {}),
  cancelar: (id: string) => api.post<RespostaRota>(`/api/Rotas/${id}/cancelar`),

  // Simulação dos entregadores (só no servidor de demonstração; ligar/desligar só admin)
  simulacao: () => api.get<{ habilitada: boolean; ativa: boolean; fatorVelocidade: number }>("/api/Rotas/simulacao"),
  alterarSimulacao: (ativa: boolean) =>
    api.post<{ mensagem: string; ativa: boolean }>("/api/Rotas/simulacao", { ativa }),
};
