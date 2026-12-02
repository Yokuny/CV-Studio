# Busca de vagas

Encontrar vagas novas e abertas compatíveis com o perfil e entregar uma shortlist de triagem. Adaptada
do ai-job-search (MIT). Usa a pesquisa web do seu editor; o projeto não tem CLIs de portal. Antes,
leia `evaluation.md`: a triagem usa os mesmos gates, dimensões e faixas.

## Entrada

- `content/perfil.md` (sem ele, monte-o como em `evaluation.md`) e `content/cv/base.md`.
- `pnpm cv job list` e os relatórios anteriores em `content/busca/*.md`: são a memória do que já foi
  visto. Não releia relatórios inteiros se forem muitos; procure neles as URLs e os pares empresa+cargo.
- Argumentos do usuário: foco ("só backend"), "ampla" (todas as prioridades), quantidade da shortlist
  (padrão 5).

## 1. Consultas

- Por **função**, não por um título: cada prioridade de "Cargos-alvo" do perfil tem vários títulos
  plausíveis. Padrão: prioridades 1 a 3; "ampla": todas; com foco: a prioridade que casa com ele e 2 ou 3
  consultas próprias.
- Escreva cada consulta em cada idioma do perfil, traduzida de forma idiomática.
- Formas úteis: `site:<portal> "<título>" <cidade>`, `site:linkedin.com/jobs "<título>"`, páginas de
  carreira de empresas, "<título> remoto".
- Janela: vagas dos **últimos 14 dias**. Sem data visível, inclua e marque "data desconhecida". Prazo
  futuro não dispensa a janela.
- Filtre pelo local e modelo de trabalho do perfil.

## 2. Filtrar antes de abrir

Pelo título e trecho do resultado, descarte o que claramente não serve. Descarte também duplicados:

- URL igual (sem `/` final) a uma vaga cadastrada, a um relatório anterior ou a outro resultado desta
  busca;
- mesmo par empresa+cargo normalizado (minúsculas, sem acentos nem pontuação) já cadastrado ou já
  visto.

Duas ou mais publicações da mesma empresa com o mesmo texto, mudando só cidade ou título, viram uma
linha ("publicada igual em 6 cidades"). É só um sinal de cautela: não muda a nota nem acusa o
empregador.

## 3. Ler e checar

Para cada resultado promissor (até 10 por busca; o resto fica para a próxima, listado como adiado):

```sh
pnpm cv job check <url>
```

- Use o texto limpo que o comando grava. ⚠ no veredito: mostre os trechos no relatório e não leve a
  vaga à shortlist sem o usuário ver.
- Saída 1 (sem texto) ou leitura falha (login, 403, 404, timeout, conteúdo que não bate com o título):
  procure a mesma vaga na página do empregador e rode o `check` nela; se não der, liste como
  **inacessível** com o erro de uma linha.
- Uma vaga só é **encerrada** com prova: a página diz que fechou, o prazo passou ou o link redireciona
  para a listagem. O `check` imprime `Redirecionado para <url>` logo abaixo do veredito sempre que a URL
  muda, inclusive em saltos inofensivos (`http`→`https`, domínio ou caminho novo da mesma vaga): só conta
  como encerrada quando o destino é uma listagem ou traz um marcador de erro (`error=true`,
  `job_not_found`, `error=404`) e o texto limpo não é a vaga. Encerradas não vão para a shortlist. HTTP 404
  sozinho não é prova: a vaga vai para "Inacessíveis".
- Guarde de cada vaga: cargo, empresa, local, URL que abre a vaga (não uma listagem com `#fragmento`),
  data de publicação e prazo só se estiverem escritos (nunca deduza), tipo de contratação só se estiver
  escrito.

## 4. Pontuar (triagem)

Aplique `evaluation.md` a cada vaga lida, **só a partir do texto lido**. Sem pesquisa de empresa nesta
etapa: é triagem; a avaliação completa refaz tudo antes de escrever qualquer coisa.

- Gate de local ou idioma em FALHA: vai para "Excluídas" com o motivo. ALERTA fica, com ⚠ e a nota.
- Prazo em até **7 dias**: 🔥, e ganha nos empates.
- Publicada há mais de **30 dias**: ⚠ com a idade ("publicada há 41 dias"); nunca exclui. Sem data, sem
  sinal.
- Tipo de contratação fora do que o perfil aceita: ⚠.
- Até 3 pontos fortes e 3 lacunas por vaga, em texto simples.

## 5. Relatório (`content/busca/<AAAA-MM-DD>.md`)

Grave e mostre ao usuário. Se já existir um relatório no dia, acrescente `-2`, `-3`.

```markdown
# Busca de vagas — AAAA-MM-DD

Consultas: … · Encontradas: N · Novas lidas: N · Shortlist: N

> Notas de triagem, a partir do texto da vaga. A avaliação completa é refeita antes de qualquer
> candidatura.

## Shortlist
| # | Nota | Veredito | Cargo | Empresa | Local | Prazo | 🔥 | URL |

## Por que estas
- **#1** — 2 ou 3 pontos fortes · a lacuna honesta · tipo de contratação, se conhecido

## Prazo próximo
## Abaixo do corte (nota < 45, com o motivo em uma linha)
## Excluídas (local, idioma, encerrada)
## Inacessíveis (erro em uma linha; "pode continuar aberta")
## Adiadas (não lidas nesta busca)
```

- Toda linha tem a URL. Vaga com guard diferente de "limpo" leva ⚠.
- Para as vagas da shortlist, ofereça dois links de busca de pessoas no LinkedIn ("<Empresa>
  recrutador" e "<Empresa> <cargo>"), só como links: não abra nem afirme que são contatos.
- Nunca invente vaga. Só vagas abertas.

## 6. Escolha do usuário

Pergunte quais números seguir. Nada é cadastrado sem escolha.

- **Candidatar:** siga o fluxo de candidatura do `SKILL.md` com o texto limpo daquela vaga.
- **Guardar para depois:** cadastre como Rascunho na versão base, com o texto limpo que o `job check`
  gravou:
  ```sh
  pnpm cv job add --resume base --role "<cargo>" [--company "<empresa>"] --url <link> --source "<portal ou site>" --fit <nota da triagem> --notes-file <texto limpo>
  ```
  `notes` tem limite de 10000 caracteres: passando disso, grave requisitos e responsabilidades sem
  resumir com palavras suas.
