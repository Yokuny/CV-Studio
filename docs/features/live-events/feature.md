---
feature: Avisos ao vivo de arquivos e vagas
slug: live-events
descricao: A API avisa as páginas abertas, por SSE, quando currículos, pitches ou vagas mudam, venham da UI, do CLI ou de um agente.
data: 2026-12-27
status: concluido
areas: [apps/api, apps/web, tests]
decisoes: [AD-002, AD-005, AD-006, AD-011]
---

# Avisos ao vivo de arquivos e vagas

**Status**: concluido · **Atualizado**: 2026-12-27 · **Áreas**: `apps/api`, `apps/web`, `tests`

> Documento vivo. Onde divergir dos ADRs, **o código é a fonte da verdade**. Correlação com o git:
> `git log --oneline -i --grep='live-events'`.

## O que foi feito

- Uma página aberta recebe as mudanças em `content/cv` (currículos, layouts, pitches) e mescla sem recarregar.
- A aba Vagas recarrega sozinha quando o banco de vagas muda: pelo `pnpm cv job`, por um agente ou por outra
  aba do navegador.

## Por que

A UI, o CLI e os agentes gravam nos mesmos arquivos (AD-002, AD-011), e a página precisa refletir o disco sem
reload. A API observa as pastas com `fs.watch` em vez de cada rota avisar, para cobrir também quem grava de fora
(CLI, agente, editor de texto).

O processo da API mantém o `data/cv-studio.db` aberto. Numa sonda no macOS, as gravações desse processo
apareceram no `fs.watch` só como `cv-studio.db-journal`, o arquivo que o SQLite (journal `DELETE`, AD-006) cria e
apaga a cada transação de escrita; as de outro processo (o CLI) apareceram também como `cv-studio.db`. Por isso o
watcher aceita os dois nomes. Não foi conferido em Linux. Leituras não criam o journal, então a
recarga da aba (que lê o banco) não gera evento nem loop.

## Como

### `apps/api`

- `apps/api/src/events.ts` — `contentEvents`: watchers de `content/cv` (evento `changed`) e de `data/` (evento
  `jobs`, para `cv-studio.db` e `cv-studio.db-journal`), com debounce; atende `/api/events`.
- `apps/api/src/app.ts` — monta a rota `/api/events`.

### `apps/web`

- `apps/web/src/main.tsx` — assina `/api/events`; `changed` relê os arquivos, `jobs` recarrega `useJobs`.
- `apps/web/vite.config.ts` — `localApi` carrega a API pelo SSR do Vite em `/api` e a recria quando `apps/api/src`
  ou `packages/core/src` mudam; `contentWithoutReload`, com o `@source not` de `apps/web/src/index.css`, evita que
  gravar em `content/cv` recarregue a página.

### `tests`

- `tests/api.test.ts` — "avisa as páginas abertas quando a própria API grava uma vaga".

## Como testar

```
pnpm vitest run tests/api.test.ts
```

- UAT (dados fictícios, `CV_STUDIO_CONTENT_DIR`/`CV_STUDIO_DATA_DIR` em pasta temporária): abra a aba Vagas em
  duas abas do navegador, crie uma vaga numa e mude o status na outra; as duas acompanham em ~1 s, sem recarregar.

## Pendências

- [x] Gravações da própria API não chegavam a outras abas (corrigido em 2026-12-01).

## Histórico

- 2026-12-27 — Registrado aqui o papel de `localApi` e `contentWithoutReload`, que estava no `AGENTS.md`.
- 2026-12-01 — Registro criado. O watcher de `data/` passa a aceitar `cv-studio.db-journal`: no macOS, as
  gravações da própria API (outra aba, `curl`) não disparavam `jobs` e uma segunda aba ficava desatualizada; as do
  CLI disparavam. O teste de `tests/api.test.ts` falhou antes da correção no macOS (não verificado em Linux) e a
  correção foi conferida com duas abas.

## Referências

- Decisões: `.specs/STATE.md` (AD-002, AD-005, AD-011) e `docs/adr/0002-*`, `docs/adr/0005-*`, `docs/adr/0011-*`.
