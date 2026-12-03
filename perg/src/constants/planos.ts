import type { CodigoPlano, Plano } from "@/@types/assinatura";

// Textos dos cards (os mesmos da landing page). Preço e limite vêm da API.
export const TEXTO_PLANO: Record<CodigoPlano, { descricao: string; itens: string[]; selo?: string }> = {
  standard: {
    descricao: "Para quem está começando e quer pedidos, rotas e entregas num só lugar.",
    itens: ["Roteirização automática", "Rastreamento para clientes", "Importação por planilha"],
  },
  professional: {
    descricao: "Para operações em crescimento, com mais volume e integração.",
    itens: ["Tudo do Standard", "Integração por API e webhooks", "Mais volume de pedidos"],
    selo: "Mais escolhido",
  },
  enterprise: {
    descricao: "Para grandes operações, com condições sob medida.",
    itens: ["Pedidos ilimitados", "Roteirizações personalizáveis", "Entregadores sob medida"],
  },
  demo: {
    descricao: "Acesso completo e gratuito para conhecer e demonstrar o Perg.",
    itens: ["Pedidos ilimitados", "Todos os recursos liberados", "Sem cobrança"],
    selo: "Demonstração",
  },
};

// Contato do comercial (plano Enterprise)
export const EMAIL_COMERCIAL = "perg.c5solutions@gmail.com";

export const precoPlano = (plano: Plano) =>
  plano.sobConsulta
    ? "Sob consulta"
    : plano.precoMensal === 0
      ? "Grátis"
      : plano.precoMensal.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

export const limitePlano = (plano: Plano) =>
  plano.limitePedidosMes == null
    ? "Pedidos ilimitados"
    : `Até ${plano.limitePedidosMes.toLocaleString("pt-BR")} pedidos/mês`;
