# Ideário — quadro colaborativo de ideias de produto

O Ideário é um espaço colaborativo para equipes compartilharem propostas de produto, apoiar as ideias mais promissoras com votos e ajudar a orientar prioridades. A aplicação foi construída com React, TypeScript, Vite, Tailwind CSS e Supabase.

[![License: MIT](https://img.shields.io/badge/License-MIT-brightgreen.svg)](LICENSE)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)

## Índice

- [Funcionalidades do projeto](#funcionalidades-do-projeto)
- [Demonstração](#demonstração)
- [Capturas de tela](#capturas-de-tela)
  - [Login](#login)
  - [Quadro principal](#quadro-principal)
- [Testes de software](#testes-de-software)
- [Tecnologias e linguagens](#tecnologias-e-linguagens)
  - [Bibliotecas e frameworks](#bibliotecas-e-frameworks)
  - [Estrutura do projeto](#estrutura-do-projeto)
- [Pré-requisitos e instalação](#pré-requisitos-e-instalação)
- [Instruções de uso](#instruções-de-uso)
- [Documentação](#documentação)
- [Contribuição](#contribuição)
- [Licença](#licença)

## Funcionalidades do projeto

- Cadastro e login com e-mail e senha pelo Supabase Auth.
- Publicação de ideias com título de até 80 caracteres e descrição de até 500 caracteres.
- Ordenação das ideias por número de votos, com as mais recentes primeiro em caso de empate.
- Votação e remoção do próprio voto, inclusive na própria ideia, com no máximo um voto por pessoa em cada ideia.
- Exibição do autor e das pessoas que votaram em cada ideia.
- Edição e exclusão das próprias ideias.

## Demonstração

Assista à demonstração de publicação e votação: [Publicando ideia (MP4)](assets/Publicando%20ideia.mp4).

## Capturas de tela

### Login

![Tela de login do Ideário](assets/Login.png)

### Quadro principal

![Tela principal do Ideário](assets/Home.png)

## Testes de software

O repositório não inclui uma suíte de testes automatizados nem logs de execução. As capturas acima documentam a interface e não representam resultados de testes. Há dois comandos de verificação disponíveis:

- `npm run build` — valida os tipos TypeScript e gera a build de produção.
- `npm run lint` — verifica o código com o ESLint.

## Tecnologias e linguagens

- TypeScript e JavaScript.
- HTML e CSS.
- Node.js e npm.
- Supabase: Postgres e autenticação.

### Bibliotecas e frameworks

- React e React DOM.
- Vite.
- Tailwind CSS.
- React Router.
- `@supabase/supabase-js`.
- ESLint.

### Estrutura do projeto

```text
assets/
├── Home.png            # Captura da tela principal
└── Login.png           # Captura da tela de login
src/
├── components/          # Formulários, cards e componentes reutilizáveis
├── pages/               # Telas de autenticação e do quadro
├── lib/
│   ├── ideas.ts         # Consultas e ações sobre ideias e votos
│   └── supabase.ts      # Cliente Supabase
└── types/
    └── database.ts      # Tipos do banco
supabase/
└── migrations/          # Histórico versionado do schema
```

## Pré-requisitos e instalação

Você precisa de Node.js (versão 20.19+ ou 22.12+), npm e de um projeto Supabase configurado com as migrations deste repositório aplicadas.

1. Clone o repositório, substituindo os exemplos pelo endereço e nome reais:

   ```bash
   git clone https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
   cd SEU-REPOSITORIO
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Copie `.env.example` para `.env.local` e preencha a URL do seu projeto Supabase e a chave publicável. O cliente usa estas variáveis:

   | Variável | Descrição |
   | --- | --- |
   | `VITE_SUPABASE_URL` | URL do projeto Supabase. |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave publicável do projeto Supabase. |

   Os valores das variáveis `VITE_*` ficam disponíveis no frontend. Use somente a chave publicável; nunca coloque uma chave `service_role` neste projeto. Não versione `.env.local`; ele está listado no `.gitignore`.

## Instruções de uso

1. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

2. Abra no navegador o endereço local exibido pelo Vite no terminal.

3. Use as rotas da aplicação:

   - `/cadastro` para criar uma conta com nome para exibição, e-mail e senha.
   - `/login` para entrar com uma conta existente.
   - `/ideias`, após entrar, para publicar ideias, votar e gerenciar suas próprias propostas.

Comandos adicionais:

```bash
npm run build  # valida os tipos e gera a build de produção
npm run lint   # executa o ESLint
```

## Documentação

- [React](https://react.dev/learn)
- [Vite](https://vite.dev/guide/)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs/installation/using-vite)
- [React Router](https://reactrouter.com/)
- [Supabase — autenticação com React](https://supabase.com/docs/guides/auth/quickstarts/react)
- [Supabase — documentação](https://supabase.com/docs)

## Contribuição

Antes de alterar o projeto, consulte o `AGENTS.md`. Mantenha o código e os identificadores em inglês, os textos da interface em português e rode `npm run build` e `npm run lint` ao concluir uma tarefa.

## Licença

Este projeto está licenciado sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE) para ver o texto completo.



