# Busca e avaliação de vagas — Validation

**Spec**: `.specs/features/job-search/spec.md` · **Data**: 2026-12-01 (feita depois do merge, na branch
`feat/job-tracking`) · **Veredito**: PASS (após 1 correção)

## UAT de ponta a ponta da busca (`references/search.md`)

Executada pela própria skill com um perfil e um base fictícios numa pasta temporária, pesquisa real na web e o
`pnpm cv job check` real em cada URL.

| Passo | O que aconteceu | Resultado |
| --- | --- | --- |
| 1. Consultas | 7 consultas por função, em português e inglês (portais, ATS, sites de carreira) | ✅ |
| 2. Filtrar | Listagens agregadoras (Indeed, perfis do LinkedIn) descartadas antes de abrir; nenhuma duplicada com `job list` | ✅ |
| 3. Ler e checar | 22 URLs com `job check`: 7 × HTTP 404 (Lever/Workable), 1 × 403 (Indeed), 8 redirecionadas para a listagem da empresa, 2 com "removed"/"no longer accepting" escrito, 1 agregador sem requisitos, 1 listagem com links montados por JavaScript, 2 abertas e legíveis | ✅ após correção |
| 3. Empregador | Links velhos da Stone levaram à página de carreiras dela, onde as vagas abertas foram achadas | ✅ |
| 4. Triagem | 2 vagas pontuadas com gates e as 4 dimensões (61 Boa; 29 Ruim, abaixo do corte); agregador sem descrição não foi pontuado pelo título | ✅ |
| 5. Relatório | Shortlist, por que, abaixo do corte, excluídas com a prova, inacessíveis com o erro, adiadas; toda linha com URL | ✅ |
| 6. Guardar | `pnpm cv job add … --fit 61 --notes-file <texto limpo>` → aparece na aba Vagas com "61 Boa" | ✅ |

## Casos de falha do `job check`

| Caso | Esperado | Evidência | Resultado |
| --- | --- | --- | --- |
| Bloco oculto com instrução | ⚠ e o trecho citado; texto limpo sem o bloco | `tests/cli.test.ts:162` | ✅ |
| Página sem texto / só texto oculto | saída 1, apaga a saída antiga | `tests/cli.test.ts:195` | ✅ |
| Arquivo inexistente, porta fechada, `http://` | saída 2 "Não foi possível ler" | `tests/cli.test.ts:195` | ✅ |
| HTTP 404 | saída 2 com `HTTP 404` | `tests/cli.test.ts:125` | ✅ |
| URL que redireciona (vaga encerrada) | veredito + `Redirecionado para <url>` | `tests/cli.test.ts:125` | ✅ após correção |

## Gap encontrado

1. **Vaga encerrada parecia limpa** (`ac_gap`): ATS como Greenhouse, Rippling e Jobvite redirecionam a vaga
   encerrada para a listagem (`?error=true`, `job_not_found`, `error=404`); o `check` devolvia "guard: limpo"
   com o texto da listagem, e só a leitura atenta mostrava que não era a vaga. Agora imprime
   `Redirecionado para <url>` abaixo do veredito (`apps/api/scripts/cv.ts`) e `references/search.md` trata isso
   como a prova de encerrada; HTTP 404 sozinho vai para "Inacessíveis".

## Observação

A pesquisa web devolve muita vaga antiga: das 20 primeiras URLs lidas, nenhuma era uma vaga aberta e legível. O fluxo não deixou
nenhuma encerrada entrar na shortlist; achar vagas abertas exigiu ir à página de carreiras do empregador, como o
passo 3 manda.
