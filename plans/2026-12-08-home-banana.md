# Plano: página inicial no amarelo do modelo

Data: 2026-12-08
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Aplicar na página inicial o modelo amarelo: personagem de macacão e óculos ao lado da promoção, botões pretos e o nome Banana Delivery.

## Fora de escopo

Arte oficial do filme e a marca Minions. Admin, checkout, conta e o corpo das outras páginas. Catálogo, preços, regra de promoção e entrega. O desenho é o SVG próprio do modelo, não uma imagem baixada.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: o hero em `apps/storefront/src/modules/home/components/hero/index.tsx` e `apps/storefront/src/modules/home/components/hero/promo-carousel.tsx`, as faixas de categoria em `apps/storefront/src/modules/home/components/promotions-by-category/` e `apps/storefront/src/modules/home/components/featured-products/product-rail/index.tsx`, e o cabeçalho em `apps/storefront/src/modules/layout/templates/nav/index.tsx` e `apps/storefront/src/modules/layout/components/store-mark/index.tsx`. O nome visível passa a Banana Delivery em `apps/storefront/src/lib/util/site.ts`.

Quem só é chamado: a página inicial que já monta o hero e as promoções. Os `data-testid` ficam como estão.

## Passos

1. Trocar o nome visível de Lua Delivery para Banana Delivery.
2. Pintar o cabeçalho de azul de macacão e o hero de amarelo, com botões pretos e texto amarelo.
3. Colocar o personagem do modelo ao lado do nome, do preço promocional e dos botões Anterior e Próxima.
4. Mostrar Casa, Limpeza, Higiene e Alimentícios como cápsulas pretas, e manter os produtos em promoção abaixo.

## Como provar

Com a vitrine no ar, abrir `http://localhost:8000/br`. A página inicial está amarela, o cabeçalho azul, o nome é Banana Delivery e o personagem aparece ao lado da promoção. Anterior e Próxima trocam o produto. Uma página de produto continua com o texto que já tinha.

## Riscos

O cabeçalho aparece em todas as rotas, então o azul e o nome Banana Delivery saem da página inicial. O amarelo em texto sobre fundo claro fica ilegível; o preço promocional continua em texto escuro.

## Log

home-banana — aplica na página inicial o layout amarelo com o personagem de macacão.
