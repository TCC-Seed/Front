<div align="center">

# TCC Seed — App

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
</div>

Interface web responsável pela coleta e visualização de dados sobre humor, hábitos e saúde geral de estudantes universitários, consumindo a API autenticada via **JWT**.

---

## Sobre o Projeto

O ambiente universitário contemporâneo tem apresentado um aumento significativo nos casos relacionados a problemas de saúde entre estudantes, incluindo questões de saúde mental, sedentarismo, estresse acadêmico e hábitos prejudiciais ao bem-estar. Esses fatores impactam diretamente o desempenho estudantil e evidenciam a necessidade de mecanismos eficazes de monitoramento e intervenção.

Esta aplicação é o **front-end** voltado à coleta e análise de dados sobre o humor, hábitos e saúde geral dentro de instituições de ensino superior (IES). A proposta busca auxiliar o direcionamento de políticas institucionais de promoção à saúde, além de oferecer aos estudantes meios de buscar ajuda dentro da IES.

Este projeto foi desenvolvido como **Trabalho de Conclusão de Curso (TCC)**.

---

## Funcionalidades

- Autenticação de usuários com armazenamento de token **JWT**
- Consumo dos endpoints da API do serviço de back-end
- Interface estilizada com **Tailwind CSS**
- Ambiente de desenvolvimento totalmente containerizado com **Docker Compose**, incluindo hot reload
- Orquestração local junto com o serviço de back-end e o banco de dados **PostgreSQL**

---

## Tecnologias Utilizadas

| Camada          | Tecnologia          |
| ---------------- | -------------------- |
| Linguagem         | TypeScript            |
| Biblioteca de UI  | React 19              |
| Build Tool        | Vite                  |
| Estilização       | Tailwind CSS          |
| Formatação        | oxfmt                 |
| Containerização   | Docker + Docker Compose |

---

## Como Executar

### Pré-requisitos

- [Docker](https://www.docker.com/) e Docker Compose
- Make *(opcional, mas recomendado)*

### Configuração

Copie o arquivo de exemplo de variáveis de ambiente e ajuste os valores conforme necessário:

```bash
cp .env.example .env
```

O `.env` deve conter a URL do serviço de back-end, o token de segurança usado internamente e a chave de armazenamento do JWT no navegador:

```env
POSTGRES_DB=mydatabase
POSTGRES_USER=myuser
POSTGRES_PASSWORD=secret

SERVICE_URL=http://localhost:8080
JWT_SECRET=troque-por-uma-chave-secreta-longa-e-aleatoria-aqui
JWT_EXPIRATION=3600000

JWT_STORAGE_KEY=tcc_seed_token
```

### Executando com Docker Compose

Subindo tudo (front-end, back-end e banco de dados) em primeiro plano, com build:

```bash
make run
```

Ou, sem o Makefile:

```bash
docker compose up --build
```

### Outros comandos disponíveis (Makefile)

```bash
make up        # sobe os containers
make down      # para e remove os containers (mantém dados do banco)
make restart   # reinicia os containers
make clean     # remove containers e volumes (reseta o banco de dados)
```

### Acessando a aplicação

| Recurso     | URL                          |
| ------------ | ----------------------------- |
| Front-end     | http://localhost:5173        |
| API (back-end) | http://localhost:8080       |

---

<div align="center">
Feito com <3 na <strong>Universidade de Brasília</strong>
</div>