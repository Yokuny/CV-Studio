---
feature: Nota de fit e funil na aba Vagas
slug: job-tracking
descricao: Nota de fit (0–100) gravada na vaga pela skill, pelo CLI ou pelo diálogo, e funil com taxas e nota média na aba Vagas.
data: 2026-12-01
status: concluido
areas: [packages/core, apps/api, apps/web, skills, tests, docs]
decisoes: [AD-006, AD-013]
spec: [.specs/features/job-tracking]
branches: [feat/job-tracking]
---

# Nota de fit e funil na aba Vagas

**Status**: concluido · **Atualizado**: 2026-12-01 · **Áreas**: `packages/core`, `apps/api`, `apps/web`, `skills`, `tests`, `docs`

> Documento vivo. Onde divergir de `spec.md` (congelado), **o código é a fonte da verdade**.
> Correlação com o git: `git log --oneline -i --grep='job-tracking'`.

## O que foi feito

- A vaga guarda a nota de fit (0–100) da avaliação da skill; o veredito (Forte, Boa, Moderada, Fraca,
  Ruim) é derivado das faixas, não gravado.
- `pnpm cv job add|update --fit <n>` grava a nota (`--fit ""` apaga); `job list` e `job show` a mostram.
- A aba Vagas tem a coluna Fit com cor por veredito, o campo "Nota de fit" no diálogo da vaga e, acima da
  tabela, o funil: cadastradas, candidaturas, entrevistas, ofertas e recusadas, com as taxas entre etapas e
  a nota média de cada uma.
- O CSV exporta e importa a coluna `fitScore`; CSV antigo sem a coluna continua importando.

## Por que

Segunda fatia da adoção do ai-job-search (a primeira é `job-search`). O usuário escolheu, do
"acompanhamento", só a nota e o funil; status ampliados e follow-up ficaram fora. O funil usa o **status
atual** porque não há histórico de status: uma vaga recusada depois da entrevista conta só como
recusada. Não desfaça isso sem antes criar o histórico.

## Como

### `packages/core`

- `packages/core/src/jobs.ts` — `fitScore` em `Job`, validação em `parseJob`, `fitVerdict` (faixas iguais às
  de `.agents/skills/cv-studio/references/evaluation.md`), `jobFunnel` e a coluna no CSV.

### `apps/api`

- `apps/api/src/db.ts` — migração `fit_score` (terceira de `migrations`, AD-006).
- `apps/api/scripts/cv.ts` — flag `--fit`, nota em `job list`/`job show`.

### `apps/web`

- `apps/web/src/components/jobs-panel.tsx` — `FitBadge`, `JobsFunnel` e a coluna Fit.
- `apps/web/src/components/job-dialog.tsx` — campo "Nota de fit (0–100)".
- `apps/web/src/index.css` — `.job-fit`, `.jobs-funnel`.

### `skills`

- `.agents/skills/cv-studio/SKILL.md`, `references/evaluation.md`, `search.md`, `upskill.md`, `system.md` —
  a skill grava `--fit` ao cadastrar e o upskill usa a nota gravada como peso.

### `tests`

- `tests/jobs.test.ts` (nota e funil), `tests/api.test.ts` (API, CSV, migração), `tests/cli.test.ts` (`--fit`),
  `tests/e2e/studio.spec.ts` (diálogo, coluna e funil na aba Vagas).

### `docs`

- `README.md`, `docs/glossary.md`.

## Como testar

```
pnpm vitest run tests/jobs.test.ts tests/api.test.ts tests/cli.test.ts
pnpm run test:e2e -g vagas
```

Casos de teste (sucesso e falha) com a evidência: `.specs/features/job-tracking/validation.md`.

- UAT com dados fictícios em pastas temporárias (`CV_STUDIO_CONTENT_DIR`, `CV_STUDIO_DATA_DIR`): `pnpm cv init`,
  algumas vagas com `pnpm cv job add … --fit <n>`, `pnpm run dev`, aba Vagas: mudar um status atualiza o
  funil; editar a nota no diálogo atualiza a coluna e as médias.

## Pendências

- [ ] Histórico de status, se um dia o funil precisar contar recusas depois da entrevista.
- [x] Gravações feitas pela API não disparavam o evento `jobs` (`apps/api/src/events.ts`): corrigido em
  `docs/features/live-events/feature.md`.

## Histórico

- 2026-12-01 — Pendência do evento `jobs` resolvida (`live-events`).
- 2026-12-01 — Validação: `parseJob` recusa notas que `Number()` aceitava (`" "`, `true`, `[]`, `"0x10"`,
  `"1e1"`; texto em branco apaga) e o teste e2e cobre diálogo, coluna e funil.
- 2026-12-01 — Criada: nota de fit na vaga, `--fit` no CLI, coluna, diálogo e funil na aba Vagas.

## Referências

- Spec/tasks (congelados): `.specs/features/job-tracking/`
- Avaliação de fit: `.agents/skills/cv-studio/references/evaluation.md`
