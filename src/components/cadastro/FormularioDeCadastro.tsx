import { useMutation } from "@tanstack/react-query";
import { useRef, useState, type Dispatch, type ReactNode, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import CampoDeSelecao from "@/components/formulario/CampoDeSelecao";
import CampoDeSenha from "@/components/formulario/CampoDeSenha";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import { cadastrarEstudante } from "@/lib/api/cadastro";
import type { CampoDoCadastro, Perfil } from "@/lib/cadastro/dados";
import type { AcaoDoCadastro, EstadoDoCadastro } from "@/lib/cadastro/estado";
import { PAISES } from "@/lib/cadastro/paises";
import { pedidoDoEstudante } from "@/lib/cadastro/pedido";
import { useIes } from "@/lib/cadastro/useIes";
import {
  camposDoFormulario,
  hojeEmBrasilia,
  nascimentoMaisRecente,
  validarCampos,
} from "@/lib/cadastro/validacao";
import { VERSAO_DO_AVISO } from "@/lib/privacidade/aviso";
import CaixaDeAceite from "./CaixaDeAceite";
import JanelaDoAviso from "./JanelaDoAviso";
import SeletorDeIes from "./SeletorDeIes";

const CAMPOS_COMUNS: readonly CampoDoCadastro[] = [
  "nome",
  "email",
  "usuario",
  "senha",
  "confirmacao",
  "aceite",
];

const OPCOES_DE_PAIS = PAISES.map((pais) => (
  <option key={pais} value={pais}>
    {pais}
  </option>
));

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

export default function FormularioDeCadastro({ perfil, estado, despachar }: PropsDoFormulario) {
  const [avisoAberto, setAvisoAberto] = useState(false);
  const navegar = useNavigate();
  const enviando = useRef(false);
  const ehEstudante = perfil === "estudante";
  const listaDeIes = useIes(ehEstudante);
  const semIes = ehEstudante && listaDeIes.data?.length === 0;
  const cadastroDoEstudante = useMutation({
    mutationFn: cadastrarEstudante,
    onSuccess: ({ username }) =>
      navegar("/entrar", { replace: true, state: { usuario: username, contaCriada: true } }),
    onSettled: () => {
      enviando.current = false;
    },
  });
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
    if (enviando.current) return;
    const campos = ehEstudante ? camposDoFormulario(perfil, dados.modoDaIes) : CAMPOS_COMUNS;
    const novosErros = validarCampos(campos, dados, hojeEmBrasilia());
    despachar({ tipo: "mostrarErros", campos, erros: novosErros });
    const primeiro = campos.find((campo) => novosErros[campo]);
    if (primeiro) {
      elementos.current[primeiro]?.focus();
      return;
    }
    if (!ehEstudante) return;
    enviando.current = true;
    cadastroDoEstudante.mutate(pedidoDoEstudante(dados, VERSAO_DO_AVISO));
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
        {ehEstudante && (
          <>
            <CampoDeTexto
              {...propsDoCampo("matricula")}
              rotulo="Matrícula"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={30}
            />
            <CampoDeTexto
              {...propsDoCampo("nascimento")}
              rotulo="Data de nascimento"
              type="date"
              autoComplete="bday"
              max={nascimentoMaisRecente(hojeEmBrasilia())}
            />
            <CampoDeSelecao
              {...propsDoCampo("pais")}
              rotulo="País de origem"
              autoComplete="country-name"
            >
              {OPCOES_DE_PAIS}
            </CampoDeSelecao>
          </>
        )}
      </Grupo>

      {ehEstudante && (
        <Grupo legenda="Sua IES">
          <SeletorDeIes
            ref={registrar("ies")}
            valor={dados.ies}
            erro={erros.ies}
            aoMudar={(ies) =>
              despachar({ tipo: "alterar", alteracoes: { ies }, hoje: hojeEmBrasilia() })
            }
            aoSair={() => despachar({ tipo: "sair", campo: "ies", hoje: hojeEmBrasilia() })}
          />
        </Grupo>
      )}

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
        disabled={semIes}
        className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
      >
        Criar conta
      </button>

      <JanelaDoAviso aberta={avisoAberto} aoFechar={() => setAvisoAberto(false)} />
    </form>
  );
}
