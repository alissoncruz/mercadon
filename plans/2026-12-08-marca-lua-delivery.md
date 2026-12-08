# Plano: marca Lua Delivery

Data: 2026-12-08
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Trocar o nome visível da vitrine de Medusa para Lua Delivery e mostrar uma logo com a foto da lua no cabeçalho e no hero da página inicial.

## Fora de escopo

Renomear o framework Medusa, o admin ou os pacotes `@medusajs/*`. Traduzir o restante da vitrine. Mudar catálogo, preço, promoção, carrinho, checkout ou entrega. App nativo.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: `apps/storefront/src/lib/util/site.ts` (`STORE_NAME`), o hero em `apps/storefront/src/modules/home/components/hero/index.tsx`, o nome no menu em `apps/storefront/src/modules/layout/templates/nav/index.tsx`, o título da página inicial em `apps/storefront/src/app/[countryCode]/(main)/page.tsx`, e os textos fixos "Medusa Store" da vitrine. A logo entra em `apps/storefront/public/` e é usada no cabeçalho e no hero.

Quem só é chamado: o layout e as páginas que já leem `STORE_NAME`.

## Passos

1. Definir o nome visível como Lua Delivery, no lugar de Medusa Store e do título "Medusa Next.js Starter Template".
2. Incluir uma imagem da lua como logo da marca, com texto alternativo Lua Delivery.
3. Mostrar essa logo ao lado do nome no cabeçalho e no hero da página inicial.
4. Trocar os textos fixos da vitrine que ainda dizem Medusa Store para Lua Delivery.

## Como provar

Com a vitrine no ar, abrir `http://localhost:8000/br`. A aba e o cabeçalho mostram Lua Delivery, e a logo da lua aparece no cabeçalho e no hero. Buscar "Medusa Store" na vitrine não devolve o nome antigo.

## Riscos

Vários arquivos repetem "Medusa Store" fora de `STORE_NAME`; um título esquecido continua mostrando Medusa. A imagem da lua precisa ter contraste no fundo claro do hero e do cabeçalho.

## Log

marca-lua-delivery — troca o nome visível da vitrine para Lua Delivery e mostra a logo da lua.
