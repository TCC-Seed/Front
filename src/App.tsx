import AppMontado, { criarApp } from "./app/criarApp";

const app = criarApp();

export default function App() {
  return <AppMontado {...app} />;
}
