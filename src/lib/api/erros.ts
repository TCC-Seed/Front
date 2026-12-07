const PREENCHA_ESTE_CAMPO = "Preencha este campo.";
const VALOR_INVALIDO = "Valor inválido.";

const TRADUCOES: ReadonlyArray<readonly [RegExp, string]> = [
  [
    /^(must not be (blank|null|empty)|não deve (estar em branco|ser nulo|estar vazio))$/,
    PREENCHA_ESTE_CAMPO,
  ],
  [/^(size must be between \d+ and \d+|tamanho deve ser entre \d+ e \d+)$/, "Tamanho inválido."],
  [
    /^(must be a well-formed email address|deve ser um endereço de e-mail bem formado)$/,
    "E-mail inválido.",
  ],
];

export class ErroApi extends Error {
  override readonly name = "ErroApi";
  readonly status: number;
  readonly campos: Readonly<Record<string, string>>;
  readonly respondidaPelaApi: boolean;

  constructor(
    status: number,
    campos: Readonly<Record<string, string>> = {},
    respondidaPelaApi = true,
  ) {
    super(`HTTP ${status}`);
    this.status = status;
    this.campos = campos;
    this.respondidaPelaApi = respondidaPelaApi;
  }
}

export class ErroDeRede extends Error {
  override readonly name = "ErroDeRede";

  constructor(causa: unknown) {
    super("Sem conexão com a API", { cause: causa });
  }
}

export function traduzirMensagem(mensagem: string): string {
  const aparada = mensagem.trim();
  const normalizada = aparada.toLowerCase();
  const conhecida = TRADUCOES.find(([padrao]) => padrao.test(normalizada));
  if (conhecida) return conhecida[1];
  if (/^\p{Lu}/u.test(aparada)) return aparada;
  return VALOR_INVALIDO;
}

export function traduzirCampos(erros: unknown): Record<string, string> {
  if (typeof erros !== "object" || erros === null || Array.isArray(erros)) return {};
  return Object.fromEntries(
    Object.entries(erros).map(([campo, mensagem]) => [
      campo,
      typeof mensagem === "string" ? traduzirMensagem(mensagem) : VALOR_INVALIDO,
    ]),
  );
}

export async function erroDaResposta(resposta: Response): Promise<ErroApi> {
  const corpo = await lerJsonOuNada(resposta);
  const corpoDaApi = typeof corpo === "object" && corpo !== null;
  const campos = corpoDaApi && "errors" in corpo ? traduzirCampos(corpo.errors) : {};
  return new ErroApi(resposta.status, campos, corpoDaApi);
}

async function lerJsonOuNada(resposta: Response): Promise<unknown> {
  try {
    return JSON.parse(await resposta.text());
  } catch {
    return undefined;
  }
}
