# Plano: stage na Railway

Data: 2026-12-14
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

O stage roda na nuvem. O banco fica no projeto Neon que já existe. O backend e a vitrine são dois serviços na Railway, com Node 22, sempre ligados. A máquina local deixa de ser o lugar do stage.

## Fora de escopo

Criar um segundo projeto Neon. Usar Neon Functions, armazenamento ou fila: o projeto está em aws-sa-east-1, e esses serviços não existem nessa região. Apagar o Postgres local. Redis pago, domínio próprio, Pix, boleto e nota fiscal. Trocar o `apps/backend/.env` local para o endereço do Neon. Criar outra conta na Railway.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: `apps/backend/.env.template`, um `apps/storefront/.env.template` novo, e a configuração dos dois serviços da Railway neste repositório. Os segredos do stage ficam só nas variáveis da Railway.

Quem só é chamado: o projeto Neon `fragrant-meadow-56836443`, `medusa build`, `medusa start`, `next build` e `next start`. A vitrine lê `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, `NEXT_PUBLIC_DEFAULT_REGION` e `NEXT_PUBLIC_BASE_URL`. Essas variáveis públicas entram no build da vitrine.

## Passos

1. Documentar nos templates as variáveis do stage, sem senha e sem chave. Banco no Neon, CORS com os endereços públicos da Railway, `STORE_CITY=Piripiri` e `STORE_PROVINCE=br-pi`. Na vitrine, região `br` e a chave publicável criada nesse banco.
2. Criar dois serviços na Railway a partir deste repositório: um com raiz em `apps/backend` e outro em `apps/storefront`. Os dois usam Node 22.23.4 ou mais novo, `pnpm run build` e `pnpm run start`. Não usar `medusa develop`.
3. Ligar o backend ao Neon que já existe e gravar a chave publicável só nas variáveis da Railway. Os dois serviços ficam acordados.

## Como provar

A vitrine e o admin abrem pelos endereços da Railway. `GET` em `/health` do backend responde. O `DATABASE_URL` do `apps/backend/.env` local continua em localhost. Um produto aparece na vitrine pública.

## Riscos

A Railway dorme o serviço se o plano deixar. O primeiro acesso depois disso falha ou demora. A chave publicável do banco local não vale no Neon. Se as variáveis `NEXT_PUBLIC_` faltarem no build, a vitrine sobe sem falar com o backend. Se o CORS ficar em localhost, o navegador bloqueia a loja. Um processo de backend usa o barramento de eventos em memória.

## Log

stage-cloud — sobe o stage na Railway, com o banco no Neon que já existe.
