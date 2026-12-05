import { useRef, useState, type Dispatch, type ReactNode, type SubmitEvent } from "react";
import CampoDeSenha from "@/components/formulario/CampoDeSenha";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import type { CampoDoCadastro, Perfil } from "@/lib/cadastro/dados";
import type { AcaoDoCadastro, EstadoDoCadastro } from "@/lib/cadastro/estado";
import { hojeEmBrasilia, validarCampos } from "@/lib/cadastro/validacao";
import CaixaDeAceite from "./CaixaDeAceite";
import JanelaDoAviso from "./JanelaDoAviso";

const CAMPOS_DA_TELA: readonly CampoDoCadastro[] = [
  "nome",
  "email",
  "usuario",
  "senha",
  "confirmacao",
  "aceite",
];

type CampoDeTextoLivre = Exclude<CampoDoCadastro, "aceite">;

type PropsDoFormulario = {
  perfil: Perfil;
  estado: EstadoDoCadastro;
  despachar: Dispatch<AcaoDoCadastro>;
};

function Grupo({ legenda, children }: { legenda: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="mb-1 font-titulo text-lg font-bold">{legenda}</legend>
      {children}
    </fieldset>
  );
}

export default function FormularioDeCadastro({ estado, despachar }: PropsDoFormulario) {
  const [avisoAberto, setAvisoAberto] = useState(false);
  const elementos = useRef<Partial<Record<CampoDoCadastro, HTMLElement | null>>>({});
  const { dados, erros } = estado;

  function registrar(campo: CampoDoCadastro) {
    return (elemento: HTMLElement | null) => {
      elementos.current[campo] = elemento;
    };
  }

  function propsDoCampo(campo: CampoDeTextoLivre) {
    return {
      ref: registrar(campo),
      erro: erros[campo],
      value: dados[campo],
      onChange: (evento: { target: { value: string } }) =>
        despachar({
          tipo: "alterar",
          alteracoes: { [campo]: evento.target.value },
          hoje: hojeEmBrasilia(),
        }),
      onBlur: () => despachar({ tipo: "sair", campo, hoje: hojeEmBrasilia() }),
    };
  }

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    const novosErros = validarCampos(CAMPOS_DA_TELA, dados, hojeEmBrasilia());
    despachar({ tipo: "mostrarErros", campos: CAMPOS_DA_TELA, erros: novosErros });
    const primeiro = CAMPOS_DA_TELA.find((campo) => novosErros[campo]);
    if (primeiro) elementos.current[primeiro]?.focus();
  }

  return (
    <form noValidate onSubmit={aoEnviar} className="mt-8 flex flex-col gap-8">
      <Grupo legenda="Seus dados">
        <CampoDeTexto {...propsDoCampo("nome")} rotulo="Nome" autoComplete="name" maxLength={200} />
        <CampoDeTexto
          {...propsDoCampo("email")}
          rotulo="E-mail"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
        />
      </Grupo>

      <Grupo legenda="Acesso">
        <CampoDeTexto
          {...propsDoCampo("usuario")}
          rotulo="Usuário"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={50}
        />
        <CampoDeSenha {...propsDoCampo("senha")} rotulo="Senha" autoComplete="new-password" />
        <CampoDeSenha
          {...propsDoCampo("confirmacao")}
          rotulo="Confirme a senha"
          autoComplete="new-password"
        />
      </Grupo>

      <CaixaDeAceite
        ref={registrar("aceite")}
        marcada={dados.aceite}
        erro={erros.aceite}
        aoMudar={(aceite) =>
          despachar({ tipo: "alterar", alteracoes: { aceite }, hoje: hojeEmBrasilia() })
        }
        aoSair={() => despachar({ tipo: "sair", campo: "aceite", hoje: hojeEmBrasilia() })}
        aoAbrirOAviso={() => setAvisoAberto(true)}
      />

      <button
        type="submit"
        className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
      >
        Criar conta
      </button>

      <JanelaDoAviso aberta={avisoAberto} aoFechar={() => setAvisoAberto(false)} />
    </form>
  );
}
