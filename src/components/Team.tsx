import Secao from "./ui/Secao";
import FadeIn from "./ui/FadeIn";

const TAGS = [
  "Engenharia de Software",
  "Saúde Universitária",
  "Aplicativo Mobile",
  "Dados em Saúde",
];

export default function Team() {
  return (
    <Secao
      fundo="menta"
      centralizado
      rotulo="04 · Sobre o projeto"
      titulo="Trabalho de Conclusão de Curso"
      texto="O Seed nasce como projeto de TCC em Engenharia de Software, com o objetivo de criar uma solução tecnológica que auxilie instituições de ensino superior a promoverem saúde e bem-estar de forma estruturada e baseada em dados."
    >
      <FadeIn>
        <ul className="flex flex-wrap justify-center gap-3">
          {TAGS.map((tag) => (
            <li
              key={tag}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-menta-escuro ring-1 ring-tinta/10"
            >
              {tag}
            </li>
          ))}
        </ul>
      </FadeIn>
    </Secao>
  );
}
