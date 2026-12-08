# Ideário

## Visão do produto

Ideário é um quadro colaborativo para a equipe publicar ideias de produto em um só lugar.
As pessoas podem votar nas propostas para destacar as mais promissoras e ajudar a orientar as próximas decisões de produto.

## Stack

- React + Vite + TypeScript
- Tailwind CSS
- Supabase: Postgres e Auth, integrado pelo cliente `supabase-js`

## Estrutura atual

- `src/App.tsx` — rotas e estado de autenticação
- `src/components/` — formulário, cards e mensagens de estado
- `src/pages/` — telas de autenticação e do quadro
- `src/lib/ideas.ts` — consultas e ações sobre ideias e votos
- `src/lib/supabase.ts` — configuração e cliente Supabase
- `src/types/database.ts` — tipos do banco
- `supabase/migrations/` — migrations versionadas do banco
- `assets/` — capturas de tela e demonstração

## Regras de banco de dados

- Habilitar RLS em toda tabela.
- Definir políticas explícitas para cada tabela, cobrindo as operações necessárias.
- `public.idea_comments`: usuários autenticados podem ler e publicar comentários de 1 a 300 caracteres; apenas a pessoa autora pode editar ou apagar o próprio comentário.
- `public.ideas.category`: cada ideia tem uma categoria única, entre `Produto`, `Marketing` e `Interno`.
- Toda mudança de schema deve seguir a skill `nova-tabela` (`.agents/skills/nova-tabela/SKILL.md`).
- Fazer toda mudança de schema por meio de migration versionada em `supabase/migrations/`.
- Nunca incluir nem usar a chave `service_role` no frontend.

## Convenções

- Usar TypeScript estrito.
- Escrever componentes como componentes funcionais.
- Manter código, nomes de variáveis, funções, tipos e comentários em inglês.
- Escrever os textos da interface em português.

## Comandos

- `npm run dev` — iniciar o servidor de desenvolvimento.
- `npm run build` — gerar a build de produção.
- `npm run lint` — verificar o código com o linter.

## Ambiente de execução

- Execute `npm run dev`, `npm run build` e `npm run lint` no WSL usando zsh.
- Em automações, use zsh interativo/de login (`zsh -lic`) para carregar o PATH configurado pelo usuário. Exemplo: wsl.exe -d Ubuntu-22.04 -- zsh -lic 'cd /home/stehs/Development/ideario-product-lab && npm run build'.
- Se `npm` não for encontrado em PowerShell ou bash, tente o zsh do WSL antes de concluir que Node/npm não estão instalados.

## Como trabalhar

1. Planejar antes de implementar e apresentar um plano curto para a tarefa.
2. Antes de aplicar qualquer mudança no banco, mostrar o SQL proposto e aguardar a aprovação.
3. Ao final de cada tarefa, rodar `npm run build` e `npm run lint`.



