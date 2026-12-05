import { api } from "./cliente";
import type {
  EstudanteCadastroRequest,
  FuncionarioCadastroRequest,
  FuncionarioCadastroResponse,
  Ies,
  UsuarioResponse,
} from "./tipos";

const IES_POR_PAGINA = 100;
const LIMITE_DE_PAGINAS = 100;

type PaginaDeIes = {
  content: Ies[];
  last?: boolean;
};

export function cadastrarEstudante(pedido: EstudanteCadastroRequest) {
  return api<UsuarioResponse>("/auth/cadastro/estudante", { metodo: "POST", corpo: pedido });
}

export function cadastrarFuncionario(pedido: FuncionarioCadastroRequest) {
  return api<FuncionarioCadastroResponse>("/auth/cadastro/funcionario", {
    metodo: "POST",
    corpo: pedido,
  });
}

export async function listarTodasAsIes({ signal }: { signal?: AbortSignal } = {}): Promise<Ies[]> {
  const todas: Ies[] = [];
  for (let pagina = 0; pagina < LIMITE_DE_PAGINAS; pagina++) {
    const { content, last } = await api<PaginaDeIes>(
      `/IES?pagina=${pagina}&tamanho=${IES_POR_PAGINA}`,
      { sinal: signal },
    );
    todas.push(...content);
    if (last !== false || content.length === 0) break;
  }
  return todas.toSorted((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}
