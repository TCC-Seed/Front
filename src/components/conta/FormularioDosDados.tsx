import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from "react";
import CampoDeSelecao from "@/components/formulario/CampoDeSelecao";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import { salvarPerfil, type AlteracoesDoPerfil } from "@/lib/api/conta";
import type {
  PerfilDo,
  PerfilDoEstudante,
  PerfilDoFuncionario,
  TipoUsuario,
} from "@/lib/api/tipos";
import { PAISES } from "@/lib/cadastro/paises";
import { hojeEmBrasilia, nascimentoMaisRecente } from "@/lib/cadastro/validacao";
import { alteracoesDoPerfil } from "@/lib/conta/alteracoes";
import { errosDosCampos, mensagemGeralDoSalvamento } from "@/lib/conta/erros";
import {
  GENEROS,
  camposDoEstudante,
  camposDoFuncionario,
  type CamposDoEstudante,
  type CamposDoFuncionario,
} from "@/lib/conta/perfil";
import { useFocoNoErro } from "@/lib/conta/useFocoNoErro";
import { useIesDoPerfil } from "@/lib/conta/useIesDoPerfil";
import { chaveDoPerfil } from "@/lib/conta/usePerfil";
import { validarEstudante, validarFuncionario } from "@/lib/conta/validacao";
import { renomearPendentes } from "@/lib/registro/pendentes";
import { gravarPista } from "@/lib/sessao/pista";
import { CHAVE_DA_SESSAO } from "@/lib/sessao/useSessao";

type Campos = Record<string, string>;

type PropsDoFormulario = {
  tipo: TipoUsuario;
  perfil: PerfilDo<TipoUsuario>;
};

function camposDoPerfil(tipo: TipoUsuario, perfil: PerfilDo<TipoUsuario>): Campos {
  return tipo === "ESTUDANTE"
    ? camposDoEstudante(perfil as PerfilDoEstudante)
    : camposDoFuncionario(perfil as PerfilDoFuncionario);
}

function validar(tipo: TipoUsuario, campos: Campos): Campos {
  const erros =
    tipo === "ESTUDANTE"
      ? validarEstudante(campos as CamposDoEstudante, hojeEmBrasilia())
      : validarFuncionario(campos as CamposDoFuncionario);
  return erros as Campos;
}

function opcoesDePais(atual: string) {
  const paises = PAISES.includes(atual) || atual === "" ? PAISES : [atual, ...PAISES];
  return paises.map((pais) => (
    <option key={pais} value={pais}>
      {pais}
    </option>
  ));
}

export default function FormularioDosDados({ tipo, perfil }: PropsDoFormulario) {
  const clienteDeConsultas = useQueryClient();
  const [original, setOriginal] = useState(() => camposDoPerfil(tipo, perfil));
  const [campos, setCampos] = useState(original);
  const [erros, setErros] = useState<Campos>({});
  const [salvo, setSalvo] = useState(false);
  const enviando = useRef(false);
  const aviso = useRef<HTMLOutputElement>(null);
  const { recipiente, focarNoErro } = useFocoNoErro<HTMLFormElement>();
  const ies = useIesDoPerfil(perfil.iesId);
  const alteracoes = alteracoesDoPerfil(original, campos);
  const mudou = Object.keys(alteracoes).length > 0;
  const estudante = tipo === "ESTUDANTE";

  useEffect(() => {
    if (salvo) aviso.current?.focus();
  }, [salvo]);

  const salvamento = useMutation({
    mutationFn: (mudancas: AlteracoesDoPerfil) => salvarPerfil(tipo, mudancas),
    onSuccess: (resposta) => {
      clienteDeConsultas.setQueryData(chaveDoPerfil(tipo), resposta);
      const novos = camposDoPerfil(tipo, resposta);
      if (novos.username !== original.username) {
        const sessao = { tipo, username: novos.username };
        clienteDeConsultas.setQueryData(CHAVE_DA_SESSAO, sessao);
        gravarPista(sessao);
        renomearPendentes(original.username, novos.username);
      }
      setOriginal(novos);
      setCampos(novos);
      setSalvo(true);
    },
    onError: (erro) => {
      setErros(errosDosCampos(erro));
      focarNoErro();
    },
    onSettled: () => {
      enviando.current = false;
    },
  });

  function alterar(campo: string, valor: string) {
    setCampos((atuais) => ({ ...atuais, [campo]: valor }));
    setSalvo(false);
    if (erros[campo]) setErros(({ [campo]: _removido, ...resto }) => resto);
  }

  function propsDoCampo(campo: string) {
    return {
      name: campo,
      value: campos[campo],
      erro: erros[campo],
      onChange: (evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        alterar(campo, evento.target.value),
    };
  }

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando.current || !mudou) return;
    const novosErros = validar(tipo, campos);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      focarNoErro();
      return;
    }
    enviando.current = true;
    salvamento.mutate(alteracoes);
  }

  const mensagemGeral = salvamento.isError
    ? mensagemGeralDoSalvamento(salvamento.error, estudante)
    : undefined;

  return (
    <form
      ref={recipiente}
      aria-label="Meus dados"
      noValidate
      onSubmit={aoEnviar}
      className="flex flex-col gap-6"
    >
      {mensagemGeral && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">
          {mensagemGeral}
        </p>
      )}
      <CampoDeTexto {...propsDoCampo("nome")} rotulo="Nome" autoComplete="name" maxLength={200} />
      <CampoDeTexto
        {...propsDoCampo("email")}
        rotulo="E-mail"
        type="email"
        inputMode="email"
        autoComplete="email"
        maxLength={254}
      />
      <CampoDeTexto
        {...propsDoCampo("username")}
        rotulo="Usuário"
        autoComplete="username"
        autoCapitalize="none"
        maxLength={50}
      />
      {estudante ? (
        <>
          <CampoDeTexto {...propsDoCampo("matricula")} rotulo="Matrícula" maxLength={30} />
          <CampoDeTexto
            {...propsDoCampo("nascimento")}
            rotulo="Data de nascimento"
            type="date"
            max={nascimentoMaisRecente(hojeEmBrasilia())}
          />
          <CampoDeSelecao {...propsDoCampo("genero")} rotulo="Gênero">
            {original.genero === "" && <option value="">Não informado</option>}
            {GENEROS.map(({ valor, rotulo }) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </CampoDeSelecao>
          <CampoDeSelecao {...propsDoCampo("paisOrigem")} rotulo="País de origem">
            {opcoesDePais(original.paisOrigem)}
          </CampoDeSelecao>
        </>
      ) : (
        <CampoDeTexto {...propsDoCampo("formacao")} rotulo="Formação" maxLength={200} />
      )}
      <div>
        <p className="text-sm font-semibold text-gray-700">IES</p>
        <p className="flex min-h-11 items-center px-1 text-lg">{ies.data?.nome ?? "—"}</p>
      </div>

      {salvo && (
        <output
          ref={aviso}
          tabIndex={-1}
          className="block rounded-xl bg-menta/25 px-4 py-3 text-center outline-none"
        >
          Dados salvos.
        </output>
      )}

      <button
        type="submit"
        disabled={!mudou || salvamento.isPending}
        className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-60"
      >
        {salvamento.isPending ? "Salvando…" : "Salvar"}
      </button>
    </form>
  );
}
