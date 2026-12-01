# Trilha sonora do Perfil JF (Brand New Game, 2.0)

JF (01/12/2026): "Você pode colocar sons de transição, sons de conquista, mais sons no jogo. Mas sem exagerar. Por
enquanto também não vamos fazer muitos sons, pois a gente pensa na trilha sonora do próprio game em si."

Toda música é gerada no próprio jogo (WebAudio): sem arquivo de áudio, não pesa, funciona offline e não tem direito
autoral. Código: `src/js/05z6-musica-loja.js` (músicas) e `sfxDoBrandNewGame` em `src/js/06-voz-som-vibracao.js`
(efeitos). Tudo segue o 🔊 Som e o volume dos efeitos (Acessibilidade), entra e sai esmaecendo e abaixa quando o
C.A.O.S. fala.

## O que já toca

| Faixa | Quando | Jeito | Prévia |
|---|---|---|---|
| Lojinha (2.0.9.3) | com uma lojinha na tela (Às Cegas aberta, vitrine do Modo C.A.O.S., lojinha da Corrida) | bossa de elevador em Fá, 88 bpm | `docs/musica_lojinha_previa.wav` |
| Intervalo (2.0.9.4) | intervalo sem lojinha (tabuleiro entre as cartas, celular esperando o host) | caixinha de música em Dó, 72 bpm, pad macio | `docs/musica_intervalo_previa.wav` |

Prévia nova: `node ferramentas/gerar_previa_musica.js loja|intervalo [segundos]`.

## Efeitos novos (2.0.9.4, poucos de propósito)

- **Transição:** sopro macio + sininho. Na tela de carregamento de cada modo e na volta do intervalo.
- **Conquista (coroa):** arpejo de sinos (Dó, Mi, Sol, Dó). Quando alguém ganha coroa no Às Cegas.

## Ideias do JF pra depois (trilha de cada modo)

- **Às Cegas:** algo de suspense.
- **Corrida contra o Tempo:** um pouco mais frenético.
- **Modo C.A.O.S.:** mais animado e envolvente, "caóticozinho".

"A gente vai pensando nisso, vai ajustando e vendo o que dá." Quando entrar: bem baixinha, como as outras, com o
mesmo motor (`MUSICA_FAIXAS`), e nunca por cima da voz do C.A.O.S.
