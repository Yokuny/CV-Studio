# STATE

## Decisions

Decisões de nível de projeto. Toda feature futura conforma ou supersede.
AD-001..AD-012 têm o registro completo (contexto, decisão, consequência) em [`docs/adr/`](../docs/adr/README.md);
a entrada abaixo é o resumo. Decisão nova entra no fim, com o próximo número livre.

### AD-001
- **Decision**: Markdown GFM em `content/cv` como fonte do currículo, renderizado por `react-markdown` sem HTML bruto; um arquivo por versão, layout e nome em JSON separados.
- **Reason**: fatos profissionais em texto, fáceis de personalizar por IA e sem duplicar conteúdo em JSX.
- **Trade-off**: o build estático precisa ser refeito após mudar o conteúdo; sem histórico das versões desde AD-012.
- **Scope**: `content/cv`, `apps/web`, `packages/core`.
- **Date**: 2026-10-07
- **Status**: active

### AD-002
- **Decision**: API local grava os arquivos (aba = arquivo, autosave, revisão SHA-256, Host/Origin locais); mudanças externas chegam à UI por SSE e são mescladas, com conflito quando há edição pendente.
- **Reason**: uma SPA não grava no checkout; edição local sem credenciais nem commit pela UI.
- **Trade-off**: os três arquivos de uma versão não formam transação conjunta; `content` fica fora do scan do Tailwind.
- **Scope**: `apps/api/src/repository.ts`, `apps/web/src/store`, `apps/web/vite.config.ts`.
- **Date**: 2026-10-07
- **Status**: active

### AD-003
- **Decision**: PDF por impressão nativa do navegador com `@page` A4, sem captura raster; texto selecionável e links preservados.
- **Reason**: paginação A4 fiel e texto pesquisável por ATS.
- **Trade-off**: a paginação varia com navegador e fontes; a impressão é a referência final.
- **Scope**: `packages/core/src/resume.css`, `apps/web`.
- **Date**: 2026-10-07
- **Status**: active (renderizador do anexo e do CLI: AD-010)

### AD-004
- **Decision**: IA só pela skill `cv-studio` do editor, usando o CLI `pnpm cv`; a UI e a API não chamam modelos nem pedem chaves.
- **Reason**: fatos sob revisão do candidato e nenhuma credencial de LLM no projeto.
- **Trade-off**: a adaptação depende do agente do editor de cada pessoa.
- **Scope**: `.agents/skills/cv-studio`, `apps/api/scripts/cv.ts`.
- **Date**: 2026-10-07
- **Status**: active (commits da skill retirados por AD-012)

### AD-005
- **Decision**: Monorepo pnpm `apps/web` + `apps/api` (Express) + `packages/core` (sem `node:*`); no dev a API é carregada pelo SSR do Vite em `/api`, na mesma origem.
- **Reason**: email, credenciais e PDF exigem servidor; um único processo em `pnpm run dev`.
- **Trade-off**: `vite preview` e build estático ficam sem API.
- **Scope**: todo o projeto.
- **Date**: 2026-10-08
- **Status**: active

### AD-006
- **Decision**: Vagas e envios em `node:sqlite` (`data/cv-studio.db`, journal DELETE, migrações por `user_version`), com exportação/importação CSV.
- **Reason**: registro de vagas sem banco rodando, arquivo único copiável como backup.
- **Trade-off**: banco binário, sem diff legível (use o CSV).
- **Scope**: `apps/api`, `packages/core/src/jobs.ts`, `data/`.
- **Date**: 2026-10-08
- **Status**: active

### AD-007
- **Decision**: Pitch por versão em `content/cv/<slug>.pitch.md` (texto puro com variáveis), até 20 pitches; envio SMTP com nodemailer e o currículo em PDF anexado, bloqueado enquanto houver variável pendente.
- **Reason**: cada candidatura leva pitch e currículo próprios.
- **Trade-off**: anexo exige `pnpm setup:pdf`; o pitch mais antigo é apagado ao passar do limite.
- **Scope**: `packages/core/src/pitch.ts`, `apps/api`, `apps/web`.
- **Date**: 2026-10-08
- **Status**: active (geração do anexo: AD-010; envio por agente: AD-011)

### AD-008
- **Decision**: Outlook por OAuth2 com código de dispositivo, client ID próprio em `.env.local` e tokens renovados na API, gravados em `data/mail-account.json` (0600).
- **Reason**: Outlook.com recusa SMTP com senha de aplicativo.
- **Trade-off**: cada pessoa registra o aplicativo na Microsoft uma vez.
- **Scope**: `apps/api`, `docs/email-outlook.md`.
- **Date**: 2026-10-08
- **Status**: active

### AD-009
- **Decision**: Gmail/custom com senha de app e "Salvar e testar" que autentica antes de substituir a conta; a UI só mostra conectado com `verified`.
- **Reason**: salvar senha não prova que o provedor aceitou o login.
- **Trade-off**: uma conta de envio por instalação; exige verificação em duas etapas na Conta Google.
- **Scope**: `apps/api`, `apps/web`, `docs/email-gmail.md`.
- **Date**: 2026-10-08
- **Status**: active

### AD-010
- **Decision**: Renderizador único do currículo (`ResumeMarkdown` + `resume.css` de `packages/core`), usado pela UI e por `apps/api/src/resume-html.ts`, que imprime em A4 com o Chromium do Playwright, sem a UI aberta.
- **Reason**: prévia, Exportar PDF, anexo e `pnpm cv pdf` iguais e candidatura sem interface.
- **Trade-off**: WeasyPrint recusado (renderiza diferente da prévia); quebra em `<tr>` depende da checagem de overflow.
- **Scope**: `packages/core/src/resume.ts`, `packages/core/src/resume.css`, `apps/api/src/resume-html.ts`.
- **Date**: 2026-10-08
- **Status**: active

### AD-011
- **Decision**: Candidatura completa pelo CLI (`pnpm cv job list|add|update|preview|send`), com a mesma montagem e envio da API; agente só envia com `--yes` após prévia e confirmação explícita daquele envio.
- **Reason**: a candidatura precisa funcionar só pelo terminal, com as mesmas regras de bloqueio da UI.
- **Trade-off**: o envio por agente depende da disciplina da skill; CLI e UI juntos podem renovar o token Outlook duas vezes.
- **Scope**: `apps/api/src/applications.ts`, `apps/api/scripts/cv.ts`, `AGENTS.md`, `.agents/skills/cv-studio`.
- **Date**: 2026-10-08
- **Status**: active

### AD-012
- **Decision**: Currículos, pitches, vagas e credenciais ficam só na máquina de cada pessoa (`content/cv/*`, `data/`, `output/`, `.env.local` no `.gitignore`); clone novo começa vazio com `pnpm cv init`.
- **Reason**: vários usuários e contribuidores no mesmo repositório, sem expor dados pessoais nem conflitar no banco.
- **Trade-off**: sem histórico das versões; o backup é do usuário.
- **Scope**: `.gitignore`, `apps/api`, `.agents/skills/cv-studio`.
- **Date**: 2026-10-09
- **Status**: active

### AD-013
- **Decision**: Busca, avaliação de fit, revisão independente, entrevista e upskill (adaptados do ai-job-search, MIT) ficam na skill `cv-studio`; o único código novo é determinístico: `pnpm cv job check` (guard de integridade da descrição de vaga, porte do `posting_guard.py` sem dependência nova) e `pnpm cv job show`. Perfil de busca e relatórios ficam em `content/` (`perfil.md`, `busca/`, `entrevistas/`, `upskill/`), fora do Git; a shortlist não é cadastrada sem escolha do usuário e a nota de fit só aparece nos relatórios.
- **Reason**: manter a IA só no editor (AD-004) e checar de forma determinística o texto de terceiros antes que ele chegue ao agente, sem criar estado novo no banco antes do funil.
- **Trade-off**: o guard é consultivo e não pega manipulação escrita de forma natural; a memória da busca depende dos relatórios em `content/busca/`.
- **Scope**: `apps/api/src/posting-guard.ts`, `apps/api/scripts/cv.ts`, `.agents/skills/cv-studio`, `.gitignore`.
- **Date**: 2026-12-01
- **Status**: active

### AD-014
- **Decision**: Na candidatura, todo requisito da vaga sem evidência vira **compromisso** por padrão (o candidato vai estudá-lo antes do envio), além de comprovado e lacuna (lacuna só se ele recusar). O compromisso entra no CV com o termo da vaga só onde o estudo pode torná-lo verdade: competências técnicas, resumo e a seção `## Projetos`, com o projeto do roadmap. Nunca em bullet ou stack de empresa real, nem como métrica, cargo, data, formação ou certificado, e sem dizer que está em estudo. Versão com compromisso pendente não é enviada pelo agente: ele mostra o roadmap (`content/upskill/`) e só libera quando o candidato diz que cumpriu e onde praticou cada item, que então entra no base. Os compromissos ficam nas notas da vaga.
- **Reason**: o usuário quer CVs com 100% de cobertura da vaga e se compromete a aprender o que falta. Habilidade e projeto se tornam verdade com o estudo; um trabalho numa empresa no passado, não. Por isso só esses lugares.
- **Trade-off**: o bloqueio é só do agente: o botão Enviar da aba Vagas e o `job send` não sabem o que é compromisso. A nota de fit continua sendo a avaliação honesta do perfil atual, não os 100% de cobertura.
- **Scope**: `.agents/skills/cv-studio` (`SKILL.md`, `references/writing.md`, `upskill.md`, `evaluation.md`, `system.md`), `AGENTS.md`.
- **Date**: 2026-12-12
- **Status**: active

### AD-015
- **Decision**: A skill `tlc-spec-driven` e o store de lições (`.specs/LESSONS.md`, `.specs/lessons.json`, `lessons.py`) saem do repo. A ordem das fases (spec → design → tasks → execução → validation) fica descrita na própria `cv-studio-spec-driven`.
- **Reason**: menos conceitos no harness. Os documentos em `.specs/` e as ADs cobrem o que é necessário, e o store de lições nunca passou da fase de candidatas.
- **Trade-off**: perde-se o Verifier formal e a lição candidata L-001 (validar a forma do número antes de `Number()` no `parseJob`).
- **Scope**: `.agents/skills/`, `.claude/skills/`, `.specs/`, `AGENTS.md`, `CLAUDE.md`, `biome.json`.
- **Date**: 2026-12-12
- **Status**: active

### AD-016
- **Decision**: `AGENTS.md` guarda só o que toda sessão precisa: regras que não podem falhar, gatilho da candidatura, protocolo resumido, mapa e comandos. Procedimento fica na skill; detalhe técnico, no ADR ou no `feature.md`. `CLAUDE.md` traz só o que é do Claude Code.
- **Reason**: o arquivo é lido inteiro em toda sessão e repetia as skills e os ADRs, com risco de as cópias divergirem.
- **Trade-off**: um agente que não carrega skills precisa abrir o `SKILL.md` para ter o passo a passo da candidatura.
- **Scope**: `AGENTS.md`, `CLAUDE.md`, `docs/features/live-events/feature.md`.
- **Date**: 2026-12-27
- **Status**: active

## Handoff

_Nada pendente._
