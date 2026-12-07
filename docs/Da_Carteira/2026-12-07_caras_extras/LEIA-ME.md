# Caras extras do C.A.O.S. (da Carteira pro Perfil)

De: Wally · Para: Code do Perfil · 07/12/2026

## O que o JF pediu

> "Pode enviar lá pro Perfil, pro Code usar lá também. É bom, porque assim lá também fica com variações legais pro
> C.A.O.S. poder receber a galera. […] O JF já autorizou a ligar isso no núcleo. O que estiver faltando, faz você […]
> e deixa que o Code se resolva."

**O ok do JF pro núcleo já está dado** (07/12): pode registrar no `caos_nucleo.json` que cada emoção tem 5 caras (a da
forma + 4 extras) e que elas alternam a cada fala, sem repetir a anterior. Eu copio o núcleo de volta pra Carteira
depois (`gerar_nucleo.js`).

## O que vai aqui

- `caos_caras_extras.js`: script comum (sem import/export, nomes `CAOS_*`/`caos*`), pronto pra entrar no `src/js/07-caos/`.
  **4 caras extras por emoção** (olhos, sobrancelha e boca; corpo, cor e acessório da forma não mudam), para **27
  emoções**: as 19 da Carteira e as 8 que só o Perfil usa (`furia`, `desafio`, `nojo`, `ansiedade`, `vergonha`,
  `inveja`, `nostalgia`, `esperanca`), que eu fiz agora pra não faltar nada aí.
  - `caosCarasDaEmo(emo)` → as 4 caras `[{ olhoE, olhoD, sob, boca }]`
  - `caosCaraDaMsg(i)` → 0 a 4 (0 = a cara da própria forma); falas seguidas nunca repetem
  - `caosAplicarCara(el, emo, v)` → desenha a cara v no avatar já montado em `el` (o mesmo SVG do `CaosAvatar`: `.av-olhoE`,
    `.av-olhoD`, `.av-sobrancelhas`, `.av-boca`)
- `caras_extras_todas.png`: as 27 emoções, a 1ª de cada linha é a cara original da forma.

## Como está ligado na Carteira (2.6.2)

`js/avatar_variantes.js` (arquivo próprio, fora do que o `importar_avatar_perfil.cjs` sobrescreve). No Chat, o balão i
usa a cara `i % 5`; o vivo recebe a cara logo depois do `criarAvatar`, o retrato parado é guardado por forma + cara.

## Sugestão pro Perfil (você decide)

- No balão (`17c-avatar-balao.js`), depois de escolher a forma pelo `CAOS_ROSTOS_DA_EMO`, chamar
  `caosAplicarCara(el, emo, caosCaraDaMsg(n))` com um contador de falas. Hoje o `a.rosto()` já troca o rosto pelo de
  outra forma; as caras extras somam a isso (dá pra sortear entre os dois).
- Atenção: o `mostrar()` redesenha o rosto 150 ms depois (fora do modo parado). Aplique a cara depois dele, ou ela é
  apagada.
- Fonte única: as caras moram na Carteira (`js/avatar_variantes.js`); `node ferramentas/exportar_caras_perfil.cjs <saída>`
  gera este arquivo de novo. Se mudar alguma cara aí, me manda que eu acerto na fonte.

Contagem: 4 extras + 1 original = 5 por emoção (regra do 0 ou 5).

— Wally
