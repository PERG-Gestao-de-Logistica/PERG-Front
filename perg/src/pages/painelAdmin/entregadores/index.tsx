import { useEffect, useMemo, useRef, useState } from "react";
import { TbAlertCircle, TbCircleCheckFilled, TbClock, TbFileText, TbSearch } from "react-icons/tb";
import ModalArquivoAdmin from "@/components/componentesAdmin/modalArquivoAdmin/modalArquivoAdmin";
import ModalMotivoAdmin from "@/components/componentesAdmin/modalMotivoAdmin/modalMotivoAdmin";
import { api, ErroApi, token } from "@/services/api";
import {
  MOTIVOS_CADASTRO,
  MOTIVOS_DOCUMENTO,
  MOTIVOS_SUSPENSAO,
  NOME_ABA,
  NOME_STATUS,
} from "@/@types/entregador";
import { artigoDocumento, nomeDocumento } from "@/@types/entregador";
import type {
  AbaFila,
  DocumentoEntregador,
  EntregadorAdmin,
  StatusDocumento,
  StatusEntregador,
  TipoDocumento,
  TipoVeiculo,
} from "@/@types/entregador";
import styles from "./entregadores.module.css";

const ABAS: AbaFila[] = ["EmAnalise", "Ativo", "Suspenso"];
const URL_API = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

type TipoDocumentoTela = TipoDocumento | "DocumentoIdentidade";
type DocumentoTela = Omit<DocumentoEntregador, "tipo"> & {
  tipo: TipoDocumentoTela;
  urlArquivo: string | null;
};
type EntregadorTela = Omit<EntregadorAdmin, "tipoVeiculo" | "documentos"> & {
  tipoVeiculo: TipoVeiculo | "Caminhao";
  documentos: DocumentoTela[];
  detalhesCarregados: boolean;
  documentosPendentes: number | null;
  documentosEnviados: number | null;
  documentosRejeitados: number | null;
  totalPendencias: number | null;
};

type DocumentoApi = {
  id: string;
  tipo: "Cnh" | "Crlv" | "Selfie" | "DocumentoIdentidade";
  status: StatusDocumento;
  numero?: string | null;
  categoria?: string | null;
  validade: string | null;
  motivoRejeicao: string | null;
  analisadoEm: string | null;
  urlArquivo?: string | null;
  criadoEm: string;
};

type EntregadorResumoApi = {
  id: string;
  nome: string | null;
  cpf: string | null;
  telefone: string | null;
  status: StatusEntregador | "Inativo";
  tipoVeiculo: TipoVeiculo | "Caminhao";
  placa?: string | null;
  cidade?: string | null;
  uf?: string | null;
  documentosPendentes?: number;
  documentosEnviados?: number;
  documentosRejeitados?: number;
  totalPendencias?: number;
  criadoEm: string;
};

type EntregadorDetalheApi = EntregadorResumoApi & {
  email?: string | null;
  telefoneConfirmado?: boolean;
  endereco?: string | null;
  modeloVeiculo?: string | null;
  documentos?: DocumentoApi[];
};

type Modal =
  | { tipo: "documento"; documento: DocumentoTela }
  | { tipo: "reprovar" }
  | { tipo: "suspender" }
  | null;

type Pendencia = { tipo: TipoDocumentoTela; falta: string };
type ItemChecklist = { texto: string; situacao: "ok" | "aguardando" | "problema" };

// ----- Formatação -----
const iniciais = (nome: string) =>
  nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

const data = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");
const diaMes = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

function tempoRelativo(iso: string) {
  const minutos = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.round(horas / 24);
  return dias === 1 ? "há 1 dia" : `há ${dias} dias`;
}

const somenteDigitos = (valor: string) => valor.replace(/\D/g, "");

function correspondeBusca(entregador: EntregadorTela, valor: string) {
  const termo = valor.trim().toLowerCase();
  if (!termo) return true;

  const digitos = somenteDigitos(termo);
  return (
    entregador.nome.toLowerCase().includes(termo) ||
    (digitos.length > 0 && somenteDigitos(entregador.cpf).includes(digitos)) ||
    (entregador.placa ?? "").toLowerCase().includes(termo)
  );
}

function statusDaFila(status: StatusEntregador | "Inativo"): AbaFila | null {
  return status === "EmAnalise" || status === "Ativo" || status === "Suspenso" ? status : null;
}

function mapearResumo(entregador: EntregadorResumoApi): EntregadorTela | null {
  const status = statusDaFila(entregador.status);
  if (!status) return null;

  return {
    id: entregador.id,
    nome: entregador.nome ?? "Nome não informado",
    cpf: entregador.cpf ?? "",
    email: "",
    telefone: entregador.telefone ?? "",
    telefoneConfirmado: false,
    cidade: entregador.cidade ?? "",
    uf: entregador.uf ?? "",
    status,
    tipoVeiculo: entregador.tipoVeiculo,
    modeloVeiculo: null,
    placa: entregador.placa ?? null,
    anoVeiculo: null,
    criadoEm: entregador.criadoEm,
    documentos: [],
    detalhesCarregados: false,
    documentosPendentes: entregador.documentosPendentes ?? null,
    documentosEnviados: entregador.documentosEnviados ?? null,
    documentosRejeitados: entregador.documentosRejeitados ?? null,
    totalPendencias: entregador.totalPendencias ?? null,
  };
}

function mapearDocumento(documento: DocumentoApi): DocumentoTela {
  const tipo: TipoDocumentoTela =
    documento.tipo === "Cnh"
      ? "CNH"
      : documento.tipo === "Crlv"
        ? "CRLV"
        : documento.tipo;
  const validade = documento.validade ?? null;
  const detalhe =
    tipo === "CNH"
      ? [documento.categoria ? `Cat. ${documento.categoria}` : null, validade ? `vence ${data(validade)}` : null]
          .filter(Boolean)
          .join(" · ") || null
      : tipo === "CRLV"
        ? validade
          ? `Vence ${data(validade)}`
          : documento.numero
            ? `Número ${documento.numero}`
            : null
        : tipo === "DocumentoIdentidade" && documento.numero
          ? `Número ${documento.numero}`
          : null;

  return {
    id: documento.id,
    tipo,
    status: documento.status,
    detalhe,
    validade,
    motivoRejeicao: documento.motivoRejeicao ?? null,
    analisadoPor: null,
    analisadoEm: documento.analisadoEm ?? null,
    criadoEm: documento.criadoEm,
    urlArquivo: documento.urlArquivo ?? null,
  };
}

function mapearDetalhe(entregador: EntregadorDetalheApi): EntregadorTela {
  const resumo = mapearResumo(entregador);
  if (!resumo) throw new Error("Este entregador não está em uma fila disponível.");

  const localidade = entregador.endereco?.match(/([^,\/]+)\/([A-Z]{2})$/);
  return {
    ...resumo,
    email: entregador.email ?? "",
    telefoneConfirmado: entregador.telefoneConfirmado ?? false,
    cidade: entregador.cidade ?? localidade?.[1]?.trim() ?? resumo.cidade,
    uf: entregador.uf ?? localidade?.[2] ?? resumo.uf,
    modeloVeiculo: entregador.modeloVeiculo ?? null,
    documentos: (entregador.documentos ?? []).map(mapearDocumento),
    detalhesCarregados: true,
  };
}

function nomeTipoDocumento(tipo: TipoDocumentoTela) {
  return tipo === "DocumentoIdentidade" ? "Documento de identidade" : nomeDocumento(tipo);
}

function artigoTipoDocumento(tipo: TipoDocumentoTela) {
  return tipo === "DocumentoIdentidade" ? "o" : artigoDocumento(tipo);
}

function nomeTipoVeiculo(tipo: EntregadorTela["tipoVeiculo"]) {
  return tipo === "Caminhao" ? "Caminhão" : tipo;
}

function mensagemFalha(erro: unknown, padrao: string) {
  if (erro instanceof ErroApi) return `Erro ${erro.status}: ${erro.message}`;
  return erro instanceof Error ? erro.message : padrao;
}

// ----- Regras da análise -----
// Mesma regra da API: moto/carro/van/caminhão pedem CNH e CRLV. Bike não precisa de habilitação nem tem placa:
// pede só um documento com foto (CNH, se o entregador mandou, ou RG).
const documentoComFotoDaBike = (e: EntregadorTela): TipoDocumentoTela =>
  e.documentos.some((d) => d.tipo === "CNH") ? "CNH" : "DocumentoIdentidade";

const documentosExigidos = (e: EntregadorTela): TipoDocumentoTela[] =>
  e.tipoVeiculo === "Bike" ? ["Selfie", documentoComFotoDaBike(e)] : ["Selfie", "CNH", "CRLV"];

const cnhVencida = (d: Pick<DocumentoEntregador, "validade"> | undefined) =>
  !!d?.validade && new Date(`${d.validade}T23:59:59`) < new Date();

function pendencias(e: EntregadorTela): Pendencia[] {
  const lista: Pendencia[] = [];
  for (const tipo of documentosExigidos(e)) {
    const d = e.documentos.find((x) => x.tipo === tipo);
    // "a selfie", "a CNH", "o CRLV", "o documento de identidade"
    const artigo = artigoTipoDocumento(tipo);
    const nome = tipo === "DocumentoIdentidade" ? "documento de identidade" : tipo === "Selfie" ? "selfie" : tipo;
    if (!d) lista.push({ tipo, falta: `o envio d${artigo} ${nome}` });
    else if (d.status === "Pendente") lista.push({ tipo, falta: `aprovar ${artigo} ${nome}` });
    else if (d.status === "Rejeitado") lista.push({ tipo, falta: `o reenvio d${artigo} ${nome}` });
    else if (tipo === "CNH" && cnhVencida(d)) lista.push({ tipo, falta: "uma CNH dentro da validade" });
  }
  return lista;
}

function checklist(e: EntregadorTela): ItemChecklist[] {
  const situacaoDoc = (tipo: TipoDocumentoTela): ItemChecklist["situacao"] => {
    const d = e.documentos.find((x) => x.tipo === tipo);
    if (!d || d.status === "Rejeitado" || (tipo === "CNH" && cnhVencida(d))) return "problema";
    return d.status === "Aprovado" ? "ok" : "aguardando";
  };
  const texto = (tipo: TipoDocumentoTela, aprovado: string) => {
    const d = e.documentos.find((x) => x.tipo === tipo);
    const fim = artigoTipoDocumento(tipo);
    const nomeMinusculo = nomeTipoDocumento(tipo);
    const nome = nomeMinusculo.charAt(0).toUpperCase() + nomeMinusculo.slice(1);
    if (!d) return `${nome} não enviad${fim}`;
    if (d.status === "Rejeitado") return `${nome} rejeitad${fim}, aguardando reenvio`;
    if (d.status === "Pendente") return `${nome} aguardando análise`;
    return aprovado;
  };

  const itens: ItemChecklist[] = [{ texto: texto("Selfie", "Selfie aprovada"), situacao: situacaoDoc("Selfie") }];

  // Bike: basta um documento com foto (CNH ou RG). Motorizado: CNH dentro da validade + CRLV.
  const documentoComFoto = e.tipoVeiculo === "Bike" ? documentoComFotoDaBike(e) : "CNH";
  if (documentoComFoto === "CNH") {
    itens.push({
      texto: cnhVencida(e.documentos.find((x) => x.tipo === "CNH"))
        ? "CNH vencida"
        : texto("CNH", "CNH aprovada e dentro da validade"),
      situacao: situacaoDoc("CNH"),
    });
  } else {
    itens.push({
      texto: texto("DocumentoIdentidade", "Documento de identidade aprovado"),
      situacao: situacaoDoc("DocumentoIdentidade"),
    });
  }
  if (e.tipoVeiculo !== "Bike") itens.push({ texto: texto("CRLV", "CRLV aprovado"), situacao: situacaoDoc("CRLV") });
  return itens;
}

// Etiqueta da linha na fila
function etiquetaFila(e: EntregadorTela): { texto: string; classe: string } {
  if (e.status === "Ativo") return { texto: "Ativo", classe: styles.etiquetaOk };
  if (e.status === "Suspenso") return { texto: "Suspenso", classe: styles.etiquetaPerigo };
  if (!e.detalhesCarregados) {
    if (e.documentosRejeitados && e.documentosRejeitados > 0) {
      return { texto: "Documento rejeitado", classe: styles.etiquetaPerigo };
    }
    if (e.documentosEnviados === 0) return { texto: "Sem documentos", classe: styles.etiquetaNeutra };
    if (e.totalPendencias !== null) {
      if (e.totalPendencias === 0) return { texto: "Pronto para aprovar", classe: styles.etiquetaOk };
      return {
        texto: e.totalPendencias === 1 ? "1 pendência" : `${e.totalPendencias} pendências`,
        classe: styles.etiquetaAviso,
      };
    }
    return { texto: "Verificando cadastro", classe: styles.etiquetaNeutra };
  }
  if (e.documentos.length === 0) return { texto: "Sem documentos", classe: styles.etiquetaNeutra };
  if (e.documentos.some((d) => d.status === "Rejeitado")) return { texto: "Documento rejeitado", classe: styles.etiquetaPerigo };
  const total = pendencias(e).length;
  if (total === 0) return { texto: "Pronto para aprovar", classe: styles.etiquetaOk };
  return { texto: total === 1 ? "1 pendência" : `${total} pendências`, classe: styles.etiquetaAviso };
}

const ETIQUETA_DOCUMENTO: Record<DocumentoEntregador["status"], { texto: string; classe: string }> = {
  Aprovado: { texto: "Aprovado", classe: styles.etiquetaOk },
  Pendente: { texto: "Aguardando", classe: styles.etiquetaAviso },
  Rejeitado: { texto: "Rejeitado", classe: styles.etiquetaPerigo },
};

export default function EntregadoresAdmin() {
  const [entregadores, setEntregadores] = useState<EntregadorTela[]>([]);
  const [contagens, setContagens] = useState<Record<AbaFila, number>>({ EmAnalise: 0, Ativo: 0, Suspenso: 0 });
  const [detalhes, setDetalhes] = useState<Record<string, EntregadorTela>>({});
  const [aba, setAba] = useState<AbaFila>("EmAnalise");
  const [busca, setBusca] = useState("");
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [arquivo, setArquivo] = useState<DocumentoTela | null>(null);
  const [urlArquivo, setUrlArquivo] = useState<string | null>(null);
  const [carregandoArquivoId, setCarregandoArquivoId] = useState<string | null>(null);
  const [carregandoFila, setCarregandoFila] = useState(true);
  const [enviandoAcao, setEnviandoAcao] = useState(false);
  const [erroApi, setErroApi] = useState<string | null>(null);
  const [erroDetalhe, setErroDetalhe] = useState<{ id: string; mensagem: string } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  const requisicaoLista = useRef(0);
  const requisicaoArquivo = useRef(0);

  // Fila da aba: em análise do mais antigo para o mais novo; as outras por nome
  const fila = useMemo(() => {
    return entregadores
      .filter((e) => e.status === aba)
      .filter((e) => correspondeBusca(e, busca))
      .sort((a, b) => (aba === "EmAnalise" ? a.criadoEm.localeCompare(b.criadoEm) : a.nome.localeCompare(b.nome)));
  }, [entregadores, aba, busca]);

  const contagem = (status: AbaFila) => contagens[status];
  const idSelecionado = fila.some((e) => e.id === selecionadoId) ? selecionadoId : fila[0]?.id ?? null;
  const selecionadoResumo = fila.find((e) => e.id === idSelecionado) ?? null;
  const selecionado = selecionadoResumo ? detalhes[selecionadoResumo.id] ?? null : null;

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(timer);
  }, [aviso]);

  useEffect(() => {
    const requestId = ++requisicaoLista.current;
    let cancelado = false;
    const timer = setTimeout(async () => {
      setCarregandoFila(true);
      setErroApi(null);
      try {
        const respostas = await Promise.all(
          ABAS.map((status) => {
            const params = new URLSearchParams({ status });
            if (busca.trim()) params.set("busca", busca.trim());
            return api.get<EntregadorResumoApi[]>(`/api/backoffice/entregadores?${params.toString()}`);
          })
        );
        if (cancelado || requestId !== requisicaoLista.current) return;

        const novosEntregadores = respostas.flatMap((lista) =>
          lista.map(mapearResumo).filter((entregador): entregador is EntregadorTela => entregador !== null)
        );
        const entregadoresVisiveis = novosEntregadores.filter((entregador) => correspondeBusca(entregador, busca));
        const novasContagens = {
          EmAnalise: entregadoresVisiveis.filter((e) => e.status === "EmAnalise").length,
          Ativo: entregadoresVisiveis.filter((e) => e.status === "Ativo").length,
          Suspenso: entregadoresVisiveis.filter((e) => e.status === "Suspenso").length,
        };

        setContagens(novasContagens);
        setEntregadores(novosEntregadores);
      } catch (erro) {
        if (cancelado || requestId !== requisicaoLista.current) return;
        setErroApi(mensagemFalha(erro, "Não foi possível carregar os entregadores."));
      } finally {
        if (!cancelado && requestId === requisicaoLista.current) setCarregandoFila(false);
      }
    }, 250);

    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [busca, versao]);

  const selecionadoIdAtual = selecionadoResumo?.id;
  useEffect(() => {
    if (!selecionadoIdAtual || detalhes[selecionadoIdAtual] || erroDetalhe?.id === selecionadoIdAtual) return;

    let cancelado = false;
    const id = selecionadoIdAtual;
    api
      .get<EntregadorDetalheApi>(`/api/backoffice/entregadores/${encodeURIComponent(id)}`)
      .then((resposta) => {
        if (!cancelado) setDetalhes((atuais) => ({ ...atuais, [id]: mapearDetalhe(resposta) }));
      })
      .catch((erro) => {
        if (!cancelado) {
          setErroDetalhe({
            id,
            mensagem: mensagemFalha(erro, "Não foi possível abrir este cadastro."),
          });
        }
      });

    return () => {
      cancelado = true;
    };
  }, [selecionadoIdAtual, detalhes, erroDetalhe]);

  const carregandoDetalhe = !!selecionadoIdAtual && !selecionado && erroDetalhe?.id !== selecionadoIdAtual;

  useEffect(
    () => () => {
      if (urlArquivo) URL.revokeObjectURL(urlArquivo);
    },
    [urlArquivo]
  );

  async function abrirArquivo(documento: DocumentoTela) {
    const requestId = ++requisicaoArquivo.current;
    const accessToken = token.obter();
    if (!accessToken) {
      setErroApi("Entre no painel para abrir os documentos.");
      return;
    }
    if (!documento.urlArquivo) {
      setErroApi("Este documento ainda não tem um arquivo disponível.");
      return;
    }

    setErroApi(null);
    setCarregandoArquivoId(documento.id);
    try {
      const resposta = await fetch(`${URL_API}${documento.urlArquivo}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!resposta.ok) {
        let mensagem = "Não foi possível carregar o arquivo.";
        try {
          const erro = (await resposta.json()) as { mensagem?: string };
          mensagem = erro.mensagem ?? mensagem;
        } catch {
          // A resposta pode não conter JSON.
        }
        throw new Error(`Erro ${resposta.status}: ${mensagem}`);
      }

      const arquivoBlob = await resposta.blob();
      if (!arquivoBlob.type.startsWith("image/")) {
        throw new Error("O arquivo recebido não é uma imagem compatível.");
      }
      if (requestId !== requisicaoArquivo.current) return;

      setUrlArquivo(URL.createObjectURL(arquivoBlob));
      setArquivo(documento);
    } catch (erro) {
      if (requestId === requisicaoArquivo.current) {
        setErroApi(mensagemFalha(erro, "Não foi possível carregar o arquivo."));
      }
    } finally {
      if (requestId === requisicaoArquivo.current) setCarregandoArquivoId(null);
    }
  }

  function fecharArquivo() {
    requisicaoArquivo.current += 1;
    setArquivo(null);
    setUrlArquivo(null);
    setCarregandoArquivoId(null);
  }

  function invalidarDetalhe(id: string) {
    setDetalhes((atuais) => {
      const atualizados = { ...atuais };
      delete atualizados[id];
      return atualizados;
    });
    setVersao((atual) => atual + 1);
  }

  async function aprovarDocumento(e: EntregadorTela, d: DocumentoTela) {
    if (enviandoAcao) return;
    setEnviandoAcao(true);
    setErroApi(null);
    try {
      await api.post(`/api/backoffice/documentos/${encodeURIComponent(d.id)}/aprovar`);
      setAviso(`${nomeTipoDocumento(d.tipo)} aprovado.`);
      invalidarDetalhe(e.id);
    } catch (erro) {
      setErroApi(mensagemFalha(erro, "Não foi possível aprovar o documento."));
    } finally {
      setEnviandoAcao(false);
    }
  }

  async function confirmarModal(motivo: string, mensagem: string) {
    if (!selecionado || !modal || enviandoAcao) return;
    const texto = mensagem || motivo;
    setEnviandoAcao(true);
    setErroApi(null);
    try {
      if (modal.tipo === "documento") {
        await api.post(`/api/backoffice/documentos/${encodeURIComponent(modal.documento.id)}/rejeitar`, { motivo: texto });
        setAviso(`${nomeTipoDocumento(modal.documento.tipo)} rejeitado. ${selecionado.nome} receberá o motivo por e-mail.`);
      } else if (modal.tipo === "reprovar") {
        await api.post(`/api/backoffice/entregadores/${encodeURIComponent(selecionado.id)}/reprovar`, { motivo: texto });
        setAviso(`Cadastro de ${selecionado.nome} reprovado.`);
      } else {
        await api.post(`/api/backoffice/entregadores/${encodeURIComponent(selecionado.id)}/suspender`, { motivo: texto });
        setAviso(`Cadastro de ${selecionado.nome} suspenso.`);
      }
      setModal(null);
      invalidarDetalhe(selecionado.id);
    } catch (erro) {
      setErroApi(mensagemFalha(erro, "Não foi possível salvar esta decisão."));
    } finally {
      setEnviandoAcao(false);
    }
  }

  async function aprovarCadastro(e: EntregadorTela) {
    if (enviandoAcao) return;
    setEnviandoAcao(true);
    setErroApi(null);
    try {
      await api.post(`/api/backoffice/entregadores/${encodeURIComponent(e.id)}/aprovar`);
      setAviso(`Cadastro de ${e.nome} aprovado.`);
      invalidarDetalhe(e.id);
    } catch (erro) {
      setErroApi(mensagemFalha(erro, "Não foi possível aprovar o cadastro."));
    } finally {
      setEnviandoAcao(false);
    }
  }

  async function reativar(e: EntregadorTela) {
    if (enviandoAcao) return;
    setEnviandoAcao(true);
    setErroApi(null);
    try {
      await api.post(`/api/backoffice/entregadores/${encodeURIComponent(e.id)}/reativar`);
      setAviso(`Cadastro de ${e.nome} reativado.`);
      invalidarDetalhe(e.id);
    } catch (erro) {
      setErroApi(mensagemFalha(erro, "Não foi possível reativar o cadastro."));
    } finally {
      setEnviandoAcao(false);
    }
  }

  const pend = selecionado ? pendencias(selecionado) : [];
  const documentosVisiveis = selecionado
    ? selecionado.tipoVeiculo === "Bike"
      ? selecionado.documentos.filter((documento) => documento.tipo === "Selfie")
      : selecionado.documentos
    : [];
  const enviados = documentosVisiveis.length;
  const tiposObrigatorios = selecionado ? documentosExigidos(selecionado) : [];
  const tiposDocumentosVisiveis: TipoDocumentoTela[] = selecionado
    ? [
        ...tiposObrigatorios,
        ...documentosVisiveis
          .map((documento) => documento.tipo)
          .filter((tipo) => !tiposObrigatorios.includes(tipo)),
      ]
    : [];

  return (
    <section className={styles.paginaEntregadores}>
      {aviso && (
        <p className={styles.aviso} role="status">
          <TbCircleCheckFilled aria-hidden="true" />
          {aviso}
        </p>
      )}
      {erroApi && (
        <p className={styles.erroApi} role="alert">
          <TbAlertCircle aria-hidden="true" />
          {erroApi}
        </p>
      )}

      <div className={styles.painel}>
        {/* ----- Fila ----- */}
        <section className={styles.fila} aria-label="Fila de análise">
          <header className={styles.cabecalhoFila}>
            <h2 className={styles.tituloCard}>Fila de análise</h2>
            {aba === "EmAnalise" && <span className={styles.dica}>mais antigos primeiro</span>}
          </header>

          <div className={styles.abas} role="tablist" aria-label="Situação do cadastro">
            {ABAS.map((opcao) => (
              <button
                key={opcao}
                type="button"
                role="tab"
                aria-selected={aba === opcao}
                className={`${styles.aba} ${aba === opcao ? styles.abaAtiva : ""}`}
                onClick={() => {
                  setAba(opcao);
                  setSelecionadoId(null);
                  setErroDetalhe(null);
                }}
              >
                <span>{NOME_ABA[opcao]}</span>
                <strong>{contagem(opcao)}</strong>
              </button>
            ))}
          </div>

          <label className={styles.busca}>
            <TbSearch aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar por nome, CPF ou placa"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              aria-label="Buscar entregador"
            />
          </label>

          <div className={styles.listaFila}>
            {fila.length === 0 ? (
              <p className={styles.vazio}>
                {carregandoFila
                  ? "Carregando entregadores..."
                  : erroApi
                    ? "Não foi possível carregar a lista."
                    : busca
                      ? "Ninguém encontrado com essa busca."
                      : "Nenhum entregador nesta situação."}
              </p>
            ) : (
              fila.map((e) => {
                const etiqueta = etiquetaFila(e);
                const ativo = e.id === idSelecionado;
                return (
                  <button
                    key={e.id}
                    type="button"
                    className={`${styles.itemFila} ${ativo ? styles.itemSelecionado : ""}`}
                    onClick={() => {
                      setSelecionadoId(e.id);
                      setErroDetalhe(null);
                    }}
                    aria-current={ativo ? "true" : undefined}
                  >
                    <span className={styles.avatar}>{iniciais(e.nome)}</span>
                    <span className={styles.infoItem}>
                      <span className={styles.linhaNome}>
                        <strong>{e.nome}</strong>
                        <span className={styles.tempo}>{tempoRelativo(e.criadoEm)}</span>
                      </span>
                      <span className={styles.veiculoItem}>
                        {nomeTipoVeiculo(e.tipoVeiculo)} · {e.placa ?? "sem placa"} · {e.cidade}
                      </span>
                      <span className={`${styles.etiqueta} ${etiqueta.classe}`}>{etiqueta.texto}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* ----- Detalhe ----- */}
        <section className={styles.detalhe} aria-label="Cadastro do entregador">
          {!selecionadoResumo ? (
            <p className={styles.detalheVazio}>
              {carregandoFila ? "Carregando entregadores..." : "Selecione um entregador para ver o cadastro."}
            </p>
          ) : !selecionado ? (
            <p className={styles.detalheVazio}>
              {erroDetalhe?.id === selecionadoResumo.id
                ? erroDetalhe.mensagem
                : carregandoDetalhe
                  ? "Carregando cadastro..."
                  : "Não foi possível abrir este cadastro."}
            </p>
          ) : (
            <>
              <div className={styles.conteudoDetalhe}>
                <header className={styles.cabecalhoDetalhe}>
                  <span className={`${styles.avatar} ${styles.avatarGrande}`}>{iniciais(selecionado.nome)}</span>
                  <div>
                    <div className={styles.linhaTitulo}>
                      <h2 className={styles.nomeDetalhe}>{selecionado.nome}</h2>
                      <span className={`${styles.etiqueta} ${styles.etiquetaNeutra}`}>{NOME_STATUS[selecionado.status]}</span>
                    </div>
                    <span className={styles.dica}>
                      CPF {selecionado.cpf} · cadastro em {data(selecionado.criadoEm)}
                    </span>
                  </div>
                </header>

                <div className={styles.dados}>
                  <div className={styles.dado}>
                    <span className={styles.rotuloDado}>Veículo</span>
                    <strong>
                      {nomeTipoVeiculo(selecionado.tipoVeiculo)}
                      {selecionado.modeloVeiculo && ` · ${selecionado.modeloVeiculo}`}
                    </strong>
                    <span className={styles.dica}>
                      {selecionado.placa
                        ? `Placa ${selecionado.placa}${selecionado.anoVeiculo ? ` · ${selecionado.anoVeiculo}` : ""}`
                        : "Sem placa"}
                    </span>
                  </div>
                  <div className={styles.dado}>
                    <span className={styles.rotuloDado}>Celular</span>
                    <strong>{selecionado.telefone}</strong>
                  </div>
                  <div className={styles.dado}>
                    <span className={styles.rotuloDado}>Cidade</span>
                    <strong>{selecionado.cidade}</strong>
                    <span className={styles.dica}>
                      {selecionado.uf} · {selecionado.email}
                    </span>
                  </div>
                </div>

                <div className={styles.secao}>
                  <div className={styles.linhaTitulo}>
                    <h3 className={styles.tituloSecao}>Para aprovar o cadastro</h3>
                    <span className={`${styles.etiqueta} ${pend.length === 0 ? styles.etiquetaOk : styles.etiquetaAviso}`}>
                      {pend.length === 0 ? "Tudo certo" : pend.length === 1 ? "1 pendência" : `${pend.length} pendências`}
                    </span>
                  </div>
                  <ul className={styles.checklist}>
                    {checklist(selecionado).map((item) => (
                      <li key={item.texto} className={styles[`check_${item.situacao}`]}>
                        {item.situacao === "ok" ? (
                          <TbCircleCheckFilled aria-hidden="true" />
                        ) : item.situacao === "aguardando" ? (
                          <TbClock aria-hidden="true" />
                        ) : (
                          <TbAlertCircle aria-hidden="true" />
                        )}
                        {item.texto}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.secao}>
                  <div className={styles.linhaTitulo}>
                    <h3 className={styles.tituloSecao}>Documentos</h3>
                    <span className={styles.dica}>
                      {enviados} {enviados === 1 ? "enviado" : "enviados"}
                      {enviados > 0 && " · clique na miniatura para ampliar"}
                    </span>
                  </div>

                  <div className={styles.documentos}>
                    {tiposDocumentosVisiveis.map((tipo) => {
                      const nome = nomeTipoDocumento(tipo);
                      const d = documentosVisiveis.find((x) => x.tipo === tipo);
                      if (!d) {
                        return (
                          <article key={tipo} className={`${styles.documento} ${styles.documentoFaltando}`}>
                            <div className={styles.miniatura}>
                              <TbFileText aria-hidden="true" />
                              <span>Aguardando envio</span>
                            </div>
                            <div className={styles.linhaDocumento}>
                              <strong>{nome}</strong>
                              <span className={`${styles.etiqueta} ${styles.etiquetaNeutra}`}>Não enviado</span>
                            </div>
                          </article>
                        );
                      }

                      const etiqueta = ETIQUETA_DOCUMENTO[d.status];
                      return (
                        <article
                          key={d.id}
                          className={`${styles.documento} ${d.status === "Pendente" ? styles.documentoPendente : ""}`}
                        >
                          <button
                            type="button"
                            className={styles.miniatura}
                            onClick={() => void abrirArquivo(d)}
                            disabled={!d.urlArquivo || carregandoArquivoId !== null}
                          >
                            <TbFileText aria-hidden="true" />
                            <span>
                              {carregandoArquivoId === d.id ? "Carregando arquivo..." : d.urlArquivo ? "Ver arquivo" : "Arquivo indisponível"}
                            </span>
                          </button>
                          <div className={styles.linhaDocumento}>
                            <strong>{nome}</strong>
                            <span className={`${styles.etiqueta} ${etiqueta.classe}`}>{etiqueta.texto}</span>
                          </div>
                          <span className={styles.dica}>{d.detalhe ?? `Enviada em ${data(d.criadoEm)}`}</span>

                          {d.status === "Aprovado" && (
                            <span className={styles.dica}>
                              {d.analisadoEm ? `Aprovado em ${diaMes(d.analisadoEm)}` : "Aprovado"}
                            </span>
                          )}
                          {d.status === "Rejeitado" && <span className={styles.motivoRejeicao}>{d.motivoRejeicao}</span>}
                          {d.status === "Pendente" && (
                            <div className={styles.acoesDocumento}>
                              <button
                                type="button"
                                className={styles.botaoRejeitar}
                                disabled={enviandoAcao}
                                onClick={() => setModal({ tipo: "documento", documento: d })}
                              >
                                Rejeitar
                              </button>
                              <button
                                type="button"
                                className={styles.botaoAprovar}
                                disabled={enviandoAcao}
                                onClick={() => void aprovarDocumento(selecionado, d)}
                              >
                                Aprovar
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>

              <footer className={styles.rodapeDetalhe}>
                {selecionado.status === "EmAnalise" && (
                  <>
                    <div className={styles.resumo}>
                      {pend.length === 0 ? (
                        <strong className={styles.resumoOk}>Tudo conferido</strong>
                      ) : (
                        <strong className={styles.resumoAviso}>
                          {pend.length === 1 ? `Falta ${pend[0].falta}` : `Faltam ${pend.length} itens`}
                        </strong>
                      )}
                      <span className={styles.dica}>O entregador recebe um e-mail a cada decisão.</span>
                    </div>
                    <button
                      type="button"
                      className={styles.botaoReprovar}
                      disabled={enviandoAcao}
                      onClick={() => setModal({ tipo: "reprovar" })}
                    >
                      Reprovar
                    </button>
                    <button
                      type="button"
                      className={styles.botaoAprovarCadastro}
                      disabled={pend.length > 0 || enviandoAcao}
                      onClick={() => void aprovarCadastro(selecionado)}
                    >
                      Aprovar cadastro
                    </button>
                  </>
                )}

                {selecionado.status === "Ativo" && (
                  <>
                    <div className={styles.resumo}>
                      <strong className={styles.resumoOk}>Cadastro ativo</strong>
                      <span className={styles.dica}>Recebe ofertas das lojas da rede.</span>
                    </div>
                    <button
                      type="button"
                      className={styles.botaoReprovar}
                      disabled={enviandoAcao}
                      onClick={() => setModal({ tipo: "suspender" })}
                    >
                      Suspender
                    </button>
                  </>
                )}

                {selecionado.status === "Suspenso" && (
                  <>
                    <div className={styles.resumo}>
                      <strong className={styles.resumoAviso}>Cadastro suspenso</strong>
                      <span className={styles.dica}>Não recebe ofertas até ser reativado.</span>
                    </div>
                    <button
                      type="button"
                      className={styles.botaoAprovarCadastro}
                      disabled={enviandoAcao}
                      onClick={() => void reativar(selecionado)}
                    >
                      Reativar
                    </button>
                  </>
                )}
              </footer>
            </>
          )}
        </section>
      </div>

      {selecionado && (
        <ModalMotivoAdmin
          aberto={modal !== null}
          titulo={
            modal?.tipo === "documento"
              ? `Rejeitar ${modal.documento.tipo}`
              : modal?.tipo === "suspender"
                ? "Suspender entregador"
                : "Reprovar cadastro"
          }
          subtitulo={
            modal?.tipo === "documento"
              ? [selecionado.nome, modal.documento.detalhe].filter(Boolean).join(" · ")
              : `${selecionado.nome} · CPF ${selecionado.cpf}`
          }
          motivos={
            modal?.tipo === "documento" ? MOTIVOS_DOCUMENTO : modal?.tipo === "suspender" ? MOTIVOS_SUSPENSAO : MOTIVOS_CADASTRO
          }
          documento={
            modal?.tipo === "documento" && modal.documento.tipo !== "DocumentoIdentidade"
              ? modal.documento.tipo
              : undefined
          }
          aviso={
            modal?.tipo === "documento" ? (
              <>
                O motivo vai por e-mail para {selecionado.email}. No app, {artigoTipoDocumento(modal.documento.tipo)}{" "}
                {nomeTipoDocumento(modal.documento.tipo)} volta para &quot;enviar de novo&quot; e o cadastro continua em análise.
              </>
            ) : modal?.tipo === "suspender" ? (
              <>O motivo vai por e-mail para {selecionado.email}. Enquanto estiver suspenso, ele não recebe ofertas.</>
            ) : (
              <>O motivo vai por e-mail para {selecionado.email}. O cadastro sai da fila e ele não poderá entregar pelo Perg.</>
            )
          }
          textoConfirmar={
            modal?.tipo === "documento" ? "Rejeitar documento" : modal?.tipo === "suspender" ? "Suspender" : "Reprovar cadastro"
          }
          onFechar={() => setModal(null)}
          onConfirmar={confirmarModal}
        />
      )}

      <ModalArquivoAdmin
        aberto={arquivo !== null}
        titulo={arquivo ? `${nomeTipoDocumento(arquivo.tipo)} · ${selecionado?.nome ?? ""}` : ""}
        subtitulo={arquivo ? (arquivo.detalhe ?? `Enviada em ${data(arquivo.criadoEm)}`) : undefined}
        urlArquivo={urlArquivo}
        onFechar={fecharArquivo}
      />
    </section>
  );
}
