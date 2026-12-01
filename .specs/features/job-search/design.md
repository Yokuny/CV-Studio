# Busca e avaliação de vagas — Design

**Spec**: `.specs/features/job-search/spec.md` · **Decisão**: AD-013 (`.specs/STATE.md`)

## Visão geral

Duas partes, sem camada nova:

1. **Código determinístico** (`apps/api`): a checagem de integridade da descrição de vaga e a leitura de
   uma vaga cadastrada, expostas como subcomandos do CLI existente `pnpm cv job`.
2. **Regras para a IA** (`.agents/skills/cv-studio`): avaliação de fit, busca, revisão independente,
   entrevista e upskill, como referências Markdown carregadas sob demanda, e os fluxos no `SKILL.md`.

A UI e a API HTTP não mudam nesta fatia (AD-004: a interface não chama modelos).

## Código

| Arquivo | Mudança |
| --- | --- |
| `apps/api/src/posting-guard.ts` (novo) | Porte do `tools/posting_guard.py` do ai-job-search (MIT, aviso no topo): `guardPosting(raw: string)` → `{ text, verdict, alarms, findings }`. Puro (sem `node:*` além do necessário), sem dependência nova. Tokenizador por regex, estilos ocultos, caracteres invisíveis, tags Unicode, seletores de variação, linhas com forma de instrução (com as exceções do upstream), URLs só ocultas, palavras com alfabetos misturados. Mensagens do veredito em pt-BR. |
| `apps/api/scripts/cv.ts` | `job check <url\|arquivo> [--out <arquivo>]`: lê (URL com `fetch` e timeout; arquivo local), roda o guard, imprime veredito + achados e grava o texto limpo (padrão `output/vagas/<nome>.txt`). Saída 0 (com ou sem ⚠), 1 sem texto, 2 erro. `job show <id>`: imprime todos os campos da vaga, inclusive `notes`. Uso (`usage`) atualizado. |
| `tests/posting-guard.test.ts` (novo) | Casos portados de `tests/test_posting_guard.py`, offline. |
| `tests/cli.test.ts` | `job check <arquivo>` (códigos de saída, arquivo gravado) e `job show`. |
| `.gitignore` | `content/*` ignorado, exceto `content/cv/` com `.gitkeep` (D1). |

O texto limpo vai para `output/vagas/` (descartável); o que precisa persistir (descrição da vaga
escolhida) entra em `notes` pelo `job add --notes-file`, como hoje.

## Skill `cv-studio`

| Arquivo | Conteúdo |
| --- | --- |
| `references/evaluation.md` (novo) | Perfil de busca (`content/perfil.md`: formato e perguntas para montá-lo), gates (elegibilidade, prazo de autorização, idioma, local), quatro dimensões 0–100 com pesos 30/25/15/30, faixas (Forte ≥75, Boa 60–74, Moderada 45–59, Fraca 30–44, Ruim <30), formato do relatório, "ligar para a empresa?", regras de verificação na web. Diferença explícita entre nota de fit e "pontuação ATS". |
| `references/search.md` (novo) | Consultas por função e idioma, janela de 14 dias, leitura via `pnpm cv job check`, dedup (URL e empresa+cargo normalizados contra `job list` e `content/busca/`), publicação em massa, triagem com a avaliação, prazo ≤7 dias, vaga com mais de 30 dias, relatório `content/busca/<data>.md` e o que acontece com a escolha do usuário. |
| `references/interview.md` (novo) | Pacote por etapa e simulação. |
| `references/upskill.md` (novo) | Modos agregado e por vaga, mapa de calor, plano com recursos pesquisados, ordem de estudo, relatório. |
| `references/writing.md` | Seções "Armadilhas de eco" e "Revisão independente" (grounding, eco, cobertura de termos, formato do feedback). |
| `references/system.md` | Novos comandos e as pastas pessoais de `content/`. |
| `SKILL.md` | Descrição (gatilhos novos), fluxo de candidatura com o guard, a avaliação antes das perguntas e a revisão antes da aprovação; fluxos "buscar vagas", "preparar entrevista", "upskill". |

Regras do upstream adaptadas: sem a regra "sem travessão"; carta → pitch; perfil comportamental e
banco STAR não existem (STAR é montado do base a cada preparação).

## Docs afetados

`AGENTS.md` (resumo da candidatura e regras do produto: pastas de `content/`), `README.md`,
`docs/glossary.md`, `.specs/STATE.md` (AD-013), `docs/features/job-search/feature.md`.
