import { useCallback, useEffect, useMemo, useState } from "react";
import { FaCarSide, FaMotorcycle, FaTruck } from "react-icons/fa";
import { FaPlus } from "react-icons/fa6";
import type { IconType } from "react-icons";
import base from "../perfil/perfilConfig.module.css";
import cards from "../empresas/empresasConfig.module.css";
import styles from "./entregadoresConfig.module.css";
import AbasConfiguracao, { SomenteAdmin } from "@/components/componentesEmpresa/abasConfiguracao/abasConfiguracao";
import CardFavoritos from "@/components/componentesEmpresa/cardFavoritos/cardFavoritos";
import CardEntregasAndamento from "@/components/componentesEmpresa/cardEntregasAndamento/cardEntregasAndamento";
import ModalAdicionarFavorito from "@/components/componentesEmpresa/modalAdicionarFavorito/modalAdicionarFavorito";
import Esqueleto from "@/components/esqueleto/esqueleto";
import { empresaService } from "@/services/empresaService";
import { entregadoresService } from "@/services/entregadoresService";
import { painelService } from "@/services/painelService";
import { rotasService } from "@/services/rotasService";
import type { ConfiguracaoEmpresa } from "@/@types/empresa";
import type { EntregadorRede, Rota } from "@/@types/rota";
import { hojeIso } from "@/utils/rota";

const ATUALIZAR_A_CADA_MS = 60_000;

// Ontem no formato da API (AAAA-MM-DD), para as rotas concluídas recentemente
function ontemIso() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Regras de oferta das rotas e veículos que a loja usa (tudo é configuração da empresa: PUT /api/Empresas/eu)
interface Regras {
  tempoOfertaFavoritosS: number;
  somenteFavoritos: boolean;
  usaMoto: boolean;
  usaCarro: boolean;
  usaVanCaminhao: boolean;
}

const TEMPOS: { segundos: number; texto: string }[] = [
  { segundos: 30, texto: "30 s" },
  { segundos: 60, texto: "1 min" },
  { segundos: 120, texto: "2 min" },
  { segundos: 180, texto: "3 min" },
  { segundos: 300, texto: "5 min" },
];

const VEICULOS: { campo: "usaMoto" | "usaCarro" | "usaVanCaminhao"; nome: string; descricao: string; Icone: IconType }[] = [
  { campo: "usaMoto", nome: "Moto", descricao: "Entregas leves e rápidas, até uns 25 kg.", Icone: FaMotorcycle },
  { campo: "usaCarro", nome: "Carro", descricao: "Volumes médios, até uns 350 kg.", Icone: FaCarSide },
  { campo: "usaVanCaminhao", nome: "Van e caminhão", descricao: "Cargas grandes e pesadas.", Icone: FaTruck },
];

const paraRegras = (e: ConfiguracaoEmpresa): Regras => ({
  tempoOfertaFavoritosS: e.tempoOfertaFavoritosS,
  somenteFavoritos: e.somenteFavoritos,
  usaMoto: e.usaMoto,
  usaCarro: e.usaCarro,
  usaVanCaminhao: e.usaVanCaminhao,
});

const textoTempo = (s: number) => (s % 60 === 0 ? `${s / 60} min` : `${s} s`);

function RegrasEntregadores({ onSalvo }: { onSalvo: (empresa: ConfiguracaoEmpresa) => void }) {
  const [empresa, setEmpresa] = useState<ConfiguracaoEmpresa | null>(null);
  const [regras, setRegras] = useState<Regras | null>(null);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    empresaService
      .obter()
      .then((e) => {
        setEmpresa(e);
        setRegras(paraRegras(e));
      })
      .catch((e) => setErro((e as Error).message));
  }, []);

  function mudar<K extends keyof Regras>(campo: K, valor: Regras[K]) {
    setRegras((r) => (r ? { ...r, [campo]: valor } : r));
    setSucesso("");
    setErro("");
  }

  const alterado =
    !!empresa && !!regras && (Object.keys(regras) as (keyof Regras)[]).some((k) => regras[k] !== paraRegras(empresa)[k]);

  async function salvar() {
    if (!empresa || !regras) return;
    if (!regras.usaMoto && !regras.usaCarro && !regras.usaVanCaminhao) {
      setErro("Escolha pelo menos um tipo de veículo.");
      return;
    }
    setErro("");
    setSalvando(true);
    try {
      // O PUT pede todos os campos: os que não aparecem aqui vão como já estão
      const { empresa: atualizada } = await empresaService.atualizar({
        ...empresa,
        ...regras,
        telefone: empresa.telefone ?? undefined,
      });
      setEmpresa(atualizada);
      setRegras(paraRegras(atualizada));
      setSucesso("Regras de oferta salvas.");
      onSalvo(atualizada);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  if (!regras || !empresa) {
    return erro ? (
      <p role="alert" style={{ color: "var(--cor-perigo)" }}>Não foi possível carregar as configurações: {erro}</p>
    ) : (
      <div className={styles.grade} aria-busy="true" aria-label="Carregando configurações">
        {[1, 2].map((i) => (
          <article key={i} className={base.notificacao}>
            <Esqueleto largura="40%" altura="1.2rem" />
            <Esqueleto altura="3rem" />
            <Esqueleto altura="3rem" />
          </article>
        ))}
      </div>
    );
  }

  const tempoPersonalizado = !TEMPOS.some((t) => t.segundos === regras.tempoOfertaFavoritosS);

  return (
    <>
      <div className={styles.grade}>
        <article className={base.notificacao}>
          <header className={base.cabecalhoCard}>
            <h2>Oferta das rotas</h2>
            <p>Quem recebe as rotas primeiro e por quanto tempo.</p>
          </header>

          <ul className={base.listaNotificacoes}>
            <li className={`${base.itemNotificacao} ${styles.itemEmPe}`}>
              <hgroup>
                <h3>Tempo só dos preferenciais</h3>
                <p className={base.textoAuxiliar}>
                  Por quanto tempo só os preferenciais veem a rota antes dela ir para a rede Perg.
                </p>
              </hgroup>
              <div className={styles.opcoesTempo} role="group" aria-label="Tempo só dos preferenciais">
                {TEMPOS.map((t) => (
                  <button
                    key={t.segundos}
                    type="button"
                    className={`${styles.opcao} ${regras.tempoOfertaFavoritosS === t.segundos ? styles.opcaoAtiva : ""}`}
                    aria-pressed={regras.tempoOfertaFavoritosS === t.segundos}
                    onClick={() => mudar("tempoOfertaFavoritosS", t.segundos)}
                  >
                    {t.texto}
                  </button>
                ))}
                {tempoPersonalizado && (
                  <span className={`${styles.opcao} ${styles.opcaoAtiva}`}>{textoTempo(regras.tempoOfertaFavoritosS)}</span>
                )}
              </div>
            </li>

            <li className={base.itemNotificacao}>
              <hgroup>
                <h3>Só preferenciais</h3>
                <p className={base.textoAuxiliar}>
                  {regras.somenteFavoritos
                    ? "Ligado: só os preferenciais recebem as rotas; a rede Perg não recebe."
                    : `Desligado: se nenhum preferencial aceitar em ${textoTempo(regras.tempoOfertaFavoritosS)}, a rota vai para a rede Perg.`}
                </p>
              </hgroup>
              <label className={base.switch}>
                <input
                  type="checkbox"
                  checked={regras.somenteFavoritos}
                  onChange={(e) => mudar("somenteFavoritos", e.target.checked)}
                  aria-label="Só preferenciais"
                />
                <span className={base.slider} />
              </label>
            </li>
          </ul>
        </article>

        <article className={base.notificacao}>
          <header className={base.cabecalhoCard}>
            <h2>Veículos aceitos</h2>
            <p>A roteirização só monta rotas com os tipos de veículo marcados.</p>
          </header>

          <ul className={base.listaNotificacoes}>
            {VEICULOS.map(({ campo, nome, descricao, Icone }) => (
              <li key={campo} className={`${base.itemNotificacao} ${styles.itemVeiculo}`}>
                <span className={styles.iconeVeiculo} aria-hidden="true">
                  <Icone />
                </span>
                <hgroup className={styles.textoVeiculo}>
                  <h3>{nome}</h3>
                  <p className={base.textoAuxiliar}>{descricao}</p>
                </hgroup>
                <label className={base.switch}>
                  <input
                    type="checkbox"
                    checked={regras[campo]}
                    onChange={(e) => mudar(campo, e.target.checked)}
                    aria-label={nome}
                  />
                  <span className={base.slider} />
                </label>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {(alterado || erro || sucesso) && (
        <footer className={`${base.salvarAlteracao} ${styles.rodape}`}>
          <p role={erro ? "alert" : "status"} style={{ color: erro ? "var(--cor-perigo)" : "var(--cor-sucesso)" }}>
            {erro || sucesso}
          </p>
          {alterado && (
            <div className={cards.botoesRodape}>
              <button type="button" className={cards.botaoSecundario} disabled={salvando}
                onClick={() => { setRegras(paraRegras(empresa)); setErro(""); }}>
                Cancelar
              </button>
              <button type="button" className={cards.botaoPrimario} onClick={salvar} disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar alterações"}
              </button>
            </div>
          )}
        </footer>
      )}
    </>
  );
}

// Favoritos, entregas com eles e regras de oferta
function EntregadoresFavoritos() {
  const [rede, setRede] = useState<EntregadorRede[] | null>(null);
  const [rotas, setRotas] = useState<Rota[] | null>(null);
  const [rotasOntem, setRotasOntem] = useState<Rota[]>([]);
  const [noPrazo, setNoPrazo] = useState<number | null>(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState<{ texto: string; erro?: boolean } | null>(null);
  const [alterandoId, setAlterandoId] = useState<string | null>(null);
  const [modalAberto, setModalAberto] = useState(false);

  const carregar = useCallback(() => {
    entregadoresService
      .listarRede()
      .then((lista) => {
        setRede(lista);
        setErro("");
      })
      .catch((e) => setErro((e as Error).message));
    rotasService.listarDoDiaEAtivas(hojeIso()).then(setRotas).catch(() => setRotas([]));
    rotasService.listarDoDia(ontemIso()).then(setRotasOntem).catch(() => setRotasOntem([]));
    painelService.resumo().then((r) => setNoPrazo(r.noPrazoPercentual)).catch(() => {});
  }, []);

  useEffect(() => {
    carregar();
    const intervalo = setInterval(carregar, ATUALIZAR_A_CADA_MS);
    return () => clearInterval(intervalo);
  }, [carregar]);

  const favoritos = useMemo(
    () => (rede === null ? null : rede.filter((e) => e.favorito).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))),
    [rede]
  );
  const idsFavoritos = useMemo(() => new Set((favoritos ?? []).map((e) => e.id)), [favoritos]);
  const doFavorito = (r: Rota) => r.entregadorId != null && idsFavoritos.has(r.entregadorId);

  const emAndamento = rotas === null ? null : rotas.filter((r) => r.status === "EmAndamento" && doFavorito(r));
  const concluidas = [...(rotas ?? []), ...rotasOntem]
    .filter((r) => r.status === "Concluida" && doFavorito(r))
    .sort((a, b) => (b.fimPrevistoEm ?? "").localeCompare(a.fimPrevistoEm ?? ""))
    .slice(0, 3);

  // Entregas feitas hoje (todas as rotas do dia)
  const entregasHoje = (rotas ?? [])
    .filter((r) => r.dataOperacao === hojeIso() && r.status !== "Cancelada")
    .flatMap((r) => r.paradas)
    .filter((p) => p.status === "Entregue").length;

  async function alterarFavorito(entregador: EntregadorRede, favoritar: boolean) {
    setAlterandoId(entregador.id);
    setAviso(null);
    try {
      const r = favoritar ? await entregadoresService.favoritar(entregador.id) : await entregadoresService.desfavoritar(entregador.id);
      setRede((lista) => lista?.map((e) => (e.id === entregador.id ? { ...e, favorito: favoritar } : e)) ?? lista);
      setAviso({ texto: r.mensagem });
    } catch (e) {
      setAviso({ texto: (e as Error).message, erro: true });
    } finally {
      setAlterandoId(null);
    }
  }

  const carregando = rede === null && !erro;

  return (
    <>
      <div className={styles.topo}>
        <AbasConfiguracao />
        <button type="button" className={styles.botaoAdicionar} onClick={() => setModalAberto(true)} disabled={rede === null}>
          <FaPlus aria-hidden="true" /> Adicionar favorito
        </button>
      </div>

      <section className={styles.kpis} aria-label="Resumo dos favoritos">
        <article className={styles.kpi}>
          <h3>Entregadores favoritos</h3>
          <p>
            <data value={favoritos?.length ?? 0}>{carregando ? "--" : favoritos?.length ?? 0}</data>
            <span>recebem suas rotas primeiro</span>
          </p>
        </article>
        <article className={styles.kpi}>
          <h3>Entregas em andamento</h3>
          <p>
            <data className={styles.destaque} value={emAndamento?.length ?? 0}>{emAndamento === null ? "--" : emAndamento.length}</data>
            <span>com seus favoritos agora</span>
          </p>
        </article>
        <article className={styles.kpi}>
          <h3>Entregas hoje</h3>
          <p>
            <data value={entregasHoje}>{rotas === null ? "--" : entregasHoje}</data>
            <span>{noPrazo == null ? "sem dados de prazo ainda" : `${Math.round(noPrazo)}% dentro do prazo`}</span>
          </p>
        </article>
      </section>

      {aviso && (
        <p role={aviso.erro ? "alert" : "status"} className={aviso.erro ? styles.avisoErro : styles.avisoOk}>
          {aviso.texto}
        </p>
      )}

      <div className={styles.gradePrincipal}>
        <CardFavoritos favoritos={favoritos} erro={erro} removendoId={alterandoId} onRemover={(e) => alterarFavorito(e, false)} />
        <CardEntregasAndamento emAndamento={emAndamento} concluidas={concluidas} />
      </div>

      <section className={styles.secaoRegras} aria-label="Regras de oferta">
        <RegrasEntregadores onSalvo={() => carregar()} />
      </section>

      <ModalAdicionarFavorito
        aberto={modalAberto}
        candidatos={(rede ?? []).filter((e) => !e.favorito)}
        favoritandoId={alterandoId}
        onFavoritar={(e) => alterarFavorito(e, true)}
        onFechar={() => setModalAberto(false)}
      />
    </>
  );
}

export default function ConfiguracaoEntregadores() {
  return (
    <main className={base.container}>
      <SomenteAdmin>
        <EntregadoresFavoritos />
      </SomenteAdmin>
    </main>
  );
}
