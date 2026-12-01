# Perfil às Cegas: regras completas (2.0.9.3, pedido do JF em 01/12/2026)

JF: "A gente nem definiu como é que vence esse modo. É por tempo? Por ponto? Coroa? Tabuleiro? Tem duelo, rodada
bônus… E vamos montar uma lojinha também, com itens que favoreçam o jogador, que deem alguma dica." Este documento
fecha tudo. O código é `src/js/05q2-as-cegas.js`.

## O jeito de jogar (não mudou)

- Só online, um dispositivo por pessoa, cada um por si. O C.A.O.S. é o Mestre: a carta é a mesma pra todo mundo e
  só a categoria aparece.
- Na sua vez: escolha o número da dica, leia em voz alta, depois 🎯 Chutar (digita) ou ⏭️ Passar.
- O C.A.O.S. julga (aceita erro de digitação, acento, sobrenome). Achou injusto? 🙋 Contestar (Juiz da IA ou voto da
  mesa).

## Como se vence: 👑 coroas

Pensamos em tempo, pontos, coroas e tabuleiro. Ficou **coroa**, porque é o que o modo tem de mais claro: cada carta
tem um dono (quem acertou).

- **Acertou a carta = 1 👑 coroa.** A coroa tem a cor e o formato da categoria da carta (2.0.9.4, pedido do JF:
  "igual as joias"): Ano = Coroa do Tempo (azul, pontas redondas), Pessoa = Coroa Real (vermelha, 5 pontas), Lugar =
  Coroa Castelo (verde, ameias), Coisa = Diadema (roxo, com gema), Animal = Coroa Selvagem (laranja, orelhas).
- **Todas as categorias:** o sorteio roda pelas 5 (Ano, Pessoa, Lugar, Coisa, Animal); nenhuma se repete até todas
  aparecerem. A carta mostra a coroa que está em jogo.
- **Vence quem chegar a 3 coroas primeiro.** A partida acaba na hora (depois de mostrar a resposta).
- **Limite de 10 cartas.** Se ninguém chegar a 3, vence quem tiver mais coroas.
- **Empate em coroas no fim:** ⚔️ **Duelo** (abaixo).
- Tabuleiro e tempo ficaram de fora: o modo é de conversa e leitura em voz alta, não de corrida.

## 🪙 Fichas (a moeda da lojinha)

- Todo mundo começa com **5 fichas**.
- **Acertou:** ganha fichas pelas dicas abertas: até 2 dicas = 10; depois 1 a menos por dica (mínimo 1). Quem arrisca
  cedo ganha mais.
- **Chute "quase" (🤏):** +1 ficha de consolação.
- **Toda carta que acaba:** +1 ficha pra todo mundo (quem está atrás também consegue comprar).
- **Desempate final** (depois do duelo): mais fichas.

## ✨ Carta de Ouro (a rodada bônus)

- **A 5ª e a 10ª carta são Cartas de Ouro:** quem acertar ganha **fichas em dobro**. A coroa continua sendo 1.
- Aparece um aviso antes, e a tela fica dourada.

## ⚔️ Duelo (desempate)

- Acabaram as 10 cartas com empate em coroas no topo: **só os empatados jogam** uma carta extra. Os outros assistem
  (e votam na contestação).
- Quem acertar a carta do duelo ganha a coroa e vence.
- Até 3 cartas de duelo. Se ninguém acertar nas 3, vence quem tiver mais fichas; ainda empatado, é empate de verdade.
- Se ninguém tiver coroa nenhuma no fim (nem depois do duelo), ninguém vence: "Ninguém ganhou coroa nessa partida".

## 🛒 Lojinha

Compra a qualquer hora durante a carta. O que foi comprado é segredo (a mesa só vê "🛒 Fulano comprou alguma coisa").
As dicas da lojinha aparecem **só no dispositivo de quem usou**: a resposta continua só no host.

| Item | Preço | O que faz | Quando usa |
|---|---|---|---|
| ⏳ Relógio Extra | 3 | +20 s pra decidir | na sua vez, depois de abrir a dica |
| 📏 Régua | 4 | mostra quantas letras tem cada palavra da resposta ("_ _ _ _ _   _ _ _") | a qualquer hora da carta |
| 🕵️ Dica Secreta | 5 | abre uma dica fechada só pra você | a qualquer hora da carta |
| 🛡️ Segunda Chance | 5 | errou o chute? chuta de novo na mesma vez | na sua vez, antes de chutar |
| 🔤 Primeira Letra | 7 | mostra a primeira letra da resposta | a qualquer hora da carta |

- Cada item: no máximo 2 guardados, e cada um vale 1 uso por carta.
- 5 itens (regra do 0 ou 5).

## 🎵 Musiquinha da lojinha

JF (01/12/2026): "uma trilhazinha sonora dentro da lojinha, músicazinha de elevador, bem fraquinha, só pra galera matar
o tempo". Uma bossa de elevador gerada no próprio jogo (`src/js/05z6-musica-loja.js`, sem arquivo de áudio): toca só
com a lojinha na tela (Às Cegas aberta, intervalo do Modo C.A.O.S. e da Corrida), segue o 🔊 Som e o volume dos
efeitos, entra e sai esmaecendo e abaixa quando o C.A.O.S. fala. Prévia: `docs/musica_lojinha_previa.wav`.

## Corrida contra o Tempo: só online

JF (01/12/2026): "Acho que seria legal ser online, porque dá mais motivo pra galera jogar com os amigos online." A
Corrida passa a pedir a sala online aberta, como o Às Cegas e o Modo C.A.O.S. É uma chave só (`CORRIDA_SO_ONLINE`
em `01-configuracao.js`): desligada, a Corrida volta a valer no aparelho único da mesa.
