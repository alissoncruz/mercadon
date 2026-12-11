# Plano: menu de categorias à direita

Data: 2026-12-11
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Mostrar na vitrine um menu à direita com as categorias dos produtos, para o cliente abrir uma categoria e ver os itens.

## Fora de escopo

Admin, checkout e conta. Criar categoria nova, mudar preço, promoção ou entrega. Trocar a busca que já existe. A lista usa as coleções que a loja já trata como categoria: Casa, Limpeza, Higiene e Alimentícios.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: o layout da vitrine em `apps/storefront/src/app/[countryCode]/(main)/layout.tsx` e um menu novo em `apps/storefront/src/modules/layout/components/category-menu/index.tsx`. As coleções vêm de `apps/storefront/src/lib/data/collections.ts`.

Quem só é chamado: a página da coleção em `apps/storefront/src/app/[countryCode]/(main)/collections/[handle]/page.tsx`. Os `data-testid` que já existem ficam como estão.

## Passos

1. Listar as coleções no menu da direita, cada uma com link para a própria página.
2. Manter o menu visível no desktop, ao lado do conteúdo. No celular, um botão abre e fecha o mesmo menu.
3. Destacar a categoria da página atual quando o cliente já estiver dentro dela.

## Como provar

Com a vitrine no ar, abrir `http://localhost:8000/br`. O menu à direita mostra Casa, Limpeza, Higiene e Alimentícios. Clicar em Alimentícios abre os produtos dessa categoria. Numa tela estreita, o botão abre e fecha o menu.

## Riscos

O menu aparece em todas as páginas da vitrine, inclusive produto e carrinho. O checkout fica de fora. Se não houver coleção, o menu não aparece.

## Log

menu-categorias — mostra um menu à direita com as categorias para o cliente abrir os produtos.
