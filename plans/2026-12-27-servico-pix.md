# Plano: serviço de pagamento Pix

Data: 2026-12-27
Repositório: https://github.com/alissoncruz/banana-payments (serviço Pix) e https://github.com/alissoncruz/mercadon (integração com a loja)
Status: proposto

## Objetivo

O checkout oferece Pix, além das quatro formas atuais, com QR Code e código copia e cola. Um serviço novo, dedicado só ao Pix, cria as cobranças no Mercado Pago (provedor proposto) e confirma o pagamento automaticamente.

## Fora de escopo

Boleto, Pix Automático, split, nota fiscal e desconto para pagamento com Pix. Migrar as quatro formas atuais para o serviço novo. Criar outro projeto Neon. Reembolso automático: pagamentos duplicados ou fora do prazo ficam registrados para análise manual. Cobranças reais antes da validação no stage.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: o repositório separado [banana-payments](https://github.com/alissoncruz/banana-payments), branch `main`, onde fica o serviço Pix em Go, com `go.mod` na raiz. O serviço usa `net/http` da biblioteca padrão e o driver `pgx` para o PostgreSQL, e é compilado em um único binário. O backend e a vitrine continuam em TypeScript e se comunicam com ele por HTTP e JSON. Um módulo novo `apps/backend/src/modules/pagamento-pix/`, registrado em `apps/backend/medusa-config.ts`, que só adapta o Medusa para falar com `banana-payments`. O script `apps/backend/src/migration-scripts/formas-pagamento.ts`, que roda a cada boot e hoje redefine as formas da região. Workflows em `apps/backend/src/workflows/` e uma rota interna autenticada no backend para receber a confirmação. Na vitrine, `apps/storefront/src/lib/constants.tsx`, `apps/storefront/src/lib/data/payment.ts`, os componentes `payment` e `payment-button` do checkout e `apps/storefront/src/modules/order/components/payment-details/index.tsx`. Um terceiro serviço `pix` em `.railway/railway.ts`, e os `.env.template` do backend e de `banana-payments`.

Quem só é chamado: o Mercado Pago, o projeto Neon `fragrant-meadow-56836443` e os workflows do Medusa que finalizam o carrinho e registram o pagamento. O módulo `pagamento-loja` continua com as quatro formas atuais.

## Passos

1. Criar o serviço em `banana-payments` com as operações de criar cobrança, consultar cobrança e receber o webhook do Mercado Pago. Guardar as cobranças em um schema `pix` no Neon que já existe, acessado por um usuário de banco restrito a esse schema.
2. Registrar o provider `pp_pix_pix` no Medusa e incluí-lo em `formas-pagamento.ts`, mantendo as quatro formas atuais. O backend calcula o valor a partir do carrinho, com o frete, e chama `banana-payments` pela rede privada da Railway com um segredo compartilhado. A vitrine fala só com o backend.
3. Mostrar Pix no checkout. Ao finalizar, gerar a cobrança com validade de 30 minutos e mostrar o QR Code, o copia e cola, o valor e o prazo. O pedido só é criado depois da confirmação do pagamento.
4. Receber o webhook em `banana-payments`, validar a assinatura e consultar o pagamento no Mercado Pago para conferir valor, moeda e identificador. Notificar o backend, que marca o pagamento como recebido e finaliza o carrinho, mesmo que o cliente tenha fechado a página. A vitrine consulta o status e abre a confirmação do pedido.
5. Tratar notificações repetidas sem criar outro pedido. Tentar de novo quando a notificação ao backend falhar e consultar periodicamente as cobranças pendentes para recuperar webhooks perdidos. Se o carrinho mudar, invalidar a cobrança anterior. Se a cobrança expirar, permitir gerar outra.
6. Adicionar o serviço `pix` no mesmo projeto Railway `mercadon-stage`, a partir de `alissoncruz/banana-payments` (branch `main`), sempre ligado, com build por um Dockerfile de múltiplos estágios na raiz de `banana-payments`, que compila o Go e executa o binário em uma imagem mínima, e com domínio público usado pelo webhook. Guardar as credenciais do Mercado Pago somente nas variáveis desse serviço. Começar no stage com credenciais de teste.

## Como provar

Testes unitários de `banana-payments` e do módulo `pagamento-pix`, com `go test ./...` em `banana-payments` e `pnpm run test:unit` em `apps/backend`, cobrem cobrança criada, assinatura inválida, valor divergente, expiração e webhook repetido. `pnpm run build` passa no backend e na vitrine, e `go build ./...` passa em `banana-payments`.

No stage, com credenciais de teste do Mercado Pago, fazer um pedido para Rua Central 10, Piripiri, PI, e escolher Pix. O checkout mostra o QR Code e o copia e cola com o total, incluindo o frete de R$ 12. Antes de pagar, não existe pedido. Depois da confirmação, a vitrine e o admin mostram o pedido pago com Pix. Repetir o webhook mantém um único pedido. Um pedido em dinheiro continua funcionando como antes.

## Riscos

O Mercado Pago ainda precisa ser confirmado e exige uma conta da loja com credenciais. O serviço novo aumenta o custo da Railway, e o Go tende a consumir menos memória que o Node. A mudança fica em dois repositórios, então o serviço Pix precisa estar publicado antes da integração na loja. A Railway precisa ter acesso ao repositório `banana-payments`, e o ambiente de desenvolvimento desse serviço precisa do Go instalado. Se o serviço Pix cair, só a opção Pix fica indisponível. Se `formas-pagamento.ts` não incluir o Pix, o próximo boot do backend remove essa forma da região. Duas confirmações simultâneas podem duplicar o pedido se a finalização não for idempotente. Um pagamento pode chegar depois da expiração ou depois de o estoque acabar; nesse caso, o backend registra a pendência para a loja resolver. O webhook precisa de endereço público, então as rotas internas do serviço Pix exigem autenticação.

## Log

servico-pix — adiciona o pagamento com Pix por um serviço dedicado, com QR Code e confirmação automática.
