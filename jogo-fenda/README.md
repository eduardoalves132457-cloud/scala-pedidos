# Fenda: torneio dos seis mundos

Jogo de luta 2D que roda no navegador, no computador e no celular. Não precisa instalar nada.

São 60 lutadores de seis mundos, mais Ninguém, o guardião que aparece na final. Cada um tem três golpes especiais e um supremo, com desenho e som próprios. São 13 arenas e uma música para cada mundo.

Personagens, mundos, arenas, desenhos, sons e músicas foram criados para este jogo.

## Como abrir

Abra `index.html` no navegador. Também funciona no GitHub Pages: publique o repositório e acesse `/jogo-fenda/`.

## Modos

| Modo | O que é |
| --- | --- |
| Torneio | Um rival de cada mundo e, no fim, Ninguém. Quem vence ganha a figurinha dourada e libera Ninguém no álbum |
| Luta rápida | Você contra o computador, com arena, dificuldade e tempo à escolha |
| Dois jogadores | No mesmo teclado ou com controles |
| Equipe | Três contra três |
| Sobrevivência | Um rival atrás do outro, até a vida acabar. O jogo guarda o recorde |
| Treino | O rival fica parado, defende ou luta, e a energia não acaba |

## Controles

| Ação | Teclado | Segundo jogador | Controle | Celular |
| --- | --- | --- | --- | --- |
| Andar, pular, abaixar | W A S D | Setas | Direcional ou alavanca (A também pula) | Direcional na tela |
| Golpe leve | J | 1 | X | Leve |
| Golpe forte | K | 2 | Y | Forte |
| Especiais | U I O | 4 5 6 | LB, RB e RT | Botões amarelos |
| Energia e supremo | L | 3 | LT | Energia |
| Guarda | Espaço | 0 | B | Guarda |
| Pausa e lista de golpes | Esc | Esc | Start | Pausar |

Os números do segundo jogador são os do teclado numérico. Em Opções dá para jogar com as setas e as teclas Z, X, A, S, D e C.

Dicas:

- Os especiais gastam a barra azul. Segure Energia para encher.
- Com a barra rosa cheia, o botão Energia solta o supremo.
- Guarda com um lado esquiva. Guarda com golpe leve agarra quem só defende.
- Baixo com golpe forte joga o rival para o alto. Pule atrás dele e continue a sequência.
- Apanhando sem parar? Aperte a guarda com pelo menos metade da barra azul para trocar de lugar com o golpe.

## Como o código está dividido

Não há etapa de montagem: o navegador carrega os arquivos de `js/` na ordem em que aparecem no `index.html`.

| Arquivos | Papel |
| --- | --- |
| `base` `corpo` `cabeca` `roupa` `armas` `boneco` `poses` | Esqueleto, roupas, armas e poses dos lutadores, tudo desenhado por código |
| `lutadores-1` `lutadores-2` `lutadores-3` | Ficha de cada lutador: aparência, números, golpes e frases |
| `finais` | O que cada campeão faz depois do torneio |
| `elementos` `golpes` `luta` `ia` | Regras da luta, a 60 passos por segundo, e o adversário do computador |
| `anima` `efeitos` `formas` `formas-2` `fundos` `supremos` `cena` | Desenho da luta e dos golpes |
| `arenas` `arenas-2` | As 13 arenas |
| `sintese` `instrumentos` `sons` `sons-2` `musica` `oficina` `som` | Sons, gritos e músicas, todos gerados na hora, sem arquivos de áudio |
| `placar` `entrada` `telas` `jogo` | Placar, controles, menus e modos |

### Criar um lutador

Copie uma ficha em `js/lutadores-3.js`, troque o `id` e mexa em `ap` (aparência), `st` (vida, força, rapidez, defesa), `esp` (três especiais) e `sup` (supremo). O tipo de cada golpe fica no campo `k`. A lista de tipos está em `js/golpes.js`.

## Testes

Rodam no Node, sem instalar nada:

```
node testes/nomes.js            # todos os arquivos carregam juntos, sem nomes repetidos
node testes/simula.js 4 .75     # lutas entre computadores: erros, duração e equilíbrio
node testes/sons.js             # gera e mede cada som
node testes/musicas.js          # gera e mede cada música
node testes/afinacao.js         # confere a afinação dos sons com nota
node testes/oficina.js          # os sons feitos em paralelo saem iguais aos feitos na página
```

## Licenças

As letras são Dela Gothic One e Sofia Sans, ambas sob a SIL Open Font License. Os textos estão em `licencas/`.
