# Plano: promoções na página inicial

Data: 2026-12-08
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Na página inicial da vitrine, mostrar produtos em promoção agrupados pelas categorias Casa, Limpeza, Higiene e Alimentícios. O preço promocional aparece em real, menor que o preço original.

## Fora de escopo

Cupom, campanha com código e regra de carrinho. Pix, boleto e nota fiscal. Traduzir o restante da vitrine. Criar outra árvore de categorias além das coleções já semeadas. Trocar carrinho, checkout, entrega ou admin. App nativo.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: `apps/storefront/src/app/[countryCode]/(main)/page.tsx` e um bloco novo em `apps/storefront/src/modules/home/`. O seed em `apps/backend/src/migration-scripts/initial-data-seed.ts` ganha um preço promocional de exemplo em cada coleção.

Quem só é chamado: coleções e preços do Medusa. A página inicial continua com o hero. A lista atual de produtos da coleção permanece.

## Passos

1. Tratar como promoção a variante cujo preço calculado em BRL é menor que o preço original.
2. Na página inicial, renderizar uma seção por coleção que tenha ao menos uma promoção, com o nome da coleção e esses produtos.
3. Omitir a seção da coleção que não tiver promoção.
4. Semear um preço promocional em um produto de cada coleção: Casa, Limpeza, Higiene e Alimentícios.
5. Exibir o preço original e o preço promocional em real.

## Como provar

Com backend e vitrine no ar, abrir `http://localhost:8000/br`. A página mostra quatro grupos, um por categoria, e em cada um o produto semeado com preço menor que o original. Uma coleção sem preço promocional não aparece nessa área. O mesmo produto segue comprável pelo fluxo que a loja já tem.

## Riscos

O starter já lista todos os produtos da coleção na mesma página; a área nova precisa ser distinguível dessa lista. Preço promocional depende do preço calculado do Medusa para a região Brasil. Sem um preço menor que o original, a seção da categoria some.

## Log

promocoes-home — mostra na página inicial os produtos em promoção, agrupados por categoria.
