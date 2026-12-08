---
name: nova-tabela
description: Crie ou altere tabelas e schemas do Supabase no projeto Ideário, usando migrations versionadas, RLS e aprovação explícita antes de aplicar mudanças no banco.
metadata:
  short-description: Alterações seguras no schema Supabase do Ideário
---

# Nova tabela

Use esta skill sempre que a pessoa pedir uma tabela nova ou qualquer mudança de schema no banco Supabase do Ideário.

## Fluxo obrigatório

1. Leia o `AGENTS.md` e todas as migrations relevantes em `supabase/migrations/`. Confira o schema atual pelo plugin Supabase quando a alteração depender do estado remoto; não presuma que migrations locais já foram aplicadas.
2. Defina a mudança mínima que atende ao pedido. Prepare uma migration em `supabase/migrations/` com nome `AAAAMMDDHHMMSS_descricao.sql`, usando timestamp válido e descrição em snake_case. Siga as convenções observadas nas migrations e inclua grants/revokes, constraints, índices, funções, triggers e views necessários à alteração.
3. Habilite RLS em toda tabela nova. Defina políticas explícitas para SELECT, INSERT, UPDATE e DELETE conforme os requisitos da funcionalidade e os papéis do projeto. Garanta que operações não autorizadas não tenham grants nem políticas permissivas. Preserve RLS e políticas existentes em tabelas alteradas. Nunca use uma política ampla apenas para facilitar a implementação.
4. Antes de executar qualquer DDL no banco, apresente o nome e o SQL integral da migration e aguarde aprovação explícita da pessoa nesta conversa. Não aplique a migration nem use ferramentas de escrita do plugin Supabase antes dessa aprovação. A aprovação vale somente para o SQL apresentado; mudanças necessárias depois exigem apresentar o SQL atualizado e obter nova aprovação.
5. Após a aprovação, aplique a migration pelo plugin Supabase apropriado para DDL. Rode os advisors de segurança do projeto. Corrija os alertas relacionados à mudança; se uma correção exigir novo DDL, mostre a migration revisada e aguarde nova aprovação antes de aplicá-la. Informe alertas que não puderem ser corrigidos e por quê.
6. Regere `src/types/database.ts` a partir do schema atualizado usando o fluxo/CLI Supabase já configurado no repositório. Não edite os tipos manualmente se a geração estiver disponível. Nunca exponha segredos; a chave `service_role` não pode ser incluída ou usada no frontend.
7. Atualize somente a seção de banco de dados do `AGENTS.md` para refletir as regras ou objetos novos que devam ser mantidos como contexto do projeto. Preserve o restante do arquivo.
8. Ao terminar, informe a migration aplicada, o resultado dos advisors, a atualização dos tipos e do `AGENTS.md`, e qualquer bloqueio restante.

## Restrições

- Nunca aplique mudança de schema sem aprovação explícita do SQL correspondente.
- Nunca desabilite RLS em tabelas.
- Nunca inclua nem use a chave `service_role` no frontend.
- Faça mudanças de schema apenas por migrations versionadas em `supabase/migrations/`; use o plugin Supabase para aplicar a migration aprovada.
- Não considere uma alteração concluída se a migration local e o estado remoto ficarem inconsistentes; comunique qualquer falha de aplicação e não tente contorná-la com SQL avulso.
