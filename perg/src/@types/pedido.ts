export type StatusPedido = "Novo" | "Roteirizado" | "EmRota" | "Entregue" | "Ocorrencia" | "Cancelado";
export type ModalidadePedido = "MesmoDia" | "Agendada" | "Retirada";
export type CanalPedido = "Manual" | "Planilha" | "Api";
export type StatusGeocodificacao = "Pendente" | "Ok" | "Revisar" | "Falhou";

// Abas da tela (parâmetro situacao da API; "todos" = sem filtro)
export type SituacaoPedido =
  | "todos"
  | "novos"
  | "prontos"
  | "problemas"
  | "emRota"
  | "entregues"
  | "ocorrencias"
  | "cancelados";

// Quem levou o pedido e a avaliação da rota (a loja avalia a rota inteira)
export interface EntregaPedido {
  rotaId: string;
  rotaStatus: string;
  entregadorId: string;
  entregadorNome: string;
  entregadorNotaMedia: number | null; // nota geral, de todas as lojas
  entregadorTotalAvaliacoes: number;
  avaliacaoNota: number | null; // nota que esta loja deu para a rota
  avaliacaoComentario: string | null;
  podeAvaliar: boolean;
}

// Item de GET /api/Pedidos
export interface PedidoResumo {
  id: string;
  numeroPedido: number;
  numeroExterno: string | null;
  // De onde veio o pedido; "Api" = integração com o sistema da loja
  canal: CanalPedido;
  status: StatusPedido;
  modalidade: ModalidadePedido;
  clienteNome: string;
  logradouro: string | null;
  numero: string | null;
  bairro: string | null;
  cidade: string | null;
  janelaInicio: string | null;
  janelaFim: string | null;
  volumes: number;
  pesoKg: number;
  geocodificacaoStatus: StatusGeocodificacao;
  criadoEm: string;
  // Diagnóstico: pronto para a roteirização de hoje, o que impede e avisos
  pronto: boolean;
  problemas: string[];
  avisos: string[];
  entrega: EntregaPedido | null;
}

export interface ListaPedidos {
  itens: PedidoResumo[];
  total: number;
  pagina: number;
  tamanhoPagina: number;
}

// GET /api/Pedidos/contagem
export type ContagemPedidos = Record<Exclude<SituacaoPedido, "todos">, number> & { todos: number };

export interface EventoPedido {
  tipoEvento: string;
  statusNovo: StatusPedido | null;
  descricao: string;
  autorTipo: string;
  ocorridoEm: string;
}

// GET /api/Pedidos/{id}
export interface PedidoDetalhe extends Omit<PedidoResumo, "numero"> {
  // Id do pedido no sistema da loja (integração e planilha)
  idExterno: string | null;
  origemId: string;
  origemNome: string;
  clienteTelefone: string | null;
  clienteEmail: string | null;
  cep: string | null;
  numero: string | null;
  complemento: string | null;
  uf: string | null;
  referencia: string | null;
  latitude: number | null;
  longitude: number | null;
  observacoes: string | null;
  // Valor da mercadoria em reais, informado pela loja
  valorDeclarado: number | null;
  tokenRastreamento: string;
  entregueEm: string | null;
  atualizadoEm: string;
  eventos: EventoPedido[];
}
