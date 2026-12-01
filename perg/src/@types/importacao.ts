// Status gravados pela API (importacoes.status)
export type StatusImportacao = "enviada" | "mapeando" | "aguardando_confirmacao" | "processando" | "concluida" | "falhou";

export interface CampoImportacao {
  campo: string; // ex.: "cliente_nome"
  descricao: string;
  obrigatorio: boolean;
}

export interface ErroImportacao {
  linha: number;
  motivo: string;
}

// GET /api/Importacoes
export interface ImportacaoResumo {
  id: string;
  arquivoNome: string;
  status: StatusImportacao;
  totalLinhas: number | null;
  linhasImportadas: number;
  linhasComErro: number;
  criadoEm: string;
  concluidaEm: string | null;
}

// GET /api/Importacoes/{id}
export interface Importacao extends ImportacaoResumo {
  origemId: string;
  mapeamento: Record<string, string> | null;
  erros: ErroImportacao[];
  // Só enquanto aguarda confirmação
  colunas: string[] | null;
  mapeamentoSugerido: Record<string, string> | null;
  amostra: Record<string, string>[] | null;
  campos: CampoImportacao[] | null;
}
