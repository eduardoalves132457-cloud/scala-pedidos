# Padarias: 4 sites de demonstração

Cada site é um único arquivo `.html`: fontes, fotos e 3D já estão dentro. Basta abrir no navegador.

| Arquivo | Estilo |
|---|---|
| `1-mercer-trigo.html` | Premium Nova York, preto e cobre |
| `2-madison.html` | Premium americano, bolos |
| `3-dona-brooklyn.html` | Bakery americana, donuts |
| `4-pao-da-vizinha.html` | Padaria de bairro brasileira |

As padarias, os preços, os horários e os endereços são fictícios.

## Mudar um site

Os arquivos editáveis ficam em `fonte/src/<site>/`. Depois de mudar:

```
cd fonte && npm install && npm run montar
```

O resultado sai em `fonte/saida/`; copie o `.html` para esta pasta.

## Créditos

Fotos CC BY 2.0, com os autores no rodapé de cada site que usa fotos e em `../padaria/fotos/fotos.tsv`. 3D com three.js (MIT). Fontes sob SIL Open Font License.
