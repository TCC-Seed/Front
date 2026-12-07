import { cadastrarEstudante, cadastrarFuncionario } from "@/lib/api/cadastro";
import { VERSAO_DO_AVISO } from "@/lib/privacidade/aviso";
import type { DadosDoCadastro, Perfil } from "./dados";
import { pedidoDoEstudante, pedidoDoFuncionario } from "./pedido";

export type ContaCriada = { usuario: string; chaveIes: string | null };

export async function enviarCadastro(perfil: Perfil, dados: DadosDoCadastro): Promise<ContaCriada> {
  if (perfil === "estudante") {
    const { username } = await cadastrarEstudante(pedidoDoEstudante(dados, VERSAO_DO_AVISO));
    return { usuario: username, chaveIes: null };
  }
  const { username, chaveIes } = await cadastrarFuncionario(
    pedidoDoFuncionario(dados, VERSAO_DO_AVISO),
  );
  return { usuario: username, chaveIes };
}
