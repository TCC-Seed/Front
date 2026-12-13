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
const CAMINHO_QUE_ENTREGA_O_TOKEN = "/IES?tamanho=1";

let buscaDoTokenEmAndamento: Promise<void> | null = null;

export async function api<T>(
  caminho: string,
  { metodo = "GET", corpo, sinal }: OpcoesDaChamada = {},
): Promise<T> {
  if (!caminho.startsWith("/")) {
    throw new TypeError(`O caminho da API precisa começar com "/": ${caminho}`);
  }

  const cabecalhos = new Headers({ Accept: "application/json" });
  const binario = corpo instanceof Blob;
  if (binario) cabecalhos.set("Content-Type", corpo.type);
  else if (corpo !== undefined) cabecalhos.set("Content-Type", "application/json");
  if (metodo !== "GET") {
    const tokenCsrf = await garantirTokenCsrf();
    if (tokenCsrf) cabecalhos.set(CABECALHO_CSRF, tokenCsrf);
  }

  const resposta = await chamar(PREFIXO_API + caminho, {
    method: metodo,
    headers: cabecalhos,
    body: binario ? corpo : corpo === undefined ? undefined : JSON.stringify(corpo),
    credentials: "include",
    signal: sinal,
  });

  if (!resposta.ok) throw await erroDaResposta(resposta);

  const texto = await resposta.text();
  return (texto ? JSON.parse(texto) : undefined) as T;
}

async function chamar(endereco: string, pedido: RequestInit): Promise<Response> {
  try {
    return await fetch(endereco, pedido);
  } catch (erro) {
    if (erro instanceof TypeError) throw new ErroDeRede(erro);
    throw erro;
  }
}

async function garantirTokenCsrf(): Promise<string | undefined> {
  const atual = lerCookie(COOKIE_CSRF);
  if (atual) return atual;
  buscaDoTokenEmAndamento ??= buscarTokenCsrf().finally(() => {
    buscaDoTokenEmAndamento = null;
  });
  await buscaDoTokenEmAndamento;
  return lerCookie(COOKIE_CSRF) || undefined;
}

async function buscarTokenCsrf(): Promise<void> {
  const resposta = await chamar(PREFIXO_API + CAMINHO_QUE_ENTREGA_O_TOKEN, {
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  await resposta.body?.cancel();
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
