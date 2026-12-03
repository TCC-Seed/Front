import { Link } from "react-router";

export default function NaoEncontradaPage() {
  return (
    <main className="min-h-dvh bg-white p-6 text-neutral-900">
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="mt-2">Este endereço não existe no Seed.</p>
      <Link to="/app" className="mt-4 inline-block underline">
        Ir para o app
      </Link>
    </main>
  );
}
