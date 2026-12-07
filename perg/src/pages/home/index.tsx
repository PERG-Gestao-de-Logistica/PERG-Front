"use client";

import { useState } from "react";
import Header from "@/components/componentesNavegador/header/header";
import Button from "@/components/botao";
import Footer from "@/components/componentesNavegador/footer/footer";
import styles from "./home.module.css";

const CADASTRO = "/onboarding/cadastroConta";

const PERGUNTAS_FAQ = [
  {
    pergunta: "Funciona para qualquer tipo de veículo?",
    resposta:
      "Sim. Motos, carros, vans e caminhões, cada um com capacidade, volume e jornada próprios. O otimizador monta as rotas só com os veículos que você escolher.",
  },
  {
    pergunta: "Posso cancelar quando quiser?",
    resposta:
      "Sim. Nossos planos são mensais e sem fidelidade. Você pode alterar ou cancelar sua assinatura a qualquer momento diretamente pelo painel administrativo.",
  },
  {
    pergunta: "O cliente final precisa baixar algum app?",
    resposta:
      "Não. O cliente recebe um link de rastreamento por e-mail ou WhatsApp e acompanha todo o trajeto e a previsão de chegada diretamente pelo navegador do celular.",
  },
  {
    pergunta: "E se o motorista ficar sem internet?",
    resposta:
      "O aplicativo do motorista continua funcionando offline com a rota já carregada. Assim que a conexão for restabelecida, os status e comprovantes são sincronizados automaticamente.",
  },
];

export default function Home() {
  const [faqAberto, setFaqAberto] = useState<number | null>(0);

  const alternarFaq = (index: number) => {
    setFaqAberto((atual) => (atual === index ? null : index));
  };

  return (
    <main className={styles.page}>
      {/* ========================================== */}
      {/* HEADER */}
      {/* ========================================== */}
      <Header />

      {/* ========================================== */}
      {/* PRIMEIRA SEÇÃO - APRESENTAÇÃO */}
      {/* ========================================== */}
      <div id="inicio" className={styles.primeiroContainer}>
        <section className={styles.conteudoHome}>
          <div className={styles.textoHome}>
            <h1 className={styles.tituloPrincipal}>
              Todas as entregas na <span>rota certa</span>
            </h1>
            <p className={styles.texto}>
              O PERG conecta lojistas, entregadores e clientes em uma
              plataforma de gestão logística que transforma pedidos em rotas,
              rotas em entregas e entregas em visibilidade.
            </p>
            <div className={styles.botoesHome}>
              <Button variant="principal" href="#solucoes">
                Conheça Nossas Soluções
              </Button>
              <Button variant="texto" href="#planos">
                Quero assinar agora
              </Button>
            </div>
          </div>

          <div className={styles.imagemHome}>
            <img
              src="/assets/images/pinLocalizacaoHome.png"
              alt="Ilustração de localização"
            />
          </div>
        </section>
      </div>

      {/* ========================================== */}
      {/* SEGUNDA SEÇÃO - O PROBLEMA */}
      {/* ========================================== */}
      <div id="problema" className={styles.segundoContainer}>
        <section className={styles.conteudoHome}>
          <div className={styles.imagemHome}>
            <img
              src="/assets/images/caixaEntrega.png"
              alt="Ilustração de caixa de entrega"
            />
          </div>

          <div className={`${styles.textoHome} ${styles.textoHomeProblema}`}>
            <span className={styles.subtituloVerdeEscuro}>O Problema</span>
            <h2 className={styles.tituloPrincipal}>
              Mais pedidos. Mais entregas. Mais complexidade.
            </h2>
            <p className={styles.texto}>
              À medida que o negócio cresce, a operação logística precisa lidar
              com um volume cada vez maior de pedidos e informações.
            </p>
            <p className={styles.texto}>
              Quando essas etapas não estão integradas, o lojista perde
              visibilidade da operação, aumenta a dependência de processos
              manuais e encontra dificuldades para alavancar seu negócio.
            </p>
          </div>
        </section>
      </div>

      {/* ========================================== */}
      {/* TERCEIRA SEÇÃO - A SOLUÇÃO */}
      {/* ========================================== */}
      <div id="solucao" className={styles.terceiroContainer}>
        <section className={styles.conteudoHome}>
          <div className={styles.textoHome}>
            <span className={styles.subtituloVerdeEscuro}>A Solução</span>
            <h2 className={styles.tituloPrincipal}>
              Uma plataforma. Toda a operação de entrega.
            </h2>
            <p className={styles.texto}>
              O PERG centraliza a gestão logística e conecta cada etapa da
              operação em um único fluxo.
            </p>
            <p className={styles.texto}>
              O lojista organiza seus pedidos, transforma pedidos em rotas,
              direciona cada rota para o entregador e acompanha o andamento das
              entregas.
            </p>
            <p className={styles.texto}>
              Ao mesmo tempo, o entregador recebe sua operação pelo aplicativo e o
              cliente pode acompanhar seu pedido por meio do rastreamento.
            </p>
          </div>

          <div className={styles.imagemHome}>
            <img
              src="/assets/images/celularePc.png"
              alt="Ilustração da plataforma PERG em celular e computador"
            />
          </div>
        </section>
      </div>

      {/* ========================================== */}
      {/* QUARTA SEÇÃO - COMO FUNCIONA */}
      {/* ========================================== */}
      <div id="como-funciona" className={styles.quartoContainer}>
        <section className={styles.conteudoQuartoContainer}>
          <div className={styles.parteEsquerda}>
            <div className={styles.imagemCaminhao}>
              <img
                src="/assets/images/caminhao.png"
                alt="Caminhão representando as entregas do PERG"
              />
            </div>

            <div className={styles.textoEtapas}>
              <h2 className={styles.tituloPrincipalBranco}>Do pedido à</h2>
              <h2 className={styles.tituloPrincipalCiano}>porta do cliente</h2>
            </div>
          </div>

          <div className={styles.parteDireita}>
            <div className={styles.etapaItem}>
              <img src="/assets/images/numero1-icone.png" alt="Número 1" />
              <h3 className={styles.tituloPrincipalBranco}>Conecte</h3>
              <p className={styles.textoBranco}>
                Cadastre sua loja na nossa plataforma para visualizar seus
                pedidos.
              </p>
            </div>

            <div className={styles.etapaItem}>
              <img src="/assets/images/numero2-icone.png" alt="Número 2" />
              <h3 className={styles.tituloPrincipalBranco}>Roteirize</h3>
              <p className={styles.textoBranco}>
                Rotas otimizadas por custo, tempo ou km, respeitando janelas,
                peso e regras.
              </p>
            </div>

            <div className={styles.etapaItem}>
              <img src="/assets/images/numero3-icone.png" alt="Número 3" />
              <h3 className={styles.tituloPrincipalBranco}>Despache</h3>
              <p className={styles.textoBranco}>
                Cada rota vai para o motorista certo da sua equipe, em um clique
                ou automático.
              </p>
            </div>

            <div className={styles.etapaItem}>
              <img src="/assets/images/numero4-icone.png" alt="Número 4" />
              <h3 className={styles.tituloPrincipalBranco}>Acompanhe</h3>
              <p className={styles.textoBranco}>
                Link de rastreio com previsão de chegada e comprovante digital no
                fim.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* ========================================== */}
      {/* QUINTA SEÇÃO - TRÊS FRENTES DO PERG */}
      {/* ========================================== */}
      <div id="solucoes" className={styles.quintoContainer}>
        <section className={styles.conteudoQuintoContainer}>
          <div className={styles.textoInicial}>
            <span className={styles.subtituloVerdeEscuro}>
              Uma plataforma, três frentes
            </span>
            <h2 className={styles.tituloPrincipal}>
              Cada pessoa da entrega com a ferramenta certa.
            </h2>
          </div>

          <div className={styles.cards}>
            {/* CARD 1 - OPERAÇÃO */}
            <div className={styles.card}>
              <div className={styles.cardTopo}>
                <img
                  src="/assets/images/conf-icone.png"
                  alt="Ícone de configuração"
                />
                <span>Portal Web</span>
              </div>

              <h3 className={styles.tituloSub}>Para a Operação</h3>
              <p className={styles.subtituloVerdeEscuro}>
                O SaaS onde os pedidos viram rotas.
              </p>

              <div className={styles.listaFuncoes}>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Roteirização e ajuste</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Monitoramento ao vivo</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Motoristas e veículos</p>
                </div>
              </div>

              <Button
                variant="verde-destaque"
                size="medio"
                fullWidth
                href="/login"
              >
                Ver Portal →
              </Button>
            </div>

            {/* CARD 2 - MOTORISTA */}
            <div className={styles.card}>
              <div className={styles.cardTopo}>
                <img
                  src="/assets/images/bicicleta-icone.png"
                  alt="Ícone de motocicleta"
                />
                <span>Aplicativo</span>
              </div>

              <h3 className={styles.tituloSub}>Para o Motorista</h3>
              <p className={styles.subtituloVerdeEscuro}>
                A rota do dia na palma da sua mão.
              </p>

              <div className={styles.listaFuncoes}>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Sequência de entrega</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Navegação com GPS</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Comprovante de entrega</p>
                </div>
              </div>

              <Button
                variant="verde-destaque"
                size="medio"
                fullWidth
                href="#solucoes"
              >
                Ver App →
              </Button>
            </div>

            {/* CARD 3 - CLIENTE */}
            <div className={styles.card}>
              <div className={styles.cardTopo}>
                <img
                  src="/assets/images/local-icone.png"
                  alt="Ícone de localização"
                />
                <span>Link por e-mail</span>
              </div>

              <h3 className={styles.tituloSub}>Para o Cliente</h3>
              <p className={styles.subtituloVerdeEscuro}>
                Sem app, direto pelo navegador do seu dispositivo.
              </p>

              <div className={styles.listaFuncoes}>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Monitoramento do trajeto</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Status da entrega</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Previsão de chegada</p>
                </div>
              </div>

              <Button
                variant="verde-destaque"
                size="medio"
                fullWidth
                href="/navegador/rastreamento"
              >
                Abrir no Navegador →
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* ========================================== */}
      {/* SEXTA SEÇÃO - 4 DIFERENCIAIS */}
      {/* ========================================== */}
      <div id="diferenciais" className={styles.sextoContainer}>
        <section className={styles.conteudoSextoContainer}>
          <div className={styles.textoInicial}>
            <span className={styles.subtituloVerdeEscuro}>
              Valor para o lojista
            </span>
            <h2 className={styles.tituloPrincipal}>
              Mais controle. Mais autonomia. Menos dificuldade.
            </h2>
          </div>

          <div className={styles.quatroCards}>
            <div className={styles.cardSexta}>
              <img
                src="/assets/images/caixa-icone.png"
                alt="Ícone de centralização"
              />
              <h3 className={styles.tituloCardSexto}>Centralização</h3>
              <p className={styles.textoCardSexto}>
                Todos os pedidos e informações da operação reunidos em um único
                ambiente.
              </p>
            </div>

            <div className={styles.cardSexta}>
              <img
                src="/assets/images/olho-icone.png"
                alt="Ícone de visibilidade"
              />
              <h3 className={styles.tituloCardSexto}>Visibilidade</h3>
              <p className={styles.textoCardSexto}>
                Acompanhamento do status das entregas e maior controle sobre a
                operação.
              </p>
            </div>

            <div className={styles.cardSexta}>
              <img
                src="/assets/images/velocimetro-icone.png"
                alt="Ícone de eficiência"
              />
              <h3 className={styles.tituloCardSexto}>Eficiência</h3>
              <p className={styles.textoCardSexto}>
                Rotas organizadas de acordo com as características da operação.
              </p>
            </div>

            <div className={styles.cardSexta}>
              <img
                src="/assets/images/pessoa-icone.png"
                alt="Ícone de autonomia"
              />
              <h3 className={styles.tituloCardSexto}>Autonomia</h3>
              <p className={styles.textoCardSexto}>
                Gerenciamento da operação sem depender de processos manuais.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* ========================================== */}
      {/* SÉTIMA SEÇÃO - PLANOS */}
      {/* ========================================== */}
      <div id="planos" className={styles.quintoContainer}>
        <section className={styles.conteudoQuintoContainer}>
          <div className={styles.textoInicial}>
            <span className={styles.subtituloVerdeEscuro}>Planos</span>
            <h2 className={styles.tituloPrincipal}>
              Escolha o plano ideal para sua operação
            </h2>
          </div>

          <div className={styles.cards}>
            {/* CARD 1 - STANDARD */}
            <div className={styles.card}>
              <div className={styles.cardTopo}>
                <img
                  src="/assets/images/aviao-papel-icone.png"
                  alt="Ícone plano Standard"
                />
                <div className={styles.partePreco}>
                  <p className={styles.subtituloVerdeEscuro}>A partir de</p>
                  <div className={styles.precoArea}>
                    <h3 className={styles.tituloSub}>R$ 299</h3>
                    <p className={styles.subtituloVerdeEscuro}>/mês</p>
                  </div>
                </div>
              </div>

              <h3 className={styles.tituloSub}>Standard</h3>
              <p className={styles.subtituloVerdeEscuro}>
                Ideal para empresas que estão começando e precisam centralizar
                seus pedidos, rotas e entregas em um só lugar.
              </p>
              <p
                className={`${styles.subtituloVerdeEscuro} ${styles.setimaSecao}`}
              >
                O QUE ESTÁ INCLUSO:
              </p>

              <div className={styles.listaFuncoes}>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Até 500 pedidos/mês</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Até 500 roteirizações/mês</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Até 5 entregadores</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>
                    Rastreamento para clientes
                  </p>
                </div>
              </div>

              <Button
                variant="principal"
                size="medio"
                fullWidth
                href={`${CADASTRO}?plano=standard`}
              >
                Assinar o Standard →
              </Button>
            </div>

            {/* CARD 2 - PROFESSIONAL */}
            <div className={styles.card}>
              <div className={styles.cardTopo}>
                <img
                  src="/assets/images/maletas-icone.png"
                  alt="Ícone plano Professional"
                />
                <div className={styles.partePreco}>
                  <p className={styles.subtituloVerdeEscuro}>A partir de</p>
                  <div className={styles.precoArea}>
                    <h3 className={styles.tituloSub}>R$ 699</h3>
                    <p className={styles.subtituloVerdeEscuro}>/mês</p>
                  </div>
                </div>
              </div>

              <h3 className={styles.tituloSub}>Professional</h3>
              <p className={styles.subtituloVerdeEscuro}>
                Para empresas em crescimento e que precisam de mais controle,
                integração e escala na sua operação logística.
              </p>
              <p
                className={`${styles.subtituloVerdeEscuro} ${styles.setimaSecao}`}
              >
                O QUE ESTÁ INCLUSO:
              </p>

              <div className={styles.listaFuncoes}>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Até 5.000 pedidos/mês</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Até 5.000 roteirizações/mês</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Até 30 entregadores</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>
                    Rastreamento para clientes
                  </p>
                </div>
              </div>

              <Button
                variant="principal"
                size="medio"
                fullWidth
                href={`${CADASTRO}?plano=professional`}
              >
                Assinar o Professional →
              </Button>
            </div>

            {/* CARD 3 - ENTERPRISE */}
            <div className={styles.card}>
              <div className={styles.cardTopo}>
                <img
                  src="/assets/images/estrela-icone.png"
                  alt="Ícone plano Enterprise"
                />
                <div className={styles.partePreco}>
                  <p className={styles.subtituloVerdeEscuro}>Valores</p>
                  <div className={styles.precoArea}>
                    <h3 className={styles.tituloSub}>Sob consulta</h3>
                  </div>
                </div>
              </div>

              <h3 className={styles.tituloSub}>Enterprise</h3>
              <p className={styles.subtituloVerdeEscuro}>
                Para grandes operações que demandam personalização, integração e
                escala em todas as etapas logísticas.
              </p>
              <p
                className={`${styles.subtituloVerdeEscuro} ${styles.setimaSecao}`}
              >
                O QUE ESTÁ INCLUSO:
              </p>

              <div className={styles.listaFuncoes}>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Volume de pedidos ilimitado</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>
                    Roteirizações personalizáveis
                  </p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Entregadores sob medida</p>
                </div>
                <div className={styles.funcao}>
                  <img src="/assets/images/check.png" alt="Verificado" />
                  <p className={styles.textoCard}>Suporte prioritário</p>
                </div>
              </div>

              <Button
                variant="secundario"
                size="medio"
                fullWidth
                href="mailto:perg.c5solutions@gmail.com?subject=Plano%20Enterprise%20PERG"
              >
                Falar com Consultor
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* ========================================== */}
      {/* OITAVA SEÇÃO - BANNER INSTITUCIONAL */}
      {/* ========================================== */}
      <div id="sobre" className={styles.oitavoContainer}>
        <section className={styles.conteudoOitavoContainer}>
          <img
            src="/assets/logos/c5Branco.png"
            className={styles.logoBanner}
            alt="Logo C5 Solutions"
          />

          <div className={styles.areaTextoOitava}>
            <h2 className={styles.tituloPrincipalBranco}>
              Tecnologia aplicada a
              <br />
              desafios reais.
            </h2>

            <p className={styles.textoBranco}>
              A C5 Solutions desenvolve soluções digitais para otimizar
              processos, conectar operações e gerar valor para seus clientes.
            </p>

            <p className={styles.textoBranco}>
              O PERG é a nossa solução para transformar a gestão logística em uma
              operação integrada, estruturada e preparada para crescer.
            </p>
          </div>
        </section>
      </div>

      {/* ========================================== */}
      {/* NONA SEÇÃO - PERGUNTAS FREQUENTES + CTA FINAL */}
      {/* ========================================== */}
      <div id="faq" className={styles.nonoContainer}>
        <section className={styles.conteudoNonoContainer}>
          <h2 className={styles.tituloFaq}>Perguntas frequentes</h2>

          <div className={styles.listaPerguntas}>
            {PERGUNTAS_FAQ.map((item, index) => {
              const aberto = faqAberto === index;
              return (
                <div
                  key={item.pergunta}
                  className={
                    aberto ? styles.cardFaq : styles.cardFaqMinimizado
                  }
                >
                  <div
                    className={styles.botaoMinimizar}
                    onClick={() => alternarFaq(index)}
                  >
                    <p className={styles.textoFaq}>{item.pergunta}</p>

                    <button
                      className={styles.faqToggle}
                      type="button"
                      aria-expanded={aberto}
                      aria-label={
                        aberto ? "Minimizar pergunta" : "Expandir pergunta"
                      }
                    >
                      <img
                        src={
                          aberto
                            ? "/assets/images/botao-menos.png"
                            : "/assets/images/botao-mais.png"
                        }
                        alt=""
                      />
                    </button>
                  </div>

                  {aberto && (
                    <p className={styles.respostaFaq}>{item.resposta}</p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Mensagem para assinatura */}
          <div className={styles.areaTextoNona}>
            <h2 className={styles.tituloPrincipalBranco}>
              Seu primeiro lote
              <br />
              roteirizado hoje.
            </h2>
            <p className={styles.textoVerdeEscuro}>
              Crie a conta, conecte sua loja e veja as rotas saindo
              <br />
              em minutos.
            </p>
            <Button variant="verde-destaque" href={CADASTRO}>
              Criar minha conta
            </Button>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}