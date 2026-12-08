import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { formatarDiaEMes } from "@/lib/datas/brasilia";
import { pontosIsolados, resumoDoGrafico, trechosDaLinha } from "@/lib/painel/grafico";
import { formatarMedia, nomeDaMedia, type PontoDaEvolucao } from "@/lib/painel/resumo";

type Props = {
  pontos: readonly PontoDaEvolucao[];
};

const LARGURA = 320;
const ALTURA = 168;
const MARGEM = { esquerda: 22, direita: 10, topo: 10, base: 22 };
const NOTAS_DO_EIXO = [1, 2, 3, 4, 5] as const;
const COR_DA_LINHA = "#2f7a5c";
const COR_DA_GRADE = "#1a1a1a1f";
const COR_DO_TEXTO = "#1a1a1a";

function posicaoX(indice: number, total: number): number {
  const largura = LARGURA - MARGEM.esquerda - MARGEM.direita;
  if (total <= 1) return MARGEM.esquerda + largura / 2;
  return MARGEM.esquerda + (indice * largura) / (total - 1);
}

function posicaoY(media: number): number {
  const altura = ALTURA - MARGEM.topo - MARGEM.base;
  return MARGEM.topo + ((5 - media) / 4) * altura;
}

function descreverDia({ data, media, registros }: PontoDaEvolucao): string {
  if (media === null) return `${formatarDiaEMes(data)} · sem registro`;
  const quantos = registros === 1 ? "1 registro" : `${registros} registros`;
  return `${formatarDiaEMes(data)} · ${formatarMedia(media)} · ${nomeDaMedia(media)} · ${quantos}`;
}

export default function GraficoDaEvolucao({ pontos }: Props) {
  const idDoTitulo = useId();
  const [escolhido, setEscolhido] = useState<number | null>(null);
  const total = pontos.length;
  const ultimoComMedia = pontos.findLastIndex(({ media }) => media !== null);
  const marcados = new Set([...pontosIsolados(pontos), ultimoComMedia]);
  const pontoEscolhido = escolhido === null ? undefined : pontos[escolhido];

  function caminho(trecho: readonly number[]): string {
    return trecho
      .map((indice, ordem) => {
        const media = pontos[indice]?.media ?? 0;
        return `${ordem === 0 ? "M" : "L"}${posicaoX(indice, total)},${posicaoY(media)}`;
      })
      .join(" ");
  }

  function escolherPeloPonteiro(evento: PointerEvent<HTMLDivElement>) {
    const caixa = evento.currentTarget.getBoundingClientRect();
    if (caixa.width === 0 || total === 0) return;
    const escala = caixa.width / LARGURA;
    const x = (evento.clientX - caixa.left) / escala;
    const largura = LARGURA - MARGEM.esquerda - MARGEM.direita;
    const indice = Math.round(((x - MARGEM.esquerda) / largura) * (total - 1));
    setEscolhido(Math.min(Math.max(indice, 0), total - 1));
  }

  function aoSairDoPonteiro(evento: PointerEvent<HTMLDivElement>) {
    if (evento.pointerType === "mouse") setEscolhido(null);
  }

  function aoTeclar(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === "Escape") setEscolhido(null);
  }

  const primeiro = pontos[0];
  const ultimo = pontos.at(-1);
  const diasComMedia = pontos.filter(({ media }) => media !== null);

  return (
    <section aria-labelledby={idDoTitulo} className="flex flex-col gap-2">
      <h2 id={idDoTitulo} className="font-titulo text-xl font-bold">
        Bem-estar geral por dia
      </h2>
      <output aria-live="polite" className="min-h-6 text-sm">
        {pontoEscolhido ? descreverDia(pontoEscolhido) : "Toque no gráfico para ver cada dia."}
      </output>
      <div
        onPointerDown={escolherPeloPonteiro}
        onPointerMove={escolherPeloPonteiro}
        onPointerLeave={aoSairDoPonteiro}
        className="relative touch-pan-y rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-menta-escuro"
      >
        <svg
          role="img"
          aria-label={resumoDoGrafico(pontos)}
          viewBox={`0 0 ${LARGURA} ${ALTURA}`}
          className="h-auto w-full"
        >
          {NOTAS_DO_EIXO.map((nota) => (
            <g key={nota}>
              <line
                x1={MARGEM.esquerda}
                x2={LARGURA - MARGEM.direita}
                y1={posicaoY(nota)}
                y2={posicaoY(nota)}
                stroke={COR_DA_GRADE}
                strokeWidth={1}
              />
              <text
                x={MARGEM.esquerda - 8}
                y={posicaoY(nota)}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize={10}
                fill={COR_DO_TEXTO}
              >
                {nota}
              </text>
            </g>
          ))}
          {primeiro && (
            <text
              x={MARGEM.esquerda}
              y={ALTURA - 6}
              fontSize={10}
              fill={COR_DO_TEXTO}
              textAnchor="start"
            >
              {formatarDiaEMes(primeiro.data)}
            </text>
          )}
          {ultimo && (
            <text
              x={LARGURA - MARGEM.direita}
              y={ALTURA - 6}
              fontSize={10}
              fill={COR_DO_TEXTO}
              textAnchor="end"
            >
              {formatarDiaEMes(ultimo.data)}
            </text>
          )}
          {trechosDaLinha(pontos).map((trecho) => (
            <path
              key={trecho[0]}
              d={caminho(trecho)}
              fill="none"
              stroke={COR_DA_LINHA}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {[...marcados].map((indice) => {
            const media = pontos[indice]?.media;
            if (media === null || media === undefined) return null;
            return (
              <circle
                key={indice}
                cx={posicaoX(indice, total)}
                cy={posicaoY(media)}
                r={4}
                fill={COR_DA_LINHA}
                stroke="#ffffff"
                strokeWidth={2}
              />
            );
          })}
          {escolhido !== null && pontoEscolhido && (
            <g>
              <line
                x1={posicaoX(escolhido, total)}
                x2={posicaoX(escolhido, total)}
                y1={MARGEM.topo}
                y2={ALTURA - MARGEM.base}
                stroke={COR_DO_TEXTO}
                strokeOpacity={0.4}
                strokeWidth={1}
              />
              {pontoEscolhido.media !== null && (
                <circle
                  cx={posicaoX(escolhido, total)}
                  cy={posicaoY(pontoEscolhido.media)}
                  r={5}
                  fill={COR_DA_LINHA}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              )}
            </g>
          )}
        </svg>
        <input
          type="range"
          min={0}
          max={Math.max(total - 1, 0)}
          step={1}
          value={escolhido ?? Math.max(total - 1, 0)}
          aria-label="Escolha um dia do gráfico do bem-estar geral"
          aria-valuetext={descreverDia(
            pontos[escolhido ?? total - 1] ?? { data: "", media: null, registros: 0 },
          )}
          onChange={(evento) => setEscolhido(Number(evento.target.value))}
          onKeyDown={aoTeclar}
          className="sr-only"
        />
      </div>
      <details className="text-sm">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">
          Ver os dados por dia
        </summary>
        <table className="w-full text-left">
          <thead>
            <tr>
              <th scope="col" className="py-1">
                Dia
              </th>
              <th scope="col" className="py-1">
                Média
              </th>
              <th scope="col" className="py-1">
                Registros
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {diasComMedia.map(({ data, media, registros }) => (
              <tr key={data} className="border-t border-tinta/10">
                <td className="py-1">{formatarDiaEMes(data)}</td>
                <td className="py-1">{media === null ? "—" : formatarMedia(media)}</td>
                <td className="py-1">{registros}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
