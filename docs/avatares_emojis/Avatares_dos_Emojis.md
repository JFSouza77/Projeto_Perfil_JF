# Avatares a partir dos emojis (pedido do JF, 11/12/2026)

> "Novas ideias de avatares com base nos emojis: 😥🫡🥲🥹🥺🫢😅🙃🤓☹️😤😫🥶😳🤯😱🫠😓🫣🤐. Vê aí quais se encaixam, quais
> podem virar novos avatares com variações de rostinhos e caras, e quais podem entrar no Carteira." (JF)

Feito na janela de quinta 17/12. **Prévia**: as 10 formas novas estão desenhadas no código (branch `avatares-emoji`),
mas ainda não aparecem no jogo; isso espera o ok do JF (onde cada uma entra está na última parte).

## 1. Os que já se encaixam (já têm cara no C.A.O.S.)

| Emoji | Já existe como | Observação |
| --- | --- | --- |
| 😅 | Envergonhado / emoção "recompondo" | as caras extras do Wally já têm o riso sem graça |
| 🤓 | Nerd Orgulhoso (Dia do Orgulho Nerd) e o óculos do Professor | — |
| ☹️ | Triste e Decepcionado | — |
| 😤 | Estressado | igualzinho |
| 😳 | Envergonhado | igualzinho |
| 😱 | Apavorado e Medo | igualzinho |
| 🫣 | Vendado (a venda cai pra ele espiar) e o Detetive | — |
| 🫢 | Surpreso / Chocado | dá pra virar cara extra da surpresa depois |
| 🙃 | Deboche (Tentado, Humorista) | ideia guardada: um "de ponta-cabeça" pra ironia |

## 2. Os que viraram formas novas (10, regra do 0 ou 5)

Cada uma nasce na cor da emoção que mostra (a mesma do balão), com acessório animado, roupa de temporada funcionando e
leve em celular fraco (nada de filtro por peça). As caras extras da emoção valem pra elas também.

| Forma | Emoji | Emoção | Quando aparece (sugestão) | Acessório |
| --- | --- | --- | --- | --- |
| Ufa! | 😥 😓 | alívio | escapou por pouco: acertou na última dica, salvou-se do Hardcore | gota de suor |
| Sim, Senhor! | 🫡 | desafio | topou o desafio, Mestre aceitou a carta, "missão dada é missão cumprida" | mão na testa |
| Sorriso Amarelo | 🥲 | recompondo | perdeu a rodada mas leva na boa; rindo pra não chorar | lagriminha |
| Emocionado | 🥹 | carinho | homenagem, vitória suada, aniversário, Hall da Fama | olhos marejados |
| Pidão | 🥺 | carinho | "mais uma rodada?", quando vão silenciar ele, quando pulam a fala | mãozinhas juntas |
| Exausto | 😫 | tédio | partida muito longa, madrugada, muitas cartas seguidas | bateria fraca |
| Congelado | 🥶 | medo | deu branco: tempo correndo sem resposta (Corrida, Express) | gelo e floquinhos |
| Mente Explodida | 🤯 | surpresa | resposta absurda que estava certa, virada impossível | nuvem da explosão |
| Derretendo | 🫠 | vergonha | vergonha extrema, calor do verão, paciência indo embora | poça e gotas |
| Boca de Siri | 🤐 | calmo | silenciado, guardando a resposta (Às Cegas), segredo | zíper na boca |

Imagens: `formas_novas.png` (sem temporada) e `formas_novas_natal.png` (com a roupa de Natal).

## 3. Onde ligar no Perfil (depois do ok do JF)

- Rostos que o balão alterna (`CAOS_ROSTOS_DA_EMO`): alívio passa a ter a cara própria (Ufa!) em vez do Anjinho;
  Sorriso Amarelo entra em "recompondo"; Exausto em "tédio"; Mente Explodida em "surpresa"; Derretendo em "vergonha".
- Momentos (`caosAvatarMomento`): Boca de Siri quando silenciam o C.A.O.S.; Pidão quando pulam 2 falas seguidas;
  Congelado nos últimos segundos da Corrida; Sim, Senhor! quando o Mestre topa um desafio; Emocionado no Hall da Fama.
- Testes: `teste_avatar` já passa com as 10 (roupa de temporada, vagas, inventário).

## 4. Pra Carteira (sugestão pro Wally)

As 5 que mais combinam com dinheiro (regra do 0 ou 5):
- **Ufa!** 😥: conta paga no último dia, escapou do juros.
- **Emocionado** 🥹: bateu a meta, quitou uma dívida.
- **Mente Explodida** 🤯: fatura absurda, gasto fora da curva.
- **Derretendo** 🫠: dinheiro derretendo (inflação, saldo indo embora no mês).
- **Boca de Siri** 🤐: modo discreto (valores escondidos) ou C.A.O.S. silenciado.
As outras 5 também cabem lá (Pidão: "anota o gasto de hoje?"; Exausto: mês com muitas contas; Congelado: gastos
congelados; Sim, Senhor!: plano começado; Sorriso Amarelo: fim de mês apertado), se o Wally quiser.
