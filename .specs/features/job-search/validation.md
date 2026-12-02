# Busca e avaliação de vagas — Validation

**Spec**: `.specs/features/job-search/spec.md` · **Data**: 2026-12-01 (feita depois do merge, na branch
`feat/job-tracking`) · **Veredito**: PASS com ressalva (1 correção; 1 lacuna aberta, abaixo)

## UAT de ponta a ponta da busca (`references/search.md`)

Executada à mão, seguindo `references/search.md` passo a passo, com um perfil e um base fictícios numa pasta
temporária, pesquisa web real e o `pnpm cv job check` real em cada URL.

| Passo | O que aconteceu | Resultado |
| --- | --- | --- |
| 1. Consultas | 7 consultas por função, em português e inglês (portais, ATS, sites de carreira) | ✅ |
| 2. Filtrar | Listagens agregadoras (Indeed, perfis do LinkedIn) descartadas antes de abrir; nenhuma duplicada com `job list` | ✅ |
| 3. Ler e checar | 22 URLs com `job check`: 7 × HTTP 404 (Lever/Workable), 1 × 403 (Indeed), 8 redirecionadas para a listagem da empresa, 2 com "removed"/"no longer accepting" escrito, 1 agregador sem requisitos, 1 listagem com links montados por JavaScript, 2 abertas e legíveis | ✅ após correção |
| 3. Empregador | Os links velhos da Stone levaram à página de carreiras dela (174 vagas), mas o `check` remove os links da listagem; as 2 vagas abertas vieram da API JSON pública da Greenhouse (`boards-api.greenhouse.io`), via `curl`, que o `search.md` não prevê | ⚠ lacuna 2 |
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

## Gaps encontrados

1. **Vaga encerrada parecia limpa** (`ac_gap`): ATS como Greenhouse, Rippling e Jobvite redirecionam a vaga
   encerrada para a listagem (`?error=true`, `job_not_found`, `error=404`); o `check` devolvia "guard: limpo"
   com o texto da listagem, e só a leitura atenta mostrava que não era a vaga. Agora imprime
   `Redirecionado para <url>` abaixo do veredito (`apps/api/scripts/cv.ts`) e `references/search.md` trata isso
   como a prova de encerrada só quando o destino é listagem ou tem marcador de erro (a linha também aparece em
   saltos inofensivos, como `boards.greenhouse.io` → `job-boards.greenhouse.io` numa vaga aberta); HTTP 404
   sozinho vai para "Inacessíveis".
2. **Busca só pela pesquisa web não achou vaga aberta** (`ac_gap`, aberta): as 20 primeiras URLs eram todas
   encerradas ou ilegíveis, e o passo "procure na página do empregador" não funciona quando a página monta os
   links por JavaScript ou o `check` os remove. Os CLIs de portal do ai-job-search ficaram fora por decisão
   (AD-013); acrescentar um passo pelas APIs públicas de ATS (Greenhouse, Lever) é decisão do usuário.

## Observação

O fluxo não deixou nenhuma vaga encerrada entrar na shortlist: todas foram para "Excluídas" com a prova ou para
"Inacessíveis" com o erro.
