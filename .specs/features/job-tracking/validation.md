# Nota de fit e funil na aba Vagas — Validation

**Spec**: `.specs/features/job-tracking/spec.md` · **Data**: 2026-12-01 · **Veredito**: PASS (após 1 correção)

Dados fictícios em pastas temporárias (`CV_STUDIO_CONTENT_DIR`, `CV_STUDIO_DATA_DIR`); nada em `content/` ou
`data/` do usuário.

## Critérios de aceitação

| Critério | Evidência | Resultado |
| --- | --- | --- |
| `ACO-01` aceita inteiro 0–100 ou vazio, recusa o resto com mensagem | `tests/jobs.test.ts:16` — valores válidos, vazios e `[101, -1, 7.5, 'alto', true, false, [], '0x10', '1e1', NaN]` → `/Nota de fit/` | ✅ (falhou antes da correção, abaixo) |
| `ACO-02` migração sem perder vagas | `tests/api.test.ts:259` — reabre o banco e lê `fitScore` 64 | ✅ |
| `ACO-03` `--fit` grava, `update` sem `--fit` mantém, `--fit ""` apaga; `list`/`show` mostram | `tests/cli.test.ts:64` (linhas 76–93) | ✅ |
| `ACO-04` nota + veredito com cor; "—" sem nota; diálogo edita | `tests/e2e/studio.spec.ts:797` — `80 Forte`, `—`, diálogo | ✅ |
| `ACO-05` CSV ida e volta; CSV antigo importa sem nota | `tests/api.test.ts:165` (linhas 203–209) | ✅ |
| `ACO-06` funil com taxas e nota média só das vagas com nota | `tests/jobs.test.ts:45`; `tests/e2e/studio.spec.ts:797` — `fit médio 60` com uma vaga sem nota | ✅ |
| `ACO-07` sem vagas, sem funil | `tests/e2e/studio.spec.ts:797` — `toHaveCount(0)`; mutante "funil sempre visível" morto | ✅ |
| `ACO-08` status muda → funil atualiza sem recarregar | `tests/e2e/studio.spec.ts:797` — `100% da etapa anterior · fit médio 80` | ✅ |
| `ACO-09` skill grava `--fit`; upskill usa a nota | UAT abaixo (busca → `job add --fit 61`) | ✅ manual |

## Casos de falha

| Caso | Esperado | Evidência | Resultado |
| --- | --- | --- | --- |
| `--fit " "`, `0x10`, `1e1`, `7.5`, `-5`, sem valor | " " apaga; os outros recusam | sonda manual no CLI; `tests/jobs.test.ts:16` | ✅ após correção |
| `fitScore: true` / `[]` / `"0x10"` no JSON da API | 400 "Nota de fit inválida" | sonda manual (`PATCH /api/jobs/1`) | ✅ após correção |
| CSV com nota inválida na linha 3 | 400 "Linha 3: … Nada foi importado." | sonda manual (`POST /api/jobs/import`) | ✅ |
| CSV com célula de nota em branco | importa sem nota | sonda manual | ✅ |
| Diálogo com 150, -3, 7.5 | navegador barra o envio; nada gravado | `tests/e2e/studio.spec.ts:797` | ✅ |
| `job update 99 --fit 50` / versão inexistente | erro com o id/slug, saída 1 | sonda manual | ✅ |
| Filtro de status sem resultados | funil continua com o total; tabela "Nenhuma vaga com este status." | UAT na tela | ✅ |
| Vaga criada pelo CLI com a aba aberta | aparece em ~1 s | UAT; `tests/e2e/studio.spec.ts:779` | ✅ |
| Largura de celular (375 px) | funil empilha sem quebrar | UAT na tela | ✅ |

## Gaps encontrados

1. **`parseJob` aceitava lixo como nota** (`ac_gap`, `ACO-01`): `Number()` transformava `" "` em 0, `true` em 1,
   `[]` em 0, `"0x10"` em 16 e `"1e1"` em 10, vindo do CLI, do CSV ou da API. Corrigido em
   `packages/core/src/jobs.ts` (só número ou texto de dígitos; texto em branco apaga) e coberto em
   `tests/jobs.test.ts:16`.
2. **UI sem teste automático** (`ac_gap`, `ACO-04`, `ACO-06..08`): a validação original foi só manual. Coberto por
   `tests/e2e/studio.spec.ts:797`.

## Observações fora do escopo (não corrigidas)

- Gravações feitas pela própria API (outra aba, `curl`) não disparam o evento `jobs` de `apps/api/src/events.ts`
  (causa não investigada): uma segunda aba aberta não vê a mudança até recarregar. Gravações do CLI disparam. Já era assim antes
  desta feature (`events.ts` não mudou).
- `pnpm cv job add` aceita a mesma vaga duas vezes; a skill deduplica contra `job list` antes (`search.md`, passo 2).

## Gate

`pnpm run check` ok · `npx tsc -b` ok · `pnpm test` 249/250 (a falha é
`tests/cli.test.ts > não envia sem --yes…`, que precisa do Chromium do `pnpm setup:pdf`, ausente nesta máquina;
passa no CI) · `npx playwright test -g vagas` 4/4 com `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` (a suíte e2e completa não foi
rodada, e o CI não roda e2e; o teste novo apaga as vagas do banco de teste `test-results/data`) ·
`pnpm docs:check` ok.
