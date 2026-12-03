// Login do painel admin do Perg (backoffice). O token fica separado do token da loja,
// para entrar como administrador não derrubar a sessão de uma loja aberta no mesmo navegador.

const URL_API = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const CHAVE_TOKEN_BACKOFFICE = "perg_token_backoffice";

export const tokenBackoffice = {
  obter: (): string | null =>
    typeof window === "undefined" ? null : localStorage.getItem(CHAVE_TOKEN_BACKOFFICE),
  salvar: (valor: string) => localStorage.setItem(CHAVE_TOKEN_BACKOFFICE, valor),
  remover: () => localStorage.removeItem(CHAVE_TOKEN_BACKOFFICE),
};

type RespostaLoginBackoffice = { mensagem: string; token: string; trocarSenha: boolean };

export const backofficeAuthService = {
  // POST /api/backoffice/login: e-mail e senha de administrador do Perg (não é login de loja)
  entrar: async (email: string, senha: string) => {
    let resposta: Response;
    try {
      resposta = await fetch(`${URL_API}/api/backoffice/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
    } catch {
      throw new Error("Não foi possível falar com o servidor. Verifique sua conexão.");
    }

    const texto = await resposta.text();
    const dados = texto ? JSON.parse(texto) : null;
    if (!resposta.ok) {
      throw new Error(
        dados?.mensagem ??
          (resposta.status === 429 ? "Muitas tentativas. Aguarde um minuto." : "E-mail ou senha de administrador inválidos."),
      );
    }

    const login = dados as RespostaLoginBackoffice;
    tokenBackoffice.salvar(login.token);
    return login;
  },
};
