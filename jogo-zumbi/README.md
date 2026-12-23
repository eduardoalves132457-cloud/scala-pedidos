# Mais uma noite

Jogo de sobrevivência ao apocalipse zumbi em mundo aberto, em 3D, visto por trás do personagem. Roda no navegador do computador e do celular, sem instalar nada. Não tem ligação com o app de pedidos que fica na raiz deste repositório.

## Como abrir

O jogo precisa de um servidor simples de arquivos (abrir o `index.html` com dois cliques também costuma funcionar):

```
cd jogo-zumbi
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Como se joga

De dia, procure comida, água, armas e material. Antes das 19h, escolha uma casa e reforce as portas. À noite eles vêm em ondas, cada noite com mais zumbis, e a cada cinco noites tem lua de sangue. Não há final: o que conta é o recorde de dias. Quem morre começa de novo.

| Computador | O que faz |
| --- | --- |
| W A S D, Shift, C, espaço | andar, correr, abaixar, pular |
| Mouse | olhar; botão esquerdo ataca, direito mira |
| E | vasculhar (segure), abrir portas, entrar no carro |
| 1 a 6 ou roda | trocar de arma |
| R, Q, H, F | recarregar, empurrar, curar, lanterna |
| I, B, M, P | mochila, construir, mapa, melhorias |
| B perto de uma porta | pôr tábuas (1 madeira e 2 pregos) |
| T | chamar o cachorro |

No celular, o lado esquerdo da tela anda, o direito olha e os botões fazem o resto.

## Onde fica cada coisa

| Arquivo | Conteúdo |
| --- | --- |
| `js/lugares.js`, `js/mundo.js`, `js/predios.js` | mapa, relevo, estradas, casas por dentro |
| `js/modelos.js`, `js/modelos2.js`, `js/malha.js` | modelos 3D feitos por código |
| `js/personagens.js`, `js/jogador.js` | corpo, animações, câmera, armas |
| `js/zumbis.js` | tipos de zumbi, percepção, caminhos e hordas (`Hordas` tem o tamanho das ondas) |
| `js/itens.js` | itens, chances de saque, receitas e construções |
| `js/acoes.js` | vasculhar, construir, arremessar, fogo |
| `js/veiculos.js`, `js/carros.js` | modelos dos veículos; suspensão, pneus, câmbio, batidas |
| `js/fisica.js` | corpos que caem, pedaços, objetos soltos, barris |
| `js/companhia.js` | cachorro e caixas do avião |
| `js/ceu.js`, `js/efeitos.js`, `js/som.js` | dia e noite, clima, partículas, sons sintetizados |
| `js/interface.js`, `css/estilo.css` | painéis, mapa, botões |
| `js/jogo.js` | melhorias, metas, salvamento, qualidade automática, laço principal |

A partida fica salva no próprio navegador. Na versão publicada no Claude ela também fica guardada na conta de quem joga.

Biblioteca: Three.js r180 (licença MIT, em `vendor/`). Fontes Londrina Solid e Barlow Semi Condensed (licença OFL), embutidas em `css/fontes.css`.

## Aplicativo de Android

A pasta `android/` embrulha o jogo num .apk que funciona sem internet e sem pedir permissão (Android 8 ou mais novo). `android/monta.sh` gera o arquivo; o começo do script diz o que ele precisa. A chave de assinatura fica fora do repositório: sem ela, uma versão nova não instala por cima da antiga.
