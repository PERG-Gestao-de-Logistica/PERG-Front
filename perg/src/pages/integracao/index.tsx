import Head from "next/head";
import styles from "./integracao.module.css";

const URL_API = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const BASE = `${URL_API}/api/integracao/v1`;

const EXEMPLO_CRIAR = `POST ${BASE}/pedidos
X-Api-Key: sua-chave
Content-Type: application/json

{
  "idExterno": "VENDA-10293",
  "numeroExterno": "10293",
  "modalidade": "MesmoDia",
  "cliente": { "nome": "Maria Souza", "telefone": "11988887777", "email": "maria@email.com" },
  "endereco": {
    "cep": "09010000", "logradouro": "Rua das Flores", "numero": "120",
    "complemento": "Apto 32", "bairro": "Centro", "cidade": "Santo André", "uf": "SP",
    "referencia": "Portão azul"
  },
  "janelaInicio": "2026-12-01T14:00:00-03:00",
  "janelaFim": "2026-12-01T18:00:00-03:00",
  "pesoKg": 2.5,
  "volumes": 1,
  "observacoes": "Interfone 32"
}`;

const EXEMPLO_RESPOSTA = `201 Created
{
  "mensagem": "Pedido criado.",
  "pedido": {
    "id": "0193…",
    "idExterno": "VENDA-10293",
    "numeroPedido": 1045,
    "numeroExterno": "10293",
    "status": "Novo",
    "modalidade": "MesmoDia",
    "geocodificacaoStatus": "Ok",
    "linkRastreio": "https://…/rastreio/…",
    "janelaInicio": "2026-12-01T17:00:00Z",
    "janelaFim": "2026-12-01T21:00:00Z",
    "entregueEm": null,
    "criadoEm": "2026-12-01T12:03:11Z",
    "atualizadoEm": "2026-12-01T12:03:11Z"
  }
}`;

const EXEMPLO_WEBHOOK = `POST https://seusistema.com.br/webhooks/perg
X-Perg-Evento: pedido.entregue
X-Perg-Entrega: 0193…
X-Perg-Assinatura: sha256=5f1c…

{
  "id": "0193…",
  "evento": "pedido.entregue",
  "criadoEm": "2026-12-01T19:42:05Z",
  "dados": { ...mesmo formato do pedido acima... }
}`;

const EXEMPLO_ASSINATURA = `// Node.js (Express): use o corpo cru, antes de converter para JSON
import crypto from "node:crypto";

app.post("/webhooks/perg", express.raw({ type: "application/json" }), (req, res) => {
  const esperado = "sha256=" + crypto
    .createHmac("sha256", process.env.PERG_WEBHOOK_SEGREDO)
    .update(req.body)
    .digest("hex");
  const recebido = req.get("X-Perg-Assinatura") ?? "";
  const valido = recebido.length === esperado.length &&
    crypto.timingSafeEqual(Buffer.from(recebido), Buffer.from(esperado));
  if (!valido) return res.sendStatus(401);

  const evento = JSON.parse(req.body.toString());
  // Ignore se já processou este X-Perg-Entrega (o Perg pode reenviar)
  res.sendStatus(200);
});`;

const CAMPOS: [string, string, string][] = [
  ["idExterno", "obrigatório", "Id do pedido no seu sistema (até 100 caracteres). Reenviar o mesmo id não duplica."],
  ["numeroExterno", "opcional", "Número que a loja usa para o pedido (aparece no painel)."],
  ["modalidade", "opcional", "MesmoDia (padrão), Agendada ou Retirada."],
  ["cliente.nome", "obrigatório", "Nome de quem recebe. Telefone e e-mail são opcionais."],
  ["endereco", "obrigatório", "CEP, logradouro, número, bairro, cidade e UF. O Perg localiza no mapa."],
  ["janelaInicio / janelaFim", "opcional", "Janela de entrega em ISO 8601 com fuso. Obrigatória para Agendada."],
  ["pesoKg / volumes", "opcional", "Carga do pedido (volumes padrão 1). Usado para escolher o veículo."],
  ["origemId", "opcional", "Ponto de coleta. Sem ele, o Perg usa a origem padrão da loja."],
  ["observacoes", "opcional", "Instruções para o entregador."],
];

const EVENTOS: [string, string][] = [
  ["pedido.criado", "O pedido entrou no Perg."],
  ["pedido.atualizado", "Dados ou ponto no mapa mudaram."],
  ["pedido.roteirizado", "Entrou numa rota."],
  ["pedido.saiu_para_entrega", "O entregador saiu com o pedido."],
  ["pedido.entregue", "Entrega concluída."],
  ["pedido.ocorrencia", "Problema na entrega (cliente ausente, endereço errado...)."],
  ["pedido.cancelado", "Pedido cancelado."],
  ["ping", "Teste enviado pelo botão Testar do painel."],
];

// Documentação pública da API de integração, para o programador do sistema da loja
export default function DocumentacaoIntegracao() {
  return (
    <>
      <Head>
        <title>API de integração · Perg</title>
      </Head>
      <main className={styles.pagina}>
        <header className={styles.topo}>
          <img src="/assets/logos/logoVerde.png" alt="Perg" className={styles.logo} />
          <h1>API de integração</h1>
          <p>
            Ligue o sistema de vendas da loja (ERP, e-commerce, PDV) ao Perg: os pedidos entram sozinhos na roteirização e o
            status da entrega volta para o seu sistema.
          </p>
        </header>

        <nav className={styles.indice} aria-label="Nesta página">
          <a href="#autenticacao">Autenticação</a>
          <a href="#criar">Criar pedido</a>
          <a href="#consultar">Consultar e cancelar</a>
          <a href="#webhooks">Webhooks</a>
          <a href="#erros">Erros</a>
        </nav>

        <section id="autenticacao" className={styles.secao}>
          <h2>Autenticação</h2>
          <p>
            O administrador da loja gera a chave em <strong>Configurações › Integrações</strong>. Envie-a em toda chamada no
            cabeçalho <code>X-Api-Key</code>. A chave só aparece uma vez; se vazar, revogue e gere outra.
          </p>
          <dl className={styles.dados}>
            <dt>Endereço base</dt>
            <dd><code>{BASE}</code></dd>
            <dt>Formato</dt>
            <dd>JSON (UTF-8). Datas em ISO 8601; as respostas vêm em UTC.</dd>
          </dl>
        </section>

        <section id="criar" className={styles.secao}>
          <h2>Criar pedido</h2>
          <p>
            <code>POST /pedidos</code>. Responde <strong>201</strong> quando cria e <strong>200</strong> quando aquele{" "}
            <code>idExterno</code> já tinha sido enviado (devolve o mesmo pedido, sem duplicar). Pode repetir a chamada com
            segurança se a conexão cair.
          </p>
          <pre className={styles.codigo}>{EXEMPLO_CRIAR}</pre>
          <div className={styles.tabela} role="table" aria-label="Campos do pedido">
            {CAMPOS.map(([campo, regra, descricao]) => (
              <div key={campo} className={styles.linha} role="row">
                <code role="cell">{campo}</code>
                <span role="cell" className={regra === "obrigatório" ? styles.obrigatorio : styles.opcional}>{regra}</span>
                <span role="cell">{descricao}</span>
              </div>
            ))}
          </div>
          <h3>Resposta</h3>
          <pre className={styles.codigo}>{EXEMPLO_RESPOSTA}</pre>
          <p>
            O <code>linkRastreio</code> pode ser enviado ao cliente para acompanhar a entrega. Status possíveis:{" "}
            <code>Novo</code>, <code>Roteirizado</code>, <code>EmRota</code>, <code>Entregue</code>, <code>Ocorrencia</code>,{" "}
            <code>Cancelado</code>.
          </p>
        </section>

        <section id="consultar" className={styles.secao}>
          <h2>Consultar e cancelar</h2>
          <dl className={styles.dados}>
            <dt><code>GET /pedidos/{"{idExterno}"}</code></dt>
            <dd>Situação atual do pedido. 404 se não existir.</dd>
            <dt><code>GET /pedidos?desde=2026-12-01T00:00:00-03:00</code></dt>
            <dd>
              Pedidos que mudaram depois da data, do mais antigo ao mais novo, até 200 por vez. Para buscar os próximos, use o{" "}
              <code>atualizadoEm</code> do último como novo <code>desde</code>. Alternativa para quem não pode receber webhook.
            </dd>
            <dt><code>POST /pedidos/{"{idExterno}"}/cancelar</code></dt>
            <dd>Corpo opcional <code>{`{ "motivo": "Cliente desistiu" }`}</code>. Só cancela pedido Novo ou com ocorrência; se já estiver numa rota, a loja precisa tirá-lo antes. Cancelar de novo não dá erro.</dd>
          </dl>
        </section>

        <section id="webhooks" className={styles.secao}>
          <h2>Webhooks</h2>
          <p>
            Cadastre até 5 endereços <code>https://</code> em <strong>Configurações › Integrações</strong>. A cada mudança do pedido o
            Perg faz um POST com o evento. Responda com qualquer status <strong>2xx</strong> para confirmar.
          </p>
          <pre className={styles.codigo}>{EXEMPLO_WEBHOOK}</pre>
          <div className={styles.tabela} role="table" aria-label="Eventos">
            {EVENTOS.map(([evento, descricao]) => (
              <div key={evento} className={`${styles.linha} ${styles.linhaEvento}`} role="row">
                <code role="cell">{evento}</code>
                <span role="cell">{descricao}</span>
              </div>
            ))}
          </div>
          <h3>Reenvio</h3>
          <p>
            Sem resposta 2xx, o Perg tenta de novo em 1 min, 5 min, 30 min, 2 h, 6 h e 12 h. Depois de 20 falhas seguidas o webhook
            é pausado e a loja é avisada no painel. Use <code>X-Perg-Entrega</code> para ignorar envios repetidos.
          </p>
          <h3>Validar a assinatura</h3>
          <p>
            <code>X-Perg-Assinatura</code> é <code>sha256=</code> seguido do HMAC-SHA256 (hex) do corpo, usando o segredo mostrado
            quando o webhook foi criado. Recuse o que não bater.
          </p>
          <pre className={styles.codigo}>{EXEMPLO_ASSINATURA}</pre>
        </section>

        <section id="erros" className={styles.secao}>
          <h2>Erros</h2>
          <dl className={styles.dados}>
            <dt>400</dt>
            <dd>Dados inválidos. O corpo traz <code>{`{ "mensagem": "..." }`}</code> explicando o que corrigir.</dd>
            <dt>401</dt>
            <dd>Chave ausente, errada ou revogada.</dd>
            <dt>404</dt>
            <dd>Pedido não encontrado para esse <code>idExterno</code>.</dd>
          </dl>
        </section>
      </main>
    </>
  );
}
