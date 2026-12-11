# Plano: entrega em casa em Piripiri

Data: 2026-12-11
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

A loja existe só para Piripiri-PI. No checkout, a única forma de receber é a entrega em casa nessa cidade, com preço fixo.

## Fora de escopo

Qualquer outra forma de envio, agora ou depois: Correios, transportadora, outra cidade, retirada, app de entregador e rastreio ao vivo. Pix, boleto e nota fiscal. Mudar o valor de R$ 12 já cadastrado. Catálogo, promoção e o menu de categorias.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: a zona da opção Entrega, hoje semeada em `apps/backend/src/migration-scripts/initial-data-seed.ts`, por um script novo em `apps/backend/src/migration-scripts/` que casa a cidade Piripiri com o estado PI do jeito que o checkout grava. O passo de entrega em `apps/storefront/src/modules/checkout/components/shipping/index.tsx`.

Quem só é chamado: `apps/storefront/src/lib/data/fulfillment.ts`, que já lista as opções do carrinho. A opção continua a do starter, código `entrega`, preço fixo de R$ 12.

## Passos

1. Ajustar a zona para reconhecer Piripiri e PI, inclusive quando o estado vier como PI e não como `br-pi`.
2. No checkout, com cidade Piripiri e estado PI, mostrar a opção Entrega com o valor de R$ 12.
3. Com outra cidade, não mostrar Entrega e escrever que a loja só entrega em Piripiri-PI.

## Como provar

Com a vitrine no ar, colocar um produto no carrinho e abrir o checkout. Em Rua Central 10, Piripiri, PI, a etapa de entrega mostra Entrega a R$ 12. Trocar a cidade para Teresina esconde Entrega e mostra a frase de que a entrega é só em Piripiri-PI.

## Riscos

O cadastro atual já rodou. Mudar só o script antigo não altera o banco que está no ar. O estado digitado no formulário pode não bater com o código interno da zona, e a opção some mesmo em Piripiri.

## Log

entrega-piripiri — mostra a entrega em casa de R$ 12 só para endereço em Piripiri-PI.
