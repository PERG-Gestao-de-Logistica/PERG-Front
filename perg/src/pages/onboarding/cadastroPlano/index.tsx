import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import base from "../cadastroOperacao/cadastroOperacao.module.css";
import styles from "./cadastroPlano.module.css";
import CardPlano from "@/components/componentesEmpresa/cardPlano/cardPlano";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { useAuth } from "@/hooks/useAuth";
import { autenticacaoService } from "@/services/autenticacaoService";
import { assinaturaService } from "@/services/assinaturaService";
import { precoPlano } from "@/constants/planos";
import type { Plano } from "@/@types/assinatura";

const opcoesAcesso = [
  { nome: "Entrar", rota: "/login" },
  { nome: "Criar conta", rota: "/onboarding/cadastroConta" },
];

const etapasCadastro = ["Conta", "Empresa", "Operação", "Coleta", "Plano"];

// Última etapa: escolhe o plano e cria a conta com tudo o que as etapas anteriores guardaram
export default function CadastroPlano() {
  const router = useRouter();
  const rotaAtual = (router.pathname || router.asPath || "/onboarding/cadastroPlano").toLowerCase();
  const { dados, montarCadastro, limpar } = useOnboarding();
  const { entrar } = useAuth();

  const [planos, setPlanos] = useState<Plano[] | null>(null);
  const [planoId, setPlanoId] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Etapa atual (4 = Plano - todas as barras)
  const etapaAtual = 4;

  useEffect(() => {
    assinaturaService
      .listarPlanos()
      .then((lista) => {
        const comCard = lista.filter((p) => p.codigo);
        setPlanos(comCard);
        // Plano escolhido na landing já vem marcado (Enterprise não, porque é com o comercial)
        const vindo = comCard.find((p) => p.codigo === dados.plano && !p.sobConsulta);
        if (vindo) setPlanoId((atual) => atual ?? vindo.id);
      })
      .catch((e) => {
        setPlanos([]);
        setErro(`Não foi possível carregar os planos: ${(e as Error).message}`);
      });
  }, [dados.plano]);

  const escolhido = planos?.find((p) => p.id === planoId) ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planoId) return setErro("Escolha um plano para continuar.");
    setErro("");
    setEnviando(true);
    try {
      const cadastro = montarCadastro(planoId);
      await autenticacaoService.cadastrarEmpresa(cadastro);
      await entrar(cadastro.responsavel.email, cadastro.responsavel.senha);
      limpar();
      router.push("/painelEmpresa/visaoGeral");
    } catch (erroCadastro) {
      setErro((erroCadastro as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className={base.container}>
      <aside className={base.ilustracaoAside} aria-label="Ilustração decorativa">
        <figure className={base.ilustracaoFigura}>
          <img
            src="/assets/images/ilustracaoLogin.png"
            alt="Entregador de moto em meio a prédios e árvores com pontos de rota"
            className={base.ilustracaoImagem}
          />
        </figure>
      </aside>

      <main className={base.conteudoPrincipal}>
        <section className={`${base.criarOperacao} ${styles.criarPlano}`} aria-labelledby="tituloPlano">
          <header className={base.cabecalho}>
            <img src="/assets/logos/logoVerde.png" alt="PERG" className={base.logo} />
            <h1 id="tituloPlano" className={base.titulo}>
              Escolha seu plano
            </h1>
            <p className={base.subtitulo}>Dá para trocar quando quiser, em Configurações &gt; Plano.</p>
          </header>

          <nav className={base.navegacao} aria-label="Alternar modo de acesso">
            {opcoesAcesso.map((opcao) => {
              const isAbaCadastro = opcao.rota.toLowerCase().startsWith("/onboarding");
              const ativo = isAbaCadastro ? rotaAtual.startsWith("/onboarding") : rotaAtual === opcao.rota.toLowerCase();
              return (
                <Link
                  key={opcao.rota}
                  href={opcao.rota}
                  className={`${base.botaoNavegacao} ${ativo ? base.botaoNavegacaoAtivo : ""}`}
                  aria-current={ativo ? "page" : undefined}
                >
                  {opcao.nome}
                </Link>
              );
            })}
          </nav>

          <div className={base.progressoEtapas} aria-label="Etapas do cadastro">
            {etapasCadastro.map((etapa, index) => {
              const concluidaOuAtual = index <= etapaAtual;
              const isAtual = index === etapaAtual;
              return (
                <div key={etapa} className={base.etapaItem} aria-current={isAtual ? "step" : undefined}>
                  <span className={`${base.etapaBarra} ${concluidaOuAtual ? base.etapaBarraAtiva : ""}`} />
                  <span className={`${base.etapaTexto} ${isAtual ? base.etapaTextoAtivo : ""}`}>{etapa}</span>
                </div>
              );
            })}
          </div>

          <form className={base.formulario} onSubmit={handleSubmit}>
            <fieldset className={base.grupoOpcoes}>
              <legend className={base.rotulo}>Planos</legend>
              {planos === null ? (
                <p className={styles.carregando}>Carregando planos...</p>
              ) : (
                <div className={styles.grade}>
                  {planos.map((plano) => (
                    <CardPlano
                      key={plano.id}
                      plano={plano}
                      compacto
                      selecionado={plano.id === planoId}
                      desabilitado={enviando}
                      onEscolher={(p) => {
                        setPlanoId(p.id);
                        setErro("");
                      }}
                    />
                  ))}
                </div>
              )}
            </fieldset>

            {escolhido && (
              <p className={styles.aviso} role="status">
                {escolhido.precoMensal > 0
                  ? `A primeira fatura (${precoPlano(escolhido)}) fica no painel, em Configurações > Plano, para pagar por boleto, Pix ou cartão.`
                  : "Sem cobrança: a conta já começa com todos os recursos liberados."}
              </p>
            )}

            {erro && (
              <p role="alert" style={{ color: "#d33", fontSize: 14, margin: 0 }}>
                {erro}
              </p>
            )}

            <div className={base.grupoBotoes}>
              <Link href="/onboarding/cadastroPontoColeta" className={base.botaoVoltar}>
                Voltar
              </Link>
              <button type="submit" className={base.botaoEntrar} disabled={enviando}>
                {enviando ? "Criando conta..." : "Criar conta e entrar"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
