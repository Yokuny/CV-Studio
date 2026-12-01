# Busca e avaliação de vagas — Specification

Primeira fatia da adoção das funcionalidades do projeto aberto ai-job-search (MIT) no CV Studio.
Porta **capacidades**, não a estrutura: nada de Python, LaTeX, Bun ou CLIs de portal. A IA continua
sendo só a do editor, guiada pela skill `cv-studio` (AD-004); o código novo é apenas o que é
determinístico.

## Problem Statement

Hoje o CV Studio começa quando o usuário já tem a descrição de uma vaga: adapta o currículo, escreve o
pitch e envia. Falta o que vem antes e depois disso: **achar** vagas compatíveis, **avaliar o fit** de
forma consistente antes de investir na candidatura, **revisar** o CV com um olhar independente contra
invenção de fatos e texto copiado da vaga, **preparar entrevistas** e **mapear lacunas** de
habilidades. Além disso, descrições de vaga vindas da web chegam ao agente sem nenhuma checagem de
conteúdo oculto ou instruções injetadas.

## Goals

- [ ] O agente busca vagas na web a partir do perfil do usuário, deduplica contra as vagas já
      cadastradas e as buscas anteriores e apresenta uma shortlist pontuada.
- [ ] Toda vaga lida da web ou de arquivo passa por uma checagem determinística de integridade
      (`pnpm cv job check`) antes de o agente usá-la.
- [ ] Toda candidatura começa com uma avaliação de fit com gates (idioma, elegibilidade, local),
      quatro dimensões pontuadas e um veredito.
- [ ] O CV e o pitch passam por uma revisão independente (grounding factual, armadilhas de eco,
      cobertura de termos) antes da aprovação do usuário.
- [ ] O agente prepara a entrevista de uma vaga cadastrada (pacote de preparação + simulação) e gera
      um relatório de upskill a partir das vagas cadastradas ou de uma vaga.

## Out of Scope

| Item | Motivo |
| --- | --- |
| Status ampliados, follow-up e vagas paradas | Recusado pelo usuário |
| Nota de fit gravada na vaga e funil na aba Vagas | Próxima fatia (`acompanhamento`); aqui a nota só aparece nos relatórios |
| Gmail sync, Notion sync, benchmark de salário | Fora do escopo escolhido; dependem de conectores ou dados próprios |
| CLIs de portal, `/add-portal`, health check de portal | A busca usa a pesquisa web do agente; sem Bun nem CLIs de terceiros |
| Chave canônica com slug + sha1, máquina de retry (3 tentativas / 48 h) | Complexidade sem ganho aqui: dedup por URL e empresa+cargo normalizados; inacessíveis só ficam no relatório |
| Cache de pesquisa de empresa (TTL 30 dias) | Só evita redescoberta; todo fato de empresa precisa ser reverificado de qualquer forma |
| Allowlist de hosts ATS ("source host verification") | O guard já cobre o risco de conteúdo; o host aparece no relatório |
| Carta de apresentação em PDF, LaTeX, templates | O pitch (corpo do email) é o equivalente no CV Studio |
| Perfil comportamental (PI/DISC) e banco STAR persistente | Estruturas que o CV Studio não tem; o STAR é montado na hora a partir do base |
| `/setup`, `/reset`, `/add-template`, sync com upstream | Já cobertos (`pnpm cv init`) ou não se aplicam |

---

## Assumptions & Open Questions

| Decisão | Padrão escolhido | Motivo | Confirmado? |
| --- | --- | --- | --- |
| D1 — Onde ficam os dados pessoais novos (idiomas, local, autorização de trabalho, objetivos, deal-breakers, consultas de busca) e a memória das buscas | `content/perfil.md` (perfil de busca) e relatórios em `content/busca/`, `content/entrevistas/`, `content/upskill/`; `.gitignore` passa a ignorar `content/*` exceto `content/cv/.gitkeep` | `base.md` é currículo, não preferência; um `.md` em `content/cv` vira aba; agentes não editam `data/`; `output/` é descartável. Tudo continua pessoal e fora do Git (AD-012) | y |
| D2 — Como o agente relê a descrição de uma vaga cadastrada (entrevista, upskill) | Novo `pnpm cv job show <id>` que imprime todos os campos, inclusive `notes` (onde a descrição é gravada pelo `job add --notes-file`) | Nenhum comando atual imprime `notes`; é a única leitura que falta | y |
| D3 — Checagem de HTML oculto sem parser | Portar o tokenizador por regex do upstream, que já é testado (114 casos), com os casos de teste como fixtures; sem dependência nova; testes offline | Mantém o comportamento comprovado sem adicionar biblioteca | y |
| D4 — Nota de fit nesta fatia | Só nos relatórios (busca e avaliação); a coluna na vaga chega na fatia `acompanhamento` | Evita migração antes do funil que vai usá-la | y |
| D5 — Shortlist e banco | A shortlist **não** é cadastrada automaticamente; só as vagas que o usuário escolher viram vaga (Rascunho) | Não distorcer o funil da próxima fatia com vagas que ninguém escolheu | y |
| Regras do upstream que conflitam com o CV Studio | Não importar "sem travessão" (o formato usa `### Cargo — Empresa`); a nota de fit é avaliação de aderência para o usuário, não "pontuação ATS" (que continua proibida); regras de carta viram regras do pitch | Manter um só conjunto de regras coerente | y |
| Idioma | Skill e relatórios em pt-BR; busca nos idiomas declarados no perfil | Padrão do projeto | y |
| Atribuição | Arquivo do guard portado leva o aviso MIT do ai-job-search; o `feature.md` cita a origem | Licença MIT | y |
| Pasta `ai-job-search/` | Fica no disco como referência até a última fatia e então é apagada; nunca é commitada | Pedido do usuário | y |

**Open questions:** nenhuma — D1–D5 confirmadas pelo usuário em 2026-12-01; commits por task na branch, push e PR só no gate final.

---

## User Stories

### P1: Checagem de integridade da vaga ⭐ MVP

**User Story**: Como usuário, quero que toda descrição de vaga da web seja limpa e checada antes de o
agente usá-la, para que texto oculto ou instruções injetadas não influenciem meu CV.

**Acceptance Criteria** (`BUS-01`..`BUS-06`):

1. `BUS-01` WHEN `pnpm cv job check <url>` THEN o sistema SHALL baixar a página, remover conteúdo oculto
   (atributos `hidden`/`aria-hidden`, estilos que escondem, comentários, `script`/`style`/`noscript`/
   `svg`/`template`), remover caracteres invisíveis e gravar o texto limpo em arquivo.
2. `BUS-02` WHEN `pnpm cv job check <arquivo>` (HTML ou texto) THEN o sistema SHALL aplicar a mesma
   checagem sem rede.
3. `BUS-03` WHEN a checagem termina THEN o sistema SHALL imprimir primeiro uma linha de veredito
   (`limpo`, `limpo (N blocos ocultos removidos…)`, `⚠ <alarmes> — revise antes de continuar` ou
   `recusado (sem texto)`) e depois os achados citados.
4. `BUS-04` WHEN houver linha com forma de instrução a um agente, caracteres invisíveis dentro de
   palavras, caracteres de tag Unicode, texto escrito em caracteres invisíveis ou palavras com
   alfabetos misturados THEN o veredito SHALL ter ⚠; blocos e URLs ocultos sozinhos são só contexto.
5. `BUS-05` WHEN não sobrar texto THEN o comando SHALL sair com código 1; erro de execução sai com 2;
   ⚠ não muda o código de saída (é consultivo).
6. `BUS-06` WHEN o texto tiver frases legítimas que parecem instrução ("You're an AI engineer",
   `window.ENV`) THEN o sistema SHALL não marcar ⚠ (exceções do upstream preservadas).

**Independent Test**: fixtures HTML/texto em `tests/` cobrindo cada classe e exceção, sem rede.

### P1: Busca de vagas ⭐ MVP

**User Story**: Como usuário, quero pedir "procure vagas" e receber uma shortlist pontuada de vagas
novas e abertas compatíveis com meu perfil.

**Acceptance Criteria** (`BUS-07`..`BUS-12`):

1. `BUS-07` WHEN o usuário pede uma busca e `content/perfil.md` não existe THEN o agente SHALL montar o
   perfil a partir do `base.md` e de perguntas (idiomas e nível, local e modelo de trabalho,
   autorização de trabalho por país, cargos-alvo por prioridade, deal-breakers, objetivos) antes de
   buscar.
2. `BUS-08` WHEN busca THEN o agente SHALL montar consultas por função (categorias de prioridade), em
   cada idioma do perfil, limitadas às vagas dos últimos 14 dias (data desconhecida é sinalizada).
3. `BUS-09` WHEN encontra um resultado THEN o agente SHALL descartar duplicados contra
   `pnpm cv job list` e os relatórios em `content/busca/` (URL sem `/` final, ou empresa+cargo
   normalizados) e agrupar publicações em massa idênticas numa linha.
4. `BUS-10` WHEN um resultado promissor é lido THEN o agente SHALL passá-lo por `pnpm cv job check`
   e pontuar só a partir do texto lido (nunca do título), aplicando os gates e as dimensões da
   avaliação.
5. `BUS-11` WHEN termina THEN o agente SHALL gravar e mostrar o relatório `content/busca/<AAAA-MM-DD>.md`
   com shortlist (nota, veredito, urgência de prazo ≤7 dias, URL), motivos, excluídos (gate),
   abaixo do corte e inacessíveis, deixando claro que é triagem.
6. `BUS-12` WHEN o usuário escolhe vagas da shortlist THEN o agente SHALL seguir para a candidatura
   (ou cadastrar como Rascunho com a descrição limpa em `notes`); nada é cadastrado sem escolha.

### P1: Avaliação de fit na candidatura ⭐ MVP

**Acceptance Criteria** (`BUS-13`..`BUS-15`):

1. `BUS-13` WHEN a candidatura começa THEN o agente SHALL rodar a checagem de integridade (se a vaga
   veio da web ou de arquivo), os gates (elegibilidade, idioma, local) e as quatro dimensões com os
   pesos e faixas da referência, e mostrar o relatório antes da rodada de perguntas.
2. `BUS-14` WHEN um gate falha (idioma não declarado, exigência de cidadania, mudança obrigatória)
   THEN o agente SHALL citar o trecho da vaga e perguntar se continua; nunca descarta em silêncio.
3. `BUS-15` WHEN o veredito é Fraco ou Ruim THEN o agente SHALL recomendar não seguir e só continuar
   com o aceite do usuário.

### P2: Revisão independente do CV e do pitch

**Acceptance Criteria** (`BUS-16`..`BUS-18`):

1. `BUS-16` WHEN o CV e o pitch da vaga estão prontos THEN o agente SHALL fazer uma revisão com
   contexto novo (subagente somente leitura, quando o editor tiver; senão uma segunda passada
   explícita) com: grounding factual contra `base.md` e fatos confirmados, armadilhas de eco
   (palavras de voz, trechos de 5+ palavras copiados da vaga ou do site) e tabela de cobertura de
   termos (coberto / só sinônimo / faltando-tem / lacuna).
2. `BUS-17` WHEN a revisão sugere algo que inventaria fato THEN o agente SHALL descartar a sugestão.
3. `BUS-18` WHEN o agente aplica a revisão THEN o relatório ao usuário SHALL listar o que mudou por eco
   (original → reescrita) para o usuário poder reverter.

### P2: Preparação para entrevista

**Acceptance Criteria** (`BUS-19`..`BUS-20`):

1. `BUS-19` WHEN o usuário pede preparação para uma vaga cadastrada (status Enviado, Entrevista ou
   Oferta) THEN o agente SHALL ler a vaga (`pnpm cv job show`), a versão do CV enviada e perguntar a
   etapa, data, formato e entrevistadores; e gerar o pacote (perguntas prováveis com respostas-ponte
   para lacunas, STAR a partir do base, brief de consistência, perguntas difíceis, 4–6 perguntas para
   fazer, logística) em `content/entrevistas/<id>-<etapa>.md`.
2. `BUS-20` WHEN o usuário aceita a simulação THEN o agente SHALL conduzir a entrevista (aquecimento,
   técnicas, comportamentais, uma difícil) com feedback após cada resposta.

### P3: Upskill

**Acceptance Criteria** (`BUS-21`..`BUS-22`):

1. `BUS-21` WHEN o usuário pede upskill sem vaga THEN o agente SHALL agregar as lacunas das vagas
   cadastradas e das shortlists recentes, remover o que já está no base, montar o mapa de calor
   (Crítica/Alta/Média/Baixa) e o plano de estudo com 2–3 recursos reais por lacuna (pesquisados,
   nunca inventados), em `content/upskill/<AAAA-MM-DD>.md`.
2. `BUS-22` WHEN o usuário pede upskill para uma vaga THEN o agente SHALL fazer o mesmo só com os
   requisitos daquela vaga.

---

## Edge Cases

- WHEN a página exige login, devolve 403/404 ou não traz o cargo esperado THEN o agente SHALL tratar
  como leitura falha, procurar a vaga na página do próprio empregador e, se não achar, listá-la como
  inacessível; nunca pontuar pelo título.
- WHEN a vaga contém links THEN o agente SHALL não seguir links do corpo da vaga (só a URL fornecida
  pelo usuário ou encontrada na busca).
- WHEN o veredito do guard tem ⚠ THEN o agente SHALL mostrar os trechos e perguntar se continua.
- WHEN o perfil não informa autorização de trabalho para o país da vaga THEN o agente SHALL perguntar
  uma vez e registrar no `content/perfil.md`.
- WHEN a descrição passa de 10000 caracteres (limite de `notes`) THEN o agente SHALL gravar a parte de
  requisitos e responsabilidades, sem resumir com palavras próprias.

---

## Requirement Traceability

| ID | Story | Onde |
| --- | --- | --- |
| BUS-01..06 | Checagem de integridade | `apps/api` (código + testes) |
| BUS-07..12 | Busca | skill `cv-studio` |
| BUS-13..15 | Avaliação de fit | skill `cv-studio` |
| BUS-16..18 | Revisão independente | skill `cv-studio` |
| BUS-19..20 | Entrevista | skill `cv-studio` + `pnpm cv job show` |
| BUS-21..22 | Upskill | skill `cv-studio` + `pnpm cv job show` |

## Success Criteria

- `pnpm cv job check` passa nos casos portados do upstream e roda offline nos testes.
- Uma busca real produz um relatório em `content/busca/` sem duplicar vagas já cadastradas.
- Uma candidatura mostra a avaliação de fit antes das perguntas e a revisão independente antes da
  aprovação.
