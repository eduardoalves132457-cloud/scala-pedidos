# Padaria Lamparina (demonstração)

Cinco versões de um site para uma padaria **fictícia**, para escolher uma.
Não tem relação com o app de pedidos deste repositório.

| Pasta | Ideia |
|---|---|
| `v1-balcao` | Claro, verde e amarelo-manteiga; montagem de encomenda |
| `v2-madrugada` | Escuro; forno e a próxima fornada pelo relógio |
| `v3-letreiro` | Modernismo brasileiro, painel de azulejos |
| `v4-galeria` | Branco e minimalista; índice de pães |
| `v5-revista` | Revista de comida; a viagem de um pão em 24 horas |

Cada pasta é um site estático (`index.html` + `fonts/` + `fotos/`, um atalho para `../fotos`).
Para ver no computador: `python3 -m http.server` dentro de `padaria/` e abrir `/v1-balcao/`.

Nenhum pedido é enviado. Fotos: Open Images, licença CC BY 2.0; autor e página de cada uma em
`fotos/fotos.tsv` e no rodapé dos sites.
