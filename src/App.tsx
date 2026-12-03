import { RouterProvider, createBrowserRouter } from "react-router";
import { rotas } from "./rotas";

const roteador = createBrowserRouter(rotas);

export default function App() {
  return <RouterProvider router={roteador} />;
}
