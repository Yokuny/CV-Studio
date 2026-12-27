<!-- GERADO por scripts/docs/sync-docs.mjs — não edite à mão. Rode `pnpm docs:sync`. -->

# Gateway de documentação — CV Studio

Ponto de entrada obrigatório antes de qualquer tarefa (protocolo em [`AGENTS.md`](../AGENTS.md)).
Cada feature tem **um** registro vivo em `docs/features/<slug>/feature.md`; spec, design, tasks,
validação e planos (congelados) ficam em `.specs/features/<slug>/`. Decisões: `.specs/STATE.md`.

## Em andamento

_Nada em andamento._

## Planos não arquivados (`.specs/plans/`)

_Nenhum._

## Features (4)

| Feature | O que faz | Status | Atualizado | Áreas | Spec | Planos |
| --- | --- | --- | --- | --- | --- | --- |
| [Harness de documentação para agentes](features/harness-docs/feature.md) | Protocolo de descoberta e registro para agentes, gateway docs/index gerado, log AD-NNN, skills de spec e commit e checagem no CI. | concluido | 2026-12-27 | `harness` `docs` `skills` `infra` | — | — |
| [Avisos ao vivo de arquivos e vagas](features/live-events/feature.md) | A API avisa as páginas abertas, por SSE, quando currículos, pitches ou vagas mudam, venham da UI, do CLI ou de um agente. | concluido | 2026-12-27 | `apps/api` `apps/web` `tests` | — | — |
| [Busca e avaliação de vagas](features/job-search/feature.md) | Busca de vagas pela skill, avaliação de fit, revisão independente, entrevista, upskill e o guard pnpm cv job check. | concluido | 2026-12-12 | `apps/api` `skills` `tests` `docs` | [spec](../.specs/features/job-search) | — |
| [Nota de fit e funil na aba Vagas](features/job-tracking/feature.md) | Nota de fit (0–100) gravada na vaga pela skill, pelo CLI ou pelo diálogo, e funil com taxas e nota média na aba Vagas. | concluido | 2026-12-01 | `packages/core` `apps/api` `apps/web` `skills` `tests` `docs` | [spec](../.specs/features/job-tracking) | — |

## Por área

- **`apps/api`** — [live-events](features/live-events/feature.md), [job-search](features/job-search/feature.md), [job-tracking](features/job-tracking/feature.md)
- **`apps/web`** — [live-events](features/live-events/feature.md), [job-tracking](features/job-tracking/feature.md)
- **`docs`** — [harness-docs](features/harness-docs/feature.md), [job-search](features/job-search/feature.md), [job-tracking](features/job-tracking/feature.md)
- **`harness`** — [harness-docs](features/harness-docs/feature.md)
- **`infra`** — [harness-docs](features/harness-docs/feature.md)
- **`packages/core`** — [job-tracking](features/job-tracking/feature.md)
- **`skills`** — [harness-docs](features/harness-docs/feature.md), [job-search](features/job-search/feature.md), [job-tracking](features/job-tracking/feature.md)
- **`tests`** — [live-events](features/live-events/feature.md), [job-search](features/job-search/feature.md), [job-tracking](features/job-tracking/feature.md)

## Decisões recentes

Últimas 10 de [`.specs/STATE.md`](../.specs/STATE.md#decisions) (ADRs longos em [`docs/adr/`](adr/README.md)).

- **AD-016** (2026-12-27, active) — `AGENTS.md` guarda só o que toda sessão precisa: regras que não podem falhar, gatilho da candidatura, protocolo resumido, mapa e comandos. P
- **AD-015** (2026-12-12, active) — A skill `tlc-spec-driven` e o store de lições (`.specs/LESSONS.md`, `.specs/lessons.json`, `lessons.py`) saem do repo. A ordem das fases (sp
- **AD-014** (2026-12-12, active) — Na candidatura, todo requisito da vaga sem evidência vira compromisso por padrão (o candidato vai estudá-lo antes do envio), além de comprov
- **AD-013** (2026-12-01, active) — Busca, avaliação de fit, revisão independente, entrevista e upskill (adaptados do ai-job-search, MIT) ficam na skill `cv-studio`; o único có
- **AD-012** (2026-10-09, active) — Currículos, pitches, vagas e credenciais ficam só na máquina de cada pessoa (`content/cv/*`, `data/`, `output/`, `.env.local` no `.gitignore
- **AD-011** (2026-10-08, active) — Candidatura completa pelo CLI (`pnpm cv job list\|add\|update\|preview\|send`), com a mesma montagem e envio da API; agente só envia com `--yes`
- **AD-010** (2026-10-08, active) — Renderizador único do currículo (`ResumeMarkdown` + `resume.css` de `packages/core`), usado pela UI e por `apps/api/src/resume-html.ts`, que
- **AD-009** (2026-10-08, active) — Gmail/custom com senha de app e "Salvar e testar" que autentica antes de substituir a conta; a UI só mostra conectado com `verified`.
- **AD-008** (2026-10-08, active) — Outlook por OAuth2 com código de dispositivo, client ID próprio em `.env.local` e tokens renovados na API, gravados em `data/mail-account.js
- **AD-007** (2026-10-08, active (geração do anexo: AD-010; envio por agente: AD-011)) — Pitch por versão em `content/cv/<slug>.pitch.md` (texto puro com variáveis), até 20 pitches; envio SMTP com nodemailer e o currículo em PDF

## Outros documentos

- [Glossário](glossary.md) · [ADRs](adr/README.md) · Email: [Gmail](email-gmail.md) · [Outlook](email-outlook.md)
- Produto e uso local: [`README.md`](../README.md) · Skill de currículos: [`cv-studio`](../.agents/skills/cv-studio/SKILL.md)
- Template de registro: [`docs/templates/feature-doc.md`](templates/feature-doc.md)
