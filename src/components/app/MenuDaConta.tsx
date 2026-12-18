import { Building2, KeyRound, Trash2, UserRound } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import CabecalhoDaConta from "@/components/conta/CabecalhoDaConta";
import LembreteDiario from "@/components/conta/LembreteDiario";
import OpcaoDaConta from "@/components/conta/OpcaoDaConta";
import SairDaConta from "@/components/conta/SairDaConta";
import type { TipoUsuario } from "@/lib/api/tipos";
import { CAMINHO_DA_EXCLUSAO, CAMINHO_DA_SENHA, CAMINHO_DOS_DADOS } from "@/lib/conta/caminhos";
import { CAMINHO_DA_CHAVE } from "@/lib/ferramentas/caminhos";
import { iniciais } from "@/lib/texto/iniciais";

type Props = {
  tipo: TipoUsuario;
  username: string;
};

export default function MenuDaConta({ tipo, username }: Props) {
  const [aberto, setAberto] = useState(false);
  const recipiente = useRef<HTMLDivElement>(null);
  const bolinha = useRef<HTMLButtonElement>(null);
  const idDoCartao = useId();
  const rotulo = `Conta de ${username}`;

  useEffect(() => {
    if (!aberto) return;
    function aoTocar(evento: PointerEvent) {
      if (!recipiente.current?.contains(evento.target as Node)) setAberto(false);
    }
    function aoEscolher(evento: MouseEvent) {
      const alvo = evento.target as Element;
      if (recipiente.current?.contains(alvo) && alvo.closest("a")) setAberto(false);
    }
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key !== "Escape" || document.querySelector("dialog[open]")) return;
      setAberto(false);
      bolinha.current?.focus();
    }
    document.addEventListener("pointerdown", aoTocar);
    document.addEventListener("keydown", aoTeclar);
    document.addEventListener("click", aoEscolher);
    return () => {
      document.removeEventListener("click", aoEscolher);
      document.removeEventListener("pointerdown", aoTocar);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  return (
    <div ref={recipiente} className="relative">
      <button
        ref={bolinha}
        type="button"
        aria-label={rotulo}
        aria-expanded={aberto}
        aria-controls={idDoCartao}
        onClick={() => setAberto((atual) => !atual)}
        className="grid size-11 place-items-center rounded-full bg-white text-sm font-semibold text-menta-escuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        <span aria-hidden>{iniciais(username)}</span>
      </button>
      {aberto && (
        <section
          id={idDoCartao}
          aria-label={rotulo}
          className="absolute top-full right-0 z-40 mt-2 flex w-[min(20rem,calc(100vw-1.5rem))] flex-col gap-3 rounded-2xl bg-white p-4 text-tinta shadow-xl ring-1 ring-tinta/10"
        >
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
      )}
    </div>
  );
}
