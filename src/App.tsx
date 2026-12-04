import AppMontado, { criarApp } from "./app/criarApp";
import AvisoNovaVersao from "./components/app/AvisoNovaVersao";

const app = criarApp();

export default function App() {
  return (
    <>
      <AppMontado {...app} />
      <AvisoNovaVersao />
    </>
  );
}
