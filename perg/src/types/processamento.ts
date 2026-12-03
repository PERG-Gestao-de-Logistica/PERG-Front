export interface ProcessamentoApi {
  indicadores: {
    mensagensNaFila: number;
    tempoMedioMs: number | null;
    maisAntigaSegundos: number | null;
    falhas: number;
  };
  filas: Array<{
    nome: string;
    mensagens: number;
    tempoMedioMs: number | null;
    maisAntigaSegundos: number | null;
    falhas: number;
    status: string;
  }>;
  serie: Array<{
    horario: string;
    entradas: number;
    processadas: number;
  }>;
  atualizadoEm: string;
}
