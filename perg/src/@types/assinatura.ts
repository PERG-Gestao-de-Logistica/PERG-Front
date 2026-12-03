export type CodigoPlano = "standard" | "professional" | "enterprise" | "demo";

// GET /api/Planos (público: o cadastro também usa)
export interface Plano {
  id: string;
  nome: string;
  // null = plano antigo, sem card próprio
  codigo: CodigoPlano | null;
  precoMensal: number;
  limitePedidosMes: number | null; // null = ilimitado
  // Enterprise: contratado com o comercial, não dá para assinar sozinho
  sobConsulta: boolean;
}

export type StatusAssinatura = "Ativa" | "Inadimplente";

// GET /api/Assinatura
export interface Assinatura {
  plano: Plano;
  status: StatusAssinatura;
  proximoVencimento: string | null; // AAAA-MM-DD
  pedidosNoMes: number;
  // Fatura em aberto no Asaas (boleto, Pix ou cartão)
  linkPagamento: string | null;
  // Plano pago sem fatura gerada (o Asaas falhou no cadastro): mostrar "Gerar fatura"
  cobrancaPendente: boolean;
}
