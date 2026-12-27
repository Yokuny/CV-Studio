@AGENTS.md

## Claude Code

Só o que é específico do Claude Code; as regras do projeto ficam em `AGENTS.md`.

- Skills em `.claude/skills/` são symlinks para `.agents/skills/`.
- O plan mode grava em `.specs/plans/` com nome automático: renomeie ao arquivar.
- O hook `SessionStart` injeta o resumo de `pnpm docs:context`, que não substitui a leitura dos `feature.md`.
- Use a ferramenta de perguntas (AskUserQuestion) nas perguntas da candidatura e no gate de conclusão, tudo numa rodada só.
- A memória automática é pessoal. O que outra sessão ou outro LLM precise saber vai para o repo.
