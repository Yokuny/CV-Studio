# Nota de fit e funil na aba Vagas — Specification

Segunda fatia da adoção do ai-job-search (a primeira é `job-search`, AD-013). O usuário escolheu, do
módulo "acompanhamento", só a **nota de fit gravada na vaga** e o **painel/funil** na aba Vagas; status
ampliados, follow-up e vagas paradas ficaram fora.

## Problem Statement

A avaliação de fit da skill (`.agents/skills/cv-studio/references/evaluation.md`) existe só no chat e nos
relatórios: a vaga cadastrada não guarda a nota, e a aba Vagas não mostra como as candidaturas avançam.
Sem isso, o usuário não vê quais vagas valem mais nem se as notas altas de fato viram entrevista.

## Goals

- [ ] Toda vaga pode ter uma nota de fit (0–100) gravada no banco, visível na aba Vagas com o veredito.
- [ ] A aba Vagas mostra o funil (cadastradas → candidaturas → entrevistas → ofertas, e recusadas) com as
      taxas de conversão e a nota média por etapa.
- [ ] A skill grava a nota ao cadastrar uma vaga avaliada.

## Out of Scope

| Item | Motivo |
| --- | --- |
| Status ampliados (sem resposta, desistiu, contratado), follow-up, vagas paradas | Recusado pelo usuário |
| Notas por dimensão, pontos fortes e lacunas na vaga | A nota geral basta para o funil; o detalhe fica no relatório e em `notes` |
| Histórico de mudanças de status | O funil usa o status atual (limitação documentada abaixo) |
| Gráficos e biblioteca de gráficos | Contagens e barras simples em CSS bastam |

## Assumptions & Open Questions

| Decisão | Padrão escolhido | Motivo | Confirmado? |
| --- | --- | --- | --- |
| O que guardar | Só a nota geral `fitScore` (inteiro 0–100 ou vazio); o veredito é derivado das faixas em `packages/core/src/jobs.ts` | Uma fonte só; as faixas não se duplicam | y (escopo pedido) |
| Quem grava | A skill (`pnpm cv job add/update --fit`), o diálogo da vaga e o CSV | A avaliação é da IA (AD-004), mas o usuário pode corrigir | y |
| Funil com o status atual | Candidaturas = vagas com envio (`appliedAt`) ou status diferente de Rascunho; Entrevistas = Entrevista + Oferta; Ofertas = Oferta; Recusadas à parte. Uma recusada depois da entrevista conta só como recusada | Não há histórico de status; evita estado novo | y |
| CSV | Coluna `fitScore` acrescentada no fim; CSV antigo sem a coluna continua importando (nota vazia) | Compatibilidade com exportações existentes | y |

**Open questions:** nenhuma.

## User Stories

### P1: Nota de fit na vaga ⭐ MVP

1. `ACO-01` WHEN uma vaga é criada ou alterada com nota THEN o sistema SHALL aceitar inteiro de 0 a 100 ou
   vazio e recusar outro valor com mensagem.
2. `ACO-02` WHEN o banco existente é aberto THEN uma migração SHALL acrescentar a coluna sem perder vagas.
3. `ACO-03` WHEN `pnpm cv job add|update --fit <n>` THEN a nota SHALL ser gravada; `update` sem `--fit`
   SHALL manter a nota; `--fit ""` SHALL apagá-la. `job list` e `job show` SHALL mostrar a nota e o
   veredito.
4. `ACO-04` WHEN a aba Vagas lista uma vaga com nota THEN SHALL mostrar a nota e o veredito (Forte, Boa,
   Moderada, Fraca, Ruim) com cor por faixa; sem nota, "—". O diálogo da vaga SHALL permitir editar a nota.
5. `ACO-05` WHEN exporta ou importa CSV THEN a nota SHALL ir e voltar; CSV sem a coluna SHALL importar com
   nota vazia.

### P1: Funil ⭐ MVP

1. `ACO-06` WHEN a aba Vagas abre com vagas THEN SHALL mostrar acima da tabela: cadastradas, candidaturas,
   entrevistas, ofertas e recusadas, com a taxa candidatura → entrevista e entrevista → oferta e a nota
   média de cada etapa (só das vagas com nota).
2. `ACO-07` WHEN não há vagas THEN o funil SHALL não aparecer (o estado vazio atual continua).
3. `ACO-08` WHEN o status de uma vaga muda THEN o funil SHALL atualizar sem recarregar.

### P2: Skill grava a nota

1. `ACO-09` WHEN a skill cadastra uma vaga avaliada (candidatura ou "guardar para depois" da busca) THEN
   SHALL passar `--fit` com a nota geral da avaliação; o upskill SHALL usar a nota gravada como peso.

## Design (inline)

- `packages/core/src/jobs.ts`: `fitScore: number | null` em `Job`/`JobInput`, validação em `parseJob`,
  `fitVerdict(score)` com as faixas da skill, `jobFunnel(jobs)` (contagens, taxas, médias) — puro, usado
  pela UI; coluna `fitScore` no fim de `jobCsvColumns`.
- `apps/api/src/db.ts`: migração `ALTER TABLE jobs ADD COLUMN fit_score INTEGER`; leitura e escrita.
- `apps/api/scripts/cv.ts`: flag `--fit`; nota em `describe` e `show`.
- `apps/web/src/components/jobs-panel.tsx`: coluna Fit e o funil no lugar da linha de contagem;
  `job-dialog.tsx`: campo Nota de fit.
- Skill: `SKILL.md` (passo de cadastro), `references/search.md`, `references/upskill.md`,
  `references/system.md`.

## Requirement Traceability

| ID | Onde |
| --- | --- |
| ACO-01, ACO-05 | `packages/core/src/jobs.ts`, `apps/api/src/jobs.ts` |
| ACO-02 | `apps/api/src/db.ts` |
| ACO-03 | `apps/api/scripts/cv.ts` |
| ACO-04, ACO-06..08 | `apps/web/src/components/jobs-panel.tsx`, `job-dialog.tsx` |
| ACO-09 | `.agents/skills/cv-studio` |
