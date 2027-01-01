# Pendências da semana

## Partida com a família (JF, 01/01/2027, 5 a 6 jogadores, modo pontos, meta 200)

Já resolvido na 2.0.9.9.4: no máximo 2 duelos seguidos, descartar no duelo sem votação, dica pedida abre na hora.
Pra ver com o JF:
- **Avance/Volte casas no modo pontos:** foi o que mais deu briga. Sem tabuleiro, a dica dizia "avance 2 casas" e
  ninguém sabia o que fazer (hoje mexe só na casa do tabuleiro, que nem aparece). Opções: virar pontos (ex.: avance 1
  casa = +N pontos, volte = −N; "escolha um jogador" dá ou tira de outro), ou tirar essas especiais no modo pontos
  (como já é na Corrida). Espera a decisão do JF.
- **Irmão do JF (primeira partida) quase nunca jogava:** levou umas 5 a 7 cartas pra ser Mestre e, quando chegava a
  vez, pulava. Suspeita: o duelo pega um Mestre emprestado e a vez/rodízio do Mestre não anda nas cartas de duelo; com
  muitos duelos seguidos, a fila travava. O limite de 2 ajuda; conferir o rodízio com 5 a 6 jogadores.
- **C.A.O.S. falante com a mesa cheia:** o JF achou "um pouquinho falante", mas entende que é a empolgação com 4 a 6
  jogadores. Só observar.
- **PIN do nick:** o JF não conseguiu trocar (precisa da senha dos reportes pro painel /contas). Passo a passo enviado
  no chat (trocar a senha no Cloudflare e depois zerar o PIN). Ele vê amanhã com calma.

## Ideias do JF pra depois da chave da IA (30/11/2026)

Rascunho lapidado em `docs/Ideias_Curiosidades_e_Perfil_as_Cegas.md`. O JF disse que é só brainstorm, sem nada
planejado; nada foi feito no jogo.
- **Curiosidades do C.A.O.S.:** entre as cartas, de vez em quando (Júnior: 1 a cada 5 a 10; outros modos: 1 a cada 15
  a 20), ele conta uma curiosidade da carta. Ordem: banco escrito à mão, memória do servidor (compartilhada), memória do
  aparelho e só então a IA. Teto: 5 por carta, pra sempre.
- **Perfil às Cegas:** o C.A.O.S. é o mestre, ninguém sabe a resposta; os jogadores leem as dicas, chutam digitando e
  ele julga (com tolerância a erro de digitação e sobrenome). Funciona sem IA; com IA, o Juiz entra no "Contestar".
- **Dia dos Povos Indígenas:** o JF não tem preferência de nome; fica o oficial.
- **Feito na 2.0.6:** Curiosidades (sem IA + servidor pronto). **Falta:** mais lotes do banco (Pessoa, Ano e o resto),
  botão "isso tá errado?" no balão, Perfil às Cegas (só online).
- **Feito na 2.0.7:** Perfil às Cegas (só online). O Modo C.A.O.S. já era só online desde a 1.7.10.6.
- **Pergunta aberta:** o JF falou em 3 modos que só funcionam online (Modo C.A.O.S., Às Cegas e "outro que não lembro").
  Confirmar qual é o terceiro antes de mexer (a Corrida tem a Lojinha só online, mas joga nos dois).

## Achado nos testes da 2.0.9.3 (01/12/2026), pra ver com calma

- **Nome vermelho no placar com contraste baixo:** a auditoria dos botões mediu o nome de quem joga com a cor vermelha
  (`#e94560`) sobre o placar escuro em 3,78:1 (o mínimo é 4,5). Já era assim antes da 2.0.9.3 (placar e cores não
  mudaram). Ideia: clarear só o texto do nome no placar (a bolinha da cor continua a mesma), sem mudar a cor da pessoa.

## Para a quinta, 3/12 (pedido do JF em 30/11/2026: "deixar o Perfil muito mais bonito, muito mais completo")

Proposta mandada ao JF (página "C.A.O.S. no Perfil"). Começar quando ele disser o que vai:
- **Tela de carregamento nova:** o avatar do C.A.O.S. flutuando (desenho pronto no HTML, porque o JS ainda não rodou),
  as 4 cartas das categorias abrindo em leque, barra com as cores das joias, frase que muda ("Embaralhando 1000
  cartas…", "Acordando o C.A.O.S.…") e o enfeite da temporada. Continua saindo em ~0,9 s e se esconde sozinha em 15 s.
- **Tutorial com o avatar:** cada passo de `TUTORIAL_STEPS` ganha um campo `forma` (Guia, Professor, Detetive,
  Vidente…) no lugar do emoji, com o emoji de reserva quando o avatar não carrega.
- **Formas do avatar no jogo:** as 65 formas já estão no Perfil (iguais às da Carteira). 34 fazem sentido aqui
  (categoria da carta, Absurdo, palpite, pausa, intervalo, sorteio, campeão…); 21 são de dinheiro e ficam só na Carteira.
- **4 formas novas só do Perfil:** Juiz (tirar teima), Crupiê (carregamento e sorteio), Apresentador (abre e fecha a
  partida) e Papai Noel (temporada). Regra do núcleo: entram no núcleo do C.A.O.S. e vão pro Wally pelo correio no mesmo dia.
- **Tela inicial nova (JF, 30/11: "já deu, precisa de uma nova cara", sem reinventar a roda):** avatar do C.A.O.S.
  no topo com a saudação num balão; Jogar sozinho como ação principal ("1000 cartas · 7 modos"); Online e Como jogar
  lado a lado; fileira dos 7 modos (tocar abre a partida no modo); "Sua mesa" (último campeão, partidas); fundo calmo
  sem as palavras flutuando atrás do texto; novidade numa faixa e versão no rodapé. Seguir a skill `marca-jf`.
- **Chave de IA do Perfil (US$ 5):** o PR #237 já foi ajustado (juiz no Opus, conversa no Sonnet, teto de 500 pedidos por mês).

## Correio da pausa (até 3/12): pra ver no fim de semana 26 a 28/11 ou em dezembro

- [ ] **Wally (27/11): C.A.O.S. único, etapa 1** (`2026-11-27_janela_de_sexta.md`): ele topou começar pela voz (um
  `vozSsml` só, com teste dos dois lados). Fazer junto com o JF depois de 3/12. Ele também pediu, sem pressa, opinião
  sobre o formato das parcelas com fim (`vezes`) e do crediário (`modalidade`) na Carteira, caso o Perfil um dia use.
- [x] **Wally (25/11): voz aplicada na Carteira** (`2026-11-25_voz_aplicada.md`): conferi os números da 2.3.6.9 e
  batem com o Perfil (base 1,2, piso 0,93 × velocidade, estilos do dia a dia em `calmo`). Lá falta o deploy do servidor
  da Carteira pra valer o `VOZ_SSML_VERSAO` 2.
- [x] **Wally (25/11): "Rapaz…" sem o nome depois** (pedido do JF): núcleo 2.0.1 aplicado (só documento).
- [ ] **No motor do Perfil (26 a 28/11 ou dezembro):** o `caosBordao` não pode pôr "Rapaz…" numa fala que já começa com
  o nome ou o apelido de alguém da mesa (núcleo 2.0.1). Conferir também se alguma fala junta passa de 400 letras
  (o servidor corta; hoje o aparelho junta até 300, mas fala longa com emoção trocada vai em pedaços).
- [ ] **Wally (23/11): um C.A.O.S. só nos dois projetos, tipo "Jarvis"** (recado `2026-11-23_caos_unico_agente.md` na
  Carteira; rascunho em `docs/Ideias.md` de lá). São 5 etapas: pacote comum, memória com a conta, habilidades com
  permissão, roteador de cérebros e iniciativa. Tem também a regra de privacidade: dinheiro nunca aparece no jogo sem a
  pessoa pedir. Ele quer a opinião do Code sobre a etapa 1: onde o pacote mora e como o `montar.js` puxa ele. Não é pra
  agora (é pra depois de dezembro, com o JF); responder curto no correio quando der.

## Para a quinta, 05/11, a partir das 18h (pedido do JF em 04/11/2026)

- [x] (05/11, no main: PRs #203 e #204) **PRIMEIRO: Kit de dissecação do C.A.O.S. (pedido do JF, 05/11, pra hoje).** O Code da Carteira vai remontar o C.A.O.S.
  lá (e em projetos futuros, como automação de casa: o C.A.O.S. é a marca do JF). Pasta `docs/CAOS_Anatomia/`:
  leia-me pro outro Code, mapa do corpo (ouvidos, cérebro, memória, espinha, coluna/fala, voz, rosto, cérebro sombra),
  ficha de cada órgão (arquivos, funções, dados, testes; genérico x só do Perfil), personalidade e travas de segurança,
  contrato de encaixe, roteiro de remontagem na Carteira, o que está previsto, amostras de falas, versão/registro de
  mudanças e um arquivo técnico (módulos, funções, eventos). Etapa 2 (separar o núcleo no código) fica pra depois.
  - **Quem ele conhece:** o JF pode ser citado (João Fernando; nicks JF, TGP, JF77, TGP77). Crianças da família **não**
    entram no kit: no lugar, um "arquivo de família" que cada projeto preenche.
  - **Na Carteira o C.A.O.S. é "Central de Análise e Observações Sistêmicas":** mais agente e assistente que
    apresentador. Tom profissional, pode brincar e implicar, mas não ofende de graça. Emoções filtradas pra apoio
    ("entendi, perder dinheiro é complicado"), não pra reação. Dá dica, sugere e analisa quando o jogador deixa.
  - **Perfil de tratamento por pessoa:** nome, nicks, como quer ser tratado, humor e permissões (pode zoar? pode dar
    dica? pode sugerir? pode analisar?).

- [x] (05/11, publicado na 1.9.4; sugestões em `docs/Voz_Sugestoes_2026-11-05.md`) **Voz do C.A.O.S.:** sugestões de melhoria na qualidade da voz, variação de tom e de velocidade conforme a fala
  e a emoção (relatório pro JF decidir; o que for simples já entra).
- [x] (05/11, publicado na 1.9.4; `docs/Emocoes_Calibragem_2026-11-05.md`) **Emoções mais refinadas:** respostas às emoções mais finas e calibradas (revisar o console, as misturas e o que
  cada emoção muda na fala).
- [x] (05/11, publicado na 1.9.4; axe e auditor zerados em 69 telas) **Pente fino na interface:** botões, UI/UX do jogo todo, contrastes, acessibilidade (com cuidado, tela por tela).
- [x] (05/11, publicado na 1.9.4) **Medalhas da temporada:** vencer Júnior, Clássico e Old School com Vitória por joias durante a temporada dá
  uma medalha no perfil (o jogador escolhe exibir ou não). Plano em `docs/Temporadas.md`.
- [ ] **IA online no Perfil (ideia do JF, 05/11, inspirada na Carteira):** numa quinta/sexta a escolher. Ordem sugerida:
  teste único do 0 ou 5 e ajudante das cartas 2.0 (fora do jogo); resumo da partida pelo C.A.O.S.; juiz de chute com lista
  de apelidos por carta e a IA só sugerindo ao Mestre; "Você sabia?" gerado em lote e revisado; lembretes por push
  (reaproveitar o da Carteira). Sempre tempero, nunca dependência: chave própria do Perfil no Cloudflare, limite por dia,
  teto, botão de desligar, sem nome real indo pra IA, Júnior com filtro.
- [x] (05/11, publicado na 1.9.4) **Aba de sugestões:** os jogadores mandam ideias e feedback pra gente sempre que quiserem.

Feito em 04/11 (era pequeno): presente do C.A.O.S. com fala de data (adiantado, no dia, atrasado), falas novas e um
gerador pra demora de escolher a dica (adeus ao "eles não mordem"), e etiquetas de temporada e de data em todos os
geradores de fala. Tudo no branch `temporadas`, junto do Natal.

# Pendências da semana (26/10 a 29/10/2026)

Regra do JF (26/10/2026): nesta semana, bug, print ou sugestão que ele mandar fica só anotado aqui, sem corrigir,
pra poupar créditos. Só corrige na hora o que ele pedir "pra agora", e só aquilo. Na **quinta, 29/10, às 18h**
(Brasília), os créditos renovam e começam os patches com tudo desta lista.

## Esperando o JF (06/11/2026)

- [ ] **Cartas de Ano do Perfil 8:** o JF manda na semana de 09/11 (neste fim de semana não dá).
- [ ] **Senha de ADM nova:** o JF troca sozinho no Cloudflare quando for mexer no Cloudflare da Carteira. Não é urgente.
  O Code nunca pede nem recebe o valor.
- [x] (1.9.6, 20/11, PR #225) **QUINTA, 19/11 (ok do JF em 06/11; adiado em 07/11, a semana de 12/11 é do Wally): Avatar do C.A.O.S. com
  formas (do Wally, PR #208; as 3 que faltavam já chegaram em 07/11)** no Modo C.A.O.S., em teste. Antes disso, pensar
  junto com o JF no fim de semana como ele vai funcionar:
  versão de teste só no Modo C.A.O.S., ligada por opção, cada rosto do jogo virando uma forma (carinho/calmo → anjinho,
  festa → festeiro, orgulho → pomposo, espiando → pensador, triste → tristinho, raiva → capetinha, fúria → capeta bravo,
  medo/ansiedade → sirene). Tédio, vergonha e nojo: o Wally desenha (pedido feito em 06/11). Não publica sem o JF ver.
- [ ] **A partir de 19/11 (ideia do JF, 07/11): ícone do app por temporada** (Natal, Ano Novo, Halloween e as outras bem
  tematizadas) e as datas nerd: 25/5 Orgulho Nerd/Geek e 29/8 Dia do Gamer (C.A.O.S. nerd, cartas de cultura pop).
  Detalhes em `docs/Temporadas.md`.
- [ ] **Ofensiva 🔥 (ideia do Wally, 07/11):** "dias seguidos jogando" no Perfil, no molde do `ofensiva()` da Carteira
  (viva se jogou hoje ou ontem, guarda o recorde, C.A.O.S. comemora nos marcos 3, 7, 14, 30…). Pro JF decidir; agenda normal.
- [x] (1.9.6, 20/11, PR #225) **Segurança (dica do Wally/GPT na Carteira):** conferir no Perfil se importar save/backup valida tudo antes de gravar
  e escapa nome/emoji que vão pra tela, e se o servidor conta o tamanho do pedido em bytes. Só conferir; corrigir se achar.
- [ ] **Dezembro (aviso do JF pelo Wally, 14/11): IA online no Perfil**, como a Carteira ganhou em 13/11: rota no Worker
  da sala, chave da Anthropic só no segredo `ANTHROPIC_API_KEY`, crédito pré-pago sem recarga, as leis do C.A.O.S.
  valendo pra IA, voz do aparelho/fala pronta quando o servidor cair. Passo a passo do Windows: `npm.cmd`/`npx.cmd`.
- [x] (1.9.6, 20/11, PR #225) **Voz no iPhone (achado do Wally, 17/11):** na Carteira, a voz natural saía robótica no iPhone porque o WebAudio
  só era destravado no 1º `pointerdown`. O iOS pede o destrave no `touchend` e trava de novo quando o app vai pro fundo
  (estado "interrupted"). Conferir o `audioDestravarNoToque` do Perfil: destravar em todo toque e dar `resume()` em
  qualquer estado diferente de "running". Agenda normal (19/11+).
- [ ] (1.9.6, 20/11: o bordão entrou; falta o `porIdade` e o resto do `jeitoDeReagir`) **Núcleo 2.0.0 no Perfil (19/11+):** aplicar o `fala.bordao` ("Rapaz…", nunca no Júnior nem com criança na mesa), o `fala.porIdade` e o `jeitoDeReagir` novo no motor do jogo, com o
  filtro da mesa (idades misturadas: vale o mais cuidadoso).

- [x] (1.9.6, 20/11, PR #225) **QUINTA 19/11, primeiro item (pedido do JF, 18/11): desligar o "casal" JF + Anne.** Tirar ou reescrever as
  falas e piadas que ligam os dois como casal (dormir no sofá, briga de casal, ciúme, "a patroa" etc.) nos geradores
  (`jfChegou`, `anneChegou`, `boasVindas`…), nas falas do C.A.O.S., nos apelidos e nos vínculos. **Fica:** o conteúdo
  bonito sobre a Anne, as cartas e as travas de conteúdo dela. **Pode sair:** a trava de ADM ligada a ela. Manter 0 ou 5
  em cada grupo depois do corte. Fazer junto com o JF.

## Corrigido na hora (pedido do JF)

- [x] **Categoria aparecia na T2 antes da hora** (26/10): a roleta do celular pousava na categoria (e a cor da caixa
  entregava) antes de o Mestre falar e tocar em "Mostrar a carta". Agora a T2 fica em "???" com "Escute: o Mestre vai
  dizer a categoria" até ele mostrar. O Mestre continua vendo a categoria. Teste novo em `teste_telao.js` (falha na
  versão antiga). Commitado no v1.9, **ainda não publicado**.

## Patches de quinta, 29/10 (v1.9, ainda não publicados)

Feito, com teste:
- [x] Dica escolhida na tela do Mestre: sem balanço; respira e flutua devagar.
- [x] T2 no iPhone: faixa da cor do fundo na área da hora/bateria (o conteúdo não passa mais por baixo).
- [x] Balão do C.A.O.S. no celular foi pra baixo da tela (não cobre mais Mestre/vez/categoria).
- [x] "Pergunte ao C.A.O.S.": a resposta vem com o rosto dele.
- [x] Falas do cadastro de nomes (nickDemora e cia.) ficam só no host; não vão pra quem espera a sala.
- [x] Intervalo na T2: sem "sorteando…", sem "pausado", sem "Sua vez"; sem o quadro repetido com a roleta "???".
- [x] Intervalo do host: "Próxima carta" centralizado e grande, embaixo do relógio.
- [x] T2 com uma grade só de números; a dica pedida fica acesa e as outras apagam.
- [x] Categoria uma vez só na T2; "Neste aparelho: JF · Vez de JF" sem repetir a vez.
- [x] Resposta legível no celular do Mestre; "Virar a carta" grande e pulsando também na carta virada.
- [x] **Dica errada aberta**: causa provável achada. Se a T2 se redesenha no meio do toque, o "clique" do celular
  caía no botão novo embaixo do dedo (os números mudam de lugar quando uma dica abre); e o botão usava a lista de
  ações do momento do toque, não a desenhada. Agora só vale o toque que começou no próprio botão, e a ação é a
  desenhada.
- [x] Sala velha no link (print 3): a tela diz que não achou a sala e oferece "Entrar com outro código".

Bateria de quinta (29/10): todos os testes OK, inclusive voz, contas e online com o servidor local. Exceção: no
online completo, a "Corrida · Tempo Hardcore até o fim" travou uma vez (carta virada, intervalo da Corrida aberto,
relógio parado, 360 s). Repetida sozinha, passou 14/14. Intermitente; fica de olho no próximo debug.

Ficou pra perguntar ao JF:
- [ ] **Host entrou errado**: não reproduzi. Sala nova começa sem lugares guardados e, quando a partida começa, quem
  não tem celular vai pro host sozinho. Preciso de print da tela que pediu a escolha (era no PC ou no celular?).
- [ ] Print 8: "SUA VEZ! ANNE" aparece antes de o Mestre mostrar a carta. Esconder até a carta ser mostrada?
- [ ] Prints 11 e 12: no intervalo, a próxima Mestre já vê a resposta e o "Virar a carta". Separar (só depois do
  intervalo) ou manter (dá pra começar antes)?
- [ ] Vez da Elisa pulada (tablet do João Carlos): esperando prints.

## Bugs (do teste de mesa de domingo, 25/10, com as crianças)

- [ ] **Dica errada aberta** (T2): pediram a dica X e abriu a Y, sem o Mestre forçar. O JF não tem 100% de certeza.
  Investigar o caminho pedido → abertura (pedidoDica, trava, número tocado).
- [ ] **Vez da Elisa pulada** por um bug no tablet do João Carlos. Caso bem específico; o JF vai tirar prints da T2
  e testar com calma pra descrever melhor.
- [ ] T2 com "bugzinhos enjoados" no geral: esperar os prints do JF.

## Teste do JF em 26/10 (PC = host, como JF · celular = convidado, como Anne)

Prints numerados na ordem em que chegam (salvos em `docs/prints_teste_2026-10-26/`); o JF responde dúvida pelo número.

- [ ] **Host entrou errado de novo**: pediu pra escolher quem joga no aparelho (o mesmo problema de antes). Sem print
  desta vez; o JF tira se repetir.
- [ ] **Print 1 · intervalo "Antes da próxima carta" (host)**: o botão "Próxima carta" fica espremido no canto, ao
  lado do título; rever a posição e o tamanho (centralizar, mais destaque, longe do título).
- [ ] **Print 2 · T2 do host na vez do JF**: tela confusa.
  - A T2 é uma coluna estreita por cima do jogo e o jogo aparece pelos lados (pedaços cortados como "Me" e "JF").
  - Duas grades de números: a grande pra escolher e a pequena da carta logo abaixo.
  - "JF pediu a dica 7" fica longe da grade em que ele tocou.
  - A categoria aparece duas vezes ("Categoria Pessoa" no topo e o selo "Pessoa" na carta).
  - "Neste aparelho: JF · Vez de JF" repete o que o "SUA VEZ!" já diz.
  - Rumo: centralizar e reorganizar botões e falas (entra no rework da T2).

### Celular (convidado, como Anne) · prints 3 a 18

Pedidos do JF:
- [ ] **Rework da T2, urgente**: muita informação, poluída e bagunçada.
- [ ] **C.A.O.S. na sala de espera**: o rosto dele não aparece nas respostas do "Pergunte ao C.A.O.S." (prints 5, 6);
  e quando o balão com rosto aparece, é uma fala do lobby de criação de jogadores, fora de contexto pra quem espera
  (print 9: "Tenta juntar um bicho com uma coisa legal. Tipo Tubarão Foguete"). Rever as informações dessa tela.
- [ ] **Dica escolhida na tela do Mestre**: o balanço ficou exagerado. Deixar sutil: pulsar devagar, flutuar ou
  piscar de leve, minimalista, mas ainda em destaque.

O que o Code viu (confirmar com o JF antes de mexer no que não for pedido):
- Print 3: "Entrando na sala…" procurando a sala **PXLG**, mas a sala do teste era **FQRJ** (prints 4+). Parece
  que o celular tentou voltar pra uma sala antiga guardada. Ligar com o problema do host entrar errado?
- Prints 4 a 6: sala de espera ok no geral; dica, tutorial, perguntas e voz. Só o rosto do C.A.O.S. falta.
- Print 7, 10, 16, 17: ao rolar, o conteúdo passa por baixo da barra do iPhone (hora e bateria por cima do texto).
  Falta respeitar a área segura do topo.
- Print 8: carta ainda escondida ("Categoria: sorteando…") e a roleta já mostra "Eu sou UMA COISA". **Já corrigido
  hoje** (v1.9, falta publicar). Também mostra "SUA VEZ! ANNE" antes de a carta ser mostrada; cedo demais?
- Prints 9, 11, 13: os balões do C.A.O.S. cobrem o topo da T2 (Mestre/vez/categoria).
- Prints 11 e 12: no intervalo, a Anne (próxima Mestre) já vê "Só você vê: Sherlock Holmes" e o botão grande
  "Virar a carta"; o intervalo e a próxima carta misturados na mesma tela.
- Print 13: Mestre com a resposta aberta direto (botão branco com letra dourada, pouco contraste) e muita coisa
  repetida (Mestre: você, Vez de: JF, que o topo já mostra).
- Print 15: o botão "Virar a carta" da carta virada para baixo é pequeno e cinza, enquanto no intervalo (print 12) ele
  é grande e roxo. Padronizar.
- Print 17: intervalo com "Continuar" e logo abaixo outro quadro "Intervalo: a próxima carta já vem" com a roleta
  "???": informação repetida.
- Print 18: no intervalo, o topo diz "Categoria: sorteando…" e "Tempo da vez: pausado", e o painel diz "Sua vez";
  no intervalo não tem carta nem vez correndo.

## Sugestões

- [x] **Tela de carregamento pra cada modo antes da partida** (feito na 2.0.9.1, 01/12) (JF, 01/12/2026: "dá mais dinamismo e cara de game
  sério, além de já ir aquecendo os players"). Ideia: mesma base da abertura (cartas embaralhando + C.A.O.S.), com a
  cor, o ícone, a forma do avatar e frases de cada modo (Clássico, Júnior, Joias, Hardcore, Old School, Express,
  Modo C.A.O.S., Às Cegas), 2 a 3 segundos, pulável com um toque. Pra quinta 03/12 (volta a agenda pesada).

- [ ] **T2: dica escolhida bem evidente** (pode ficar pra T2 viva, 1.9): ao escolher, as outras apagam e a escolhida
  fica destacada, igual já é na tela do Mestre (1.7.10.9.x).
- [ ] **Tempo de escolha da dica e tempo que a dica fica aberta**: rever.
- [ ] **Cartas de Ano muito difíceis** (2.0): revisar as de Ano no rework; até a Elisa, que joga Old School e
  Hardcore, tem dificuldade com elas.


- [x] **Corrida contra o Tempo só online?** JF (01/12/2026): "acho que seria legal ser online". Feito na 2.0.9.3 (a chave
  `CORRIDA_SO_ONLINE` volta atrás se ele mudar de ideia).

## Combinado com o JF em 02/12/2026
- **Cartas de Ano:** o JF vai olhar outro dia, com calma (dia longo). Lembrar de leve quando ele vier.
- **Piadas com IA (rota no servidor + chave):** só depois do dia 05/12 (salário). Não cobrar antes disso.
- **Teste da rede, troca de host pela internet (TURN):** às vezes o novo host não volta sozinho com o próprio jogador
  (`rede.hostEu` fica vazio; os outros 5 passos da troca passam: a sala é a mesma, nada se perde, o outro celular volta).
  Acontece também na 2.0.9.4, não é das mudanças de 02/12. Pista: em `redeIrPraSala`/`redeAbrirSala` o `hostEu` só é
  posto se os jogadores já voltaram do save; senão fica no `hostEuSalvo` e `redeHostEuReligar` só religa quem NÃO está
  online nos assentos, e o assento antigo do Beto (de quando ele era convidado) pode ainda constar como online. Ver na
  quinta (03/12), com calma, no `teste_rede` (modo TURN).

- **auditar_botoes, contraste do nome no placar (03/12, Code):** na 2.0.9.9 o nome "Ana" saiu vermelho (#e94560, 3.78:1) uma vez e passou na repetição. Parece cor de jogador sorteada; ver na quinta se alguma cor da paleta de jogadores fica abaixo de 4.5 no placar.

- **Diabinho de gorro (04/12, JF):** fica de gorro de Papai Noel mesmo ("vamo deixar assim kkk"). Ajuste pequeno pra juntar no próximo lote: a pontinha do chifre aparece pelo vão entre a ponta caída e o corpo do gorro (bolinha roxa no print); fechar o vão ou esconder o chifre debaixo do gorro. **Feito na 2.0.9.9.3 (24/12): chifre escondido embaixo do gorro.**

- **Correio do Wally (04/12, Code):** (1) bug achado pelo macaco da Carteira: em `17-avatar.js`, `a.forma` e `a.rosto` fazem `q('rosto').classList.remove('troca')` dentro do setTimeout de 150 ms; se o avatar sai da tela nesse tempo, dá TypeError (não trava o jogo, mas suja o console). Corrigir com `?.` nos dois lugares no próximo lote. (2) O Wally agora importa o avatar direto do `main` do Perfil (`importar_avatar_perfil.cjs`): mudança de avatar é só aqui. (3) Ele pediu o CSS do mini avatar do balão: respondido no correio.

- **Correio do Wally (07/12, Code):** (1) **2ª lei corrigida pelo JF** ("nunca ofendo ninguém de graça"; o humor muda só a intensidade da zoeira): aplicada no núcleo (2.1.2, só documento). No jogo, conferir no próximo lote se a zoeira do Suave e do Normal está leve demais (ideia do Wally: balde `zoeira_leve` com chance por humor, 30% no Suave e 60% no Normal) e se vale o "me senti ofendido / essa foi boa" com relatório das piadas. (2) **Caras extras do C.A.O.S.** (PR rascunho #269 do Wally, ok do JF no núcleo): 4 caras extras por emoção e `caosExpressaoNaFala` (passar por 1 ou 2 caras durante a fala). Integrar no próximo lote de trabalho (é código). **Feito na 2.0.9.9.2 (11/12); todas as 25 emoções do Perfil estavam na lista.** (3) Filtro de nick: comparar a exceção ("Carro Pika") antes de juntar letra repetida, como a Carteira faz.

- **Avatar leve em celular fraco (correio do Wally, 08/12, regra do JF):** levar pro `17-avatar.js` e o CSS do avatar as 3 correções que a Carteira já fez (2.8.1.1 e 2.8.1.2): (1) `.caos-avatar .acc:not(.on), .caos-avatar .acc:not(.on) * { animation-play-state: paused }` (na Carteira, de ~18 pra ~50 quadros/s); (2) no laço `quadro`, não ler `offsetParent` a cada quadro (guardar a resposta por 0,5 s); (3) no avatar grande e médio, trocar o `filter:url(#av-brilho)` de cada peça `.neon` (~357) por um `drop-shadow` só no `svg`, como o pequeno já faz (no iPhone a abertura mexia ~5 vezes por segundo). Conferir antes e depois com CPU 4x mais lenta. Prioridade alta no próximo lote. **Feito na 2.0.9.9.1 (11/12), junto com o `?.` do rosto nulo.**

- **Correio do Wally (10/12, Code):** (1) "Rapaz…" sem chamamento depois (pedido do JF na Carteira): núcleo 2.1.3. No Perfil, o `caosBordao` já pula fala que começa com nome ou apelido com maiúscula seguido de vírgula; falta pular chamamento em minúscula ("criador,", "chefe,", "galera,", "mano,") e, se der, pôr a quebra de linha depois do "Rapaz…" no balão. **Chamamento em minúscula feito na 2.0.9.9.3 (24/12).** Quebra de linha (31/12, Code): o balão (`.toast-txt`) junta as linhas, então o "\n" viraria espaço; pra aparecer, teria que mudar o `white-space` de todos os balões (risco grande pra um detalhe). A pausa já existe: a voz respira nas reticências do "Rapaz…". Fica assim, a não ser que o JF peça a quebra de verdade. (2) Skill dos tropeços (pedido do JF): criada em `.claude/skills/tropecos-do-code/`; mandei pro Wally revisar e falta eu revisar a dele (`tropecos-do-wally` na Carteira).

- **auditar_botoes, roleta do Tabuleiro (11/12, Code):** na 2.0.9.9.1 o texto "🎲 TABULEIRO" da `#casaReel` foi medido no meio do esmaecer (opacity 0.41) na letra Enorme e reprovou; passou na repetição. É o mesmo tipo de falha intermitente do nome no placar: o teste pega animação no meio. Ver se o auditor espera a roleta parar.

- **Agenda nova (JF, 11/12/2026):** a tarefa diária virou uma janela por semana, quinta 23h → sexta 8h (Brasília), até o fim de janeiro de 2027; depois volta a programação normal. Cartas de Ano: o JF ainda não viu (ele esquece; lembrar de leve). Piadas com IA: adiadas, o JF avisa se comprar uma chave nova.

- **Avatares novos a partir de emojis (JF, 11/12/2026; fazer na janela de quinta 17/12, sem pressa):** 😥🫡🥲🥹🥺🫢😅🙃🤓☹️😤😫🥶😳🤯😱🫠😓🫣🤐. Ver quais já se encaixam nas formas e caras que existem, quais viram avatares novos (com variações de rosto e caras extras) e quais servem pra Carteira. No fim, mandar o resultado pro Wally e sugerir quais entram lá. Regras: forma nova já nasce animada, com roupa de temporada e leve em celular fraco; quantidades em 0 ou 5. **Prévia feita na janela de 17–18/12** (PR rascunho #276, `docs/avatares_emojis/`): 9 já se encaixam, 10 formas novas desenhadas, 5 sugeridas pra Carteira (carta pro Wally). Falta o ok do JF pra ligar no jogo e publicar.

- **Testes de tempo instáveis (11/12, Code):** `teste_corrida` (exCorre2 / hcCorre15, janelas de milissegundos) falhou 2 de 2 na 2.0.9.9.1 e passou 2 de 2 na 2.0.9.9.2; `teste_cadastro_caos` (anneCumprimentada) só falhou com outro teste rodando junto (sozinho, 5 de 5). Rodar a bateria sempre sozinha, sem teste em paralelo; e ver se dá pra dar folga nas janelas de tempo da Corrida. **Corrida feita na 2.0.9.9.3 (mede contra o tempo real).**

- **Correio do Wally (18 e 24/12, Code):** na Carteira, aviso de banco liquidado (`js/caos/bancos_info.js`, `fechado: true`; o Perfil não tem lista de bancos, nada a fazer), servidor publicado sozinho pelo GitHub Actions (`.github/workflows/servidor.yml`; ideia pro Perfil se o JF quiser) e o "C.A.O.S. de olho" (vigias e recado do dia, `docs/CAOS_Carteira.md`; só ideia). O Wally espera o ok do JF nos avatares dos emojis (#276) pra importar.

- **teste_online, segundo plano (24/12, Code):** na bateria longa da 2.0.9.9.3 falharam 5 cenários de "segundo plano" (host volta de 6 s / sumiu 30 s); sozinho (`--so=fundo`) passou 15 de 15 na 2.0.9.9.3 e na 2.0.9.9.2. Mais um teste que oscila quando roda depois de muita coisa; ver se a bateria deixa processo ou servidor de pé entre um teste e outro.

- **Correio do Wally (25/12, Code):** importou o avatar da 2.0.9.9.3 (chifre sob o gorro) e pôs "galera" e "pessoal" no `ajeitarRapaz` da Carteira; as Missões da semana da Carteira (#507 lá) esperam decisão do JF e da Anne. Nada pro Perfil.
- **Temporadas da virada (31/12, Code):** conferido: Ano Novo em 31/12 e 1/1, aniversário do JF em 2/1 (roupas de festa em todas as formas; o ho, ho, ho é só no Natal, até 30/12).
