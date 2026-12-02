import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { IoSearch } from "react-icons/io5";
import { LuPackage } from "react-icons/lu";
import { MdTwoWheeler } from "react-icons/md";
import type { PedidoResumo, StatusPedido } from "@/@types/pedido";
import type { EntregadorRede, SituacaoEntregadorRede } from "@/@types/rota";
import { pedidosService } from "@/services/pedidosService";
import { entregadoresService } from "@/services/entregadoresService";
import styles from "./barraPesquisaEmpresa.module.css";

const MINIMO_LETRAS = 2;
const ESPERA_MS = 300;
const MAXIMO_POR_GRUPO = 5;

const NOME_STATUS: Record<StatusPedido, string> = {
  Novo: "Novo",
  Roteirizado: "Roteirizado",
  EmRota: "Em rota",
  Entregue: "Entregue",
  Ocorrencia: "Ocorrência",
  Cancelado: "Cancelado",
};

const NOME_SITUACAO: Record<SituacaoEntregadorRede, string> = {
  Disponivel: "Disponível",
  EmRota: "Em rota",
  OutraLoja: "Outra loja",
  Offline: "Offline",
  Longe: "Longe",
};

// Sem acento e em minúsculas, para "joao" achar "João"
const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

type Resultado =
  | { tipo: "pedido"; id: string; href: string; titulo: string; detalhe: string }
  | { tipo: "entregador"; id: string; href: string; titulo: string; detalhe: string };

// Busca do cabeçalho: pedidos (número, número externo ou cliente) pela API
// e entregadores da rede (nome ou placa) filtrados aqui mesmo
export default function BarraPesquisaEmpresa() {
  const router = useRouter();
  const caixaRef = useRef<HTMLDivElement>(null);
  const [texto, setTexto] = useState("");
  const [aberta, setAberta] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [pedidos, setPedidos] = useState<PedidoResumo[]>([]);
  const [rede, setRede] = useState<EntregadorRede[] | null>(null);
  const [ativo, setAtivo] = useState(0);

  const termo = texto.trim();
  const buscando = termo.length >= MINIMO_LETRAS;

  // Pedidos: espera a pessoa parar de digitar; ignora respostas de buscas antigas
  useEffect(() => {
    if (!buscando) {
      setPedidos([]);
      return;
    }
    let cancelada = false;
    setCarregando(true);
    const espera = setTimeout(() => {
      pedidosService
        .listar("todos", termo, 1, MAXIMO_POR_GRUPO)
        .then((r) => !cancelada && setPedidos(r.itens))
        .catch(() => !cancelada && setPedidos([]))
        .finally(() => !cancelada && setCarregando(false));
    }, ESPERA_MS);
    return () => {
      cancelada = true;
      clearTimeout(espera);
    };
  }, [termo, buscando]);

  // Rede de entregadores: carrega uma vez, na primeira busca
  useEffect(() => {
    if (!buscando || rede !== null) return;
    entregadoresService
      .listarRede()
      .then(setRede)
      .catch(() => setRede([]));
  }, [buscando, rede]);

  const resultados = useMemo<Resultado[]>(() => {
    if (!buscando) return [];
    const procurado = normalizar(termo);
    const placaProcurada = procurado.replace(/[^a-z0-9]/g, "");

    const listaPedidos: Resultado[] = pedidos.map((p) => ({
      tipo: "pedido",
      id: p.id,
      href: `/painelEmpresa/pedidos?pedido=${p.id}`,
      titulo: `#${p.numeroPedido} · ${p.clienteNome}`,
      detalhe: [NOME_STATUS[p.status], p.bairro, p.numeroExterno ? `Ext. ${p.numeroExterno}` : null]
        .filter(Boolean)
        .join(" · "),
    }));

    const listaEntregadores: Resultado[] = (rede ?? [])
      .filter((e) => {
        if (normalizar(e.nome).includes(procurado)) return true;
        const placa = normalizar(e.veiculoPlaca ?? "").replace(/[^a-z0-9]/g, "");
        return placaProcurada.length >= MINIMO_LETRAS && placa.includes(placaProcurada);
      })
      .slice(0, MAXIMO_POR_GRUPO)
      .map((e) => ({
        tipo: "entregador",
        id: e.id,
        href: `/painelEmpresa/entregadores?entregador=${e.id}`,
        titulo: e.nome,
        detalhe: [NOME_SITUACAO[e.situacao], e.veiculoPlaca, e.favorito ? "Preferencial" : null]
          .filter(Boolean)
          .join(" · "),
      }));

    return [...listaPedidos, ...listaEntregadores];
  }, [buscando, termo, pedidos, rede]);

  // Volta o destaque para o primeiro item a cada nova lista
  useEffect(() => setAtivo(0), [resultados]);

  // Fecha ao clicar fora
  useEffect(() => {
    if (!aberta) return;
    const aoClicar = (e: MouseEvent) => {
      if (!caixaRef.current?.contains(e.target as Node)) setAberta(false);
    };
    document.addEventListener("mousedown", aoClicar);
    return () => document.removeEventListener("mousedown", aoClicar);
  }, [aberta]);

  const abrir = (resultado: Resultado) => {
    setAberta(false);
    setTexto("");
    router.push(resultado.href);
  };

  const aoTeclar = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setAberta(false);
      return;
    }
    if (!resultados.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAberta(true);
      setAtivo((i) => (i + 1) % resultados.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((i) => (i - 1 + resultados.length) % resultados.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      abrir(resultados[ativo] ?? resultados[0]);
    }
  };

  const grupos: { titulo: string; tipo: Resultado["tipo"] }[] = [
    { titulo: "Pedidos", tipo: "pedido" },
    { titulo: "Entregadores", tipo: "entregador" },
  ];
  const mostrarLista = aberta && buscando;
  const aguardandoRede = rede === null;

  return (
    <div className={styles.caixa} ref={caixaRef}>
      <div className={styles.barraPesquisa}>
        <IoSearch className={styles.icone} size={28} />
        <input
          type="search"
          placeholder="Buscar pedido ou entregador..."
          //* Desativação do autocomplete nativo para o histórico genérico do navegador não atrapalhar a experiência do usuário
          autoComplete="off"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setAberta(true);
          }}
          onFocus={() => setAberta(true)}
          onKeyDown={aoTeclar}
          role="combobox"
          aria-expanded={mostrarLista}
          aria-controls="resultados-busca"
          aria-autocomplete="list"
        />
      </div>

      {mostrarLista && (
        <div className={styles.lista} id="resultados-busca" role="listbox">
          {grupos.map(({ titulo, tipo }) => {
            const itens = resultados.filter((r) => r.tipo === tipo);
            if (!itens.length) return null;
            return (
              <section key={tipo} className={styles.grupo}>
                <h3 className={styles.tituloGrupo}>{titulo}</h3>
                <ul>
                  {itens.map((r) => {
                    const indice = resultados.indexOf(r);
                    return (
                      <li key={`${r.tipo}-${r.id}`}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={indice === ativo}
                          className={`${styles.item} ${indice === ativo ? styles.itemAtivo : ""}`}
                          onMouseEnter={() => setAtivo(indice)}
                          onClick={() => abrir(r)}
                        >
                          {r.tipo === "pedido" ? (
                            <LuPackage className={styles.iconeItem} aria-hidden="true" />
                          ) : (
                            <MdTwoWheeler className={styles.iconeItem} aria-hidden="true" />
                          )}
                          <span className={styles.textoItem}>
                            <span className={styles.tituloItem}>{r.titulo}</span>
                            {r.detalhe && <span className={styles.detalheItem}>{r.detalhe}</span>}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}

          {!resultados.length && (
            <p className={styles.vazio}>
              {carregando || aguardandoRede ? "Buscando..." : `Nada encontrado para "${termo}".`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
