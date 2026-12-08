# Plano: textos da página inicial em português do Brasil

Data: 2026-12-08
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Trocar os textos fixos em inglês da página inicial e do chrome que ela mostra (cabeçalho, menu, busca, sacola e rodapé) para português do Brasil.

## Fora de escopo

Páginas de produto, carrinho, conta, checkout, busca e políticas. Admin. Nomes de produto e de coleção que vêm do banco. Nome da loja e logo: "Medusa Store" permanece, porque o plano da marca Lua Delivery continua separado. Preço, promoção, carrossel e entrega.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: o título e a descrição em `apps/storefront/src/app/[countryCode]/(main)/page.tsx`, o menu e os links em `apps/storefront/src/modules/layout/templates/nav/index.tsx` e `apps/storefront/src/modules/layout/components/side-menu/index.tsx`, os rótulos da busca em `apps/storefront/src/modules/layout/components/search/`, a sacola em `apps/storefront/src/modules/layout/components/cart-dropdown/index.tsx`, e os títulos e links fixos do rodapé em `apps/storefront/src/modules/layout/templates/footer/index.tsx`.

Quem só é chamado: o layout que já envolve a página inicial. Os `data-testid` em inglês ficam como estão.

## Passos

1. Traduzir o título e a descrição da aba. O nome Medusa Store continua no título.
2. Traduzir o chrome visível: Menu, Início, Loja, Conta, Carrinho, busca ("Buscar produtos", "Buscando…") e os rótulos de idioma e entrega no menu.
3. Traduzir a sacola: "Carrinho", "Sua sacola está vazia.", "Ver produtos", "Subtotal (sem impostos)" e "Ir para o carrinho".
4. Traduzir os títulos e links fixos do rodapé: Categorias, Coleções, Atendimento, Informações de entrega, Política de devolução, Termos de uso, Política de privacidade, Contato, Busca e Documentação.

## Como provar

Com a vitrine no ar, abrir `http://localhost:8000/br`. Cabeçalho, menu, sacola vazia e rodapé aparecem em português do Brasil. "Medusa Store" continua no cabeçalho. Uma página de produto continua em inglês.

## Riscos

Menu, cabeçalho e rodapé aparecem em todas as rotas da vitrine, então o chrome muda fora da página inicial. O corpo das outras páginas continua em inglês. Um rótulo esquecido no mesmo chrome deixa um trecho em inglês.

## Log

textos-pt-br — troca os textos fixos da página inicial para português do Brasil.
