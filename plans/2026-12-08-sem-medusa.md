# Plano: tirar Medusa do que a pessoa vê

Data: 2026-12-08
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Apagar o nome Medusa de todo texto e logo visíveis na vitrine, e usar Lua Delivery no lugar quando a frase fala da loja.

## Fora de escopo

Imports `@medusajs/*`, nomes de cookie, componentes internos e o admin. Renomear isso quebra a loja e não aparece para quem compra. Catálogo, preço, promoção, carrossel e entrega.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: a coluna e o crédito no rodapé em `apps/storefront/src/modules/layout/templates/footer/index.tsx` e `apps/storefront/src/modules/layout/components/medusa-cta/index.tsx`, o mesmo crédito no checkout em `apps/storefront/src/app/[countryCode]/(checkout)/layout.tsx`, a descrição em `apps/storefront/src/app/[countryCode]/(main)/page.tsx`, o texto do pedido em `apps/storefront/src/modules/checkout/components/review/index.tsx` e o aviso em `apps/storefront/src/modules/policies/templates/index.tsx`.

Quem só é chamado: o layout que já mostra o rodapé.

## Passos

1. Remover a coluna "Medusa" do rodapé e o crédito "Feito com" que desenha a palavra Medusa, no rodapé e no checkout.
2. Trocar a descrição da aba para uma frase da Lua Delivery, sem citar Medusa.
3. Trocar "Medusa Store" no texto de confirmar o pedido por Lua Delivery.
4. Trocar o aviso de política que cita o starter Medusa por um texto da Lua Delivery.

## Como provar

Com a vitrine no ar, abrir `http://localhost:8000/br`. O rodapé não mostra Medusa nem a logo da palavra Medusa. A descrição da aba não cita Medusa. No checkout, o texto de confirmar o pedido diz Lua Delivery.

## Riscos

O código continua importando Medusa. Uma busca no fonte ainda acha o nome, e isso é esperado. Um texto visível esquecido, como o do checkout partido em duas linhas, mantém Medusa na tela.

## Log

sem-medusa — tira o nome Medusa do que a vitrine mostra e usa Lua Delivery no lugar.
