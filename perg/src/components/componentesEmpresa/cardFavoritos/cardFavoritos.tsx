import { useMemo, useState } from "react";
import { FaBicycle, FaCarSide, FaHeart, FaMotorcycle, FaShuttleVan, FaTruck } from "react-icons/fa";
import { TbSearch } from "react-icons/tb";
import type { IconType } from "react-icons";
import styles from "./cardFavoritos.module.css";
import Esqueleto from "@/components/esqueleto/esqueleto";
import type { TipoVeiculo } from "@/@types/painel";
import type { EntregadorRede, SituacaoEntregadorRede } from "@/@types/rota";
import { iniciais } from "@/utils/rota";

const POR_PAGINA = 5;

export const ICONE_VEICULO: Record<TipoVeiculo, IconType> = {
  Moto: FaMotorcycle,
  Carro: FaCarSide,
  Bike: FaBicycle,
  Van: FaShuttleVan,
  Caminhao: FaTruck,
};

export const NOME_VEICULO: Record<TipoVeiculo, string> = {
  Moto: "Moto",
  Carro: "Carro",
  Bike: "Bike",
  Van: "Van",
  Caminhao: "Caminhão",
};

export const SITUACAO: Record<SituacaoEntregadorRede, { texto: string; classe: string }> = {
  EmRota: { texto: "Em rota sua", classe: "emRota" },
  Disponivel: { texto: "Disponível", classe: "disponivel" },
  Longe: { texto: "Longe", classe: "offline" },
  OutraLoja: { texto: "Outra loja", classe: "outraLoja" },
  Offline: { texto: "Offline", classe: "offline" },
};

// "Hoje, 08:10" / "Ontem, 17:40" / "12/11, 09:30"
export function quando(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);
  if (d.toDateString() === hoje.toDateString()) return `Hoje, ${hora}`;
  if (d.toDateString() === ontem.toDateString()) return `Ontem, ${hora}`;
  return `${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}, ${hora}`;
}

interface CardFavoritosProps {
  favoritos: EntregadorRede[] | null;
  erro: string;
  removendoId: string | null;
  onRemover: (entregador: EntregadorRede) => void;
}

// Configurações > Entregadores: favoritos da loja com busca, filtros e histórico com a loja
export default function CardFavoritos({ favoritos, erro, removendoId, onRemover }: CardFavoritosProps) {
  const [busca, setBusca] = useState("");
  const [veiculo, setVeiculo] = useState<"todos" | TipoVeiculo>("todos");
  const [status, setStatus] = useState<"todos" | SituacaoEntregadorRede>("todos");
  const [pagina, setPagina] = useState(1);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return (favoritos ?? []).filter(
      (e) =>
        (!termo || e.nome.toLowerCase().includes(termo) || (e.veiculoPlaca ?? "").toLowerCase().includes(termo)) &&
        (veiculo === "todos" || e.veiculoTipo === veiculo) &&
        (status === "todos" || e.situacao === status)
    );
  }, [favoritos, busca, veiculo, status]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = filtrados.slice((paginaAtual - 1) * POR_PAGINA, paginaAtual * POR_PAGINA);

  const filtrar = (acao: () => void) => {
    acao();
    setPagina(1);
  };

  return (
    <article className={styles.card}>
      <header className={styles.cabecalho}>
        <h2>Entregadores favoritos</h2>
        <p>Gerencie quem recebe suas rotas primeiro e acompanhe o histórico com você.</p>
      </header>

      <div className={styles.filtros}>
        <label className={styles.campo}>
          <span className={styles.rotulo}>Buscar entregador</span>
          <span className={styles.busca}>
            <TbSearch aria-hidden="true" />
            <input value={busca} onChange={(e) => filtrar(() => setBusca(e.target.value))} placeholder="Buscar por nome ou placa" />
          </span>
        </label>
        <label className={styles.campo}>
          <span className={styles.rotulo}>Tipo de veículo</span>
          <select className={styles.select} value={veiculo} onChange={(e) => filtrar(() => setVeiculo(e.target.value as typeof veiculo))}>
            <option value="todos">Todos os veículos</option>
            {(Object.keys(NOME_VEICULO) as TipoVeiculo[]).map((t) => (
              <option key={t} value={t}>{NOME_VEICULO[t]}</option>
            ))}
          </select>
        </label>
        <label className={styles.campo}>
          <span className={styles.rotulo}>Status</span>
          <select className={styles.select} value={status} onChange={(e) => filtrar(() => setStatus(e.target.value as typeof status))}>
            <option value="todos">Todos os status</option>
            {(["EmRota", "Disponivel", "OutraLoja", "Longe", "Offline"] as SituacaoEntregadorRede[]).map((s) => (
              <option key={s} value={s}>{SITUACAO[s].texto}</option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.tabela}>
        <div className={styles.cabecalhoTabela} aria-hidden="true">
          <span>Entregador</span>
          <span className={styles.centro}>Entregas com você</span>
          <span>Última entrega</span>
          <span>Status</span>
          <span className={styles.centro}>Ações</span>
        </div>

        {favoritos === null ? (
          erro ? (
            <p className={styles.vazio} role="alert">Não foi possível carregar os favoritos: {erro}</p>
          ) : (
            <div className={styles.carregando} aria-busy="true">
              {[1, 2, 3].map((i) => <Esqueleto key={i} altura="3rem" />)}
            </div>
          )
        ) : visiveis.length === 0 ? (
          <p className={styles.vazio}>
            {favoritos.length === 0
              ? "Nenhum favorito ainda. Use \"Adicionar favorito\" para escolher quem recebe suas rotas primeiro."
              : "Nenhum favorito encontrado com esses filtros."}
          </p>
        ) : (
          <ul className={styles.lista}>
            {visiveis.map((e) => {
              const Icone = e.veiculoTipo ? ICONE_VEICULO[e.veiculoTipo] : null;
              const situacao = SITUACAO[e.situacao] ?? SITUACAO.Offline;
              return (
                <li key={e.id} className={styles.linha}>
                  <span className={styles.entregador}>
                    <span className={styles.avatar} aria-hidden="true">{iniciais(e.nome)}</span>
                    <span className={styles.dados}>
                      <strong>{e.nome}</strong>
                      <small>
                        {Icone && <Icone aria-hidden="true" />}
                        {e.veiculoTipo ? NOME_VEICULO[e.veiculoTipo] : "Sem veículo"}
                        {e.veiculoPlaca ? ` · ${e.veiculoPlaca}` : ""}
                      </small>
                    </span>
                  </span>
                  <span className={styles.centro}>{e.entregasComLoja}</span>
                  <span>{quando(e.ultimaEntregaComLoja)}</span>
                  <span className={`${styles.status} ${styles[situacao.classe]}`}>{situacao.texto}</span>
                  <span className={styles.centro}>
                    <button
                      type="button"
                      className={styles.botaoFavorito}
                      onClick={() => onRemover(e)}
                      disabled={removendoId === e.id}
                      aria-label={`Remover ${e.nome} dos favoritos`}
                      title="Remover dos favoritos"
                    >
                      <FaHeart aria-hidden="true" />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <footer className={styles.rodape}>
        <span>
          Exibindo {visiveis.length} de {filtrados.length} {filtrados.length === 1 ? "favorito" : "favoritos"}
        </span>
        <div className={styles.paginacao}>
          <button type="button" className={styles.botaoPagina} disabled={paginaAtual <= 1} onClick={() => setPagina(paginaAtual - 1)}>
            Anterior
          </button>
          <button type="button" className={styles.botaoPagina} disabled={paginaAtual >= totalPaginas} onClick={() => setPagina(paginaAtual + 1)}>
            Próximo
          </button>
        </div>
      </footer>
    </article>
  );
}
