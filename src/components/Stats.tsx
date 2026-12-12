import FadeIn from "./ui/FadeIn";

const ITEMS = [
  {
    number: "73%",
    label: "dos estudantes relatam estresse acadêmico elevado",
    source: "OMS, 2023",
  },
  {
    number: "1 em 4",
    label: "universitários apresenta sintomas de ansiedade ou depressão",
    source: "SBPC, 2022",
  },
  { number: "60%", label: "são sedentários durante o período acadêmico", source: "IBGE, 2021" },
];

export default function Stats() {
  return (
    <section className="bg-white px-6 pt-8 pb-16">
      <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-3">
        {ITEMS.map((item, i) => (
          <FadeIn key={item.number} delay={i * 120}>
            <div className="h-full rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-tinta/10">
              <div className="mb-3 font-titulo text-5xl font-bold text-menta-escuro">
                {item.number}
              </div>
              <p className="mb-2 leading-relaxed text-tinta/80">{item.label}</p>
              <span className="text-sm text-tinta/60">{item.source}</span>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
