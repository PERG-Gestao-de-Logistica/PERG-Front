import { api, ErroApi } from "./api";
import type { LerRastreio } from "@/@types/rastreio";

export function normalizarTokenRastreio(valor: string): string {
  return valor.trim();
}

export async function buscarRastreioPorToken(tokenInformado: string): Promise<LerRastreio> {
  const token = normalizarTokenRastreio(tokenInformado);

  if (!token) {
    throw new Error("Digite o código de rastreamento.");
  }

  try {
    return await api.get<LerRastreio>(`/api/Rastreio/${encodeURIComponent(token)}`);
  } catch (e) {
    if (e instanceof ErroApi) {
      if (e.status === 404) {
        throw new Error("Código de rastreamento não encontrado. Verifique o código enviado no e-mail.");
      }
      throw new Error(e.message);
    }
    throw new Error("Não foi possível consultar o rastreamento no momento.");
  }
}
