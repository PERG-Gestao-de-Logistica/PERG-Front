import type { ReactNode } from "react";
import { IoCheckmarkCircle, IoCheckmark } from "react-icons/io5";
import type { Plano } from "@/@types/assinatura";
import { EMAIL_COMERCIAL, TEXTO_PLANO, limitePlano, precoPlano } from "@/constants/planos";
import styles from "./cardPlano.module.css";

interface CardPlanoProps {
  plano: Plano;
  selecionado?: boolean;
  // Plano que a loja já tem (painel)
  atual?: boolean;
  desabilitado?: boolean;
  // Sem onEscolher o card só mostra o plano
  onEscolher?: (plano: Plano) => void;
  // Texto do botão no painel (ex.: "Escolher"); no cadastro o card inteiro é clicável
  textoBotao?: string;
  compacto?: boolean;
  rodape?: ReactNode;
}

// Card de um plano: usado na escolha do cadastro e em Configurações > Plano
export default function CardPlano({
  plano,
  selecionado = false,
  atual = false,
  desabilitado = false,
  onEscolher,
  textoBotao,
  compacto = false,
  rodape,
}: CardPlanoProps) {
  const texto = plano.codigo ? TEXTO_PLANO[plano.codigo] : null;
  const preco = precoPlano(plano);
  const pago = !plano.sobConsulta && plano.precoMensal > 0;
  const assunto = encodeURIComponent(`Plano ${plano.nome} do Perg`);

  const conteudo = (
    <>
      <header className={styles.topo}>
        <span className={styles.nome}>{plano.nome}</span>
        {atual ? (
          <span className={`${styles.selo} ${styles.seloAtual}`}>Seu plano</span>
        ) : (
          texto?.selo && <span className={styles.selo}>{texto.selo}</span>
        )}
        {selecionado && !textoBotao && <IoCheckmarkCircle className={styles.check} aria-hidden="true" />}
      </header>

      <p className={styles.preco}>
        <strong>{preco}</strong>
        {pago && <span>/mês</span>}
      </p>
      <p className={styles.limite}>{limitePlano(plano)}</p>

      {texto && !compacto && <p className={styles.descricao}>{texto.descricao}</p>}
      {texto && (
        <ul className={styles.itens}>
          {texto.itens.map((item) => (
            <li key={item}>
              <IoCheckmark aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      )}
    </>
  );

  const classes = `${styles.card} ${selecionado ? styles.selecionado : ""} ${atual ? styles.atual : ""} ${compacto ? styles.compacto : ""}`;

  // Enterprise: não dá para escolher sozinho, só falar com o comercial
  if (plano.sobConsulta) {
    return (
      <article className={classes}>
        {conteudo}
        <a className={styles.botaoContato} href={`mailto:${EMAIL_COMERCIAL}?subject=${assunto}`}>
          Falar com vendas
        </a>
        {rodape}
      </article>
    );
  }

  // Cadastro: o card inteiro é a opção
  if (onEscolher && !textoBotao) {
    return (
      <button
        type="button"
        className={classes}
        aria-pressed={selecionado}
        disabled={desabilitado}
        onClick={() => onEscolher(plano)}
      >
        {conteudo}
        {rodape}
      </button>
    );
  }

  // Painel: card com botão
  return (
    <article className={classes}>
      {conteudo}
      {onEscolher && textoBotao && !atual && (
        <button type="button" className={styles.botao} disabled={desabilitado} onClick={() => onEscolher(plano)}>
          {textoBotao}
        </button>
      )}
      {rodape}
    </article>
  );
}
