# Scala - Pedidos das mesas

App simples para os garçons lançarem pedidos das mesas 1 a 16 pelo celular, e o caixa receber na hora.

- `index.html`: tela dos garçons (pede nome e código da equipe uma vez por celular).
- `caixa.html`: tela de quem recebe os pedidos (código do caixa), com som, "Lançado" e registro por dia.
- `cardapio.js`: cardápio copiado de scalapizzaria.menudino.com em 20/12/2026. Para mudar preço ou produto, edite aqui.
- Banco: Supabase (projeto oficio-loja, esquema `pizzaria`). Os códigos ficam na tabela `pizzaria.config`.
