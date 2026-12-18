import { Building2, KeyRound, Trash2, UserRound } from "lucide-react";
import { useOutletContext } from "react-router";
import CabecalhoDaConta from "@/components/conta/CabecalhoDaConta";
import LembreteDiario from "@/components/conta/LembreteDiario";
import OpcaoDaConta from "@/components/conta/OpcaoDaConta";
import SairDaConta from "@/components/conta/SairDaConta";
import type { Sessao } from "@/lib/api/tipos";
import { CAMINHO_DA_EXCLUSAO, CAMINHO_DA_SENHA, CAMINHO_DOS_DADOS } from "@/lib/conta/caminhos";
import { CAMINHO_DA_CHAVE } from "@/lib/ferramentas/caminhos";
import { TELA_DA_CONTA } from "@/lib/navegacao/telas";

export default function ContaPage() {
  const { tipo, username } = useOutletContext<Sessao>();

  return (
    <section className="flex flex-col gap-6 pt-4">
      <h1 className="font-titulo text-2xl font-bold">{TELA_DA_CONTA.titulo}</h1>

      <CabecalhoDaConta tipo={tipo} />

      <ul aria-label="Opções da conta" className="flex flex-col divide-y divide-tinta/15">
        <OpcaoDaConta para={CAMINHO_DOS_DADOS} icone={UserRound} rotulo="Meus dados" />
        <OpcaoDaConta para={CAMINHO_DA_SENHA} icone={KeyRound} rotulo="Trocar a senha" />
        {tipo === "FUNCIONARIO" && (
          <OpcaoDaConta para={CAMINHO_DA_CHAVE} icone={Building2} rotulo="Chave da IES" />
        )}
        {tipo === "ESTUDANTE" && <LembreteDiario />}
        <SairDaConta username={username} />
        <OpcaoDaConta para={CAMINHO_DA_EXCLUSAO} icone={Trash2} rotulo="Excluir conta" perigo />
      </ul>
    </section>
  );
}
