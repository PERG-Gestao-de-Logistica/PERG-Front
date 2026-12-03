import { useCallback, useEffect, useState } from "react";
import { TbCalendarDue, TbCreditCard, TbExternalLink, TbReceipt } from "react-icons/tb";
import base from "../perfil/perfilConfig.module.css";
import styles from "./planoConfig.module.css";
import AbasConfiguracao, { SomenteAdmin } from "@/components/componentesEmpresa/abasConfiguracao/abasConfiguracao";
import CardPlano from "@/components/componentesEmpresa/cardPlano/cardPlano";
import { assinaturaService } from "@/services/assinaturaService";
import { limitePlano, precoPlano } from "@/constants/planos";
import type { Assinatura, Plano } from "@/@types/assinatura";

const dataCurta = (iso: string) => {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
};

// Configurações > Plano: resumo do plano atual em cima, planos disponíveis embaixo (só o admin)
export default function ConfiguracaoPlanoPagina() {
  const [assinatura, setAssinatura] = useState<Assinatura | null>(null);
  const [planos, setPlanos] = useState<Plano[] | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [trocandoPara, setTrocandoPara] = useState<Plano | null>(null);
  const [confirmandoCancelar, setConfirmandoCancelar] = useState(false);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");

  const carregar = useCallback(() => {
    assinaturaService
      .obter()
      .then((a) => {
        setAssinatura(a);
        setLink(a.linkPagamento);
      })
      .catch((e) => setErro(`Não foi possível carregar o plano: ${(e as Error).message}`));
  }, []);

  useEffect(() => {
    carregar();
    assinaturaService
      .listarPlanos()
      .then((lista) => setPlanos(lista.filter((p) => p.codigo)))
      .catch(() => setPlanos([]));
  }, [carregar]);

  // Roda uma ação da API e mostra a mensagem dela
  async function executar(acao: () => Promise<{ mensagem: string; assinatura: Assinatura }>) {
    setOcupado(true);
    setErro("");
    setAviso("");
    try {
      const r = await acao();
      setAssinatura(r.assinatura);
      setLink(r.assinatura.linkPagamento);
      setAviso(r.mensagem);
      return true;
    } catch (e) {
      setErro((e as Error).message);
      return false;
    } finally {
      setOcupado(false);
    }
  }

  async function confirmarTroca() {
    if (!trocandoPara) return;
    const ok = await executar(() => assinaturaService.trocarPlano(trocandoPara.id));
    if (ok) setTrocandoPara(null);
  }

  async function confirmarCancelamento() {
    const ok = await executar(() => assinaturaService.cancelar());
    if (ok) setConfirmandoCancelar(false);
  }

  const plano = assinatura?.plano;
  const limite = plano?.limitePedidosMes ?? null;
  const uso = assinatura && limite ? Math.min(100, Math.round((assinatura.pedidosNoMes / limite) * 100)) : 0;
  const pago = !!plano && plano.precoMensal > 0;
  const inadimplente = assinatura?.status === "Inadimplente";
  const temAcoes = !!link || !!assinatura?.cobrancaPendente || pago;

  return (
    <main className={base.container}>
      <AbasConfiguracao />
      <SomenteAdmin>
        {aviso && <span role="status" className={styles.aviso}>{aviso}</span>}
        {erro && <span role="alert" className={styles.erro}>{erro}</span>}

        {/* Resumo do plano atual */}
        <section className={styles.card} aria-labelledby="tituloSeuPlano">
          <header className={styles.cabecalho}>
            <span className={styles.iconeTitulo}><TbCreditCard aria-hidden="true" /></span>
            <div>
              <h2 id="tituloSeuPlano">Seu plano</h2>
              <span className={styles.subtitulo}>O que a loja assina hoje e quanto já usou neste mês</span>
            </div>
          </header>

          {!assinatura || !plano ? (
            <p className={styles.subtitulo}>{erro ? "—" : "Carregando..."}</p>
          ) : (
            <>
              <div className={styles.resumo}>
                <div className={styles.blocoPlano}>
                  <div className={styles.linhaNome}>
                    <strong className={styles.nomePlano}>{plano.nome}</strong>
                    <span className={`${styles.selo} ${inadimplente ? styles.seloAlerta : ""}`}>
                      {inadimplente ? "Pagamento em atraso" : "Ativa"}
                    </span>
                  </div>
                  <span className={styles.precoPlano}>
                    {precoPlano(plano)}
                    {pago && " por mês"}
                  </span>
                </div>

                <div className={styles.blocoUso}>
                  <div className={styles.usoTexto}>
                    <span>Pedidos neste mês</span>
                    <strong>
                      {assinatura.pedidosNoMes.toLocaleString("pt-BR")}
                      {limite ? ` de ${limite.toLocaleString("pt-BR")}` : " · sem limite"}
                    </strong>
                  </div>
                  {limite ? (
                    <div className={styles.barra} role="progressbar" aria-valuenow={uso} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ width: `${uso}%` }} className={uso >= 90 ? styles.barraCheia : undefined} />
                    </div>
                  ) : (
                    <div className={`${styles.barra} ${styles.barraLivre}`} aria-hidden="true"><span /></div>
                  )}
                  {limite && uso >= 90 && (
                    <span className={styles.alertaUso}>
                      {uso >= 100
                        ? "Limite atingido: novos pedidos ficam bloqueados até o próximo mês ou a troca de plano."
                        : "Perto do limite do plano."}
                    </span>
                  )}
                </div>

                {pago && (
                  <div className={styles.blocoVencimento}>
                    <TbCalendarDue aria-hidden="true" />
                    <div>
                      <span>Próximo vencimento</span>
                      <strong>{assinatura.proximoVencimento ? dataCurta(assinatura.proximoVencimento) : "—"}</strong>
                    </div>
                  </div>
                )}
              </div>

              {inadimplente && (
                <p className={styles.alerta}>
                  Com o pagamento em atraso, a loja não consegue criar novos pedidos. Pague a fatura em aberto para liberar.
                </p>
              )}

              {temAcoes && !confirmandoCancelar && (
                <div className={styles.acoes}>
                  {link && (
                    <a className={styles.botaoPrincipal} href={link} target="_blank" rel="noreferrer">
                      <TbReceipt aria-hidden="true" /> Pagar fatura <TbExternalLink aria-hidden="true" />
                    </a>
                  )}
                  {assinatura.cobrancaPendente && (
                    <button type="button" className={styles.botaoPrincipal} disabled={ocupado}
                      onClick={() => executar(() => assinaturaService.gerarCobranca())}>
                      <TbReceipt aria-hidden="true" /> Gerar fatura
                    </button>
                  )}
                  {link && (
                    <button type="button" className={styles.botaoSecundario} disabled={ocupado}
                      onClick={() => executar(() => assinaturaService.simularPagamento())}
                      title="Só no ambiente de demonstração: marca a fatura como paga no Asaas sandbox">
                      Simular pagamento
                    </button>
                  )}
                  {pago && (
                    <button type="button" className={styles.botaoLink} disabled={ocupado} onClick={() => setConfirmandoCancelar(true)}>
                      Cancelar assinatura
                    </button>
                  )}
                </div>
              )}

              {confirmandoCancelar && (
                <div className={styles.confirmacao} role="alertdialog" aria-label="Cancelar assinatura">
                  <p>A cobrança do plano {plano.nome} para e a loja passa para o plano sem cobrança. Continuar?</p>
                  <div className={styles.acoes}>
                    <button type="button" className={styles.botaoPerigo} disabled={ocupado} onClick={confirmarCancelamento}>
                      {ocupado ? "Cancelando..." : "Sim, cancelar"}
                    </button>
                    <button type="button" className={styles.botaoSecundario} disabled={ocupado} onClick={() => setConfirmandoCancelar(false)}>
                      Voltar
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* Planos disponíveis */}
        <section className={styles.secaoPlanos} aria-labelledby="tituloPlanos">
          <header className={styles.cabecalhoSecao}>
            <h2 id="tituloPlanos">Planos disponíveis</h2>
            <span className={styles.subtitulo}>
              A troca vale na hora. Plano pago gera a primeira fatura com vencimento no mesmo dia.
            </span>
          </header>

          {trocandoPara && (
            <div className={styles.confirmacao} role="alertdialog" aria-label="Confirmar troca de plano">
              <p>
                Trocar para o plano <strong>{trocandoPara.nome}</strong> ({precoPlano(trocandoPara)}
                {trocandoPara.precoMensal > 0 ? " por mês" : ""} · {limitePlano(trocandoPara).toLowerCase()})?
                {pago && " A cobrança do plano atual é cancelada."}
              </p>
              <div className={styles.acoes}>
                <button type="button" className={styles.botaoPrincipal} disabled={ocupado} onClick={confirmarTroca}>
                  {ocupado ? "Trocando..." : "Confirmar troca"}
                </button>
                <button type="button" className={styles.botaoSecundario} disabled={ocupado} onClick={() => setTrocandoPara(null)}>
                  Voltar
                </button>
              </div>
            </div>
          )}

          {planos === null ? (
            <p className={styles.subtitulo}>Carregando planos...</p>
          ) : (
            <div className={styles.gradePlanos}>
              {planos.map((p) => (
                <CardPlano
                  key={p.id}
                  plano={p}
                  atual={p.id === plano?.id}
                  desabilitado={ocupado}
                  textoBotao="Escolher este plano"
                  onEscolher={(escolhido) => {
                    setConfirmandoCancelar(false);
                    setTrocandoPara(escolhido);
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </SomenteAdmin>
    </main>
  );
}
