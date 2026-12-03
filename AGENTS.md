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
- `src/pages/` — páginas (a landing é `LandingPage`).
- `src/components/` — componentes; os da landing ficam na raiz da pasta e em `ui/`; os estados
  reaproveitáveis (`EmConstrucao`…) em `estado/`.
- `src/lib/api/` — cliente HTTP único (`api`), erros (`ErroApi`, `ErroDeRede`) e tipos da API.
- `src/lib/sessao/destino.ts` — tela inicial de cada papel e validação do parâmetro `voltar`
  (só caminhos internos `/app/...`, contra redirecionamento aberto).
- `src/test/` — configuração dos testes (`setup.ts`) e o servidor MSW (`servidor.ts`).
- `src/index.css` — Tailwind v4 (`@import "tailwindcss"`) e o tema.

## Regras

- Componentes com export default.
- Vocabulário do domínio em português, como no glossário do Service (`CONTEXT.md`): estudante,
  funcionário, IES, formulário base, formulário personalizado, publicação, evento.
- A sessão vive no cookie `HttpOnly` `seed_cookie`: o front nunca lê nem guarda token. Toda
  chamada usa `credentials: "include"`.
- Testes ao lado do código, com o sufixo `.test.ts(x)`.
