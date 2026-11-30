// GET /api/Integracoes/chaves
export interface ChaveApi {
  id: string;
  nome: string;
  // Começo da chave, para reconhecer qual é (a chave inteira só aparece na criação)
  inicio: string;
  ativa: boolean;
  criadoEm: string;
  ultimoUsoEm: string | null;
}

// GET /api/Integracoes/webhooks
export interface Webhook {
  id: string;
  url: string;
  ativo: boolean;
  falhasSeguidas: number;
  criadoEm: string;
  // Só vem na criação
  segredo: string | null;
}

// GET /api/Integracoes/webhooks/{id}/entregas
export interface EntregaWebhook {
  id: string;
  evento: string;
  status: "pendente" | "entregue" | "falhou" | string;
  tentativas: number;
  ultimoStatusHttp: number | null;
  ultimoErro: string | null;
  criadoEm: string;
  entregueEm: string | null;
  proximaTentativaEm: string;
}
