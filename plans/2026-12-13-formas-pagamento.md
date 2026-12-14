# Plano: formas de pagamento

Data: 2026-12-13
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

No checkout, no lugar de Manual Payment, o cliente escolhe pagar na retirada, cartão de crédito, cartão de débito ou dinheiro. A escolha fica gravada no pedido. O site não cobra o cartão.

## Fora de escopo

Cobrança online, número do cartão, maquininha, Pix, boleto e nota fiscal. Nova forma de receber o pedido: continua só a Entrega em casa em Piripiri-PI. "Pagar na retirada" é a forma de pagar quando o pedido é entregue, e não abre retirada na loja. Traduzir o resto da confirmação. Mudar o frete de R$ 12.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: um módulo de pagamento em `apps/backend/src/modules/`, registrado em `apps/backend/medusa-config.ts`. Um script novo em `apps/backend/src/migration-scripts/` liga as quatro formas à região Brasil e tira `pp_system_default` da lista do checkout. A etapa de pagamento em `apps/storefront/src/modules/checkout/components/payment/index.tsx`, os nomes em `apps/storefront/src/lib/constants.tsx` e o aviso em `apps/storefront/src/modules/checkout/components/payment-test/index.tsx`. A confirmação em `apps/storefront/src/modules/order/components/payment-details/index.tsx` mostra o nome escolhido.

Quem só é chamado: a região e o fluxo de finalizar o carrinho que já existem. O script antigo `initial-data-seed.ts` não é reescrito.

## Passos

1. Cadastrar quatro formas locais, sem operadora: pagar na retirada, cartão de crédito, cartão de débito e dinheiro.
2. Ligar as quatro à região Brasil e esconder Manual Payment no checkout.
3. Mostrar os quatro nomes em português. Escolher um libera continuar. A revisão e a confirmação mostram o nome escolhido, sem "Manual Payment", sem "Somente para testes" e sem "Another step will appear".

## Como provar

Com a vitrine no ar, colocar um produto no carrinho e abrir o checkout em Rua Central 10, Piripiri, PI. A etapa de pagamento lista as quatro formas. Escolher dinheiro, concluir o pedido e ver na confirmação o nome Dinheiro, o produto e o total com a entrega de R$ 12. No admin, o pedido mostra essa forma.

## Riscos

A região já foi semeada. Mudar só o script antigo não altera o banco que está no ar. Se `pp_system_default` continuar ligado à região, Manual Payment volta a aparecer. A frase "Pagar na retirada" pode ser lida como retirada na loja; este plano não cria essa opção.

## Log

formas-pagamento — mostra no checkout pagar na retirada, cartão de crédito, cartão de débito e dinheiro.
