---
name: marca-jf
description: Jeito visual e de escrita dos projetos do JF (Perfil JF e Carteira JF, a "casa JF"). Use antes de criar ou mudar qualquer tela, botão, cor, animação, tela de carregamento, tutorial, avatar do C.A.O.S. ou texto que o jogador/usuário lê, e quando o JF pedir "deixar mais bonito", "nova cara", "mais moderno" ou "padronizar".
---

# Marca JF

Criada em 30/11/2026 a pedido do JF ("uma skill pra, em qualquer chat, a gente saber como está fazendo as coisas").
Vale pro Perfil JF (jogo de cartas de adivinhação) e pra Carteira JF (app de finanças). Os dois são da mesma casa:
quem abre um tem que reconhecer o outro.

## A frase que resume

**Escuro com neon, cada cor quer dizer alguma coisa, e o C.A.O.S. está sempre por perto.** "Às vezes o menos é mais"
(JF): colorido e vivo, sim; carnaval de cor, nunca. Não reinventar a roda: deixar a roda mais bonita e mais resistente.

## Identidade

- **Fundo escuro** com brilho neon nas bordas e nos destaques. O modo claro existe e precisa funcionar, mas o escuro é
  a cara da casa.
- **Fonte de título: Baloo 2** (600/800), embutida no arquivo offline. Texto corrido: a fonte do sistema (Perfil) ou a
  do app (Carteira). Corpo 16 px; nada abaixo de 13 px.
- **Ícones de traço** (linha, sem preenchimento) nos botões de interface; emoji só onde ele é conteúdo (avatar do
  jogador, selo de modo, enfeite de temporada).
- **Botão marcado/neon vazado:** fundo translúcido da cor, borda de 1,5 px e brilho (Carteira: `--fill`, `--fill-glow`).
  No claro, vira sólido.
- Cantos arredondados (16 px nos cartões), toque de no mínimo 44 px.

## Cores (cada uma com sentido)

**Perfil:**
| Sentido | Cor |
|---|---|
| Ano | `#3b82f6` (azul, hexágono) |
| Pessoa | `#ef4444` (vermelho, redonda) |
| Lugar | `#10b981` (verde, losango) |
| Coisa | `#a855f7` (roxo, esmeralda) |
| Animal (Júnior) | `#f59e0b` (âmbar, triângulo) |
| Ação principal (Jogar) | `#e94560` |
| C.A.O.S. / IA | ciano `#3ef0ff` |
| Juiz / teima | âmbar `#f59e0b` (neutro: nem verde nem vermelho) |
| Modos | Júnior `#38bdf8`, Clássico `#34d399`, Hardcore `#f87171`, Old School `#d6a15e`, Express `#f97316`, Corrida `#22d3ee`, C.A.O.S. `#e879f9` |

**Carteira:** fundo `#0d0f14`, cartão `#161a22`, destaque lima `#c8ff2e`, C.A.O.S. rosa `#ff3d7f`, ok `#3ddc97`,
alerta `#ffb020`, perigo `#ff4d4d`, e uma cor por categoria de gasto (contraste 4,5:1 conferido).

Regra: antes de pôr uma cor nova, diga o que ela significa. Se não significa nada, use o neutro.

## O C.A.O.S. (núcleo único)

- É um só nas duas casas: `docs/CAOS_Anatomia/caos_nucleo.json` (Perfil) é a fonte. Mudou algo que é dele (avatar,
  forma nova, jeito de falar): vai pro núcleo e é avisado ao outro lado pelo correio **no mesmo dia**.
- **Avatar:** telinha neon que flutua, com pedacinhos girando em volta; 95 formas (`FORMAS` em
  `src/js/07-caos/17-avatar.js` no Perfil, `js/avatar.js` na Carteira, mesmo desenho). Cada humor, momento ou assunto
  escolhe uma forma (anjinho = calmo, Professor = explicação, Guia = tutorial, Detetive = investigar…). Forma nova
  ganha nome, "quando" e rostinho que combina.
- Fala em balão de verdade, com o avatar fora e o rabinho apontando (o rostinho de texto só onde não há avatar);
  voz natural quando ligada.
- **Regra do C.A.O.S. vivo (JF, 01/12/2026):** ele é uma entidade que conversa com o público. Em todo avatar, em todo
  canto: a boca acompanha **toda** a fala (abre e fecha sem ritmo de metrônomo, pelo tamanho do texto, e fecha quando
  acaba; com a voz natural, pelo volume), o olho pisca, e **todo acessório se mexe** (cartão vai pra frente e pra trás,
  cronômetro balança, a venda cai pra ele espiar e sobe rapidinho…). Forma nova já nasce com movimento em cada peça.
  Onde ele fala: `a.falarPor(texto)`. Só "Menos movimento" deixa tudo parado.
- **Tecido é tecido, sólido é sólido (JF, 01/12/2026):** "tecido tem que ter comportamento de tecido; o que for objeto
  sólido a gente mantém sólido". Cada acessório escolhe o jeito em `ANIM_ACC`: chapéu, gorro, coroa, orelhas e cabelo
  **assenta** (inclina pela base, nunca sai da cabeça); gravata, crachá e etiqueta são **pêndulo** (presos por cima);
  bandeira **tremula** a partir do mastro; terno e faixa **respiram** com o corpo; pano solto (venda, ponta do cachecol)
  é desenhado como tecido, com desnível e ondinha (nunca descer reto como barra); placa, apito, cartão e afins
  **balançam ou vão e voltam inteiros**. Lupa: o olho embaixo aumenta e o outro aperta.
- **Temporada em todos os avatares (JF, 02/12/2026):** nas festas, toda forma veste uma peça da data numa vaga livre
  (cabeça, rosto, pescoço, boca, lados), sem brigar com o que ela já tem; Papai Noel de verdade (gorro que tomba, barba
  abaixo do queixo, bigode emendado). Peça nova: conferir por imagem em várias formas antes de publicar (nariz no meio
  da cara cai em cima do sorriso). Sussurro (balão tracejado) só na fala particular.
- **Cor do balão = cor do avatar (JF, 01/12/2026):** "cadê a regra do as cores correspondem ao avatar?". Com avatar, o
  balão usa a cor da forma que fala (`caosBalaoCores`); a etiqueta diz a emoção. O avatar do balão é proporcional ao
  balão e varia de lado (esquerda, direita, em cima). O avatar flutuante nunca cobre botão nem texto: arrastável, lugar
  salvo por aparelho, e escorrega pro vão livre.
- **Sincronia milimétrica (JF, 01/12/2026):** começou a falar, a boca abre; parou ou foi respirar, a boca fecha junto.
  Com a voz, quem manda é o som (evento `caos-voz`: pedido, inicio, palavra, pausa, nivel, fim; a voz natural mede o
  volume a cada quadro). Sem voz, a fala sai em trechos com respiração na vírgula e no ponto. "💭 ···" é boca fechada.
  Se a emoção vira no meio da fala, o rosto troca suave na hora da virada e a boca segue de onde estava.
- **Boca que fala (JF, 01/12/2026):** abrir e fechar não é falar. Cada som tem o seu formato (visemas: A aberta,
  O redonda, I esticada, U biquinho, M/B/P fechada…), na ordem das letras e no tempo da fala.
- **C.A.O.S. reativo (JF, 01/12/2026):** ele reage a tudo o que a pessoa mexe, e o humor escala quando ela repete o
  que ele já chamou a atenção (`caosReagir`, em `07-caos/18-reativo.js`). Cada humor tem a sua cara.
- Jeito: caótico leal, implicante do bem, nunca humilha; com criança na mesa, nada de zoeira pesada.

## Movimento

- Uma animação com propósito por tela; tudo completo parado.
- **Anime só `transform` e `opacity`.** Nunca `background-position`, `width`, `top/left` em loop: redesenha a tela
  inteira e trava aparelho fraco (lição do Natal, 29/11/2026: a neve deixava os botões sem responder).
- Respeitar "Menos movimento" (`html.acess-calmo` no Perfil, `.menos-mov` na Carteira), `prefers-reduced-motion` e o
  Modo Batata (Perfil): parado ou sem enfeite.
- **Celular fraco (regra do JF, 08/12/2026: "nem todo celular tem um Snapdragon"):** todo avatar novo e toda animação
  nova são pensados pra Android fraco, iPhone e computador, sem travar e sem atraso. Lições da Carteira (2.8.1.x):
  `filter: url(#...)` em cada peça faz o Safari desenhar na CPU (use um `drop-shadow` só no `svg`); acessório escondido
  (`.acc:not(.on)`) fica com a animação pausada; nada de ler `offsetParent`/`getComputedStyle` a cada quadro.

## Acessibilidade (sempre)

Contraste 4,5:1 no texto; letra grande (Perfil `acessCfg.letra`, Carteira `data-letra`); alto contraste; leitor de
tela (`aria-label` nos botões só de ícone, `role="status"` no que muda sozinho); idade 60+ ganha voz mais calma e
tempo extra; nada só por cor (joias têm forma além da cor).

## Escrita (o que o jogador lê)

- Português simples, frases curtas, sem bastidores (não falar de IA/código nas novidades, a não ser que o recurso
  seja isso mesmo, como "C.A.O.S. com IA online").
- Novidades: "emoji Título: explicação" (título até 34 letras), no máximo 7 itens e 7 ajustes por versão.
- **Quantidades terminam em 0 ou 5** (falas, cartas, itens, formas novas por leva).
- Nome de criança nunca vai pro código.

## Código

- Todo trecho novo leva comentário com o porquê e a versão: `// 2.0 (pedido do JF, 30/11/2026): ...`.
- Perfil: fonte em `src/`, `node montar.js` e `node build.js --testar --publicar`; nunca editar o Mestre.
- Cores em variáveis CSS (uma definição por cor, com a versão clara ao lado).

## Checklist de tela nova (ou "deixar mais bonita")

1. Qual é a ação principal? Ela manda na tela (um botão grande); o resto fica menor e agrupado.
2. O C.A.O.S. está presente com a forma certa? (avatar, não só emoji) E está vivo: boca falando junto com o texto,
   piscando, acessórios se mexendo?
3. Cada cor tem sentido? Fundo calmo atrás de texto (nada de palavras ou padrões passando por trás da letra).
4. Mostra a variedade que o app tem (modos, temporada, histórico) sem virar lista longa: fileira que desliza.
5. Funciona com 360 px de largura, sem rolar de lado, e fica bonito no tablet/PC (duas colunas).
6. Movimento só com transform/opacity e desliga no Menos movimento.
7. Modo claro, letra grande e alto contraste conferidos.
8. Print no celular (390×844) antes de mostrar pro JF; o JF aprova antes de ir pro ar.
