# Seed — Front

PWA de promoção da saúde para instituições de ensino superior (TCC de Engenharia de Software,
UnB). React 19, Vite 8, TypeScript, Tailwind CSS v4, pnpm.

## Como rodar

O servidor de desenvolvimento não sobe sozinho: rode `pnpm install` e `pnpm dev`
(`http://localhost:5173`). Para ter dados, suba o backend (`TCC-Seed/Service`) em
`http://localhost:8080`.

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
- `src/App.tsx` — componente raiz.
- `src/pages/` — páginas (a landing é `LandingPage`).
- `src/components/` — componentes; os da landing ficam na raiz da pasta e em `ui/`.
- `src/test/` — configuração dos testes (`setup.ts`) e o servidor MSW (`servidor.ts`).
- `src/index.css` — Tailwind v4 (`@import "tailwindcss"`) e o tema.

## Regras

- Componentes com export default.
- Vocabulário do domínio em português, como no glossário do Service (`CONTEXT.md`): estudante,
  funcionário, IES, formulário base, formulário personalizado, publicação, evento.
- A sessão vive no cookie `HttpOnly` `seed_cookie`: o front nunca lê nem guarda token. Toda
  chamada usa `credentials: "include"`.
- Testes ao lado do código, com o sufixo `.test.ts(x)`.
