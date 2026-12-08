---
name: review-commit
description: Revise alterações do Git antes de um commit, avalie atualizações necessárias em README.md e AGENTS.md, e sugira arquivos, mensagem Conventional Commit e comando manual. Não faça commit ou push sem autorização explícita.
metadata:
  short-description: Revisão antes do commit
---

# Review Commit

Use esta skill quando a pessoa pedir para revisar alterações locais, preparar um commit ou decidir quais arquivos incluir.

## Fluxo

1. Consulte `git status --short`, as diferenças staged e unstaged, e os arquivos não rastreados. Leia o diff completo e o conteúdo de cada arquivo alterado, inclusive arquivos novos. Separe mudanças desta tarefa de alterações preexistentes e não descarte nem reescreva trabalho alheio.
2. Revise se as mudanças são coerentes com o pedido, identifique problemas evidentes e liste arquivos por grupo lógico de commit. Inclua apenas arquivos relacionados ao grupo; não use `git add .` nem `git add -A` como recomendação.
3. Compare as mudanças com `README.md` e `AGENTS.md`. Atualize cada documento de forma pontual quando a funcionalidade, instrução, estrutura ou comando documentado ficar desatualizado por causa das mudanças. Se não houver desatualização, diga que não é necessário atualizar e explique brevemente. Preserve conteúdo fora do escopo.
4. Depois de qualquer edição documental, revise novamente esses diffs e inclua os documentos no grupo de arquivos correspondente.
5. Examine o histórico recente de mensagens de commit para reconhecer o padrão do repositório. Recomende uma única mensagem curta por grupo de commit, usando o padrão Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:` e, quando útil, um escopo). Use texto claro, normalmente em inglês para acompanhar o histórico deste projeto. Não use emoji; a única exceção permitida é um commit inicial verdadeiro, quando ainda não há commits.
6. Para cada grupo, apresente os caminhos exatos dos arquivos a adicionar e um comando manual copiável com `git add -- <caminhos> && git commit -m "<mensagem>"`. Cite arquivos individualmente ou diretórios específicos somente quando todos os seus arquivos pertencerem ao mesmo grupo. Se não houver alterações apropriadas para commit, não invente arquivos ou comando.
7. Rode `npm run build` e `npm run lint` no WSL com `zsh -lic` ao concluir uma tarefa neste projeto, conforme o `AGENTS.md`; relate avisos e falhas.

## Formato da mensagem de commit

Use este template para cada commit sugerido:

```text
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

O body e os footers são opcionais. Mantenha a descrição concisa, siga o tipo e o escopo adequados à mudança e aplique a regra de emoji: sem emoji, exceto se for um commit inicial verdadeiro.

## Limites de autorização

- Esta revisão não autoriza `git add`, `git commit` ou `git push`. Por padrão, apenas apresente os comandos para a pessoa copiar e executar no terminal.
- Nunca faça commit nem push sem autorização explícita da pessoa para aquela ação. Um pedido de revisão, sugestão de mensagem ou comando manual não é autorização para executar o comando.
- Não inclua segredos, arquivos de ambiente ou artefatos gerados no comando recomendado, a menos que a pessoa os peça explicitamente e sejam apropriados para versionamento.
- Não faça push como parte de um commit. Push requer autorização explícita separada.



