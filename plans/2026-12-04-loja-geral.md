# Plano: loja de casa, limpeza, higiene e alimentos

Data: 2026-12-04
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Abrir uma loja de produtos gerais (casa, limpeza, higiene e alimentos) em cima do starter oficial [medusajs/dtc-starter](https://github.com/medusajs/dtc-starter), licença MIT, que já traz catálogo, carrinho, checkout, conta do cliente, pedido e admin. O núcleo fica nos pacotes `@medusajs/*` do [medusajs/medusa](https://github.com/medusajs/medusa), também MIT. No checkout o cliente informa o endereço na cidade da loja e escolhe a opção Entrega, com preço em real. O pedido guarda o endereço e essa opção. Postagem fica de fora: endereço de outra cidade não recebe a opção Entrega.

## Fora de escopo

Escrever carrinho, pedido, cliente, sessão, admin ou um sistema de entrega do zero. Pix, boleto e nota fiscal. Postagem, inclusive Correios e envio para outra cidade. App de entregador e rastreio ao vivo. Marketplace com vários vendedores. App nativo. Pacotes comerciais `@medusajs/rbac`, `@medusajs/auth-oidc` e `@medusajs/audit`. Trocar a base para outra plataforma neste plano. Validade, alérgenos e rotulagem sanitária dos alimentos.

## Módulos

Packs em `.cursor/minions.json`: nenhum. A linguagem entra com o starter: TypeScript, Node.js, Next.js e PostgreSQL.

Quem muda: este repositório, que passa a hospedar o monorepo gerado (`apps/backend` e `apps/storefront`), o catálogo Casa, Limpeza, Higiene e Alimentícios, e a opção de envio Entrega restrita à cidade da loja.

Quem só é chamado: `medusajs/dtc-starter` e os pacotes MIT do core. O admin, o carrinho, o checkout e o pedido permanecem os do upstream. A entrega usa a opção de envio que o starter já tem.

## Passos

1. Fixar a versão do starter e dos pacotes `@medusajs/*` e ler os avisos de segurança abertos dessa versão antes de gerar o app.
2. Gerar o monorepo a partir de `https://github.com/medusajs/dtc-starter`, com backend, admin e vitrine Next.js, sem os três pacotes comerciais.
3. Criar as coleções Casa, Limpeza, Higiene e Alimentícios, com produtos de exemplo em real (BRL) e textos em português.
4. Cadastrar a opção Entrega, com preço fixo em real, só para a cidade da loja.
5. Deixar a vitrine listar a coleção, a página do produto, o carrinho e o checkout até o pedido gravado, com endereço, a opção Entrega e o pagamento de teste que o starter já liga.
6. Conferir no admin o pedido do passo 5, com endereço e opção Entrega, e um produto novo da coleção Alimentícios aparecendo na vitrine.

## Como provar

Subir backend e vitrine. Na vitrine (`localhost:8000`), abrir Alimentícios, colocar um item no carrinho, informar um endereço na cidade da loja, escolher Entrega e concluir o checkout de teste. O pedido aparece no admin (`localhost:9000/app`) com esse endereço e a opção Entrega. Um endereço de outra cidade não mostra Entrega. Casa, Limpeza e Higiene também listam na vitrine.

## Riscos

O starter pede Node.js 22.22 ou mais novo, pnpm 10 ou mais novo e PostgreSQL 15 ou mais novo. Pix e boleto não vêm prontos; a prova usa o pagamento de teste do starter. A entrega desta etapa é uma opção de envio do starter, com preço fixo em real, limitada à cidade da loja. O nome dessa cidade entra no cadastro da opção. Papéis finos de administrador, login único e trilha de auditoria ficam na edição comercial; um operador usa o admin padrão do core. Alimento entra só como coleção de catálogo: o starter não controla validade nem rótulo. Código mantido, com licença MIT e avisos públicos, ainda precisa acompanhar as versões do upstream. Este repositório hoje só tem o toolkit do Cursor; o app entra aqui e a pasta `.cursor/` permanece.

## Log

loja-geral — adota o starter Medusa para vender casa, limpeza, higiene e alimentos com entrega na mesma cidade.
