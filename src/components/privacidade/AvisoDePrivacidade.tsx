import type { ReactNode } from "react";
import { versaoPorExtenso } from "@/lib/privacidade/aviso";

type PropsDoAviso = {
  idDoTitulo?: string;
  Titulo?: "h1" | "h2";
};

const SUBTITULO = { h1: "h2", h2: "h3" } as const;

type PropsDaSecao = {
  titulo: string;
  Subtitulo: "h2" | "h3";
  children: ReactNode;
};

function Secao({ titulo, Subtitulo, children }: PropsDaSecao) {
  return (
    <section className="mt-6">
      <Subtitulo className="font-titulo text-lg font-bold">{titulo}</Subtitulo>
      <div className="mt-2 flex flex-col gap-2 leading-relaxed">{children}</div>
    </section>
  );
}

export default function AvisoDePrivacidade({ idDoTitulo, Titulo = "h1" }: PropsDoAviso) {
  const Subtitulo = SUBTITULO[Titulo];
  return (
    <article className="font-texto text-tinta">
      <Titulo id={idDoTitulo} className="font-titulo text-2xl font-bold">
        Aviso de privacidade
      </Titulo>
      <p className="mt-1 text-sm text-gray-700">Versão de {versaoPorExtenso()}</p>

      <Secao Subtitulo={Subtitulo} titulo="Quem somos">
        <p>
          O Seed é um aplicativo de promoção da saúde para estudantes de instituições de ensino
          superior (IES). Ele nasceu como Trabalho de Conclusão de Curso de Engenharia de Software
          da Universidade de Brasília (UnB), de Gabriela de Oliveira Lemos e João Antonio Ginuino
          Carvalho.
        </p>
      </Secao>

      <Secao Subtitulo={Subtitulo} titulo="Que dados coletamos">
        <p>
          No cadastro do estudante: nome, e-mail, usuário, matrícula, data de nascimento, país de
          origem e IES. No cadastro do funcionário: nome, e-mail, usuário, formação e IES.
        </p>
        <p>
          A senha é guardada de um jeito que ninguém consegue ler, nem a equipe do Seed. Guardamos
          também a data em que você aceitou este aviso e a versão dele.
        </p>
        <p>
          Com o uso, o estudante registra no dia a dia as áreas em que cuidou de si (como sono,
          alimentação, exercícios e saúde mental), pode escrever anotações e responder aos
          formulários da sua IES.
        </p>
      </Secao>

      <Secao Subtitulo={Subtitulo} titulo="Para quê">
        <p>
          Para você acompanhar o próprio bem-estar ao longo do tempo. E para a equipe da sua IES ver
          um retrato do conjunto dos estudantes, sem saber quem é quem, e planejar ações de promoção
          da saúde.
        </p>
        <p>Não vendemos seus dados nem os passamos para ninguém de fora do Seed.</p>
      </Secao>

      <Secao Subtitulo={Subtitulo} titulo="Quem vê o quê">
        <p>Você vê tudo o que registrou.</p>
        <p>
          Os funcionários da sua IES veem os registros e as respostas aos formulários sem o seu
          nome, e-mail ou matrícula. As anotações chegam a eles como você escreveu: evite colocar
          nelas algo que identifique você.
        </p>
        <p>Ninguém de outra IES vê os seus dados.</p>
      </Secao>

      <Secao Subtitulo={Subtitulo} titulo="Por quanto tempo">
        <p>
          Enquanto a sua conta existir. Ao excluir a conta, apagamos o cadastro, os registros, as
          anotações e as respostas.
        </p>
        <p>
          Por segurança, um histórico de alterações guarda os dados do cadastro (não os registros de
          saúde) por um prazo limitado, com acesso restrito à equipe responsável pelo Seed.
        </p>
      </Secao>

      <Secao Subtitulo={Subtitulo} titulo="Seus direitos">
        <p>
          Você pode ver e corrigir os seus dados e excluir a sua conta no próprio aplicativo, na
          área da conta. Excluir a conta também retira o seu consentimento.
        </p>
        <p>Para qualquer dúvida sobre os seus dados, fale com a equipe do Seed.</p>
      </Secao>

      <Secao Subtitulo={Subtitulo} titulo="Dado de saúde">
        <p>
          Os registros dizem respeito à sua saúde, que a Lei Geral de Proteção de Dados (LGPD, art.
          11) trata como dado sensível. Por isso o Seed só os trata com o seu consentimento
          específico e destacado, dado ao marcar a caixa do cadastro.
        </p>
      </Secao>
    </article>
  );
}
