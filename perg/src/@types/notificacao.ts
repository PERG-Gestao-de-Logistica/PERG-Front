export type TipoNotificacao =
  | "Ocorrencia"
  | "RotaAtrasada"
  | "RotaConcluida"
  | "Importacao"
  | "EntregadorAceitou"
  | "Cobranca"
  | "Sistema";

// Item de GET /api/Notificacoes
export interface Notificacao {
  id: string;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string | null;
  // Caminho da API, ex.: /pedidos/{id} ou /rotas/{id}
  link: string | null;
  lida: boolean;
  criadoEm: string;
}

export interface ListaNotificacoes {
  itens: Notificacao[];
  total: number;
  pagina: number;
  tamanhoPagina: number;
}
