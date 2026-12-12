# Como o CV Studio funciona

## Arquivos de uma versão

Tudo em `content/cv` é do usuário desta máquina e fica fora do Git (o `.gitignore` só deixa passar o `.gitkeep`). Um clone novo começa sem currículo: `pnpm cv init` cria o base.

```text
content/cv/
  <slug>.md            # conteúdo (fonte única do texto)
  <slug>.layout.json   # tokens de diagramação
  <slug>.meta.json     # {"name": "Nome da aba"}
  <slug>.pitch.md      # pitch do email desta versão (texto puro); base.pitch.md é o pitch base
```

- **Slug:** `^[a-z0-9]+(?:-[a-z0-9]+)*$`, até 80 caracteres e sem acentos (`slugify` em `packages/core/src/model.ts`). Arquivos fora desse padrão (ex.: `base copy.md`) são ignorados pela interface e apontados por `pnpm cv check`.
- **`.md`:** até 250000 caracteres.
- **`.meta.json`:** só `name`, com 1 a 120 caracteres. O campo `job` foi aposentado; a interface o descarta ao salvar. Sem meta, a aba usa o slug, e o base usa "Currículo base".
- **`.pitch.md`:** texto puro (sem Markdown nem HTML), até 20000 caracteres, enviado como corpo do email da candidatura. Variáveis preenchidas pela vaga no envio: `{{empresa}}`, `{{cargo}}`, `{{recrutadora}}` e `{{nome}}` (H1 do currículo). Outras variáveis são erro no `pnpm cv check`. Sem arquivo próprio, a versão usa `base.pitch.md`. **Limite de 20:** ao gravar um pitch novo além de 20 (sem contar o base), o mais antigo por data de modificação é apagado de vez; a versão volta a usar o pitch base.
- **`.layout.json`:** se faltar ou for inválido, vale o layout padrão. Tokens e faixas estão em `packages/core/src/model.ts` (`defaultLayout`, `layoutRanges`, `fonts`, `elementColorGroups`, `elementFontGroups`). `blockAlignments` guarda o alinhamento de trechos por posição no Markdown, com o texto original em `source`. Se o trecho mudar, o alinhamento é descartado sem afetar outro texto.

## Outros arquivos pessoais em `content/`

Fora do Git como `content/cv` (o `.gitignore` ignora `content/*`), lidos e escritos só por você; a interface não os mostra.

```text
content/
  perfil.md                     # perfil de busca: idiomas, local, autorização, cargos-alvo, objetivos (evaluation.md)
  busca/<AAAA-MM-DD>.md         # relatórios de busca; também a memória das vagas já vistas (search.md)
  entrevistas/<id>-<etapa>.md   # pacotes de preparação (interview.md)
  upskill/<AAAA-MM-DD>.md       # relatórios de lacunas e plano de estudo (upskill.md)
```

## CLI (`pnpm cv`)

Usa as mesmas regras da API local (`apps/api/src/repository.ts`, `apps/api/src/check.ts`).

| Comando | Efeito |
| --- | --- |
| `pnpm cv init [--file <arquivo.md>]` | Cria `base.md`, `.layout.json`, `.meta.json` e `.pitch.md` a partir do modelo vazio ou do Markdown informado; recusa se o base existir |
| `pnpm cv list` | Lista as versões e nomes; avisa quando falta o base |
| `pnpm cv new <slug> --name "<nome>" [--from base]` | Copia `.md`, `.layout.json` e o pitch da origem (ou o base) e grava o meta; falha se o slug existir ou se a origem não existir; avisa se o limite de 20 pitches apagou algum |
| `pnpm cv check [slug]` | Valida H1 único, ausência de HTML, layout, meta, pitch (variáveis) e nomes; exit ≠ 0 em erro |
| `pnpm cv pdf <slug> [--check]` | Gera `output/pdf/<slug>.pdf` (fora do Git) com o layout da versão; informa páginas e avisos (texto passando da margem, item/linha de tabela maior que uma página). Com `--check`, exit ≠ 0 se houver aviso |
| `pnpm cv job list` | Lista as vagas: id, cargo, empresa, status, nota de fit com o veredito, versão e email |
| `pnpm cv job add --resume <slug> --company "…" --role "…" [--recruiter "…"] [--email …] [--url …] [--source …] [--subject "…"] [--fit <0-100>] [--notes-file <arquivo>]` | Cadastra a vaga como **Rascunho** (mesma validação da interface) e imprime o id; `--fit` grava a nota da avaliação de fit (`--fit ""` apaga) |
| `pnpm cv job show <id>` | Mostra todos os campos da vaga, inclusive a descrição gravada em `notes` |
| `pnpm cv job check <url\|arquivo> [--out <arquivo>]` | Lê a vaga (baixa a URL ou lê o arquivo HTML/texto), remove conteúdo oculto e caracteres invisíveis, imprime primeiro a linha `guard:` (limpo, ⚠ com os trechos suspeitos ou recusado), depois `Redirecionado para <url>` se a URL mudou (veja `search.md`), e grava o texto limpo (padrão em `output/vagas/`). Saída 0 com ou sem ⚠, 1 sem texto, 2 erro de leitura |
| `pnpm cv job update <id> [mesmos campos]` | Altera os campos informados; status e data de candidatura seguem os envios |
| `pnpm cv job preview <id>` | Mostra De, Para, Assunto, Anexo (com páginas), pitch preenchido e pendências; grava o PDF em `output/pdf/` |
| `pnpm cv job send <id> [--yes]` | Sem `--yes`: mostra a prévia e sai com código 2, sem enviar. Com `--yes`: envia por SMTP com o PDF anexado, se não houver pendências e a conta estiver conectada |

## Markdown que o renderizador entende

`react-markdown` + `remark-gfm`, sem HTML bruto: tags como `<div>` e `<br>` não são renderizadas.

| Elemento | Uso no currículo |
| --- | --- |
| `# Nome` | Único H1, primeira linha |
| Parágrafo logo após o H1 | Vira o **subtítulo** (estilo próprio): cargo e palavras-chave |
| Parágrafo seguinte | Contatos em links Markdown: `[texto](mailto:…)`, `[texto](tel:+55…)`, `[LinkedIn](https://…)`, separados por ` · ` |
| `## Seção` | Seções, com linha inferior: Resumo profissional, Competências técnicas, Experiência profissional, Projetos (compromissos, `writing.md`), Formação acadêmica, Informações adicionais |
| `### Cargo — Empresa` | Uma experiência |
| `**Mmm/AAAA – Presente**` | Período, em linha própria logo após o H3 |
| `- bullet` | Realizações |
| `**Stack:** …` | Linha final da experiência |
| Tabela GFM | Aceita e usada em "Competências técnicas" (Área \| Tecnologias); o PDF mantém o texto selecionável |

Sem emojis decorativos, estilos inline ou instruções dentro do conteúdo.

## Como a interface reage aos arquivos

- **Aba = arquivo.** "+ Nova Versão" grava o trio na hora (no modo local), copiando a aba aberta.
- **Autosave.** Edições na interface são gravadas cerca de 0,8 s depois da última alteração. O botão Save força a gravação imediata.
- **Sincronização ao vivo.** A API Express local (`apps/api`, montada no servidor de dev do Vite, na mesma origem da interface) observa `content/cv` e avisa a interface por server-sent events (`/api/events`). A interface relê currículos e pitches e então:
  - abas sem edições pendentes passam a mostrar o disco;
  - arquivos novos abrem abas;
  - arquivos removidos fecham abas.
- **Conflito.** Se o usuário tiver uma edição ainda não gravada e o arquivo mudar no disco, a aba mostra um aviso com **Recarregar do arquivo**, **Baixar meu Markdown** e **Manter minha versão**, e o autosave dessa aba pausa. Para evitar isso, grave quando o usuário não estiver editando a mesma aba, ou avise que você vai alterá-la.
- **Fechar uma aba exclui** os arquivos da versão, inclusive o pitch (no modo local), sem cópia em lugar nenhum.
- **Revisão (SHA-256).** A API recusa com 409 uma gravação feita sobre uma versão desatualizada. Suas edições diretas no disco não passam por essa checagem; a interface as detecta pela sincronização.
- **Base ausente:** com `content/cv` vazio, a interface mostra o estado vazio e a primeira versão criada nela é gravada como `base`.
- **Modo estático** (`pnpm run build`): sem gravação. Rascunhos ficam no `localStorage`, e "Download" exporta o trio para colocar em `content/cv`.

## Vagas e email

A aba **Vagas** guarda as candidaturas em `data/cv-studio.db` (SQLite nativo do Node, local e fora do Git) e envia o email por SMTP com o pitch da versão escolhida e o PDF dela anexado. Acima da tabela, um funil mostra cadastradas, candidaturas, entrevistas, ofertas e recusadas pelo status atual, com as taxas e a nota de fit média de cada etapa. A conta SMTP fica em `data/mail-account.json`. A skill altera vagas só pelo `pnpm cv job`; **nunca edita `data/` direto nem lê `mail-account.json`**. O envio acontece de duas formas: o usuário clica em **Enviar email** na prévia ✈ da aba Vagas, ou a skill roda `pnpm cv job send <id> --yes` depois de mostrar a prévia (`pnpm cv job preview`) e receber a confirmação explícita daquele envio. Vagas criadas pelo CLI chegam à interface aberta pelo evento `jobs` de `/api/events`. Conectar a conta de email (Gmail com senha de app, Outlook com login Microsoft) é sempre feito pelo usuário na interface.

## Git

O repositório guarda só código, skill e documentação. `content/*` (currículos, perfil e relatórios), `data/`, `output/` e `.env.local` estão no `.gitignore`: nunca faça commit, `git add -f` ou push deles, e não há histórico para recuperar o que for apagado. Código só é commitado quando o usuário pedir.

## Impressão

Há um só desenho de página: o componente `ResumeMarkdown` e o `resume.css` de `packages/core`, com os tokens de `<slug>.layout.json` (gravados pelo painel de design da interface). A exportação da interface usa `window.print()` sobre esse desenho; o anexo do email e o `pnpm cv pdf` usam `apps/api/src/resume-html.ts`, que monta a mesma página sem a interface, e o Chromium do Playwright a imprime com `@page` A4 e as margens do layout (exige `pnpm setup:pdf` uma vez, não exige `pnpm run dev`). Cabeçalhos ficam junto da experiência seguinte, e bullets e linhas de tabela não quebram. Escala 100%, sem cabeçalhos/rodapés do navegador e com gráficos de fundo ativados para papel colorido.
