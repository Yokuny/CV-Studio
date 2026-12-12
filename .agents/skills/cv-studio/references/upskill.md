# Upskill

Mapear as lacunas de habilidade entre o candidato e as vagas que ele persegue e montar um plano de
estudo com recursos reais. Adaptada do ai-job-search (MIT).

## Modos

- **Agregado** (sem vaga indicada): vagas cadastradas (`pnpm cv job list` mostra a nota de fit gravada;
  `pnpm cv job show <id>`, a descrição) mais as vagas das shortlists em `content/busca/` com nota ≥45 (Moderada para cima).
  Tire as que falharam no gate de local ou idioma e diga quantas; ALERTA fica.
- **Por vaga** (id cadastrado, URL ou texto): só os requisitos daquela vaga. URL ou texto passa antes por
  `pnpm cv job check`.
- **Roadmap de compromissos** (passo 11 da candidatura): por vaga, mas o plano cobre **todos** os
  compromissos, sem corte por prioridade, e termina no projeto da seção `## Projetos` do CV como
  exercício final, com o que ele precisa entregar. O relatório abre com a lista de compromissos e o
  slug da versão.

## 1. Diferença de habilidades

- **Agregado:** junte duplicados (empresa+cargo). Use as lacunas já registradas nas shortlists; só infira
  de cargo e descrição quando não houver lacuna registrada. Pese cada vaga por `(100 − nota)/100`, preferindo a
  nota gravada na vaga à do relatório; vaga sem nota pesa 1 e é contada à parte. Pontuação da habilidade = soma dos pesos das vagas em que aparece.
- **Por vaga:** obrigatórias antes de desejáveis, em ordem alfabética dentro de cada grupo.
- Tire o que já está no `base.md`, com tolerância ("Python" cobre "scripts em Python").

## 2. Síntese

Acrescente lacunas que a diferença não pega, marcadas `[domínio]`, `[comportamental]`, `[ferramenta]`
ou `[certificação]`, sem duplicar.

## 3. Mapa de calor

`Prioridade | Habilidade/área | Tipo | Origem`

- **Crítica:** pontuação alta, ou lacuna de domínio na maioria das vagas.
- **Alta:** pontuação moderada, ou lacuna comportamental/ferramenta recorrente.
- **Média:** menor frequência. **Baixa:** pontual.
- Origem no agregado: "6 vagas (4 lacunas registradas, 2 inferidas), pontuação 3,4". Por vaga:
  obrigatória → Crítica/Alta, desejável → Média, sintetizada → Média/Baixa.

Mostre o mapa antes do plano.

## 4. Plano

- Cobre Crítica e Alta (e Média, se houver menos de 5 lacunas no total). Baixa fica só no mapa.
- Para cada lacuna, pesquise na web com o ano atual e escolha **2 ou 3 recursos** dos resultados reais
  (nunca invente nome ou URL), cada um com nome, URL e o motivo em uma linha. Prefira laboratórios
  práticos, documentação oficial para ferramentas e livros para domínio.
- Direção de estudo a partir do que o candidato já sabe (o que pular, por onde começar) e estimativa de
  tempo realista (na dúvida, para mais). Agrupe por tema.

## 5. Ordem de estudo

`# | Tema | Tipo | Tempo estimado | Observação`, com o total. Dependências primeiro, depois Crítica → Alta →
Média; vitórias rápidas (~5 h) podem subir; domínio e comportamental por último, junto com projetos.

## Relatório

`content/upskill/<AAAA-MM-DD>.md` (por vaga: `<AAAA-MM-DD>-<empresa>-<cargo>.md`, em slug). Sempre grave.

```markdown
# Upskill — AAAA-MM-DD
Modo: agregado (N vagas) | por vaga: <Cargo> — <Empresa>

## Desde o último relatório   (só no agregado, se houver anterior)
- Fechadas (agora no base): …
- Novas: …

## Mapa de calor
## Plano
## Ordem de estudo
```

Habilidade que o candidato disser ter aprendido entra no `base.md` só pelo fluxo "atualizar o base", com
onde e como foi usada.
