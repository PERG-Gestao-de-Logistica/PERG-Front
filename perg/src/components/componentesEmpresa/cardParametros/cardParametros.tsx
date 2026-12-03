import Link from "next/link";
import { FaCar, FaMotorcycle, FaTruck, FaBicycle, FaShuttleVan } from "react-icons/fa";
import { IoFlash } from "react-icons/io5";
import { TbSteeringWheel } from "react-icons/tb";
import styles from "./cardParametros.module.css";

const OPCOES_PRIORIDADE = ["Custo", "Tempo", "Km", "Veículos"] as const;

const VEICULO_ICONS = {
  moto: FaMotorcycle,
  carro: FaCar,
  van: FaShuttleVan,
  bicicleta: FaBicycle,
  caminhao: FaTruck,
} as const;

export interface VeiculoDisponivel {
  tipo: keyof typeof VEICULO_ICONS;
  quantidade: number;
  label: string;
}

interface CardParametrosProps {
  // Prontos = entram na próxima roteirização; novos = todos ainda sem rota
  pedidosProntos: number;
  pedidosNovos: number;
  // Novos com problema (endereço, janela...) que não vão entrar
  pedidosComProblema?: number;
  centroDistribuicao: string;
  prioridade: string;
  onChangePrioridade: (novaPrioridade: string) => void;
  veiculosDisponiveis: VeiculoDisponivel[];
  onOtimizar: () => void;
  // Enquanto a API calcula as rotas (pode levar alguns segundos)
  otimizando?: boolean;
}

export default function CardParametros({
  pedidosProntos,
  pedidosNovos,
  pedidosComProblema = 0,
  centroDistribuicao,
  prioridade,
  onChangePrioridade,
  veiculosDisponiveis,
  onOtimizar,
  otimizando = false,
}: CardParametrosProps) {
  return (
    <article className={styles.parametros}>
      <header className={styles.cabecalhoCard}>
        <h3>Parâmetros</h3>
        <p>
          {pedidosProntos} {pedidosProntos === 1 ? "pronto" : "prontos"} · {pedidosNovos}{" "}
          {pedidosNovos === 1 ? "novo" : "novos"} · {centroDistribuicao}
        </p>
      </header>

      {pedidosComProblema > 0 && (
        <p className={styles.avisoProblemas}>
          {pedidosComProblema} {pedidosComProblema === 1 ? "pedido precisa" : "pedidos precisam"} de ajuste antes de entrar ·{" "}
          <Link href="/painelEmpresa/pedidos?aba=problemas">ver</Link>
        </p>
      )}

      <section className={styles.blocoParametro}>
        <h4 className={styles.subtitulo}>Priorizar</h4>
        <div
          className={styles.escolhaParametros}
          role="group"
          aria-label="Critério de priorização"
        >
          {OPCOES_PRIORIDADE.map((opcao) => (
            <button
              key={opcao}
              type="button"
              onClick={() => onChangePrioridade(opcao)}
              className={`${styles.indice} ${prioridade === opcao ? styles.indiceAtivo : ""
                }`}
              aria-pressed={prioridade === opcao}
            >
              {opcao}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.blocoParametro}>
        <h4 className={styles.subtitulo}>Veículos disponíveis agora</h4>
        <ul className={styles.veiculosDisponiveis}>
          {veiculosDisponiveis.map((item) => {
            const IconeVeiculo = VEICULO_ICONS[item.tipo] ?? TbSteeringWheel;

            return (
              <li
                key={item.tipo}
                className={`${styles.indiceDisponivel} ${item.quantidade === 0 ? styles.indiceZerado : ""}`}
                aria-label={`${item.quantidade} ${item.label}`}
              >
                <IconeVeiculo className={styles.icone} aria-hidden="true" />
                <span className={styles.quantidadeVeiculo}>
                  {item.quantidade}
                </span>
                <span className={styles.labelVeiculo}>{item.label}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <button
        type="button"
        onClick={onOtimizar}
        className={styles.botaoOtimizarRotas}
        disabled={otimizando}
        aria-busy={otimizando}
      >
        <IoFlash className={`${styles.iconeBotao} ${otimizando ? styles.iconeGirando : ""}`} aria-hidden="true" />
        <span>{otimizando ? "Otimizando..." : "Otimizar Rotas"}</span>
      </button>
    </article>
  );
}