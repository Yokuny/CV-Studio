# Nota de fit e funil na aba Vagas — Tasks

**Spec**: `.specs/features/job-tracking/spec.md` (design inline)
**Status**: In Progress

Um commit por task na branch `feat/job-tracking`; push e PR só no gate final do `AGENTS.md`.

## Gate Check Commands

- `pnpm run check`, `pnpm vitest run tests/model.test.ts tests/api.test.ts tests/cli.test.ts`
- Final: `pnpm run check`, `pnpm test`, `pnpm docs:check`; UAT na aba Vagas com dados fictícios.

## Execution Plan

- **T1 — Nota no modelo, banco, API e CSV** (`ACO-01`, `ACO-02`, `ACO-05`): `packages/core/src/jobs.ts`,
  `apps/api/src/db.ts`, testes. Commit: `feat(job-tracking): grava a nota de fit na vaga`.
- **T2 — CLI** (`ACO-03`): `apps/api/scripts/cv.ts`, `tests/cli.test.ts`.
  Commit: `feat(job-tracking): aceita --fit no pnpm cv job`.
- **T3 — Aba Vagas** (`ACO-04`, `ACO-06..08`): `jobs-panel.tsx`, `job-dialog.tsx`, CSS.
  Commit: `feat(job-tracking): mostra a nota de fit e o funil na aba Vagas`.
- **T4 — Skill** (`ACO-09`). Commit: `feat(job-tracking): grava a nota de fit pela skill`.
- **T5 — Docs** (gate final): `feature.md`, README, glossário, `pnpm docs:sync`.
