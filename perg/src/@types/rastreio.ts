export type StatusPedidoRastreio =
  | "Novo"
  | "Roteirizado"
  | "EmRota"
  | "Entregue"
  | "Ocorrencia"
  | "Cancelado";

export type ModalidadePedidoRastreio = "MesmoDia" | "Agendada" | "Retirada";

export interface EntregadorRastreio {
  nome: string | null;
  veiculoTipo: string | null;
  veiculoModelo: string | null;
  veiculoPlaca: string | null;
  notaMedia: number | null;
  totalEntregas: number;
}

export interface PosicaoEntregadorRastreio {
  latitude: number;
  longitude: number;
  atualizadaEm: string;
}

export interface RastreioEvento {
  descricao: string | null;
  statusNovo: StatusPedidoRastreio;
  ocorridoEm: string;
}

export interface LerRastreio {
  numeroPedido: number;
  nomeLoja: string | null;
  status: StatusPedidoRastreio;
  modalidade: ModalidadePedidoRastreio;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  latitude: number | null;
  longitude: number | null;
  janelaInicio: string | null;
  janelaFim: string | null;
  entregueEm: string | null;
  chegadaPrevista: string | null;
  entregador: {
    nome: string;
    veiculoTipo: string | null;
    veiculoModelo: string | null;
    veiculoPlaca: string | null;
    notaMedia: number | null;
    totalEntregas: number;
  } | null;
  pinEntrega: string | null;
  entregasAntes: number | null;
  posicaoEntregador: { latitude: number; longitude: number; atualizadaEm: string } | null;
  eventos: { descricao: string; statusNovo: StatusPedidoRastreio | null; ocorridoEm: string }[];
}