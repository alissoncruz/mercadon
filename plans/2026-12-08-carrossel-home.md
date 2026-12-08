# Plano: carrossel no lugar do banner

Data: 2026-12-08
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Substituir o banner da página inicial que diz "Ecommerce Starter Template" e "Powered by Medusa and Next.js" por um carrossel das promoções do dia: só os produtos cujo preço em real está abaixo do original. O preço promocional fica em vermelho e maior que o preço original.

## Fora de escopo

Trocar o nome da loja, a logo, a lista de promoções por categoria, catálogo, carrinho, checkout ou entrega. Recolorir menu, rodapé ou o resto da vitrine. Agendar uma troca automática à meia-noite. Traduzir o restante da vitrine. App nativo.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: o hero em `apps/storefront/src/modules/home/components/hero/index.tsx`, que hoje renderiza esse banner. As imagens dos produtos semeados entram no seed em `apps/backend/src/migration-scripts/initial-data-seed.ts`, porque esses produtos ainda não têm foto.

Quem só é chamado: a página inicial, que já inclui o hero, e o preço calculado do Medusa. A seção Promoções por categoria permanece.

## Passos

1. Remover do hero o título "Ecommerce Starter Template", o subtítulo "Powered by Medusa and Next.js" e o botão do GitHub.
2. Dar uma imagem a cada produto semeado que já está em promoção: Pano de prato, Detergente, Sabonete e Arroz.
3. No lugar do banner, mostrar um carrossel intitulado Promoções do dia, com a imagem, o nome, o preço original e o preço promocional, e um link para a página do produto.
4. Incluir só a variante cujo preço calculado em BRL é menor que o original. Produto sem promoção ou sem imagem fica de fora.
5. Passar sozinho para a próxima imagem e também permitir o clique na anterior e na próxima.
6. Pintar só o carrossel: faixa "Promoções do dia" e botões em vermelho, preço promocional em vermelho e maior, preço original em cinza e riscado, fundo claro para a foto do produto aparecer.

## Como provar

Com a vitrine no ar, abrir `http://localhost:8000/br`. O banner com "Ecommerce Starter Template" e "Powered by Medusa and Next.js" não aparece. O carrossel mostra Pano de prato, Detergente, Sabonete e Arroz. Em cada um, o preço promocional aparece em vermelho, maior que o preço original em cinza e riscado. Menu e rodapé continuam com as cores de hoje. O clique na imagem abre o produto. Um produto sem preço promocional não entra no carrossel.

## Riscos

Sem imagem, o produto em promoção fica de fora e a faixa pode ficar vazia. Vermelho no preço só funciona se continuar legível sobre o fundo claro. A lista Promoções por categoria continua na mesma página; o carrossel não a substitui. A troca do hero não cobre o plano da marca Lua Delivery, que ainda está proposto.

## Log

carrossel-home — troca o banner da página inicial por um carrossel das promoções do dia, com o preço promocional em vermelho.
