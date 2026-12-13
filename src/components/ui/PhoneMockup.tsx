import {
  Annoyed,
  CalendarDays,
  ChartLine,
  ClipboardList,
  Frown,
  House,
  Laugh,
  Leaf,
  Meh,
  Smile,
} from "lucide-react";

const CARINHAS = [
  { Icone: Frown, cor: "bg-humor-5" },
  { Icone: Annoyed, cor: "bg-humor-4" },
  { Icone: Meh, cor: "bg-humor-3" },
  { Icone: Smile, cor: "bg-humor-2" },
  { Icone: Laugh, cor: "bg-humor-1" },
];

const SECOES = [
  { nome: "Sono", nota: "bg-humor-2" },
  { nome: "Alimentação", nota: "bg-humor-1" },
  { nome: "Atividade física", nota: "bg-humor-3" },
];

const ABAS = [ChartLine, ClipboardList, Leaf, CalendarDays, House];

export default function PhoneMockup() {
  return (
    <figure
      aria-label="Prévia da tela de registro do Seed"
      className="mx-auto w-64 overflow-hidden rounded-[2.5rem] border-8 border-tinta bg-white shadow-2xl"
    >
      <div aria-hidden>
        <div className="bg-menta px-4 pt-3 text-center">
          <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-tinta/80" />
          <p className="font-marca text-xl text-tinta">Seed</p>
        </div>
        <svg
          viewBox="0 0 400 40"
          preserveAspectRatio="none"
          className="block h-5 w-full text-menta"
        >
          <path d="M0 0H400V14Q220 56 0 10Z" fill="currentColor" />
        </svg>
        <div className="space-y-3 px-4 pb-3">
          <p className="font-titulo text-base font-bold text-tinta">Como você está hoje?</p>
          <div className="flex justify-between">
            {CARINHAS.map(({ Icone, cor }, i) => (
              <span
                key={cor}
                className={`grid size-8 place-items-center rounded-full ${cor} ${i === 3 ? "ring-2 ring-tinta ring-offset-2" : "opacity-60"}`}
              >
                <Icone className="size-5 text-tinta" strokeWidth={2} />
              </span>
            ))}
          </div>
          <ul className="space-y-2">
            {SECOES.map((s) => (
              <li
                key={s.nome}
                className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 text-sm text-tinta shadow-sm ring-1 ring-tinta/10"
              >
                {s.nome}
                <span className={`size-4 rounded-full ${s.nota}`} />
              </li>
            ))}
          </ul>
          <p className="rounded-2xl bg-menta/20 px-3 py-2 text-xs leading-relaxed text-tinta">
            Faça uma pausa de 5 min entre estudos para respirar.
          </p>
        </div>
        <div className="flex justify-around border-t border-tinta/10 py-2.5 text-tinta">
          {ABAS.map((Icone, i) => (
            <Icone
              key={i}
              className={`size-5 ${i === 2 ? "text-menta-escuro" : "text-tinta/60"}`}
            />
          ))}
        </div>
      </div>
    </figure>
  );
}
