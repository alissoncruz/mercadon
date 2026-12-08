# Plano: restante da vitrine em português do Brasil

Data: 2026-12-08
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Traduzir para português do Brasil os textos fixos que ainda aparecem em inglês na vitrine, fora da página inicial.

## Fora de escopo

Admin. Imports, cookies e nomes internos do Medusa. Nomes de produto e de coleção que vêm do banco. Página inicial, que já está em português. Preço, promoção, entrega e a logo.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: produto em `apps/storefront/src/modules/products/`, carrinho em `apps/storefront/src/modules/cart/` e `apps/storefront/src/modules/common/components/cart-totals/`, checkout em `apps/storefront/src/modules/checkout/` e `apps/storefront/src/app/[countryCode]/(checkout)/`, conta em `apps/storefront/src/modules/account/`, pedido em `apps/storefront/src/modules/order/`, e as páginas de política, contato e busca em `apps/storefront/src/app/[countryCode]/(main)/`.

Quem só é chamado: o layout que já envolve essas rotas. Os `data-testid` em inglês ficam como estão.

## Passos

1. Traduzir a página do produto: informações, entrega e devolução, estoque e "Adicionar ao carrinho".
2. Traduzir o carrinho e os totais: subtotal, frete, impostos, total e o aviso para entrar na conta.
3. Traduzir o checkout: endereço, entrega, pagamento, revisão, cupom e os botões de continuar.
4. Traduzir conta, pedido, políticas, contato e busca, inclusive títulos da aba.

## Como provar

Com a vitrine no ar, abrir um produto, o carrinho, o checkout e a página de entrar. Os rótulos fixos estão em português do Brasil. A página inicial continua como está.

## Riscos

Há muitos textos soltos. Um rótulo fora desses módulos continua em inglês. Parte do checkout e da conta só aparece depois de preencher o endereço ou entrar, então um trecho pode passar sem ser visto na prova.

## Log

vitrine-pt-br — traduz o restante dos textos visíveis da vitrine para português do Brasil.
