import type { TipoUsuario } from "@/lib/api/tipos";

const TELA_INICIAL: Readonly<Record<TipoUsuario, string>> = {
  ESTUDANTE: "/app/estudante/registro",
  FUNCIONARIO: "/app/funcionario/painel",
};

const ORIGEM_DE_REFERENCIA = "https://seed.invalid";

export function telaInicial(tipo: TipoUsuario): string {
  return TELA_INICIAL[tipo];
}

export function destinoSeguro(voltar: string | null | undefined): string | null {
  if (!voltar || !voltar.startsWith("/") || voltar.startsWith("//") || /[\\\s]/.test(voltar)) {
    return null;
  }

  const { pathname, search, hash } = new URL(voltar, ORIGEM_DE_REFERENCIA);
  if (pathname !== "/app" && !pathname.startsWith("/app/")) return null;
  return pathname + search + hash;
}
