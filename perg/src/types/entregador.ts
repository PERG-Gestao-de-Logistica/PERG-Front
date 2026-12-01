// Mesmo formato do GET /api/Backoffice/entregadores/{id}, para trocar o mock pela API depois
export type StatusEntregador = "EmAnalise" | "Ativo" | "Suspenso" | "Reprovado";
export type StatusDocumento = "Pendente" | "Aprovado" | "Rejeitado";
export type TipoDocumento = "Selfie" | "CNH" | "CRLV";
export type TipoVeiculo = "Moto" | "Carro" | "Van" | "Bike";

export type DocumentoEntregador = {
  id: string;
  tipo: TipoDocumento;
  status: StatusDocumento;
  // Linha de baixo do card (ex.: "Cat. A · vence 12/08/2029", "Exercício 2026 · FQX4B21")
  detalhe: string | null;
  validade: string | null; // AAAA-MM-DD
  motivoRejeicao: string | null;
  analisadoPor: string | null;
  analisadoEm: string | null;
  criadoEm: string;
};

export type EntregadorAdmin = {
  id: string;
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  telefoneConfirmado: boolean;
  cidade: string;
  uf: string;
  status: StatusEntregador;
  tipoVeiculo: TipoVeiculo;
  modeloVeiculo: string | null;
  placa: string | null;
  anoVeiculo: number | null;
  criadoEm: string;
  documentos: DocumentoEntregador[];
};

// "o CRLV", "a CNH", "a selfie"
export const artigoDocumento = (tipo: TipoDocumento) => (tipo === "CRLV" ? "o" : "a");
export const nomeDocumento = (tipo: TipoDocumento) => (tipo === "Selfie" ? "selfie" : tipo);

// Abas da fila de análise
export type AbaFila = "EmAnalise" | "Ativo" | "Suspenso";

export const NOME_ABA: Record<AbaFila, string> = {
  EmAnalise: "Em análise",
  Ativo: "Ativos",
  Suspenso: "Suspensos",
};

export const NOME_STATUS: Record<StatusEntregador, string> = {
  EmAnalise: "Em análise",
  Ativo: "Ativo",
  Suspenso: "Suspenso",
  Reprovado: "Reprovado",
};

// Motivos prontos dos modais (o texto vira a mensagem sugerida para o entregador)
// Marcadores trocados pelo modal: {do documento} → "do CRLV" / "da CNH", {o documento} → "o CRLV" / "a CNH", {o} → "o" / "a"
export type MotivoPronto = { rotulo: string; mensagem: string };

export const MOTIVOS_DOCUMENTO: MotivoPronto[] = [
  {
    rotulo: "Foto ilegível ou cortada",
    mensagem: "A foto {do documento} está cortada e não dá para ler as informações. Envie de novo mostrando o documento inteiro, com boa luz.",
  },
  { rotulo: "Documento vencido", mensagem: "{O documento} enviad{o} está vencid{o}. Envie um documento dentro da validade." },
  { rotulo: "Dados não conferem", mensagem: "Os dados {do documento} não conferem com os do seu cadastro. Confira e envie de novo." },
  { rotulo: "Placa diferente da cadastrada", mensagem: "A placa {do documento} é diferente da placa cadastrada no app. Corrija o veículo ou envie o documento certo." },
  { rotulo: "Outro", mensagem: "" },
];

export const MOTIVOS_CADASTRO: MotivoPronto[] = [
  { rotulo: "Documentos falsos ou adulterados", mensagem: "Encontramos inconsistências nos documentos enviados e não foi possível aprovar seu cadastro." },
  { rotulo: "Pessoa diferente da selfie", mensagem: "A selfie não corresponde à foto da CNH. Por segurança, o cadastro foi reprovado." },
  { rotulo: "Não atende aos requisitos", mensagem: "Seu cadastro não atende aos requisitos para entregar pelo Perg no momento." },
  { rotulo: "Outro", mensagem: "" },
];

export const MOTIVOS_SUSPENSAO: MotivoPronto[] = [
  { rotulo: "Reclamações de lojas", mensagem: "Sua conta foi suspensa após reclamações recorrentes das lojas. Fale com o suporte para entender os próximos passos." },
  { rotulo: "Documento vencido", mensagem: "Um dos seus documentos venceu. Envie o documento atualizado para voltar a receber entregas." },
  { rotulo: "Conduta inadequada", mensagem: "Sua conta foi suspensa por conduta inadequada durante uma entrega." },
  { rotulo: "Outro", mensagem: "" },
];
