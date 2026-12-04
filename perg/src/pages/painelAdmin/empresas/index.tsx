"use client";
import CardEmpresa from "@/components/componentesAdmin/cardEmpresa/cardEmpresa";
import { useEmpresas } from "@/hooks/useEmpresa";
import styles from "./empresas.module.css";

const inteiro = new Intl.NumberFormat("pt-BR");
const compacto = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

function Kpi({ titulo, valor, erro = false }: { titulo: string; valor: string; erro?: boolean }) {
  return (
    <article className={styles.bloco}>
      <header className={styles.cabecalhoKpi}>
        <h3>{titulo}</h3>
      </header>
      <div className={styles.informacao}>
        <data className={erro ? styles.erro : undefined} value={valor}>
          {valor}
        </data>
      </div>
    </article>
  );
}

export default function Empresa() {
  const { resumo, empresas, carregando, erro } = useEmpresas();

  return (
    <main className={styles.conteudo}>
      {erro && <p role="alert">{erro}</p>}

      <section className={styles.kpis} aria-label="Indicadores de monitoramento">
        <Kpi titulo="Empresas Ativas" valor={resumo ? inteiro.format(resumo.empresasAtivas) : "—"} />
        <Kpi titulo="Requisições" valor={resumo ? compacto.format(resumo.requisicoes) : "—"} />
        <Kpi
          titulo="Pedidos"
          valor={resumo?.pedidos != null ? inteiro.format(resumo.pedidos) : "—"}
        />
        <Kpi
          titulo="Erros (média)"
          valor={resumo ? `${(resumo.errosMedia * 100).toFixed(1).replace(".", ",")}%` : "—"}
          erro
        />
      </section>

      <section className="">
        <CardEmpresa empresas={empresas} carregando={carregando} />
      </section>
    </main>
  );
}

