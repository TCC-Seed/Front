import { CAMINHO_DA_ESTATISTICA, CAMINHO_DO_REGISTRO } from "@/lib/historico/caminhos";
import { MINIMO_DE_ESTUDANTES } from "@/lib/painel/resumo";
import { NOTAS } from "@/lib/registro/notas";
import { DESCRICOES, SECOES } from "@/lib/registro/secoes";
import { normalizar } from "@/lib/texto/normalizar";

export type ItemDaResposta = { titulo: string; texto: string };
export type LinkDaResposta = { texto: string; para: string };

export type Pergunta = {
  pergunta: string;
  paragrafos: readonly string[];
  lista?: readonly ItemDaResposta[];
  links?: readonly LinkDaResposta[];
};

const CAMINHO_DA_CONTA = "/app/conta";

const IR_AO_REGISTRO: LinkDaResposta = { texto: "Ir ao Registro", para: CAMINHO_DO_REGISTRO };
const IR_A_ESTATISTICA: LinkDaResposta = {
  texto: "Ir à Estatística",
  para: CAMINHO_DA_ESTATISTICA,
};

export const PERGUNTAS: readonly Pergunta[] = [
  {
    pergunta: "O que é o Seed?",
    paragrafos: [
      "O Seed é um app de promoção da saúde para estudantes do ensino superior.",
      "Você registra como está a cada dia e acompanha a sua evolução. A sua IES vê só médias de grupo, sem o seu nome, para planejar ações de cuidado com os estudantes.",
    ],
  },
  {
    pergunta: "Como funciona o registro diário?",
    paragrafos: [
      "Uma vez por dia, você dá uma nota de 1 a 5 para cada seção, tocando nas carinhas.",
      "Só o Bem-estar geral é obrigatório. As outras seções você pode pular. Se quiser, escreva uma anotação.",
    ],
    lista: NOTAS.map(({ valor, nome }) => ({ titulo: String(valor), texto: nome })),
    links: [IR_AO_REGISTRO],
  },
  {
    pergunta: "O que cada seção avalia?",
    paragrafos: ["São 15 seções. Toque no i de cada uma, no Registro, para ver este mesmo texto."],
    lista: SECOES.map(({ campo, rotulo }) => ({ titulo: rotulo, texto: DESCRICOES[campo] })),
  },
  {
    pergunta: "Quem vê os meus registros?",
    paragrafos: [
      "Você vê tudo o que registrou.",
      `Os funcionários da sua IES veem as médias de cada seção, e só quando ${MINIMO_DE_ESTUDANTES} ou mais estudantes registraram no período. Eles não veem o seu nome, e-mail nem matrícula.`,
      "As anotações chegam a eles como você escreveu, sem o seu nome: evite colocar nelas algo que identifique você.",
      "Ninguém de outra IES vê os seus dados.",
    ],
    links: [{ texto: "Ler o aviso de privacidade", para: "/privacidade" }],
  },
  {
    pergunta: "E se eu estiver sem internet?",
    paragrafos: [
      "O registro fica guardado no seu celular e é enviado sozinho quando a internet voltar.",
      "Enquanto isso, ele aparece em Meus registros como aguardando envio.",
    ],
  },
  {
    pergunta: "Como acompanho a minha evolução?",
    paragrafos: [
      "Na aba Estatística, escolha o período (7, 30 ou 100 dias): no topo aparece a média de cada seção, de 1 a 5. Escolha uma seção para ver o gráfico e quantos dias você ficou em cada carinha.",
      "Logo abaixo, em Meus registros, estão todos os dias que você registrou.",
    ],
    links: [IR_A_ESTATISTICA],
  },
  {
    pergunta: "Posso apagar um registro ou a minha conta?",
    paragrafos: [
      "Um registro não se apaga sozinho: os dias registrados formam o seu histórico. No dia de hoje, dá para mudar o registro quantas vezes quiser.",
      "Para apagar a conta, toque na bolinha com a sua inicial, no topo à direita, e escolha Excluir conta. Apagamos o cadastro, os registros, as anotações e as respostas.",
    ],
    links: [{ texto: "Ir a Minha conta", para: CAMINHO_DA_CONTA }],
  },
];

export function textoDaPergunta({ pergunta, paragrafos, lista = [] }: Pergunta): string {
  const itens = lista.map(({ titulo, texto }) => `${titulo} ${texto}`);
  return [pergunta, ...paragrafos, ...itens].join(" ");
}

export function filtrarPerguntas(perguntas: readonly Pergunta[], busca: string): Pergunta[] {
  const procurado = normalizar(busca);
  if (procurado === "") return [...perguntas];
  return perguntas.filter((pergunta) => normalizar(textoDaPergunta(pergunta)).includes(procurado));
}
