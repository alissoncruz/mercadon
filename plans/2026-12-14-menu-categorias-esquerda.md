# Plano: menu de categorias à esquerda

Data: 2026-12-14
Repositório: https://github.com/alissoncruz/mercadon
Status: aceito

## Objetivo

Deixar a navegação simples: no desktop, o menu de categorias fica à esquerda do conteúdo, com a mesma lista Casa, Limpeza, Higiene e Alimentícios.

## Fora de escopo

Criar categoria, ícone, submenu ou busca nova. Mudar cores, textos, checkout, conta, pagamento e entrega. No celular, o botão Categorias continua abrindo e fechando a mesma lista.

## Módulos

Packs em `.cursor/minions.json`: nenhum.

Quem muda: a grade em `apps/storefront/src/app/[countryCode]/(main)/layout.tsx` e a coluna do menu em `apps/storefront/src/modules/layout/components/category-menu/index.tsx`.

Quem só é chamado: as páginas de coleção que já existem. Os links e o destaque da categoria atual ficam como estão.

## Passos

1. No desktop, colocar o menu na primeira coluna e o conteúdo na segunda.
2. Manter a lista atual, sem item novo. A categoria da página continua destacada.
3. No celular, o botão Categorias continua no topo e abre a mesma lista.

## Como provar

Com a vitrine no ar, abrir `http://localhost:8000/br` numa tela larga. O menu aparece à esquerda, com Casa, Limpeza, Higiene e Alimentícios, e os produtos ficam à direita. Clicar em Limpeza abre essa categoria e destaca o item. Numa tela estreita, o botão abre e fecha o menu.

## Riscos

A ordem das colunas no desktop pode inverter o conteúdo no celular se o `order` não for ajustado junto. O checkout continua sem esse menu.

## Log

menu-categorias-esquerda — mostra o menu de categorias à esquerda, com a mesma lista simples.
