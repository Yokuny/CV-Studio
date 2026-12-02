# Guia rápido

O CV Studio roda no seu computador. A interface edita e envia; a IA do seu editor (Claude Code, Codex…)
escreve, avalia e busca. Detalhes no [README](README.md).

## Começar (uma vez)

```sh
pnpm install
pnpm setup:pdf
pnpm cv init
pnpm run dev        # http://localhost:5173
```

Depois peça à IA: “transcreva meu currículo para o base” e anexe o PDF ou texto.

## O que pedir à IA

| Você diz | O que acontece |
| --- | --- |
| Cola a descrição de uma vaga | Avalia o fit, pergunta o que falta, cria o CV e o pitch da vaga, cadastra a vaga e mostra a prévia do email |
| “Vale a pena esta vaga?” | Avaliação de fit: nota 0–100 e veredito, sem escrever nada |
| “Procure vagas de …” | Busca na web pelo seu perfil e entrega uma shortlist pontuada |
| “Prepare a entrevista da vaga X” | Pesquisa da empresa, respostas STAR com os seus fatos, perguntas para fazer e simulação no chat |
| “O que devo estudar?” | Plano de upskill com as lacunas das vagas que você persegue |
| “Revise o currículo” | Aponta o que melhorar; edita só se você pedir, sem inventar fatos |

A IA nunca envia email sem o seu “sim” para aquele envio.

## Na interface

- **Abas** = versões do currículo. Edite o conteúdo e o design; tudo salva sozinho. Fechar uma aba exclui a versão.
- **Pitch**: o texto do email de cada versão.
- **PDF**: prévia de impressão A4, o mesmo arquivo anexado ao email.
- **Vagas**: lista com nota de fit, status e funil. ✈ mostra o email pronto e envia.
  Conecte a conta antes em **Conectar email** (Gmail ou Outlook).

## Onde ficam seus dados

Só na sua máquina, fora do Git: currículos em `content/cv/`, vagas em `data/`, PDFs em `output/`.
