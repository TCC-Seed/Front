import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type Dispatch, type ReactNode, type SubmitEvent } from "react";
import CampoDeSelecao from "@/components/formulario/CampoDeSelecao";
import CampoDeSenha from "@/components/formulario/CampoDeSenha";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import type { CampoDoCadastro, DadosDoCadastro, Perfil } from "@/lib/cadastro/dados";
import { enviarCadastro, type ContaCriada } from "@/lib/cadastro/enviar";
import { MENSAGEM_SEM_CONEXAO, falhaDoEnvio } from "@/lib/cadastro/erros";
import type { AcaoDoCadastro, EstadoDoCadastro } from "@/lib/cadastro/estado";
import { PAISES } from "@/lib/cadastro/paises";
import { useIes } from "@/lib/cadastro/useIes";
import { useConectado } from "@/lib/rede/useConectado";
import {
  camposDoFormulario,
  hojeEmBrasilia,
  nascimentoMaisRecente,
  validarCampos,
} from "@/lib/cadastro/validacao";
import CaixaDeAceite from "./CaixaDeAceite";
import EscolhaDaIesDoFuncionario from "./EscolhaDaIesDoFuncionario";
import JanelaDoAviso from "./JanelaDoAviso";
import SeletorDeIes from "./SeletorDeIes";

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
  aoCriarConta: (conta: ContaCriada) => void;
};

const MENSAGEM_SEM_IES_PARA_FUNCIONARIO =
  'Nenhuma IES no Seed ainda. Escolha "Cadastrar uma IES nova".';

function Grupo({ legenda, children }: { legenda: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="mb-1 font-titulo text-lg font-bold">{legenda}</legend>
      {children}
    </fieldset>
  );
}

export default function FormularioDeCadastro({
  perfil,
  estado,
  despachar,
  aoCriarConta,
}: PropsDoFormulario) {
  const [avisoAberto, setAvisoAberto] = useState(false);
  const enviando = useRef(false);
  const ehEstudante = perfil === "estudante";
  const listaDeIes = useIes(ehEstudante);
  const semIes = ehEstudante && listaDeIes.data?.length === 0;
  const conectado = useConectado();
  const clienteDeConsultas = useQueryClient();
  const envio = useMutation({
    mutationFn: (dadosDoEnvio: DadosDoCadastro) => enviarCadastro(perfil, dadosDoEnvio),
    onSuccess: aoCriarConta,
    onError: (erro, dadosDoEnvio) => {
      const falha = falhaDoEnvio(erro, { perfil, modoDaIes: dadosDoEnvio.modoDaIes });
      despachar({ tipo: "falhouOEnvio", erros: falha.erros, limpar: falha.limpar });
      if (falha.iesIndisponivel) void clienteDeConsultas.invalidateQueries({ queryKey: ["ies"] });
      const campos = camposDoFormulario(perfil, dadosDoEnvio.modoDaIes);
      const primeiro = campos.find((campo) => falha.erros[campo]);
      if (primeiro) elementos.current[primeiro]?.focus();
    },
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
    const campos = camposDoFormulario(perfil, dados.modoDaIes);
    const novosErros = validarCampos(campos, dados, hojeEmBrasilia());
    despachar({ tipo: "mostrarErros", campos, erros: novosErros });
    const primeiro = campos.find((campo) => novosErros[campo]);
    if (primeiro) {
      elementos.current[primeiro]?.focus();
      return;
    }
    if (!conectado) {
      despachar({ tipo: "falhouOEnvio", erros: { geral: MENSAGEM_SEM_CONEXAO }, limpar: [] });
      return;
    }
    enviando.current = true;
    envio.mutate(dados);
  }

  return (
    <form
      noValidate
      onSubmit={aoEnviar}
      aria-busy={envio.isPending}
      className="mt-8 flex flex-col gap-8"
    >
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
        {!ehEstudante && (
          <CampoDeTexto
            {...propsDoCampo("formacao")}
            rotulo="Formação"
            autoComplete="off"
            maxLength={200}
          />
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

      {!ehEstudante && (
        <Grupo legenda="Sua IES">
          <EscolhaDaIesDoFuncionario
            modo={dados.modoDaIes}
            aoMudar={(modoDaIes) =>
              despachar({ tipo: "alterar", alteracoes: { modoDaIes }, hoje: hojeEmBrasilia() })
            }
          />
          {dados.modoDaIes === "nova" ? (
            <>
              <CampoDeTexto
                {...propsDoCampo("nomeDaIes")}
                rotulo="Nome da IES"
                autoComplete="organization"
                maxLength={200}
              />
              <CampoDeTexto
                {...propsDoCampo("regiaoDaIes")}
                rotulo="Região administrativa (opcional)"
                autoComplete="off"
                maxLength={100}
              />
            </>
          ) : (
            <>
              <SeletorDeIes
                ref={registrar("ies")}
                valor={dados.ies}
                mensagemSemIes={MENSAGEM_SEM_IES_PARA_FUNCIONARIO}
                erro={erros.ies}
                aoMudar={(ies) =>
                  despachar({ tipo: "alterar", alteracoes: { ies }, hoje: hojeEmBrasilia() })
                }
                aoSair={() => despachar({ tipo: "sair", campo: "ies", hoje: hojeEmBrasilia() })}
              />
              <CampoDeSenha
                {...propsDoCampo("chave")}
                rotulo="Chave de vínculo"
                rotuloDoOlho="chave"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={128}
              />
            </>
          )}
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

      {erros.geral && (
        <p role="alert" className="text-center font-semibold text-red-700">
          {erros.geral}
        </p>
      )}

      <button
        type="submit"
        disabled={semIes || envio.isPending}
        className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
      >
        {envio.isPending ? "Criando conta…" : "Criar conta"}
      </button>

      <JanelaDoAviso aberta={avisoAberto} aoFechar={() => setAvisoAberto(false)} />
    </form>
  );
}
