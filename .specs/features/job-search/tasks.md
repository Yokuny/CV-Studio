# Busca e avaliação de vagas — Tasks

**Design**: `.specs/features/job-search/design.md`
**Status**: In Progress

Um commit por task na branch `feat/job-search` (aceito pelo usuário em 2026-12-01); push e PR só no
gate final do `AGENTS.md`.

## Gate Check Commands

- Código: `pnpm run check` e `pnpm vitest run tests/posting-guard.test.ts tests/cli.test.ts`
- Final: `pnpm run check`, `pnpm test`, `pnpm docs:check`

## Execution Plan

### Phase 1: Código

- **T1 — Guard de integridade** (`BUS-01..06`): `apps/api/src/posting-guard.ts` + `tests/posting-guard.test.ts`
  com os casos do upstream. Gate: vitest do arquivo + `pnpm run check`.
  Commit: `feat(job-search): adiciona checagem de integridade da vaga`.
- **T2 — CLI `job check` e `job show`** (`BUS-01..05`, D2): `apps/api/scripts/cv.ts`, `tests/cli.test.ts`.
  Gate: vitest do CLI + `pnpm run check`. Commit: `feat(job-search): adiciona pnpm cv job check e show`.
- **T3 — Pastas pessoais** (D1): `.gitignore`. Gate: `git check-ignore content/perfil.md content/busca/x.md`
  e `content/cv/.gitkeep` continua versionado. Commit: `chore(job-search): ignora as pastas pessoais de content`.

### Phase 2: Skill

- **T4 — Avaliação e busca** (`BUS-07..15`): `references/evaluation.md`, `references/search.md`, `SKILL.md`.
- **T5 — Revisão independente** (`BUS-16..18`): `references/writing.md`, `SKILL.md`.
- **T6 — Entrevista e upskill** (`BUS-19..22`): `references/interview.md`, `references/upskill.md`, `SKILL.md`,
  `references/system.md`.
  Gate T4–T6: leitura cruzada (nenhuma regra contradiz `SKILL.md`/`writing.md`; comandos citados existem).
  Commit: `feat(job-search): leva busca, avaliação, revisão, entrevista e upskill à skill`.

### Phase 3: Registro (gate final)

- **T7 — Docs**: AD-013, `feature.md`, `AGENTS.md`, `README.md`, `docs/glossary.md`, `pnpm docs:sync`.
  Gate: `pnpm docs:check`, `pnpm run check`, `pnpm test`.
