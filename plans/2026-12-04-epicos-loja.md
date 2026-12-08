# Plano: épicos e estórias da loja

Data: 2026-12-04
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Quebrar o trabalho de `plans/2026-12-04-loja-geral.md` em cinco épicos e estórias curtas. Cada estória tem uma prova e só começa depois da anterior do mesmo épico. O escopo do produto continua no plano da loja.

## Fora de escopo

Subir a loja neste plano. Criar quadro no Jira, Linear ou GitHub. Mudar o `Status` de `plans/2026-12-04-loja-geral.md`. Pix, boleto, nota fiscal, postagem, envio para outra cidade, app de entregador, rastreio ao vivo, marketplace, app nativo, pacotes comerciais do Medusa, validade, alérgenos e rotulagem sanitária.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: a ordem de implementação da loja, registrada neste arquivo.

Quem só é chamado: `plans/2026-12-04-loja-geral.md` (escopo) e, quando uma estória for aceita e implementada, `medusajs/dtc-starter` com os pacotes MIT do core. Admin, carrinho e pedido permanecem os do upstream.

## Passos

Épico 1 — Base

1. Anotar a versão do starter e dos pacotes `@medusajs/*` e ler os avisos de segurança abertos. Prova: versão escrita e cada aviso aberto com decisão de seguir ou parar.
2. Gerar o monorepo a partir de `https://github.com/medusajs/dtc-starter`, com `apps/backend` e `apps/storefront`, sem `@medusajs/rbac`, `@medusajs/auth-oidc` e `@medusajs/audit`. Prova: as duas pastas existem e esses pacotes não aparecem no projeto.
3. Subir admin e vitrine locais. Prova: `localhost:9000/app` e `localhost:8000` abrem.

Épico 2 — Brasil

4. Configurar a região Brasil e o preço em real (BRL). Prova: um produto de exemplo mostra preço em real.
5. Deixar os textos visíveis da vitrine em português. Prova: listagem, produto e carrinho aparecem em português.

Épico 3 — Catálogo

6. Criar a coleção Casa com ao menos um produto. Prova: a coleção lista na vitrine.
7. Criar a coleção Limpeza com ao menos um produto. Prova: a coleção lista na vitrine.
8. Criar a coleção Higiene com ao menos um produto. Prova: a coleção lista na vitrine.
9. Criar a coleção Alimentícios com ao menos um produto. Prova: a coleção lista na vitrine.
10. Cadastrar pelo admin um produto novo em Alimentícios. Prova: esse produto aparece na vitrine sem edição manual de código.

Épico 4 — Compra

11. Abrir a página de um produto de Alimentícios. Prova: nome e preço em real visíveis.
12. Colocar esse produto no carrinho. Prova: o carrinho mostra o item e a quantidade.

Épico 5 — Entrega

13. Cadastrar a opção Entrega, com preço fixo em real, só para a cidade da loja. Prova: a opção aparece no checkout de um endereço dessa cidade.
14. Informar um endereço na cidade da loja e escolher Entrega. Prova: o resumo mostra o endereço e o valor da entrega. Um endereço de outra cidade não mostra Entrega.
15. Concluir o checkout com o pagamento de teste do starter. Prova: o pedido gravado traz esse endereço e a opção Entrega.
16. Achar esse pedido no admin. Prova: endereço e Entrega aparecem em `localhost:9000/app`.

A ordem entre épicos é 1, 2, 3, 4, 5. Dentro do épico 3, as estórias 6 a 9 podem ser feitas em qualquer ordem depois da 5.

## Como provar

Uma estória fecha quando a prova escrita nela passa. O corte da loja fecha quando a estória 16 passa e Casa, Limpeza, Higiene e Alimentícios listam na vitrine.

## Riscos

A base (estórias 1 a 3) trava o resto: Node.js 22.22 ou mais novo, pnpm 10 ou mais novo e PostgreSQL 15 ou mais novo. O escopo mora em dois arquivos; este aqui só ordena, `plans/2026-12-04-loja-geral.md` guarda o que a loja é. Alimentícios entra como coleção de catálogo, sem validade nem rótulo. O checkout de prova usa o pagamento de teste do starter. A entrega é uma opção de envio do starter, com preço fixo em real, só na cidade da loja. O nome dessa cidade entra no cadastro da opção.

## Log

epicos-loja — quebra a loja em épicos e estórias com prova por fatia.
