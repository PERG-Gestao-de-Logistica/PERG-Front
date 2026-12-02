export type SeveridadeAlertaApi = "Critico" | "Alto" | "Medio" | "Baixo";

export type AlertaResumoApi = {
  id: string;
  severidade: SeveridadeAlertaApi | null;
  titulo: string | null;
  origem: string | null;
  status: string | null;
  empresasAfetadas: number | null;
  atribuidoAId: string | null;
  atribuidoA: string | null;
  criadoEm: string;
  atualizadoEm: string;
  resolvidoEm: string | null;
};

export type EventoAlertaApi = {
  ocorridoEm: string;
  descricao: string;
  autor: string | null;
};

export type AlertaDetalheApi = AlertaResumoApi & {
  descricao: string | null;
  eventos: EventoAlertaApi[] | null;
};

export type ContagemAlertasApi = {
  abertos: number;
  criticos: number;
  altos: number;
  medios: number;
  baixos: number;
};

export type ListaAlertasApi = {
  contagem: ContagemAlertasApi;
  itens: AlertaResumoApi[] | null;
};

export type AdministradorAlertaApi = {
  id: string;
  nome: string | null;
  email: string | null;
  ativo: boolean;
};

export type Alerta = {
  id: string;
  severidade: "Crítico" | "Alto" | "Médio" | "Baixo";
  titulo: string;
  origem: string;
  horario: string;
  status: string;
  empresasAfetadas?: number | null;
  atribuidoAId?: string | null;
  atribuidoA?: string | null;
  criadoEm?: string;
  atualizadoEm?: string;
  resolvidoEm?: string | null;
  descricao?: string | null;
  eventos?: EventoAlertaApi[] | null;
};

export type Incidentes = {
  id: string;
  severidade_incidentes: "Abertos" | "Criticos" | "Médios" | "Baixos" | "Altos";
  numero_casos: string;
};

export type Detalhes = {
  id: string;
  severidade: "CRÍTICO" | "Alto" | "Médio" | "Baixo";
  Descricao: string;
  horario1: string;
  acontecimento1: string;
  horario2: string;
  acontecimento2: string;
  horario3: string;
  acontecimento3: string;
  horario4: string;
  acontecimento4: string;
};

export const corPorIndicador = {
  Abertos: "abertos",
  Criticos: "criticos",
  Altos: "altos",
  Médios: "medios",
  Baixos: "baixos",
};
