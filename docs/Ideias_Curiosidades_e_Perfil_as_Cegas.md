# Duas ideias do JF (30/11/2026): Curiosidades do C.A.O.S. e Perfil às Cegas

Brainstorm do JF ("é só um rascunho... se quiser lapidar, fique à vontade"). Isto é o rascunho lapidado pelo Code.

**Andamento:** as Curiosidades entraram na Beta 2.0.6 (balão, sorteio, opção, banco de 500 escritas à mão e a rota do
servidor pronta pra quando a chave chegar). O JF pediu de 5 a 10 por carta: o banco tem 5 e a IA completa até 10.
O Perfil às Cegas entrou na Beta 2.0.7, **só online** (JF, 30/11: "cada um no seu dispositivo é muito melhor"). Decisões
tomadas pelo Code (o JF liberou): chute errado só passa a vez; um chute por vez; partida de 10 cartas; baralho do Clássico.

---

## 1. Curiosidades do C.A.O.S. ("o C.A.O.S. joga e ensina")

**A ideia:** entre uma carta e outra, de vez em quando, o C.A.O.S. conta uma curiosidade da carta que acabou.
Exemplo: saiu "2001", e ele conta algo legal sobre aquele ano.

### Quando ele fala

- Só **depois que a carta termina** (ninguém está pensando, então não atrapalha), num balão com o avatar. A forma
  segue a categoria: Vovô pra Ano, Detetive pra Pessoa, Turista pra Lugar, Pesquisador pra Coisa e Pet Lover pra
  Animal. Some sozinho ou com um toque.
- **Sorteado, não fixo.** Se fosse "toda 5ª carta", a turma ia decorar. A ideia é sortear o intervalo:
  - **Júnior:** uma a cada 5 a 10 cartas (dá em média uma a cada 7 ou 8). Criança gosta, mas toda hora cansa.
  - **Outros modos:** uma a cada 15 a 20 cartas.
  - Fica fácil de ajustar depois (é só mudar dois números). Se ficar repetitivo, sobe pra 10 a 15 e 20 a 25.
- Nas configurações: **Curiosidades: normal, poucas ou desligadas**. Express e Corrida podem vir com "poucas".

### De onde vem a curiosidade (gastar IA o mínimo possível)

Esta é a parte que o JF pediu pra pensar: **gravar o que a IA disse e reusar sem gastar crédito.** A ordem é esta:

1. **Banco do próprio jogo.** O Code pode escrever à mão uma leva de curiosidades (começando pelas cartas do Júnior).
   Elas vão dentro do arquivo do jogo, não gastam nada e **funcionam até sem a chave e sem internet.**
2. **Memória do servidor, compartilhada por todo mundo.** Quando a IA cria uma curiosidade nova, o servidor guarda.
   Se outra mesa, em outro aparelho, tirar a mesma carta, ela recebe a curiosidade guardada **sem gastar IA de novo**.
   Ou seja, cada curiosidade é paga uma vez só, e todo mundo aproveita.
3. **Memória do aparelho.** O que chegou fica salvo no aparelho, então dá pra repetir offline.
4. **IA (só se faltar).** O C.A.O.S. só chama a IA quando a carta ainda tem **menos de 5 curiosidades guardadas**.
   Depois de 5, ele passa a sortear entre as guardadas (sem repetir a última que aquele aparelho ouviu).

**Teto de gasto:** 1.000 cartas × 5 curiosidades dá 5.000 no máximo, **pra sempre**. Depois disso, a IA não é mais
chamada pra curiosidade. Pra isso dá pra usar o modelo mais barato (o Juiz continua no mais forte). O teto do mês
(`IA_TETO_MES`) também vale aqui.

### Cuidado com erro e com criança

- O pedido pra IA manda: **só fato conhecido e verificável**, 1 ou 2 frases, sem tema pesado e, no Júnior, com
  linguagem de criança. Se ela não tiver certeza, responde "sem curiosidade" (e nada é gravado).
- Botão **"isso tá errado?"** no balão: a curiosidade sai da memória do servidor e vai pra uma lista de revisão no
  cérebro (ADM). A IA nunca grava por cima de uma curiosidade escrita à mão.

### O que dá pra fazer já, antes da chave

- O balão, o sorteio do intervalo, a opção nas configurações e o banco escrito à mão (só a parte 1). A IA entra
  depois, sem mudar nada da tela.

---

## 2. Perfil às Cegas (o C.A.O.S. é o mestre)

**A ideia:** ninguém sabe a resposta, nem quem estiver no papel de mestre. **O C.A.O.S. é o mestre.** Todos jogam a
mesma carta ao mesmo tempo e só sabem a categoria (Ano, Pessoa, Lugar ou Coisa).

### Como uma rodada funciona

1. Aparece só a categoria: "É uma **COISA**".
2. Na sua vez, você escolhe o número da dica (como hoje). Ela abre grande na tela e **você lê em voz alta pra mesa**.
   O C.A.O.S. não lê a dica (a voz dele lendo tudo cansaria, como o JF disse).
3. Depois de ler, você escolhe: **Chutar** (digita a resposta) ou **Passar**.
4. O C.A.O.S. julga o chute: ✅ **acertou**, 🤏 **quase** ("acho que entendi onde você queria chegar, mas não é por
   aí"), ❌ **errou** ou 🙃 **absurdo** ("ih, rapaz, passou longe, hein?").
5. Acertou: ganha os pontos de sempre (menos dicas abertas, mais pontos) e a carta acaba. Errou: o jogo segue pro
   próximo. A carta é a mesma pra todo mundo, então **é todo mundo contra todo mundo**.

### O C.A.O.S. julgando sem IA (funciona já, sem a chave)

- **Arruma o texto:** ignora maiúscula, acento, pontuação e "o/a/de" ("são paulo" = "São Paulo").
- **Aceita erro de digitação**, com tolerância pelo tamanho da palavra: até 1 letra errada em palavras curtas, até 2 nas
  médias e até 3 nas longas ("Einstien" passa).
- **Pessoa pelo sobrenome:** "Einstein" vale pra "Albert Einstein", e "Pelé" vale. Primeiro nome sozinho só vale se
  for o nome famoso ("Xuxa").
- **Ano:** tem que ser o número certo. Se errar por pouco, ganha o "quase".
- **Respostas aceitas:** cada carta ganha uma lista curta de jeitos aceitos (ex.: "Ônibus": "busão", "coletivo").
  O Code prepara essa lista pras 1.000 cartas uma vez, sem gastar IA.

### Com a IA ligada (fica melhor, mas não é obrigatória)

- **Contestar:** se o jogador achar que o C.A.O.S. errou, aperta "Contestar" e quem decide é o **Juiz da teima**,
  que já está pronto no servidor. Sem a chave, a mesa vota.
- **Comentários mais engraçados** e o "quase" mais esperto, entendendo a ideia do chute e não só as letras.
- O veredito de cada chute fica guardado (igual à curiosidade), então o mesmo chute na mesma carta não gasta IA duas
  vezes.

### Online e na mesa

- **Online:** cada um digita no próprio celular. É o jeito mais natural desse modo.
- **No mesmo aparelho:** o aparelho passa de mão em mão. O chute é falado mesmo, então não tem segredo a esconder.

### Perguntas pra decidir depois (com calma)

- Chute errado tira ponto ou só passa a vez? (Sugestão: só passa a vez; fica mais leve.)
- Dá pra chutar mais de uma vez na mesma vez? (Sugestão: um chute por vez.)
- Entra no Júnior? (Sugestão: sim, com a tolerância de erro maior, porque criança escreve como fala.)

---

## Ordem sugerida

1. **Curiosidades sem IA:** o balão, o sorteio, a opção nas configurações e o banco escrito à mão pro Júnior.
2. **Lista de respostas aceitas** das cartas (serve pro Às Cegas e ajuda o Juiz).
3. **Perfil às Cegas sem IA:** o C.A.O.S. mestre, com a mesa votando a contestação.
4. **Com a chave:** curiosidades novas pela IA, com a memória compartilhada no servidor, e o Juiz no "Contestar".
