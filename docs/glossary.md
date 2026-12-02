# Glossário

| Termo | Significado |
| --- | --- |
| Currículo base | Fonte de fatos profissionais em `base.md`, criada com `pnpm cv init` e local de cada usuário |
| Versão | Cópia independente para uma oportunidade |
| Slug | Identificador de arquivo em minúsculas, números e hífens |
| Layout | JSON de tipografia, cores, margens e espaçamento |
| Token CSS | Variável `--cv-*` aplicada ao currículo |
| Rascunho | Alteração ainda não gravada: instantes antes do autosave no modo local, ou no navegador no modo estático |
| Autosave | Gravação automática da aba em `content/cv` após editar (modo local) |
| Salvar versão | Gravar arquivos locais imediatamente; nunca vão para o Git |
| Conflito | Edição pendente numa aba cujo arquivo mudou no disco; pede escolha do usuário |
| `pnpm cv` | CLI usado pela skill `cv-studio`: versões (`init`, `list`, `new`, `check`), PDF (`pdf`) e vagas (`job list/show/add/update/check/preview/send`) |
| Revisão | Hash para detectar alterações concorrentes |
| Arquivos pessoais | `content/*` (currículos, perfil de busca e relatórios) e `data/`: ficam só na máquina do usuário, fora do Git |
| Perfil de busca | `content/perfil.md`: idiomas, local, autorização de trabalho, cargos-alvo, objetivos e deal-breakers; preferências, não fatos do currículo |
| Avaliação de fit | Gates (elegibilidade, idioma, local) + nota 0–100 em quatro dimensões e veredito, feita pela skill antes da candidatura; não é pontuação ATS |
| Guard | `pnpm cv job check`: limpa a descrição de vaga (conteúdo oculto, caracteres invisíveis) e avisa com ⚠ quando há instruções ou texto escondido |
| Nota de fit | Nota geral (0–100) da avaliação de fit gravada na vaga (`fitScore`), com o veredito derivado das faixas em `packages/core/src/jobs.ts` |
| Funil | Painel da aba Vagas: cadastradas → candidaturas → entrevistas → ofertas (e recusadas), pelo status atual, com taxas e nota média por etapa |
| Shortlist | Vagas novas da busca, pontuadas na triagem e gravadas em `content/busca/`; só viram vaga cadastrada quando o usuário escolhe |
| Revisão independente | Segunda leitura do CV e do pitch (subagente somente leitura, quando houver): grounding factual, cobertura de termos e armadilhas de eco |
| Armadilha de eco | Palavra de voz ou trecho de 5+ palavras copiado da vaga ou do site da empresa |
| Contexto da vaga | Descrição, stack e responsabilidades para personalização |
| Exportar PDF | Impressão nativa A4 com texto selecionável |
| Prévia do email | Email exatamente como será enviado (De, Para, Assunto, pitch preenchido, anexo e pendências): ✈ na aba Vagas ou `pnpm cv job preview` |
| Candidatura completa | Fluxo da skill: versão + pitch + PDF + vaga + prévia; o envio só ocorre após confirmação explícita do usuário |
| ATS | Sistema de triagem; formato simples ajuda leitura, sem garantia de aprovação |
