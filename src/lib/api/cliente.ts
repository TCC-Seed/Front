import { PREFIXO_API } from "../../../config/proxy-api";
import { ErroDeRede, erroDaResposta } from "./erros";

export type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type OpcoesDaChamada = {
  metodo?: Metodo;
  corpo?: unknown;
  sinal?: AbortSignal;
};

const COOKIE_CSRF = "XSRF-TOKEN";
const CABECALHO_CSRF = "X-XSRF-TOKEN";

export async function api<T>(
  caminho: string,
  { metodo = "GET", corpo, sinal }: OpcoesDaChamada = {},
): Promise<T> {
  if (!caminho.startsWith("/")) {
    throw new TypeError(`O caminho da API precisa começar com "/": ${caminho}`);
  }

  const cabecalhos = new Headers({ Accept: "application/json" });
  if (corpo !== undefined) cabecalhos.set("Content-Type", "application/json");
  if (metodo !== "GET") {
    const tokenCsrf = lerCookie(COOKIE_CSRF);
    if (tokenCsrf) cabecalhos.set(CABECALHO_CSRF, tokenCsrf);
  }

  let resposta: Response;
  try {
    resposta = await fetch(PREFIXO_API + caminho, {
      method: metodo,
      headers: cabecalhos,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      credentials: "include",
      signal: sinal,
    });
  } catch (erro) {
    if (erro instanceof TypeError) throw new ErroDeRede(erro);
    throw erro;
  }

  if (!resposta.ok) throw await erroDaResposta(resposta);

  const texto = await resposta.text();
  return (texto ? JSON.parse(texto) : undefined) as T;
}

function lerCookie(nome: string): string | undefined {
  const prefixo = `${nome}=`;
  const par = document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefixo));
  if (par === undefined) return undefined;
  const valor = par.slice(prefixo.length);
  try {
    return decodeURIComponent(valor);
  } catch {
    return valor;
  }
}
