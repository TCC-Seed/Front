<div align="center">

# TCC Seed — App

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
</div>

Interface web responsável pela coleta e visualização de dados sobre humor, hábitos e saúde geral de estudantes universitários, consumindo a API autenticada do serviço de back-end.

---

## Sobre o Projeto

O ambiente universitário contemporâneo tem apresentado um aumento significativo nos casos relacionados a problemas de saúde entre estudantes, incluindo questões de saúde mental, sedentarismo, estresse acadêmico e hábitos prejudiciais ao bem-estar. Esses fatores impactam diretamente o desempenho estudantil e evidenciam a necessidade de mecanismos eficazes de monitoramento e intervenção.

Esta aplicação é o **front-end** voltado à coleta e análise de dados sobre o humor, hábitos e saúde geral dentro de instituições de ensino superior (IES). A proposta busca auxiliar o direcionamento de políticas institucionais de promoção à saúde, além de oferecer aos estudantes meios de buscar ajuda dentro da IES.

Este projeto foi desenvolvido como **Trabalho de Conclusão de Curso (TCC)**.

---

## Funcionalidades

- Landing page do projeto
- Login com usuário e senha; cada papel (estudante e funcionário) cai na própria tela inicial
- Sessão no cookie `HttpOnly` definido pela API (o front não lê nem guarda o token): continua
  logado ao recarregar; sessão expirada volta ao login e depois à tela onde a pessoa estava
- Telas protegidas por papel, com o cabeçalho e a barra inferior do protótipo
- Minha conta com "Sair", que encerra a sessão também no servidor
- PWA instalável no celular (Android e iOS), que abre sem internet e avisa quando há versão nova
  (service worker gerado pelo `vite-plugin-pwa`; respostas da API nunca ficam em cache)
- As telas de cada história (registro diário, formulários, feed, eventos…) aparecem como "em
  construção" até a história correspondente ser feita

---

## Tecnologias Utilizadas

| Camada           | Tecnologia                         |
| ---------------- | ---------------------------------- |
| Linguagem        | TypeScript                         |
| Biblioteca de UI | React 19                           |
| Build Tool       | Vite 8                             |
| Estilização      | Tailwind CSS v4                    |
| Testes           | Vitest, Testing Library e MSW      |
| Qualidade        | oxlint (lint) e oxfmt (formatação) |
| Pacotes          | pnpm                               |
| Containerização  | Docker + Docker Compose            |

---

## Como Executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 24 e [pnpm](https://pnpm.io/) (`corepack enable`)
- O back-end ([TCC-Seed/Service](https://github.com/TCC-Seed/Service)) rodando em
  `http://localhost:8080`, para as telas que usam dados

### Desenvolvimento

```bash
pnpm install
pnpm dev
```

A aplicação abre em http://localhost:5173. As chamadas à API passam pela própria origem, no
prefixo `/api-seed`, e o Vite repassa para `http://localhost:8080` (ou para `SEED_API_URL`). Em
produção, o `vercel.json` faz o mesmo para a API publicada.

### Verificações

Rodam também a cada pull request:

```bash
pnpm format:check   # formatação (oxfmt)
pnpm lint           # lint (oxlint)
pnpm typecheck      # tipos (tsc)
pnpm test           # testes (Vitest)
pnpm build          # build de produção
```

### Com Docker Compose

Copie o arquivo de exemplo de variáveis de ambiente e ajuste os valores:

```bash
cp .example.env .env
```

Suba front-end, back-end e banco:

```bash
make run        # ou: docker compose up --build
```

O banco do Compose sobe vazio, sem as tabelas do back-end. Para dados, use os scripts de banco do
repositório Service.

```bash
make up        # sobe os containers
make down      # para e remove os containers (mantém dados do banco)
make restart   # reinicia os containers
make clean     # remove containers e volumes (reseta o banco de dados)
```

### Acessando a aplicação

| Recurso        | URL                   |
| -------------- | --------------------- |
| Front-end      | http://localhost:5173 |
| API (back-end) | http://localhost:8080 |

---

<div align="center">
Feito com <3 na <strong>Universidade de Brasília</strong>
</div>
