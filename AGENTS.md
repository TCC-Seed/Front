# Seed — Front

PWA de promoção da saúde para instituições de ensino superior (TCC de Engenharia de Software,
UnB). React 19, Vite 8, TypeScript, Tailwind CSS v4, pnpm.

## Como rodar

O servidor de desenvolvimento não sobe sozinho: rode `pnpm install` e `pnpm dev`
(`http://localhost:5173`). Para ter dados, suba o backend (`TCC-Seed/Service`) em
`http://localhost:8080`.

O navegador nunca chama a API direto: o front chama a própria origem no prefixo `/api-seed`, e um
proxy repassa sem o prefixo — o do Vite em desenvolvimento (`config/proxy-api.ts`, alvo
`SEED_API_URL` ou `http://localhost:8080`) e o rewrite do `vercel.json` em produção. Assim não há
CORS, e os cookies de sessão e de CSRF ficam na origem do front.

## Verificações (todas precisam passar antes de um PR)

```bash
pnpm format:check   # oxfmt
pnpm lint           # oxlint, avisos contam como erro
pnpm typecheck      # tsc --noEmit
pnpm test           # Vitest + Testing Library + MSW (jsdom)
pnpm build
```

## Estrutura

- `src/main.tsx` — ponto de entrada; importa `src/index.css` e monta `src/App.tsx`.
- `src/App.tsx` — componente raiz; monta o roteador (React Router).
- `src/rotas.tsx` — todas as rotas do app. Os endereços das abas vêm de `src/lib/navegacao/telas.ts`.
- `src/pages/` — páginas (a landing é `LandingPage`; o login, `EntrarPage`, em `/entrar`; Minha conta
  e o Sair, `ContaPage`, em `/app/conta`).
- `src/components/` — componentes; os da landing ficam na raiz da pasta e em `ui/`; a casca do app
  (`LayoutApp`, `Cabecalho`, `BarraInferior`) em `app/`; a sessão (`RotaProtegida`…) em `sessao/`;
  os estados reaproveitáveis (`Carregando`, `ErroComTentarDeNovo`, `Vazio`, `EmConstrucao`) em
  `estado/`.
- `src/lib/api/` — cliente HTTP único (`api`), erros (`ErroApi`, `ErroDeRede`) e tipos da API.
- `src/lib/sessao/destino.ts` — tela inicial de cada papel e validação do parâmetro `voltar`
  (só caminhos internos `/app/...`, contra redirecionamento aberto).
- `src/test/` — configuração dos testes (`setup.ts`) e o servidor MSW (`servidor.ts`).
- `src/lib/navegacao/telas.ts` — as abas de cada papel (rótulo, ícone, história que a tela traz).
- `src/lib/tema/` — cor da barra do navegador e razão de contraste (WCAG).
- `src/index.css` — Tailwind v4 (`@import "tailwindcss"`), as fontes locais e o tema (`@theme`):
  `menta`, `menta-escuro`, `tinta`, `humor-1..5`, `font-marca`, `font-titulo`, `font-texto`.

## Regras

- Componentes com export default.
- Vocabulário do domínio em português, como no glossário do Service (`CONTEXT.md`): estudante,
  funcionário, IES, formulário base, formulário personalizado, publicação, evento.
- A sessão vive no cookie `HttpOnly` `seed_cookie`: o front nunca lê nem guarda token. Toda
  chamada usa `credentials: "include"`.
- Testes ao lado do código, com o sufixo `.test.ts(x)`.
- Nunca texto branco sobre o menta: texto sobre o menta é `tinta`; texto verde sobre branco é
  `menta-escuro`. Um teste confere o contraste (≥ 4,5:1) a partir do `index.css`.
- A landing mantém o próprio visual (fundo escuro, Google Fonts); as telas do app usam o tema. A
  folha do Google Fonts é carregada pela própria `LandingPage`, e o fundo escuro do `body` vale só
  quando ela está na tela (`body:has([data-landing])`); o resto do app é branco e com fontes locais.
- PWA pelo `vite-plugin-pwa`, configurado em `config/pwa.ts` (manifest, atalhos e Workbox). Nenhuma
  resposta de `/api-seed` vai para o cache (LGPD). Nova versão por aviso (`AvisoNovaVersao`, no
  `App.tsx`); sem rede, faixa no topo (`AvisoSemConexao`, no `criarApp`). Não há `sw.js` nem
  `manifest.json` em `public/`: os dois são gerados no build.
