# Diário do Code

Manual do Code pra ele mesmo (ideia do JF, 30/10/2026). **Antes de caçar um bug, procurar aqui pelo sintoma.** Depois
de cada correção, escrever uma entrada nova no topo do Registro e, se for um sintoma novo, uma linha no Mapa.

Formato da entrada: **o que o JF viu** → **causa de verdade** → **o que mudou** (arquivo e função) → **teste que
segura**. Sem rodeio: é pra achar rápido.

## Mapa de sintomas (onde olhar primeiro)

| Sintoma relatado | Suspeitos de sempre |
|---|---|
| C.A.O.S. calado quando alguém entra | janela abrindo por cima (`caosModalBase` chama `caosLimparFalaParaJanela` e apaga a fala); respiro entre falas (`caosToastBloquear`); `caosBoasVindasQuandoPuder` |
| Fala só no balão, sem voz | filtro "Mestre, leia" (`CAOS_MASTER_RE` / `caosSpeechIsForMaster` em 06-voz); `caosMudoCarta`; voz desligada; fala que foi pro celular (`redeFalaSoLonge`) |
| Fala cortada / sumiu | `showToastMessage` (janela aberta > 25 s descarta), `caosToastBloquear` (orçamento, respiro, Corrida, Modo C.A.O.S.), `caosSilenced`; ver `caosEmit("cortada")` |
| Cérebro (Inspetor) não muda de cor | a cor é a emoção que manda (`caosConsole.mostra`), não o vetor; estabilizador `CAOS_CONSOLE_CFG.dwell`; Sandbox usa `caosSandboxSentir` |
| Nome conhecido (Anne, amigos) tratado como estranho | sem o cadastro confirmado (desde a 1.9.7 a Anne não tem mais liga/desliga); emoji exclusivo (`sanitizePlayerAvatar`); `presenteDe`; `nickEmprestado` (nick com cadastro sem PIN) |
| Pergunta do cadastro / PIN | `contaAoCadastrar` e `contaOferecer` (05t-contas) |
| Botão que pisca demais / "autoritário" | `.guia-pulso` (10-rede.css, guia da mesa), `.cta-pulsa`, `.number-btn.pedida` |
| Mesa travada, ninguém sabe o que fazer | guia da mesa (16-guia-da-mesa.js): `guiaQuemAge`, `guiaTick`, `guiaCutucar` |
| T2 (celular) mostrando coisa errada | `telaoDesenhar` (05h-telao), `redeBotoesHtml`, `redeMestreCartaMontar`, `.rede-host-vista` (05k-rede) |
| Toque abriu a dica errada no celular | toque fantasma após redesenho: `redeToqueSeguro` e o retrato `opsDesenhadas` (05k-rede) |
| SUA VEZ / resposta aparecendo cedo no celular | `redeBotoesHtml` e `redeEuPapelTxt` (05k-rede): faixa só com a carta mostrada, nada da próxima carta no intervalo |
| Link de sala que não existe mais | `.rede-sala-velha` / `#redeOutroCodigo` (05k-rede) |
| Categoria aparecendo antes da hora no T2 | `telaoRoletaHtml(c, esconder)` (05h-telao) |
| Botão Adicionar "não faz nada" | `cadPodeAdicionar` / `cadFaltaTexto` / `cadGuiarFalta` (05-tela) e o clique em 11-iniciar |
| Teste online da Corrida Hardcore travou | intermitente conhecido (intervalo aberto com `jan:true`); rodar de novo com `--so=corrida` antes de caçar |
| Teste online "Modo C.A.O.S. até o fim" estourou 300 s | visto 1 vez na bateria inteira da 1.9.1 (máquina carregada); `--so=caos` passou 8/8 na 1.9.1 e na 1.9.0. Se repetir sozinho, aí caçar |
| Build (`--testar`) parou em "adicionar Ana" | o roteiro do build.js e o auditar_botoes esperam o Adicionar incompleto; desde a 1.9.1 ele fica `.bloqueado` (nunca `:disabled`) |
| Teste falhou logo depois de mudar fala | inventário desatualizado: `node ferramentas/caos_inventario.js`; contagens fixas em `teste_guia` e afins |
| Voz nova do C.A.O.S. robótica no iPhone | WebAudio parado: `audioDestravarNoToque` (06-voz) destrava com efeitos OU voz ligada; `vozNuvemUsa` |
| Avatar do C.A.O.S. não aparece | opção `acessCfg.avatar` (Acessibilidade), só no Modo C.A.O.S.: `caosAvatarNaHora` (17b-avatar-mesa) |
| Botão da página das contas ou dos reportes dá `{"erro":"origem"}` | ordem no `atender` (servidor/worker.js): rota com senha tem que vir **antes** do `if (!ok)` da origem; e o JF precisa ter feito o deploy |
| Esqueceu a senha do ADM | `ADM_CRIADOR_HASH` (01-configuracao); o JF gera o código novo em `ferramentas/codigo_adm.html` e manda só o código |
| "Rapaz…" em lugar estranho | `caosBordao` (08-hall): filtros de fala curta, pergunta, interjeição e fala que já chama alguém |
| Teste abrindo a versão velha / online achando que o host é mais velho | `JOGO_BUILD` fora do padrão (a.b.c.d → a·1000 + b·100 + c·10 + d; 2.0.5.2 = 2052, 2.0.6 = 2060): o build tem que sempre subir |
| Jogo lento / botão demorando a responder só numa temporada | enfeite animando `background-position` (redesenha a tela toda): `11-temporadas.css`, tem que ser `transform` |
| Voz do C.A.O.S. mais lenta que o normal | alguém de 60+ na mesa: `caosVelVoz` (06-voz) e `mesaTem60` (05d) |
| Duelo atrás de duelo / descartar no duelo não vai / dica pedida no celular não abre | `dueloCabeMais` e `duelosSeguidos` (02-estado); `redeVotacaoPrecisa` (05k-rede); `pedirDica` (03-regras) |

## Registro (mais novo primeiro)

### 02/01/2027 · 2.0.9.9.5 · Avance/Volte no modo pontos (pedido do JF)

- **O que o JF viu:** na partida por pontos (meta 200), a dica especial dizia "avance 2 casas" e não tinha tabuleiro
  pra andar; foi o que mais deu briga na mesa.
- **Causa:** as especiais de casa só mexiam em `position` (o tabuleiro fica escondido no modo pontos).
- **Mudou:** `movePorPontos`, `moveAcaoTxt` e `moveMudarPontos` (03-regras): no modo pontos, 1 casa = 1 ponto (Avance
  ganha, Volte perde, nunca abaixo de zero; na equipe vai pra quem responde por ela). Botões, celular, escolha de
  jogador e regra falam em pontos; as falas de "andou casas" ficam de fora nesse modo.
- **Teste:** `teste_duelo` (bloco do modo pontos).

### 01/01/2027 · 2.0.9.9.4 · partida online com a galera (relato do JF)

- **O que o JF viu:** "uns 3 a 4 duelos seguidos em casa bônus"; "nas cartas de duelo não tá dando pra pular a carta";
  "o pessoal escolhia uma dica, mas a dica não aparecia e acabava perdendo tempo". Jogaram online, cada um no celular;
  o botão que não funcionou no duelo foi o Descartar; a dica era pedida por quem estava na vez, no celular.
- **Causas:**
  - Duelos: nada limitava a sequência. Cada casa de bônus (e a ajudinha do C.A.O.S.) enfileirava mais um duelo.
  - Descartar no duelo: no online o Descartar vira votação da mesa inteira (maioria de todos os jogadores). No duelo
    só 2 jogam, os outros não votavam a tempo e a carta ficava ("A mesa disse NÃO"). Num aparelho só funcionava.
  - Dica: o pedido de quem está na vez só avisava o Mestre (regra 1.7.9.6/1.7.10.5); a dica abria quando o Mestre
    tocava no "Abrir a dica N". Mestre distraído = dica que "não aparece" e tempo correndo.
- **Mudou (escolhas do JF):**
  - `duelosSeguidos` + `dueloCabeMais()` (02-estado.js): no máximo 2 duelos seguidos; o 3º não abre (a casa vale como
    comum) e a ajudinha vira pontos. Carta comum zera. Carta de duelo descartada/devolvida volta marcada (`contado`)
    e não conta duas vezes. Vai no salvamento.
  - `redeVotacaoPrecisa()`: no duelo, descartar e desistir não têm votação (o Mestre do duelo decide).
  - `pedirDica()`: o pedido abre a dica na hora pra todo mundo (a trava do Mestre continua pra ele não abrir outra).
- **Junto:** os 10 avatares dos emojis (ok do JF) entraram nos rostos do balão e nos momentos da mesa.
- **Testes:** `teste_duelo` (limite e votação), `teste_acoes` (a dica pedida abre na hora), `teste_avatar` (o varal de
  luzinhas agora força o Natal; falhava em 1º de janeiro porque lia a data).

### 24/12/2026 · 2.0.9.9.3 · ajustes pequenos acumulados
- **"Rapaz…" sem chamamento (núcleo 2.1.3, pedido do JF pela Carteira):** o `caosBordao` só pulava fala que começava com nome ou apelido em maiúscula; agora pula também "galera,", "criador,", "mano,", "meu chapa," etc. Teste: `teste_bordao` (semNome).
- **Chifre no vão do gorro (print do JF, 04/12):** a ponta caída do gorro deixa um vão, e a pontinha do chifre aparecia nele. Com o gorro de Papai Noel na cabeça, o chifre fica escondido (CSS `:has`). Teste: `teste_avatar` (Diabinho de gorro, chifre com opacidade 0).
- **Teste da Corrida instável:** media o relógio do jogo contra um "espere 1 s" fixo; com a máquina lenta a espera passava de 1 s. Agora compara com o tempo real que passou (velocidade 1,5× e 2× com folga). Só o teste mudou.

### 11/12/2026 · 2.0.9.9.2 · caras extras do C.A.O.S.
- **O JF pediu:** "as caras extras você pode fazer; veja se tem alguma do Perfil em si que não está na listagem".
- **Conferência:** as 25 emoções do Perfil (`CAOS_EMOS` e `CAOS_ROSTOS_DA_EMO`) estão todas na lista do Wally (ele mandou 27; `analista` e `espantado` são só da Carteira). Nenhuma faltando.
- **O que mudou:** `src/js/07-caos/17e-caras-extras.js` (cópia do arquivo gerado na Carteira, sem editar à mão); no balão, `caosBalaoRostoTique` usa uma cara extra em até 2 trocas por fala (`caosBalaoCaraExtra`, `caosBalaoCaraEscolher`), zerando a conta a cada fala nova (`caosBalaoFalar`); CSS `.av-rosto.cara-troca` (esmaecer mais leve que a troca de forma). A `caosExpressaoNaFala` do Wally veio junto, mas o Perfil usa o relógio do balão que já existia (não duas trocas brigando).
- **Cuidado:** restaurar o Mestre da versão anterior antes de subir a versão apaga a montagem nova (o `montar.js` escreve no Mestre da versão do `<title>`): subir a versão primeiro, montar depois.
- **Teste que segura:** `teste_avatar` (25 emoções com 4 caras; cara troca olho e boca e mantém a forma; no máximo 2 por fala; nunca repete).

### 11/12/2026 · 2.0.9.9.1 · avatar leve em celular fraco
- **O JF pediu:** "pode fazer as correções do avatar no celular fraco" (regra de 08/12: "nem todo celular tem um Snapdragon"; o Wally mediu na Carteira e o iPhone mostrava a abertura a ~5 quadros por segundo).
- **Causas:** (1) os acessórios escondidos de todas as formas seguiam animando (`opacity:0` não para animação); (2) cada peça `.neon` (e ~45 enfeites coloridos) tinha o próprio `filter:url(#av-brilho)`, que o Safari desenha na CPU; (3) o laço lia `offsetParent`/`getComputedStyle` a cada quadro.
- **O que mudou:** CSS no fim de `12-avatar.css` (acessório escondido pausado; filtro por peça desligado; `drop-shadow` no svg) e, no `17-avatar.js`, a visibilidade guardada por 0,5 s (`a._vistoAte`) e o `setTimeout` da troca de rosto sai cedo se o rosto sumiu (achado do macaco da Carteira).
- **Medida:** avatar grande + médio, CPU 4x mais lenta (Chromium): 15,5 → 56,3 quadros/s. Visual conferido em 6 formas de Natal.
- **Teste que segura:** `teste_avatar` ("avatar leve": acessório escondido pausado, `.neon` sem filtro, svg com `drop-shadow`).
- **Mapa:** "avatar travando / animação lenta no celular" → procurar `filter:url(` por peça, animação em `.acc:not(.on)` e leitura de layout dentro do `quadro`.

### 03/12/2026 · 2.0.9.9 · duende só com orelha (a Bronca troca de roupa)
- **O JF pediu:** "o cartão amarelo vai ter que pegar outro modelo; a orelha com o cartão fica conflitante; outro avatar fica com a orelhinha".
- **O que mudou:** o gorro de duende ganhou `soComExtra`: só entra se a orelha couber. Bronca, VAR e Sobrevivente vestem
  a touca de rena; o duende fica com quem pode ter as orelhas (Calmo, Envergonhado).
- **Teste que segura:** `teste_avatar` (nenhuma forma de duende sem orelha).

### 03/12/2026 · 2.0.9.8 · orelha de duende atrás do cartão, gorros sem dobra
- **O JF viu:** "no cartão amarelo, a orelhinha de elfo acabou ficando na frente do cartão" e "a dobrinha dos gorros
  (Papai Noel e duende) não ficou tão boa; pode deixar sem aquilo, reto".
- **Causa:** a orelha era desenhada depois de todos os acessórios (na frente). A regra `NA_ALTURA_DA_ORELHA` já tira a
  orelha da Bronca na hora de vestir, mas não achei o caminho em que ela apareceu junto do cartão; pra não depender disso,
  a orelha virou o 1º acessório do desenho (fica atrás de qualquer objeto).
- **O que mudou:** `tOrelhaDuende` no começo dos acessórios; saíram as linhas escuras da dobra do `gorroNoel` e do `tGorroDuende`.
- **Teste que segura:** `teste_avatar` (orelha é o 1º acessório; gorros sem a linha da dobra).

### 03/12/2026 · 2.0.9.7 · Natal com duende e rena
- **O JF pediu:** "pro Natal eu pensei também em duende, os duendezinhos de Papai Noel, chapeuzinho de rena, tiarinha de rena".
- **O que mudou:** `tGorroDuende` (verde, ponta caída com guizo, barra listrada e franja), `tOrelhaDuende` (orelhas pontudas
  na cor da forma) e `tGorroRena` (touca marrom com galhinhos e orelhinhas). A tiara de rena já existia (`tChifreRena`).
  `VESTE_TEMPORADA.natal` ganhou as duas peças; uma roupa pode levar um `extra` que só entra se a vaga dele estiver livre.
- **Cuidado que apareceu na conferência:** as orelhas batiam no cartão da Bronca e na tela do VAR. Medi a caixa de cada
  desenho e listei os que ficam na altura da orelha (`NA_ALTURA_DA_ORELHA`); com qualquer um deles, o duende vai sem orelha.
- **Teste que segura:** `teste_avatar` (duende e rena aparecem no Natal; orelha nunca junto de objeto do lado).

### 02/12/2026 · 2.0.9.6 · temporada em todos os avatares, Papai Noel novo, sussurro só no particular, ho ho ho

- **"Toda vez que o C.A.O.S. está calmo, ele está com o rosto do Papai Noel."** Causa: `caosAvatarNatal` trocava o
  Anjinho pela forma da temporada SEMPRE (e o calmo usa o Anjinho no balão e na mesa). Mudou (ideia do JF): nas
  temporadas de festa, TODAS as formas vestem a roupa da data (`VESTE_TEMPORADA` em `17-avatar.js`): cada forma pega
  uma peça fixa (sorteio pelo nome) numa vaga livre (cabeça, rosto, pescoço, boca, lados; quem já tem chapéu não ganha
  outro; quem tem chifre ganha o gorro, como o Diabinho do exemplo do JF). O calmo só vira a forma da data 1 minuto a
  cada 3. Datas temáticas (Mães, Pais…) sem firula. Peças novas: galhada de rena, cachecol listrado, azevinho
  (reserva), abóbora, vampiro (capa + dentes que acompanham a boca da forma), Frankenstein, trancinhas, lenço xadrez,
  sardas, óculos de estrela, serpentina, língua de sogra, plumas. Saíram na revisão por imagem: nariz de rena e de
  coelho (caíam em cima do sorriso). Teste: `teste_avatar` (vesteTodasAsFormas, diabinhoDeGorro, vesteNaoBriga…).
- **Papai Noel feio (JF):** gorro redesenhado (cone que tomba pro lado, barra de pelo grossa, pompom), barba descendo
  abaixo do queixo com cachinhos, bigode próprio (`bigodeNoel`) emendando na barba e a boca logo abaixo dele.
- **Sussurro em toda fala calma (JF: "só quando for mensagem privada"):** o balão tracejado agora depende de a fala ser
  particular (`caosFalarPara(..., true)` marca `caosUltimaFalaPrivada`; no celular, a fala chega com `priv: 1`), não da
  emoção. Calmo e vergonha falam no balão cheio. A comparação é pelo texto do balão (o estado da fala às vezes ainda
  não está marcado quando o texto entra).
- **"O C.A.O.S. não fala ho ho ho" (a Anne percebeu):** no Natal, as falas comuns às vezes ganham "Ho, ho, ho!" na
  frente ou um trocadilho natalino no fim (`temporadaTempero`, no canal das falas): 30% das vezes, no máximo 1 a cada 3
  falas, nunca na particular nem na importante, nem quando a fala já é natalina. 10 + 15 falas. Teste: `teste_avatar`.

### 01/12/2026 · 2.0.9.5 · prints do JF jogando o Júnior (varal, sorteio, avatar arrastável, balões)

- **Varal de luzinhas descia com a tela e sumia debaixo dos cartões.** Causa: as luzinhas moravam na camada do fundo
  (`#temporadaEnfeite`, z-index −1), atrás de tudo. Mudou: viraram o teto (`#temporadaTeto`, fixo, z-index 9800, sem
  pegar toque), por cima da partida e abaixo do avatar, do balão e das janelas. A neve continua no fundo; os fogos do
  Ano Novo (120 px) continuam no fundo pra não cobrir o título. Teste: `teste_avatar` (varalNoTeto).
- **A roleta da Moda da Casa (com o barulhinho) rodava por baixo da tela de carregamento.** Causa: `beginGameplay`
  abre a tela de carregamento e segue na hora (a partida começa por baixo, de propósito). Mudou: o modo continua
  sorteado na hora, mas a roleta entra na fila `carregarModoDepois` e só aparece quando a tela sai (sozinha ou no
  toque). Teste: `teste_avatar` (sorteioEsperaCarregamento / sorteioDepoisDoCarregamento).
- **Avatar do canto pequeno e em cima do Pausar.** Mudou: 116 px (144 no computador), arrastável (o lugar fica salvo
  no aparelho, em fração da tela) e, quando o lugar escolhido cairia em cima de botão, campo ou texto, ele escorrega
  pro vão livre mais perto (`caosAvatarLugarEscolher`, ~0,7 ms por ajuste). Quando ele fala, quem fala é o avatar do
  balão no topo (o do canto some e volta pro lugar). Teste: `teste_avatar` (arrastaESalva, saiDeCimaDoBotao).
- **Avatar do balão pequeno perto do balão.** Mudou: 84 → 108 px (100 → 132 no computador). E, a pedido do JF, cada
  fala sorteia o lado: esquerda (metade), direita ou em cima (nunca "cima" duas vezes seguidas); a mesma fala não
  troca de lado quando a virada de emoção repinta o balão (o sorteio é pelo texto). Detalhe: o "cima" precisava de
  altura explícita no `::before`, senão o Chrome deixava o pano do balão com 4 px. Teste: `teste_avatar`.
- **Cor do balão diferente do avatar (Treinador laranja num balão azul-piscina de "desafio").** Causa: a cor vinha da
  emoção da fala. Mudou: com avatar, a cor (borda, brilho e fundo) é a da forma que fala (`caosBalaoCores`), também
  na virada e na bronca da cutucada; a etiqueta continua dizendo a emoção. Teste: `teste_avatar` (balaoNaCorDoAvatar).
- **"Topete" estranho no avatar do desafio.** Era a chama com "5" da ofensiva da Carteira. No Perfil, o Treinador
  ficou só com a faixa e o apito.
- **Tela inicial com muita informação.** Online e Como jogar saíram da tela inicial e ficam no começo do Jogar (tela
  "Versus ou Equipe?"). Testes `teste_tela_inicial` e `auditar_botoes` atualizados.
- **Jeito do balão (pedido do JF):** espetado no grito (raiva, fúria, festa), tracejado no sussurro (calmo, carinho,
  alívio, recompondo, vergonha). A moldura espetada é um svg na cor da forma repetido pela borda (`border-image`,
  `caosBalaoJeito` em `17d-pensar-alto.js`). Teste: `teste_avatar` (balaoGrito, balaoSussurro).
- **02/12 (JF: "balões 99% perfeitos; avatares muito pequenos em relação ao balão; algumas frases muito próximas da
  borda esquerda").** Avatar do balão 88 → 104 px (128 no computador), também na nuvem do pensar alto; respiro de 20 px
  dos dois lados do texto (era 14). Os botões de pular e mutar voltaram a 44 px (a 2.0.9.6 tinha baixado pra 34 e a
  `auditar_botoes` pegou: abaixo do mínimo de toque). Teste: `teste_avatar` (balaoTamanhosPadrao mede 104 e 44 px).
- **Balões grandes demais, frase fora do centro, grito esquisito e nuvem cortada (JF, prints do Code).** Causas: o
  avatar do balão tinha crescido pra 108 px e o desenho passava 10 px pra fora; a frase ficava espremida numa coluna
  fina (balão de 90% da tela menos o avatar); a nuvem e os espetos eram espalhados pelo ÂNGULO, então o meio das bordas
  retas ficava com um vão grande (gomo gigante, cortado na borda). Mudou (2.0.9.6, um padrão só, no fim do
  `12-avatar.css`): avatar 88 px (108 no computador), vão de 10 px, balão de 96% da tela, etiqueta e botões (pular e
  mutar, 34 px) numa linha em cima e a frase embaixo na largura toda. Jeitos: pílula (o de sempre), oval (pensando,
  surpresa, orgulho, esperança, nostalgia), pílula tracejada (sussurro) e grito 🗯️ (único desenhado: espetos desiguais
  de 5 a 10 px, um a cada ~38 px, pelo comprimento do contorno). A nuvem também é espalhada pelo comprimento (gomos
  iguais de ~28 px, cada um sobe ~9 px dentro da folga). Teste: `teste_avatar` (balaoTamanhosPadrao confere avatar,
  botões e texto dentro do balão nos 3 lados; balaoOval, balaoPilula, balaoGrito, balaoSussurro).
- **Balões quadrados demais (JF: "um pouquinho mais arredondados, menos retangular, pra dar um ar mais natural à
  fala").** Mudou: o contorno do balão com avatar virou desenho (svg) no tamanho exato de cada balão, numa superelipse
  (n = 3: oval, mas sem cortar o texto nos cantos), 10 px maior que a caixa do texto. Normal: oval liso; sussurro: oval
  tracejado; grito: espetos desiguais em volta do oval (sem rabinho); pensamento: gomos de nuvem em volta do oval. Um
  `ResizeObserver` refaz o desenho quando o balão muda de tamanho (`caosBalaoRedesenhar`). Teste: `teste_avatar`
  (balaoOval, balaoGrito, balaoSussurro).
- **Ajuste no mesmo dia (JF: "pensamento é 💭, grito é 🗯️; o sussurro tá certinho"; "pensando não é dormindo, ele só
  está distraído"):** a moldura do grito passou a ter espetos desiguais e maiores, pra fora do balão (margem negativa,
  sem apertar o texto); a nuvem do pensamento ganhou gomos redondos em toda a volta (`CAOS_MOLDURA_NUVEM`, na cor da
  forma). O Sonolento saiu do pensamento: agora é Distraído (2 em 4), Pensador ou Curioso.
- **Pensar em voz alta (pedido do JF):** nuvem com o avatar, sem voz e com a boca parada, no aparelho de cada um, com a
  partida rolando e nada na frente; 1º depois de ~2 min, depois a cada 3 a 5 min (mais espaçado a cada pulo). Pular faz
  ele pedir desculpa com calma ("tava pensando aqui"); no 3º pulo da partida ele avisa e para. Nunca mexe na raiva.
  Teste: `teste_avatar` (pensa*, pulouPedeDesculpa, terceiroPuloPara, pensaNaoIrrita).
- **Limite do arrasto (pedido do JF, ideia do Oli na Carteira):** o avatar fica entre o topo seguro (abaixo do
  relógio/entalhe e do varal, mín. 56 px) e o fundo seguro (acima da barra do navegador e da linha de gesto, pelo
  `visualViewport` e `env(safe-area-inset-*)`). Teste: `teste_avatar` (arrastoComLimite).
- **`teste_rede` falhando de vez em quando em "o novo host joga com o próprio jogador"** (também na 2.0.9.4, então não
  era desta versão). Causa: a conferência lia `rede.hostEu` na hora em que o sucessor assumia, e às vezes o assento é
  acertado um instante depois. Mudou: espera até 5 s, como as outras conferências do teste.
- **Carregamento do Júnior com o A azul de Ano** (o Júnior não tem Ano). O A agora é amarelo, de Animal, no Júnior.
  Teste: `teste_tela_inicial` (juniorAAmarelo).
- **Achado no print do tutorial do Júnior:** o texto dizia "Animal" e o desenho das joias mostrava "Ano". O desenho
  agora usa as categorias do modo (`vitoriaJoiasMock`).

### 01/12/2026 · 2.0.9.4 · Brand New Game (lote de pedidos do JF)

- **Pedidos:** nome "Brand New Game"; a voz lê "caos" sem soletrar; Às Cegas com todas as categorias e coroas com
  cor/formato; abertura mais lenta; telinha na volta do intervalo; música nos intervalos; poucos sons novos; tela
  inicial com som; cachecol, lupa e venda mais vivos.
- **Achados:** (1) a voz do aparelho no tutorial ("ouvir o passo") e na leitura das dicas ia direto pro
  `SpeechSynthesisUtterance`, sem o limpador: soletrava "C. A. O. S."; e a boca (`linhaDaFala`/`visemasDe`) parava 4
  vezes no meio da frase, uma em cada ponto do nome. (2) O Às Cegas já sorteava das 5 categorias, mas solto (podiam
  vir várias iguais seguidas). (3) A tela inicial só mexia a boca (`falarPor`), nunca chamava `caosSpeak`. (4) O
  cachecol balançava inteiro (o grupo girava), e a faixa saía do pescoço. (5) No celular, o avatar fixo do canto cobria
  o fim da tela (placar do Às Cegas).
- **Mudou:** `nomeFalado` (avatar) e o limpador da voz aceitam "C.A.O.S" sem ponto ou com espaço; tutorial e dicas
  também trocam. Às Cegas: `cg.ciclo` (rodízio das 5), `cg.coroasDe`, `CG_COROA_FORMA`/`cgCoroaSvg`, placar com as
  coroas e "Em jogo" na carta. Abertura: mínimo 2,4 s (`CARREGANDO_MIN_MS`), saída 0,6 s. `voltaIntervaloMostrar`
  (05z5) no fim do lobby do tabuleiro, da Corrida e do Modo C.A.O.S. (só quando a partida segue: `voltando === true`)
  e no celular (retrato saiu do intervalo). Trilha: `MUSICA_FAIXAS` (loja e intervalo), `intervaloNaTela`; sons
  "transicao" e "coroa" (`sfxDoBrandNewGame`). Tela inicial: `telaInicialFalar` (toque/reação na hora; sozinho, 30 s;
  só depois do 1º toque). Avatar: `.av-cachecolPonta`, olhos com `scale` pela lupa (`:has(.acc.on[data-acc="lupa"])`),
  Vendado em 7 s. Folga de 180 px no fim do `#gameScreen` com o avatar do canto (celular).
- **Teste que segura:** `teste_cegas` (5 categorias rodam, coroa guarda a categoria, cor/formato, música do
  intervalo), `teste_tela_inicial` (cortina da volta; recado com voz sem falatório), `teste_avatar` (cachecol, lupa,
  venda). Prévia: `node ferramentas/gerar_previa_musica.js intervalo`.
- **Mapa:** "a voz soletra C-A-O-S" → algum `SpeechSynthesisUtterance` novo sem passar pelo limpador (`caosSpeechText`
  ou a troca por "Caos").
- **Tecido x sólido (mesmo dia, JF olhando as fotos):** "a venda tá muito curta pra cabeça; quando é puxada desce
  como uma barra"; "o chapéu do Detetive cai quando a cabeça inclina". Causa: a venda (110 a 292) não chegava nas
  bordas da cabeça (100 a 300) e caía girando inteira; o chapéu tinha `balanca` (±6° em volta do próprio centro, então
  saía da cabeça). Mudou: venda de 90 a 310, desenhada em 16 pedaços a cada quadro (`vendaAnimar`: o lado do nó cai
  com desnível, quica e ondula; olhos espiam e piscam no mesmo relógio); `ANIM_ACC` com 4 jeitos novos: `assenta`
  (chapéus, orelhas, cabelo), `pendulo` (gravata, crachá, etiqueta), `tremula` (bandeiras), `respira` (terno, faixa).
  Teste: `teste_avatar` ("venda de pano", "tecido é tecido").
- **Teste de publicação:** o `build.js --testar` falhou 2 vezes no passo "começar" (uma na 2.0.9.3, outra aqui),
  numa saída diferente cada vez. Reproduzi o roteiro 16 vezes e rodei mais 3 builds (28 rodadas): tudo ok. O
  "Sortear" só não abre a contagem com menos de 2 jogadores (aparece um aviso), então a suspeita é o cadastro do 2º
  jogador não entrar de vez em quando. O `build.js` agora anota o estado da tela quando falha (jogadores, avisos,
  balão): na próxima vez, a causa aparece no próprio erro.

### 01/12/2026 · 2.0.9.3 (ajustes) · prints do JF na 2.0.9.2

- **O que o JF viu:** (1) balão com avatar e etiqueta escrito "[C.A.O.S.] …" (sobra); (2) "Era 👸, agora é 👑. Anne
  chegou se achando…" num aviso amarelo, sem avatar; (3) o avatar do canto por cima da Idade e do "Sortear quem
  começa" no cadastro; (4) Equipe dizendo "ou Corrida" sem avisar que ela virou só online.
- **Causa:** (1) o texto do balão levava o prefixo junto. (2) as falas da memória (`memoria.trocouEmoji`,
  `trocouHumor`, `recordePessoal`, `tempoMedio`) são funções e o `caosFalasMontar` só põe o prefixo nas falas em texto;
  sem "[C.A.O.S.]" o `showToastMessage` trata como aviso comum. (3) `caosAvatarNaHora` só olhava se a tela do jogo
  estava aberta, e o cadastro fica nela.
- **Mudou:** (1) o prefixo vai num `<span class="toast-pref">` (host e convidado) e o CSS esconde com `.toast-av-on`;
  o texto por dentro continua inteiro (voz, silêncio e testes não mudam). (2) `caosComPrefixo` nas boas-vindas
  (`07-momentos-da-partida.js`). (3) sem `starterChosen`, o avatar do canto não aparece (no celular, igual). (4) texto
  da Equipe.
- **Teste que segura:** `teste_avatar` (5 pontos novos: cadastro sem canto, partida com canto, prefixo some e volta,
  troca de emoji vira fala do C.A.O.S.).
- **Testes:** o `teste_online --so=corrida` começava a partida antes de abrir a sala; com a Corrida só online o jogo
  recusa (certo), e o teste foi ajustado pra abrir a sala antes. O `teste_avatar` passou a marcar `starterChosen` antes
  de pedir o avatar do canto. O `build.js --testar` falhou uma vez na compacta ("começar", 15 s) e passou na 2ª
  (máquina carregada). O `teste_rede` falhou uma vez em "o novo host joga com o próprio jogador" e passou na 2ª.
- **Nome:** a 2.0 inteira virou o **Brand New Day Update** (JF), na tela de abertura e nas novidades.
- **Mapa:** "fala do C.A.O.S. saiu como aviso amarelo" → a fala é função sem "[C.A.O.S.]" (varri todos os bancos:
  boas-vindas e falas do tabuleiro corrigidas; `metadeDaCarta` ganha o prefixo em quem chama; `caosSaiu*`,
  `especialExpress*`, `var.*` são avisos de sistema de propósito; `autoConsciencia`, `bolaTaxa` e `autoZoeiraGiria`
  são pedaços colados numa fala que já tem o prefixo).

### 01/12/2026 · 2.0.9.3 · Perfil às Cegas com regras completas e lojinha; Corrida só online (pedido do JF)

- **Pedido:** "a gente nem definiu como vence o Às Cegas (tempo? pontos? coroa? tabuleiro?); tem duelo, rodada bônus…
  vamos montar uma lojinha com itens que deem dica". E a Corrida: "acho que seria legal ser online".
- **Achado:** o modo já tinha uma regra simples (10 cartas, pontos de 10 a 1, mais pontos vence), mas sem coroa,
  bônus, desempate nem lojinha.
- **Mudou:** regras em `docs/Perfil_as_Cegas_Regras.md`. Coroa por acerto (score = coroas; `rankValue` soma fichas/1000
  como desempate), primeiro a 3, duelo só entre os empatados (`cg.duelo`, `cgOrdemVez`), fichas (começo 5, acerto pelas
  dicas, "quase" 1, carta que acaba 1 pra todos), Carta de Ouro (5ª e 10ª), lojinha `CG_LOJA` (5 itens, até 2 de cada,
  1 uso por carta) com o canal privado `cgPrivado` (painel `extra`, como o Modo C.A.O.S.). Corrida: `CORRIDA_SO_ONLINE`
  + `corridaPodeComecar`; os testes de mecânica da Corrida desligam a chave.
- **Teste que segura:** `ferramentas/teste_cegas.js` (31 pontos: cada item, segredo, coroa, fichas, ouro, 3 coroas,
  duelo, desempate, comando só por si, Corrida só online) e `teste_online --so=cegas` (robôs compram e usam; zero
  vazamento da resposta nos celulares antes do fim da carta).
- **Musiquinha da lojinha (mesmo dia, pedido do JF):** `05z6-musica-loja.js`, bossa gerada no WebAudio (agendada um
  pouco à frente, como manda o WebAudio), vigia a cada 0,5 s se tem lojinha na tela (`.cg-loja[open]`, `.mc-vitrine`,
  `.cr-loja`); abaixa no evento `caos-voz`. Prévia gerada num OfflineAudioContext. Teste no `teste_cegas`
  (toca aberta, anda, para fechada, não toca sem Som).
- **Teste da Corrida:** `bombaNaTela` e `hcCorre15` falham às vezes (janela de tempo apertada sob carga); o
  `bombaNaTela` falha igual no main. Não é desta mudança.

### 01/12/2026 · 2.0.9.2 (continuação) · boca que fala, humores com cara própria e o C.A.O.S. reativo

- **Pedido do JF:** "não basta a boca abrir e fechar, isso não é falar"; avatares pro orgulho, medo, ansiedade e
  tédio; reagir ao toque conforme o humor; reclamar com a galera de quem cala ele (curta, sem pular, depois quieto);
  piada a pedido; falar com quem mexe nos ajustes; dedo nervoso fora da vez; humor escalando quando repete.
- **Achados:** medo e ansiedade usavam a mesma Sirene; o tédio usava o Sonolento; o toque só tinha 2 degraus; as
  falas comuns esperam a janela fechar (`caosJanelaImportanteAberta`), então nos ajustes ele precisa de um caminho
  próprio (balão da tela inicial ou faixinha dentro da janela).
- **Mudou:** visemas na boca de fala (`VISEMA`, `visemasDe`, aplicados no laço do avatar; a voz manda texto e duração
  de cada pedaço e palavra); 5 formas de humor (grupo `humores`, 100 formas); `07-caos/18-reativo.js` (escada
  `caosReagir`, toque por humor, ajustes, dedo nervoso, reclamação com a galera, piadas); `caosPularFala` respeita a
  fala de direito; `showToastMessage` respeita o "quieto depois de reclamar".
- **Teste que segura:** `teste_tela_inicial` (formatos da boca na ordem e no tempo, escada sobe e desce, falas em
  0/5, piada sem repetir) e `teste_avatar` (escada do toque no alegre e no tédio, humores com a forma nova).
- **Online:** uma rodada do `teste_online --so=caos` não terminou a partida em 300 s (rodada 4, fase "janela",
  1.813 passos); rodando de novo, terminou em 132 s. Os robôs não pulam falas (a reclamação nem disparou) e o dedo
  nervoso ignora botões. Os outros 5 cenários passaram. Se voltar a estourar, olhar a duração das rodadas do Modo C.A.O.S.

### 01/12/2026 · 2.0.9.2 · Capeta do Hardcore, VAR e uma cara pra cada modo (pedido do JF)

- **O que o JF viu:** no Hardcore, a tela de carregamento usava o Cartão vermelho, "que não faz sentido pro Hardcore;
  faz pro absurdo e pra quando alguém contesta". Pediu o diabinho vermelho ou uma forma nova, e um VAR ("chama o VAR!").
- **Conferido:** o diabinho vermelho já existia (Capeta bravo, `perturbado`), mas é a cara da raiva forte. Ficou pra raiva.
- **Mudou:** 5 formas da casa Perfil (o grupo foi a 10, o total a 95): `hardcore`, `varJuiz`, `vendado`,
  `cronometrista`, `relampago`, com os acessórios `fogo`, `telaVar`, `venda`, `cronometro`, `raio` e `vento`.
  Tela de cada modo: Hardcore, Express, Corrida e Às Cegas com a forma própria. Mesa: calmo, ele fica com a cara do
  modo. Absurdo: Cartão vermelho ou Sem reação (sorteio). Contestar (Às Cegas) e Tirar teima: VAR + 5 falas; o veredito
  é o Juiz (vale) ou o Cartão vermelho (não vale).
- **Regra nova do JF (mesmo dia): "C.A.O.S. vivo".** A boca só achatava num ritmo fixo (`av-mexeBoca`, 0,16 s) e,
  nas bocas retas (VAR, Juiz), nem aparecia; e no balão ela mexia o tempo todo, sem acompanhar a fala. Agora: boca de
  fala (`.av-bocaFala`, posicionada pelo `getBBox` da boca da forma) com `av-tagarela` irregular, `a.falarPor(texto)`
  em todo lugar onde ele fala (balão, cutucada, tela inicial, tutorial, veredito, tela de cada modo; a abertura, que é
  desenho fixo, alterna fala e pausa pelo CSS). Os 8 acessórios parados (rabo, chifres, cachecol, boné, barba do Noel,
  chapéu de bruxa, máscara, flor) ganharam movimento; o Vendado espia.
- **Sincronia (3º pedido do JF no dia: "milimetricamente sincronizado").** Achados: a voz não avisava ninguém (o
  `a.nivel` existia, mas ninguém chamava); a voz do aparelho só separa pedaços nos pontos; o balão trocava a emoção
  ANTES do texto (a boca media a fala anterior); a virada de emoção reiniciava a boca e trocava o rosto seco; voz que
  falhava sem soar deixava a boca fechada a fala toda; o avatar do canto mexia a boca enquanto existisse balão.
  Agora: a voz manda sinais (`caosVozSinal`: pedido, inicio, palavra, pausa, nivel, fim), a voz natural passa por um
  medidor de volume (RMS a cada quadro), o avatar segue a voz (`vozSeguir`) ou fala em trechos (`linhaDaFala`), o
  `caosToastTexto` manda falar o texto novo, a virada troca o rosto suave sem recomeçar a boca.
- **Teste que segura:** `teste_tela_inicial` (formas na casa Perfil, total em 0/5, Hardcore sem cartão, VAR com 📺,
  todo acessório se mexe, a boca de fala abre e fecha, fala em trechos, respira na vírgula, segue a voz: espera o som,
  abre, respira na palavra com vírgula, fecha na pausa, abre pelo volume, silêncio fecha).
  Pegadinha: a 1ª versão do teste procurava "VAR" no texto, e uma das 5 falas não tinha a palavra (falhava 1 em 5).

### 01/12/2026 · 2.0.9.1 · tela de carregamento de cada modo (pedido do JF)

- **Pedido:** "uma tela de carregamento pra cada modo antes de iniciar as partidas: dá mais dinamismo e cara de game
  sério, além de já ir aquecendo os players". As cartas embaralhando ficam (marca do jogo).
- **Mudou:** `05z5-carregar-modo.js` (novo): por modo, a forma do C.A.O.S. e 5 frases (8 modos, 40 frases); cor e
  ícone vêm de `TELA_INICIAL_MODOS`. Chamada em `beginGameplay` só na largada e, no convidado, quando o retrato passa
  a `iniciada`. A tela não pega o toque (a partida começa por baixo), fecha sozinha em 3,4 s ou num toque.
- **Cuidado:** o modo vem da rede no convidado: só aceita os ids da lista (`hasOwnProperty`).
- **Teste que segura:** `teste_tela_inicial` (8 modos com 5 frases e forma que existe, não pega toque, fecha
  sozinha e com toque, modo desconhecido não abre).

### 01/12/2026 · 2.0.9 · balão de fala, cutucar o C.A.O.S. e tela de abertura nova (pedidos do JF)

- **O que o JF viu/pediu:** balão igual ao da tela inicial (avatar fora, balão com rabinho); emoções ligadas ao
  cérebro e aos avatares; cutucar enquanto ele fala (3 avisos, no 4º esquece e fica bravo); quem cutuca fica marcado;
  cor passando pelo roxo; depois, com print: a tela de abertura da proposta (C.A.O.S. ciano sem fundo escuro) e os
  rostinhos trocando mais sutis e orgânicos. As cartas embaralhando ficam (JF: "dá uma cara muito única").
- **Bug achado no caminho:** o avatar do balão sumia às vezes. Causa: `caosToastTexto` limpa o balão
  (`textContent = ""`) e o observador recolocava o avatar tarde demais. Mudou: o próprio `caosToastTexto` devolve o
  avatar na hora. O `::before` do balão encolhia a 0 no Natal (as listras da temporada mexiam no padding): altura fixa.
- **Mudou:** `17c-avatar-balao.js` (tabela única, cutucar, rosto sorteado 2,4–3,8 s), `17-avatar.js` (`trocarCor`,
  troca de rosto em 0,3 s), `09-vinculos...` (marcado), `12-avatar.css` (balão, sem fundo escuro atrás do avatar),
  `13-tela-inicial.css` + `02-corpo.html` (abertura: ciano primeiro, esmaecer suave, leque maior, frase ciano, selo).
- **Teste que segura:** `teste_avatar` (balão, rosto varia e sem pressa, cutucar, cor passa pelo roxo, marcado).

### 30/11/2026 · 2.0.8 · avatar no balão, toque no avatar, Papai Noel novo (pedido do JF)

- **Rostinhos aposentados no balão** (JF: "dois rostos ao mesmo tempo fica confuso"): `17c-avatar-balao.js`. O
  `caosToastEmo` chama `caosBalaoAvatar`, que põe o avatar pequeno no lugar do `::before` (o rostinho de texto) e,
  enquanto o balão está aberto, troca só o ROSTO entre 3 formas da mesma emoção (`CAOS_ROSTOS_DA_EMO`; método novo
  `a.rosto()` no avatar). O avatar do canto some enquanto o balão está na tela. Avatar desligado: volta o rostinho.
- **Achados:** (1) o balão reescreve o próprio conteúdo depois da emoção e apagava o avatar: ele mora num elemento
  guardado e volta pro começo por `MutationObserver`; (2) o balão é `position: fixed`, então `offsetParent` é sempre
  null: pra saber se está aberto, vale a classe `show`.
- **Tocar no avatar** (`17b`): ele responde no humor do console (`CAOS_TOQUE_FALAS`, 11 emoções × 5 = 55), um toque a
  cada 6 s. O avatar do canto virou botão (role, rótulo, Enter/Espaço).
- **Papai Noel:** gorro vermelho com barra e pompom brancos (`gorroNoel`) e barba (`barbaNoel`); saiu o cachecol escuro.
- Categoria do Às Cegas em maiúsculas.
- Build: a compacta falhou 1 vez em "começar" (tempo esgotado) e passou nas 2 seguintes; a offline, com o mesmo JS,
  passou sempre. Fica anotado como instável sob carga.
- Teste que segura: `teste_avatar.js` (balão com avatar, canto some e volta, rosto varia, toque fala, 55 falas).

### 30/11/2026 · 2.0.7 · Perfil às Cegas (ideia do JF)

- **Modo novo, só online** (`05q2-as-cegas.js`, no mesmo desenho do Modo C.A.O.S.): o C.A.O.S. é o Mestre, a carta é
  a mesma pra todos e só a categoria aparece. Na vez: escolhe o número da dica (25 s), lê em voz alta e chuta digitando
  ou passa (45 s). Pontos: até 2 dicas = 10, depois −1 por dica (mínimo 1). 10 cartas. Contestar: Juiz da teima (IA)
  ou votação da mesa (maioria; empate não vale). A resposta só sai do host no fim da carta (o teste confere).
- **Juiz de resposta** (`05z4-conferir-resposta.js`): acento, maiúscula, hífen, "o/a/de"; erro de digitação pelo
  tamanho (até 4 letras, nenhum: "Pato" ≠ "Rato"); sobrenome na Pessoa; ano exato (±2 = quase); "absurdo" = resposta
  de outra categoria. **Achado:** sem cuidado, "Cobra" valia pra "Cabra" e "Grilo" pra "Grifo"; regra: chute que é a
  resposta EXATA de outra carta nunca conta como erro de digitação. `teste_conferir.js` passa as 1.000 cartas contra
  todas da mesma categoria: zero falso positivo.
- Carta pode ganhar `ac: [...]` (outros jeitos aceitos), vira `aceitas` no `expandDeck`.
- Tela inicial: 8 modos no carrossel; as áreas de toque das bolinhas se sobrepõem 4 px pra caber com 44 px cada.
- Testes: `teste_online.js --so=cegas` (3 aparelhos, partida inteira, 9/9), `teste_conferir.js`, Modo C.A.O.S. online
  8/8. O `teste_rede` falhou em "o novo host joga com o próprio jogador", que **também falha na 2.0.6** e já estava
  anotado como intermitente (linha da 1.9.x acima): não é desta versão.

### 30/11/2026 · 2.0.6 · Curiosidades do C.A.O.S. e Aniversário do Perfil colorido (pedido do JF)

- **Curiosidades:** `05z3-curiosidades.js` ouve as jogadas (`acoesAoMudar`); guarda a carta no virar/sacar e, quando ela
  acaba (acertou, palpite certo, desistência, carta perdida no Express; descarte não conta), conta. O intervalo é
  sorteado: Júnior 5 a 10, outros 15 a 20, Express/Corrida 25 a 30; "Poucas" dobra; "Desligadas" não fala (opção nova
  na Acessibilidade). O aparelho não repete até ouvir todas da carta. Só o host fala; o convidado recebe pela sala.
- **Banco à mão** (`dados/08-curiosidades.js`): 100 cartas × 5 = 500 (50 animais do Júnior, 25 lugares e 25 coisas
  "livre"). Fatos conferidos um a um; o Burro da carta é o jumento (não o "burro" mula), então a curiosidade fala do jegue.
- **Servidor:** `POST /ia/curiosidade` (Durable Object "ia", chave `cu:<id>`): entrega as guardadas pra todas as mesas
  e, com a chave e menos de 10, cria mais uma (diferente das que já existem). Mesmo teto do mês. Testes com a IA de
  mentira em `servidor/tests/ia.test.js` (7/7).
- **Achado:** a curiosidade do começo da partida é cortada pelo "silêncio do sorteio" (certo: não fala por cima do
  sorteio da ordem).
- **Achado 2 (build):** a 2.0.5.1 e a 2.0.5.2 ganharam build 2051 e 2052, maiores que o 2006 que eu ia pôr na 2.0.6.
  As ferramentas de teste (e a rede, que compara o build) achariam a 2.0.6 mais velha. Corrigido pra 2060 (padrão
  1.9.7.1 = 1971). Daqui pra frente: 2.0.7 = 2070.
- **Aniversário do Perfil:** traço arco-íris com as cores das categorias (`#av-arcoiris` no SVG, regra em
  `12-avatar.css` por `data-forma`); o vermelho repetia o da Pessoa.
- Teste que segura: `ferramentas/teste_curiosidades.js` (20 conferências, com partida de verdade no Júnior).

### 30/11/2026 · 2.0.5.2 · cartas do Aniversário do Perfil (JF)

- O JF preferiu, no Aniversário do Perfil, as mesmas cartas da tela de carregamento (A, P, L, C nas cores das
  categorias). Acessório novo `cartasPerfil`; o Crupiê continua com o `baralho` de naipes.

### 30/11/2026 · 2.0.5.1 · cartas pareciam cartões de crédito (JF viu no Aniversário do Perfil)

- Causa: o acessório `cartoes` é da Carteira (cartões deitados, com tarja) e foi reusado nas formas do Perfil.
- Mudou: acessório novo `baralho` (cartas em pé, brancas, com naipe e um Ás de copas na frente) no Crupiê e no
  Aniversário do Perfil. O `cartoes` continua na forma da Carteira que usa cartão de verdade.
- Teste que segura: `teste_avatar.js` e o print conferido.

### 30/11/2026 · 2.0.5 · datas pontuais (pedido do JF)

- Temporadas novas (20 no total, fechou a conta do 0 ou 5 que esperava o JF escolher): Dia dos Povos Indígenas (19/4),
  Dia do Orgulho Nerd (25/5), Dia dos Professores (15/10), cada uma com 5 falas de presente no dia e cores de medalha.
- Formas (5): Cocar, Nerd Orgulhoso, Dia do Professor, Aniversário do Perfil (antes usava o Aniversariante) e
  Consciência Negra = Anjinho + broche Sankofa. A Consciência Negra NÃO é temporada: `temporadaFormaDiscreta` (05z2)
  devolve a forma só no 20/11. 20 de temporada, 90 no total. Acessórios: `cocar`, `maca`, `oculosNerd`, `dado`, `sankofa`.
- O cocar no lugar original cortava o topo da tela; subiu 16 (`translate(0 -16)`).
- Núcleo 2.0.6. Teste que segura: `teste_temporadas.js` (20 temporadas, datas novas, 20/11 sem temporada).

### 30/11/2026 · 2.0.4 · lote extra de temporada (JF: "Prossiga")

- As datas do calendário que ainda usavam as formas de sempre ganharam roupa: Coelhinho (Páscoa), Contador de Causos
  (Folclore), Patriota (Independência), Caçador de Ofertas (Black Friday); e o aniversário do C.A.O.S. (20/9) ganhou o
  Dia do C.A.O.S. (antes usava o Aniversariante). 15 de temporada, 85 no total (0 ou 5).
- Acessórios novos (5): `orelhasCoelho`, `ovo`, `bandeiraBR`, `etiqueta`, `bolo`. `meialua` não serve como lua: é
  pálpebra (fica parecendo óculos); por isso o Contador ficou só com o livro.
- O build parou com "Cannot find module 'acorn'" depois do reinício do contêiner: faltava `npm install` na raiz.
- Núcleo 2.0.5. Teste que segura: `teste_avatar.js` (forma da temporada) e o print `docs/prints/formas_temporada_2_0_4.png`.

### 30/11/2026 · 2.0.3 · formas de temporada (pedido do JF)

- 10 formas de temporada (grupo `temporada`): Papai Noel, Ano Novo, Aniversariante, Folião, Florzinha (Mães e Mulher),
  Apaixonado, Caipira, Paizão, Criançona, Abóbora; Campeão e Torcedor na casa (`casaPerfil` = 5). Total 80 (0 ou 5).
  Acessórios novos: `chapeuBruxa`, `mascara`, `flor`. `TEMPORADA_FORMA` (05z2) liga cada data à forma; a da data
  entra no lugar do Anjinho na tela inicial e na mesa (`caosAvatarNatal`, nome antigo mantido) e abre a tela inicial.
- Tela inicial: Online com a coluna maior e mais cheio; Como jogar discreto; "Modos" maior, no amarelo dos títulos.
- Núcleo 2.0.4 (`avatar.formasDeTemporada`, vida). Wally recebeu as 16 formas e os 3 acessórios pelo correio.

### 30/11/2026 · 2.0.2 · avatar mais presente (pedido do JF)

- **Mesa:** `17b-avatar-mesa.js` ouve as jogadas (`acoesAoMudar`) e veste a forma do momento por alguns segundos
  (carta por categoria, absurdo, acerto de primeira, palpite, descarte, desistência, tempo, bônus); calmo e carinho
  giram entre `CAOS_AVATAR_CALMOS` a cada 25 s; Natal troca Anjinho por Papai Noel. `caosAvatarPorque()` pro Cérebro.
- **Tela inicial:** cada emoção do recado sorteia entre algumas formas (não abre sempre no Anjinho); carrossel com
  nome e frase centralizados; "Neste aparelho, o último campeão foi" num cartão dourado com o nome grande.
- **Cérebro (Console):** mostra a forma do avatar, o porquê e o mapa de momentos.
- **Núcleo 2.0.3:** vida com 29 e 30/11; `avatar.principal`, `avatar.variar`, `avatar.momentos`. Wally avisado.
- Obs.: `auditar_botoes` deu "COM PROBLEMA" 1 vez em 4 rodadas (as outras 3 ok, sem repetir). Suspeita: o carrossel
  pego no meio da troca (texto ainda clareando). Se voltar, pausar o carrossel durante a auditoria.

### 30/11/2026 · 2.0.1 · formas novas do avatar (ok do JF: "pode fazer todas")

- Juiz, Crupiê, Apresentador e Papai Noel em `FORMAS` (17-avatar.js, grupo "perfil"), com emoção e rostinho; núcleo
  2.0.2 (`avatar.formasDoPerfil`). Mandadas ao Wally pelo correio no mesmo dia (regra de ouro do núcleo).
- Balança: o Juiz balança a trave sem moedas e pesa "VALE / NÃO VALE"; os pratos agora são postos já no `mostrar`
  (antes, com Menos movimento, a balança ficava sem pratos, também no Simulador da Carteira).
- Onde aparecem: Crupiê abre o carregamento e o "Quem começa?" do tutorial; Apresentador em "O Mestre" e "Anuncie a
  categoria"; Papai Noel no lugar do Anjinho no Natal (tela inicial e mesa); Juiz na janela da teima.

### 30/11/2026 · 2.0 sai (ok do JF: "pode soltar a 2.0")

- Sai antes da chave da IA (o JF põe no fim de semana): faixa "Cara nova", nome da versão "Cara Nova" e os itens da IA
  guardados em `docs/Novidades_Rascunho.md` pra voltarem na 2.0.1. Sem a chave, os botões da IA nem aparecem.
- **Avatar da mesa ligado pra todo mundo** (JF): padrão `avatar: true`; quem tinha "desligado" salvo de antes (era o
  padrão) passa a ver; só vale o desligado escolhido a partir da 2.0 (`avatarV2` no salvo). Teste: `teste_avatar`.
- **(achado) `teste_corrida` falhava no Natal** ("estoque"): a vitrine tem os 4 itens de sempre + até 2 da temporada,
  de propósito; o teste contava tudo junto. Falhava também na 1.9.7.1. Corrigido o teste (conta separado).

### 30/11/2026 · 2.0 · tela inicial nova, carregamento e tutorial com o avatar (pedido do JF)

- **Tela inicial nova** (`05z2-tela-inicial.js`, `13-tela-inicial.css`): avatar animado sem fundo com o recado num
  balão da cor da forma; Jogar vermelho (como antes) com "7 modos"; Online e Como jogar lado a lado, centralizados;
  carrossel dos 7 modos (passa sozinho a cada 3,5 s; com Menos movimento, só pelos pontinhos); "Sua mesa" com o maior
  campeão e o sniper; novidade numa faixa. As palavras flutuando saíram da tela inicial.
- **Tela de carregamento**: o jogo ainda não rodou, então o avatar é desenho pronto
  (`ferramentas/gerar_avatar_carregando.js`, entre os marcadores avatar-carregando do `02-corpo.html`) e pisca, fala e
  flutua só com CSS. Rodar o gerador de novo se o desenho do avatar mudar.
- **Tutorial**: `TUT_FORMA_DO_TITULO` dá uma forma por passo (Guia, Professor, Detetive…); sem avatar, volta o emoji.
- Segura: `teste_tela_inicial` (15 conferências), `auditar_botoes` (pontinhos com 44 px), `build.js --testar`.

### 29/11/2026 · 1.9.7.1 · Natal mais cedo (pedido do JF: "pode ativar o Natal logo hoje")

- **Natal desde o domingo depois da Black Friday.** A Black Friday ficou na sexta e no sábado; o Natal vale do domingo
  seguinte até 30/12 (o presente "adiantado" também). Teste: `teste_temporadas` (28/11 Black Friday, 29 e 30/11 Natal).
- **(achado no build) neve pesada.** Com o Natal ligado, o teste do build travava de vez em quando ("modo ok",
  "começar": botão "não fica parado"). Causa: a neve caía mexendo no `background-position`, o que redesenha a tela
  inteira a cada quadro; com o aparelho ocupado, os cliques não passavam. Prova: com a máquina carregada, 5 falhas em
  12 com a neve, 0 em 12 com ela parada. Mudou: todas as camadas que caem/sobem (Natal, Ano Novo, aniversário,
  Carnaval, Dia da Mulher) andam com `transform` (::before e ::after, um azulejo `--t` a mais). Depois: 0 em 12.
  Segura: `build.js --testar` (as quatro versões).

### 29/11/2026 · 1.9.7 · O Ano Todo em Festa (ok do JF: "o que estiver agarrado, pode lançar")

- Juntou o branch `temporadas-2` (aniversário do criador, Carnaval, Dia da Mulher) e o `perfil-fds-26-11` (bordão,
  60+, Travas ADM, Anne, PIN zerado). Única briga: o inventário de falas, gerado de novo. Bateria: `build.js --testar`,
  20 testes de navegador, `teste_contas` e `teste_voz` com o servidor local, `teste_rede`. Tudo ok.

### 27/11/2026 · botão de idade "60 ou mais" (pedido do JF)

- **Anne como os outros jogadores (pedido do JF, 27/11).** O conteúdo dela (cor Princesa, 👸, falas bonitas) fica, mas
  sem o botão do Cérebro e sem liga/desliga: `anneLigada()` vale sempre e o tratamento só vem com o cadastro, como o JF
  e os amigos. 7 falas que ainda ligavam os dois (apelidos da Anne, `anneChegou` com o JF, `jfFim`) foram reescritas
  como disputa de mesa, sem casal. Teste: `teste_acoes`, `teste_identidade`, `teste_afeto`, `teste_cadastro_caos`.
  Obs.: "o novo host joga com o próprio jogador" no `teste_rede` falhou 1 vez em 3, também sem a mudança (intermitente).

- **PIN zerado e a janela do nick sem saída (print do JF, 27/11).** Depois de zerar o PIN do JF, a janela "esse nick tem
  cadastro" pedia o PIN; o servidor respondia "sem PIN" e o aviso mandava tocar em 🔐 Cadastro, mas voltava pra mesma
  janela. Mudou: em `contaExigirPin`, o "sem PIN" já abre a criação do PIN novo (`contaAbrir`) e, criado, o jogador
  entra. Teste: `teste_contas` com o servidor local, `teste_cadastro_caos`.

- **Pergunta das Travas ADM (print do JF, 27/11).** O JF e a Anne terminaram: a pergunta "Deseja aplicar as Travas
  ADM?" não deve mais aparecer. Mudou: `redeTravasPerguntar` só segue (sem pergunta), a trava do JF continua sempre
  ativa, e a chave `ANNE_LIGADA_KEY` mudou de nome pra zerar o "Sim" que ficou gravado nos aparelhos. A Anne entra como
  jogadora comum (com cadastro, se quiser); o conteúdo dela só liga pelo botão do Cérebro. Teste: `teste_acoes`.

- **Idade 60+ (núcleo `fala.porIdade`, ok do JF em 27/11).** O núcleo pede o C.A.O.S. calmo, claro e sem pressa com
  quem tem 60 ou mais, e o Perfil só tinha 3 faixas. Mudou: `IDADE_OPCOES` ganhou "👴 60 ou mais" (`sessenta`), que
  vale como 16+ pro Modo C.A.O.S. e pro bordão (`jogador16`); `jogador60` dá o tempo extra de Mestre; com alguém de
  60+ na mesa, `caosVelVoz` deixa a voz ~8% mais calma. Teste: `teste_idade60` (e `teste_idade`, `teste_bordao`).

### 26/11/2026 · fim de semana do Perfil (núcleo 2.0.1)

- **"Rapaz… JF, ..." (pedido do JF, 25/11, trazido pelo Wally).** O bordão não pode vir antes do nome: é chamar a
  pessoa duas vezes. Mudou: `caosBordao` pula a fala que já começa com o nome de alguém da mesa ou com um apelido seguido
  de vírgula. O bordão continua sempre com reticências. Teste: `teste_bordao`.

### 24/11/2026 · 1.9.6.1 · senha do ADM e PIN do JF esquecidos (relato do JF, com prints)

- **Senha do ADM.** O JF esqueceu a senha e o jogo só guarda o código dela (`ADM_CRIADOR_HASH`). Mudou: a página
  `ferramentas/codigo_adm.html` gera o código no próprio aparelho, sem enviar nada; o JF mandou só o código e saiu a
  1.9.6.1 com ele. O Code nunca viu a senha.
- **"Zerar PIN" dava `{"erro":"origem"}`.** Causa: no `atender` (servidor/worker.js) as rotas `/contas*` ficavam depois da
  checagem de origem, e o botão da própria página manda o pedido com a origem do workers.dev. Mudou: `/contas*` subiu pra
  antes da checagem, como os reportes (continua protegido pela senha). O JF fez o deploy pelo PC. Teste: wrangler local,
  senha certa zera e senha errada é recusada.

### 20/11/2026 · 1.9.6 · pendências da semana (pedido do JF: "o que tiver pendente, faça hoje")

- **Falas de casal JF + Anne (pedido do JF, 18/11).** O JF pediu pra desconectar os dois como casal, mantendo as
  coisas bonitas sobre a Anne e as travas dela. Mudou: `caosCasal()` fica sempre `null` e as funções de casal não falam
  mais; saíram os bancos `perfilJogador.casal`, `duploPadrao.casal`, `especial.namoradosCasal`, `ausentes` e
  `autoConsciencia.jfAnne`; 5 frases soltas dos geradores e dos apelidos foram reescritas. +2 falas bonitas da Anne em
  `boasVindas.anneVolta` pra fechar o total em 4305. Teste: `teste_bordao` (casal desligado), `teste_cerebro`.
- **Voz robótica no iPhone (achado do Wally na Carteira, 17/11).** Causa no Perfil: `audioDestravarNoToque` saía cedo
  com os efeitos sonoros desligados, mesmo com a voz ligada, e a voz nova (que toca pelo WebAudio) nunca destravava.
  Mudou: destrava com efeitos OU voz ligada, e o `click` também conta. Teste: `teste_bordao`; `teste_voz` com o
  servidor local e o Azure de mentira.
- **Núcleo 2.0.0 no motor: bordão "Rapaz…".** `caosBordao` (08-hall) abre a fala com "Rapaz…" de vez em quando: nunca no
  Júnior, com criança ou idade sem marcar, em fala curta, pergunta ou com interjeição; no máximo 1 a cada 6 cartas e 3
  por partida. Teste: `teste_bordao`.
- **Conferência de segurança.** Save importado já era validado (`importSaveConferir`). A memória do C.A.O.S. importada
  ganhou limite (`CAOS_MEMORIA_MAX`). O servidor lia o pedido inteiro e media em letras; agora `lerCorpoLimitado` mede
  em bytes enquanto lê e para no limite (vale quando o JF publicar o Worker). Teste: `teste_contas` e `teste_voz` com o
  servidor local; pedido de 6 KB em `/sala` volta 413.
- **Avatar do C.A.O.S. no Modo C.A.O.S. (teste).** Veio da Carteira (`js/avatar.js` do Wally) embrulhado em
  `CaosAvatar` (17-avatar.js, sem nome solto) e o CSS com `.caos-avatar`. `17b-avatar-mesa.js` liga só no Modo C.A.O.S.
  com a opção da Acessibilidade e escolhe a forma pelo humor do console. Teste: `teste_avatar`.

### 31/10/2026 · 1.9.2 · respostas do JF aos prints 8, 11 e 12

- **"SUA VEZ" aparecendo antes de a carta ser mostrada (print 8).** O JF quis esconder. Mudou: `redeBotoesHtml` só põe a
  faixa da vez com `estadoCarta === "revealed"` (antes, a linha "Você começa assim que o Mestre mostrar a carta", em
  `redeEuPapelTxt`); a vista do host faz o mesmo. Teste: `teste_t2_vez`.
- **No intervalo, o próximo Mestre já via a resposta e o Virar a carta (prints 11 e 12).** O JF: "quebra a experiência".
  Mudou: sem `rede-segredo` e sem os botões virarCarta/sacarCarta/roletaCategoria quando `r.intervalo` (convidado) ou
  `tabLobbyFimEm()` (vista do host). Os índices dos botões (`data-op`) continuam os mesmos (vira `null`, não some da lista).

### 30/10/2026 · 1.9.1 · demonstração do JF pra uma pessoa de fora

- **"O C.A.O.S. não falou quando eu entrei, só quando removi e adicionei de novo."**
  - Causa: o `addPlayer` cumprimentava e logo abria a pergunta "quer cadastrar o nick?"; `caosModalBase` apaga a fala na
    hora (balão e voz).
  - Mudou: `contaAoCadastrar(p, rede, perguntar, pronto)` chama `pronto` só depois da pergunta e com a tela livre;
    `addPlayer` passa `caosBoasVindasQuandoPuder` (07-momentos), que também espera o respiro.
  - Teste: `teste_cadastro_caos` (jfCumprimentado, anneCumprimentada, anneNaoCortada).
- **"Ele não falava nada da minha namorada."**
  - Causa: a mesma janela, mais o respiro: o segundo cumprimento caía em "orçamento ou respiro" e era descartado.
  - Lembrete: as falas da Anne só existem com a opção ligada no Cérebro (aba Falas); desligada por padrão.
- **"Mexia na paciência e no estresse e as cores do cérebro não mudavam; o balão mudava sozinho."**
  - Causa: a cor do cérebro (`caosNeuralDesenhar`) é `caosEmocaoGlobal()` = emoção que manda no console, que só
    avança quando ele fala (dwell 3). O balão era a "cosquinha" (`caosCutucado`), de propósito.
  - Mudou: `caosSandboxSentir` (02-cerebro-adm) mexe nas emoções ligadas ao botão e chama
    `caosConsoleAvancar(..., forcar)`; novo ♻️ Restaurar de fábrica (`caosCerebroFabrica`).
- **"Demorei pra clicar e ele só comentou em texto, sem voz."**
  - Causa provável: a cutucada do guia pro Mestre ("lê pra mesa") batia no `CAOS_MASTER_RE` e a voz era calada.
  - Mudou: `caosSpeak` libera quando `caosLastPick.bank` começa com `guia.`. Não deu pra confirmar qual frase o JF viu:
    se repetir, pedir print.
- **"As dicas piscando parecem mandar eu clicar."**
  - Mudou: `.guia-pulso` sem crescer, 2,8 s, 3 respiros e depois só contorno leve.
- **Ideia: C.A.O.S. guiando a criação do jogador.**
  - Feito: `cadGuiarFalta` + banco `cadFalta` (30 falas); o Adicionar fica tocável (`.bloqueado` + `aria-disabled`).
- **"Botão Já falei a categoria: letra com contorno esquisito no roxo; queria ele mais reativo."**
  - Causa: `text-shadow` neon amarelo/laranja em `.cta-pulsa` (10-rede.css).
  - Mudou: sombra escura fina; guia insiste até 3 vezes no `mostrar` (`guiaBancoMostrar`: cochicho, depois pelo humor) e
    o botão balança de leve (`ctaCutuca`).

### 26 a 30/10/2026 · 1.9.0 · teste do JF com a família (prints 1 a 18)

- Categoria aparecendo no T2 antes do Mestre falar → `telaoRoletaHtml` com `esconder`.
- Dica errada aberta → toque fantasma após redesenho → `redeToqueSeguro` + `opsDesenhadas`.
- Falas do lobby aparecendo no celular → `redeFalaSoDoHost` (bancos `nick*` ficam no host).
- Sala velha no link → aviso `.rede-sala-velha`.
- Não reproduzido: "host entrou errado" (esperando print do JF).

### 31/10/2026 · lote da partida por categoria (pedido do JF, entra na próxima versão)

- **"Tá desnivelado: Pessoa vai ter 520 e Ano 255. Sorteia 400 por partida, 100 de cada categoria."**
  - Antes: com o banco maior que o limite do modo, o recorte do lote era um só, às cegas (`cartasPreferirNovas(shuffle(allCards)).slice`).
    A categoria grande enchia o lote. O `embaralharEquilibrado` depois equilibrava a ordem, mas sobre um lote torto.
  - Mudou: `loteBalanceado(cards, limite, alvo)` (09-utilitarios.js), chamado no `resetDeck`. Cada categoria entra com a
    mesma cota (Clássico 100 de cada; Hardcore pelos pesos 30/30/20/20), com as cartas que não saíram recentemente na
    frente. Categoria curta: o que falta é completado com as outras. Express (já monta o próprio lote) e Modo C.A.O.S. não mudam.
  - Teste: `ferramentas/teste_lote.js` (9/9), com um banco simulado da 2.0. `teste_baralho` e `teste_corrida` continuam OK.
  - Container novo sem `playwright-core`: `_navegador.js` cai pro `playwright` global.

### 04/11/2026 · teste do cérebro falhando "às vezes" (achado na bateria do Natal, não foi o JF)

- **"Igualdade" do `teste_cerebro` falhava em ~1 de 3 rodadas, inclusive no main.**
  - Causa: o teste mocka `Math.random` e `Date.now`, mas o estado do C.A.O.S. no começo do roteiro dependia da carga
    da página (temperamento sorteado e vetor emocional). Às vezes uma rodada começava com o temperamento "normal" e
    as outras não. Aí o peso da alegria e do carinho mudava, a mistura de rostos saía diferente e o sorteio desalinhava.
  - Mudou (só no teste): o roteiro começa com `caosCerebroFabrica()` e recomeça o sorteio do zero (`window.__semear`).
    O jogo não mudou.
  - Teste: `teste_cerebro` passou 5/5 em 3 rodadas no build do Natal e em 2 no main (antes oscilava).

### 04/11/2026 · Natal: contador "409 de 400" (achado no print do item 9 das temporadas)

- **Na tela da partida, com o Natal ligado: "Cartas restantes no baralho: 409 de 400".**
  - Causa: `temporadaCartasNoBaralho` somava as 10 cartas de Natal num baralho que já estava no limite do modo.
  - Mudou: com o baralho no limite, as de Natal tomam o lugar das últimas 10 cartas a sair (nunca de outra de Natal).
  - Teste: `teste_temporadas` › `baralhoNaoPassaDoLimite` (falha sem a correção, passa com ela).


### 05/11/2026 · emoções calibradas e voz contínua (lista de quinta do JF, entra na próxima versão)

- **Tédio que não passava:** depois da mesa parada, o C.A.O.S. seguia entediado por ~20 cartas, mesmo com a mesa
  jogando de novo.
  - Causa: só o tempo derretia o tédio; acerto e erro não mexiam nele.
  - Mudou: acerto tira 0,8 de tédio e erro tira 0,4 (com 6 erros seguidos ou mais, não tira: a mesa empacou).
  - Teste: `teste_emocoes` › "Tédio vai embora" (era 20 a 24 cartas; agora 4 a 8).
- **Temperamento do dia quase não aparecia:** rabugento e generoso reagiam igual a erro em série (os dois magoados).
  - Mudou: raiva pesa mais com tensão do dia (0,15 → 0,25) e a tristeza pesa menos (rabugento e elétrico se irritam;
    normal e generoso se magoam).
  - Teste: `teste_emocoes` › "Erro em série" (falha sem a mudança).
- **Voz picada:** na voz da nuvem cada frase era um áudio, com respiro e entonação recomeçando.
  - Mudou: fala com uma emoção só e até 300 letras vai num pedido só (`vozNuvemJuntar`).
  - Teste: `teste_voz` › "Duas frases, uma emoção: um pedido só".
- **💡 Sugestões (pedido do JF: "aba de sugestões e feedback pros jogadores"):** botão no menu ⋮ da tela inicial e na
  Pausa. Categoria e texto (até 500 letras), sem nome e sem retrato da partida. Vai pela fila do Reportar problema
  (sem internet, guarda e manda depois) e aparece na página dos reportes do JF, seção 💡 Sugestões (também no
  formato texto). O servidor recusa sugestão vazia e guarda no máximo 1.000.
  - Arquivos: `src/js/05u2-sugestoes.js`, `servidor/worker.js` (tipo "sugestao", prefixo `s:`), CSS das janelas.
  - Teste: `teste_sugestoes` (9 conferências, com o servidor local).
- **🏅 Medalhas da temporada (ideia do JF, 04/11):** vitória por joias no Júnior, no Clássico e no Old School durante
  a temporada dá a medalha dela ("natal-2026"). Fica na ficha (sobe com o cadastro); nick emprestado não conta. O
  C.A.O.S. comenta o progresso (10 falas) e a conquista (10 falas); quem ganha escolhe se mostra ao lado do nome no
  placar. Desenho em SVG nas cores de cada temporada, com o emoji dela.
  - Arquivos: `src/js/05y2-medalhas.js`, `fichaLimpa` (08-salvamento), `caosMemFimDePartida`, placar (05-tela), CSS.
  - Teste: `teste_medalhas` (16 conferências, inclusive "o jogo não muda").
- **Pente fino de acessibilidade (lista de quinta do JF):** o `auditar_botoes.js` ganhou `--axe=` (axe-core, WCAG 2.2
  A/AA, em todas as telas do roteiro, Noturno e Claro) e passou a contar a transparência dos botões (antes só no texto
  solto). Achados e correções:
  - Humores não escolhidos ficavam com 35% de opacidade (1,7 a 3:1), mas continuam clicáveis: agora menos cor e letra
    legível (o escolhido segue com o brilho). 💀 Nível 0 no Noturno com vermelho mais claro.
  - 🥔 Batata e 🗣️ Voz desligados no Claro: 4,0 e 4,45:1 → sem transparência (a borda tracejada mostra o desligado).
  - Título do resumo das regras e rostinho do recado no Claro: tinta mais escura.
  - Nome do botão diferente do texto na tela (WCAG 2.5.3, quem usa comando de voz): recado do C.A.O.S., Jogar online
    e 💡 Sugestões. O rostinho do recado agora é desenhado pelo CSS.
  - Apagado de propósito (➕ Adicionar incompleto, humor travado no passo) é isento e o auditor sabe disso.
  - Roteiro do auditor ganhou a tela final, a 💡 sugestão e a 🏅 medalha (69 telas); os botões Fechar e Guardar das
    janelas novas ganharam 44 px e cor legível no Claro.
  - Teclado: Esc fecha as janelas de recado (reportes, sugestão; na medalha vale "Guardar sem mostrar"); a janela da
    medalha abre com o foco no botão. As janelas de decisão da partida não fecham com Esc (de propósito).
  - Resultado: auditor zerado nos 3 temas e axe com 0 regras quebradas.

### 06/11/2026 · nick com cadastro entrava sem PIN (relato do JF, na 1.9.4)

- **O JF adicionou os nicks da família e o dele, todos com cadastro, e o jogo não pediu PIN nenhum.**
  - Causa provável (no aparelho dele): quem criou o cadastro naquele aparelho deixou o login guardado ali, e o jogo
    usava o login guardado sem perguntar. Num aparelho sem login, aparecia a pergunta, mas "Agora não" deixava
    entrar mesmo assim. E o tratamento de quem o C.A.O.S. conhece (JF, Anne, amigos, família) era só pelo nome.
  - Mudou (`05t-contas.js`, portão do PIN):
    - nick com cadastro só entra como o dono depois do PIN, mesmo com login guardado;
    - PIN digitado no 🔐 Cadastro nos últimos 5 minutos vale;
    - sem internet, o PIN é conferido no aparelho (PBKDF2 guardado no último login);
    - sem o PIN: "Usar outro nick" (com sugestão) ou "🛠️ ADM libera como convidado" (sem memória e sem o tratamento
      do dono).
  - Reconhecimento: `isJfName`, `isAnneName`, `presenteDe` e `sobrinhoInfo` só dizem sim pro dono confirmado; o
    formulário usa as versões `…NomeBruto`.
  - O valor da senha do ADM saiu do código (o sorteio da senha do host compara pelo embaralhado; o teste usa uma senha
    de mentira).
  - Teste: `teste_portao_pin` (10 conferências); `teste_cadastro_caos`, `teste_acoes` e `teste_remover_jogador`
    ajustados pra regra nova; `teste_contas` ok com o servidor local.

### 07/11/2026 · teste da "gafe" das temporadas falhando às vezes

- **Sintoma:** `teste_temporadas` deu `FALHA gafeFalaErradaEConserta` numa rodada e passou na seguinte.
- **Causa:** a gafe (o C.A.O.S. solta a fala de outra data e se corrige) sorteia entre as temporadas com falas. Desde
  06/11 o aniversário do criador também tem falas, e a checagem só reconhecia palavras de Natal e Ano Novo. O jogo estava
  certo; o teste é que estava velho (falhava em ~1 de cada 15 sorteios).
- **Mudou:** a checagem reconhece também as falas de aniversário (aniversário, Parabéns, Balões, criador, 2 de janeiro).
  Conferido com 400 sorteios: 0 falhas. Teste: `teste_temporadas` (2 rodadas seguidas ok).

### 14/11/2026 · 1.9.5.2 · servidor com endereço novo (aviso do Wally pelo correio)

- **O que aconteceu:** em 13/11, publicando o servidor da Carteira, o JF trocou o subdomínio dos Workers da conta no
  Cloudflare (o antigo mostrava o começo do e-mail dele). A troca vale pra todos os Workers da conta: o servidor da sala
  do Perfil passou a responder só em `perfil-jf-sala.caos-financas.workers.dev`.
- **Efeito:** o jogo chamava o endereço antigo (`REDE_SERVIDOR`). Sala online pelo nosso servidor, ponte TURN, voz nova
  (Azure), cadastro/PIN online, reporte de carta e sugestões ficaram sem servidor (o jogo cai no PeerJS público e na
  voz do aparelho, sem travar).
- **Mudou:** `REDE_SERVIDOR` em `src/js/05k-rede.js` e os documentos (`Operacao.md`, `Dominio_Preparacao.md`).
- **Mapa:** "sala online, voz nova ou cadastro pararam de uma vez, sem mudança no código" → conferir se o endereço do
  Worker mudou no Cloudflare (subdomínio da conta ou nome do Worker).
