# Versão do C.A.O.S. e o que mudou (pra manter os projetos em dia)

**Versão atual no Perfil:** C.A.O.S. **6.2.1** · Beta 2.0.9.9.3 · Brand New Game (03/12/2026). Núcleo 2.1.1.
**Versão atual na Carteira (conferida em 05/11/2026):** C.A.O.S. 1.3.0 da Carteira.

Como ler a coluna **Porte**:
- ✅ **Serve pra Carteira**: vale a pena copiar (adaptando o tom de assistente).
- 🔶 **Serve com adaptação**: a ideia vale, mas o evento é outro.
- ⛔ **Só do Perfil**: é coisa do jogo (mesa, carta, celular da sala).

## Mudanças da série 6 (Beta 2.0, Brand New Game)

| Versão | Data | O que mudou | Porte |
|---|---|---|---|
| 6.2.1 | 24/12 | "Rapaz…" sem chamamento também em minúscula ("galera,", "criador,"), como manda o núcleo 2.1.3; no Natal, o chifre do Diabinho some embaixo do gorro | ✅ Avisado ao Wally |
| 6.2.0 | 11/12 | **Caras extras** (pedido do JF, desenho do Wally): 4 caras a mais pra cada uma das 25 emoções (`17e-caras-extras.js`, cópia da fonte da Carteira); no balão, até 2 trocas por fala usam uma cara extra, com esmaecer leve (`cara-troca`), sem repetir a que está. Núcleo 2.1.4 | ✅ Avisado ao Wally |
| 6.1.9 | 11/12 | Avatar leve em celular fraco (regra do JF de 08/12, receitas do Wally): acessório escondido parado, brilho num `drop-shadow` só no svg, laço confere se o avatar aparece a cada 0,5 s; rosto que some no meio da troca não dá erro. Com a CPU 4x mais lenta: 15 → 56 quadros/s | ✅ Avisado ao Wally |
| 6.1.8 | 03/12 | Duende só com orelha (`soComExtra`): quem segura algo do lado (Bronca, VAR) veste outra peça do Natal (pedido do JF) | ✅ Avisado ao Wally |
| 6.1.7 | 03/12 | Orelha de duende sempre atrás do que a forma segura (1º acessório do desenho); gorros de Papai Noel e de duende lisos, sem a linha escura da dobra (pedido do JF) | ✅ Avisado ao Wally |
| 6.1.6 | 03/12 | Natal com **duende e rena** (pedido do JF): gorro de duende com guizo (orelhas pontudas só quando não há nada segurado do lado: `extra` + `NA_ALTURA_DA_ORELHA`) e touca de rena; somam com a tiara de rena, o gorro e o cachecol | ✅ Avisado ao Wally |
| 6.1.5 | 02/12 | **Roupa de temporada em todas as formas** (`VESTE_TEMPORADA`: cada forma veste uma peça fixa da festa, numa vaga livre: cabeça, rosto, pescoço, boca, lados; quem tem chifre usa gorro; só nas festas, nada nas datas temáticas); o calmo só vira a forma da data 1 minuto a cada 3; Papai Noel redesenhado; **sussurro só na fala particular**; ho, ho, ho e trocadilhos de Natal (com medida) | ✅ Avisado ao Wally (o JF vai pedir o mesmo na Carteira) |
| 6.1.4 | 01/12 | **A cor do balão é a cor do avatar que fala** (não a da emoção; a etiqueta continua dizendo a emoção); avatar do balão maior e às vezes à direita ou em cima do balão; avatar da mesa maior, arrastável (lugar salvo por aparelho) e que escorrega pra fora de botão e texto; Treinador sem a chama da ofensiva (só no Perfil); **jeito do balão**: espetado no grito (raiva, fúria, festa), tracejado no sussurro (calmo, carinho, alívio, recompondo, vergonha); **pensar em voz alta**: nuvem sem voz, boca parada, pular faz ele pedir desculpa (nunca bravo) e no 3º pulo da partida ele para | ✅ Regra da cor vale na Carteira também (avisado ao Wally) |
| 6.1.3 | 01/12 | Voz e boca leem "Caos" (nunca soletram nem pausam nos pontos do nome); recado da tela inicial com voz (sem falatório: 30 s); cachecol de tecido (só a ponta balança); lupa que aumenta o olho de baixo e aperta o outro; Vendado: venda de pano (passa das bordas da cabeça, cai com desnível, quica, ele olha pros lados, pisca e ela sobe); **tecido é tecido, sólido é sólido** (`ANIM_ACC`: assenta, pêndulo, tremula, respira) | ✅ Vale na Carteira também (voz, cachecol, lupa: avisado ao Wally pelo correio) |
| 6.1.2 | 01/12 | Perfil às Cegas: falas de Carta de Ouro, duelo e vitória por coroas (5 cada) | ⛔ Só do Perfil (modo de jogo) |
| 6.1.1 | 01/12 | 5 formas da casa Perfil (Capeta do Hardcore, VAR, Vendado, Cronometrista, Relâmpago); cartão vermelho pro absurdo e pro "não vale"; VAR na contestação; **C.A.O.S. vivo**: boca de fala acompanhando o texto, todo acessório se mexendo ; **boca que fala** (visemas, sincronizada com voz e texto); 5 formas de humor; **C.A.O.S. reativo** (toque pelo humor, ajustes, dedo nervoso, reclamação com a galera, piada) | ✅ Formas no núcleo 2.0.9, C.A.O.S. vivo no 2.1.0, boca que fala e reativo no 2.1.1 (vale na Carteira também) (na Carteira podem ficar guardadas; o VAR serve pra uma "revisão" de lançamento) |
| 6.1.0 | 01/12 | Tela de carregamento de cada modo: uma forma do C.A.O.S. e 5 frases por modo (40 no total) | 🔶 A Carteira pode ter uma por tela grande (Simulador, Relatório) |
| 6.0.9 | 01/12 | Balão de fala de verdade (avatar fora, rabinho); tabela única cérebro → emoção → avatar → rostos; cor pelo círculo das cores; cutucar enquanto fala (3 avisos, no 4º esquece e fica bravo); quem cutuca fica marcado; rostos trocando devagar; tela de abertura nova | ✅ Tabela, cor, cutucar e marcado estão no núcleo 2.0.8 |
| 6.0.8 | 30/11 | Fala pelo avatar no balão (rostinhos de texto aposentados), rosto variando dentro da emoção, toque no avatar responde no humor; Papai Noel novo | ✅ Avatar no balão e toque (a Carteira já tem balão com avatar; vale padronizar) |
| 6.0.7 | 30/11 | Perfil às Cegas: o C.A.O.S. vira o Mestre e julga a resposta digitada (tolera digitação e sobrenome), com falas de certo, quase, errado e absurdo | 🔶 O juiz de resposta digitada serve pra Carteira só se um dia ela tiver quiz |
| 6.0.6 | 30/11 | Curiosidades: depois de algumas cartas ele conta uma curiosidade da carta (banco à mão + memória do servidor + IA quando tiver a chave); Aniversário do Perfil com traço arco-íris | 🔶 A ideia de ensinar vale; o banco é do jogo |
| 6.0.5.2 | 30/11 | Acessório `cartasPerfil` (as 4 cartas A, P, L, C da tela de carregamento) no Aniversário do Perfil | 🔶 É do Perfil |
| 6.0.5.1 | 30/11 | Acessório `baralho` (cartas de jogo em pé, com naipe) no Crupiê e no Aniversário do Perfil; antes usavam o `cartoes` da Carteira | ✅ Se a Carteira usar essas formas |
| 6.0.5 | 30/11 | Datas pontuais: Cocar (Povos Indígenas), Nerd Orgulhoso, Dia do Professor, Aniversário do Perfil; Consciência Negra só com broche Sankofa (sem fantasia); 90 formas | ✅ Formas; a regra da Consciência Negra vale nas duas casas |
| 6.0.4 | 30/11 | Mais 5 de temporada: Coelhinho (Páscoa), Contador de Causos (Folclore), Patriota (Independência), Caçador de Ofertas (Black Friday), Dia do C.A.O.S. (aniversário dele); acessórios: orelhas de coelho, ovo, bandeira do Brasil, etiqueta, bolo; 85 formas | ✅ Formas e acessórios |
| 6.0.3 | 30/11 | 10 formas de temporada (a da data no lugar do Anjinho) e Campeão e Torcedor; acessórios novos: chapéu de bruxa, máscara, flor; 80 formas | ✅ Formas e acessórios (cada casa liga às datas dela) |
| 6.0.2 | 30/11 | Avatar da mesa muda com o momento da partida (carta, absurdo, acerto de primeira, palpite...) e o calmo gira entre formas; o Cérebro mostra a forma e o porquê; núcleo 2.0.3 (vida e avatar na frente dos rostinhos) | 🔶 A ideia do momento vale; os momentos são do jogo |
| 6.0.1 | 30/11 | 4 formas nascidas no Perfil (Juiz, Crupiê, Apresentador, Papai Noel); balança com pratos mesmo parada | ✅ Formas e o conserto da balança |
| 6.0.0 | 29-30/11 | Avatar no Perfil pra todo mundo (tela inicial, carregamento, tutorial, mesa); IA online pronta no servidor (juiz e conversa) | 🔶 A Carteira já tem os dois |

## Mudanças da série 5

| Versão | Data | O que mudou | Porte |
|---|---|---|---|
| 5.6.1 | 12/11 | 5 falas de sexta-feira 13 (eram 1); o C.A.O.S. reage aos dias | ✅ Mesmo calendário nos dois projetos (núcleo) |
| 5.6.0 | 06/11 | Reconhece as pessoas pelo cadastro (PIN), não pelo nome digitado; portão do PIN pra nick com cadastro | ✅ Na Carteira: perfil de tratamento só vale pro dono confirmado |
| 5.5.0 | 05/11 | Emoções calibradas: tédio passa quando a mesa volta a jogar; temperamento do dia pesa (rabugento irrita, generoso magoa) | ✅ Tédio = "dias sem registrar" que passa quando a pessoa volta |
| 5.5.0 | 05/11 | Voz da nuvem: fala com uma emoção só vai inteira num pedido (entonação contínua) | ✅ Direto no `05_Voz.md` |
| 5.5.0 | 05/11 | Medalhas da temporada (comentário do progresso e da conquista) | 🔶 Medalha do mês na Carteira |
| 5.5.0 | 05/11 | 💡 Sugestões dos jogadores pro JF | ✅ Mesmo molde pra Carteira |
| 5.4.0 | 04/11 | Temporadas: motor de datas e Natal (falas, rostos, presentes) | 🔶 Temporada vira aviso útil (Black Friday, 13º) |
| 5.4.0 | 04/11 | Espírito natalino: emoções mais calmas, paciência maior, esfria rápido e perdoa | ✅ Bom pro tom de assistente no fim de ano |
| 5.4.0 | 04/11 | Presente com fala de data o ano todo (adiantado, no dia, atrasado) | ✅ Conquista do mês com data |
| 5.4.0 | 04/11 | Gerador `escolherDica` e etiquetas de temporada em todos os geradores | 🔶 A etiqueta vale; o gerador é do jogo |
| 5.3.1 | 30/10 | "Oi" espera o cadastro; Sandbox mexe nas emoções na hora; ♻️ Restaurar de fábrica | ✅ Restaurar de fábrica nos testes |
| 5.3.1 | 30/10 | Guia cutuca quem está travado no cadastro (até 3 vezes, cochicho e depois pelo humor) | ✅ "Faltou preencher a categoria" |
| 5.3.0 | 30/10 | Falas pra quem espera a vez no celular | ⛔ |
| 5.2.0 | 26/10 | Guia da mesa (cutuca, guia quem se perde, se despede) | 🔶 Guia de primeiro uso |
| 5.2.0 | 26/10 | Afeto da ficha (veterano, craque, zebra, mágoa, recorde pesam nas emoções) | ✅ Item 9 do `06` |
| 5.1.4 | 26/10 | Relógio único: a fala congela só o tempo da vez | ⛔ |
| 5.1.1 | 25/10 | Reporte de problema com print; contraste WCAG AA | 🔶 Reporte, sem dado sensível |
| 5.1.0 | 25/10 | Registro único (`caosEmit`) e cérebro em modo sombra | ✅ Item 11 do `06` |
| 5.0.1 | 25/10 | Falas de memória fechando em 0 ou 5 (150) | ✅ A regra do 0 ou 5 |
| 5.0.0 | 25/10 | Cadastro 2: reconhece quem conhece antes da piada; lembra emoji e humor | ✅ Ficha e "voltou hoje" |

## Regra pra manter isto em dia (Code e Wally)

1. **Mudou o C.A.O.S. no Perfil?** Rode `node ferramentas/caos_anatomia.js` (atualiza `caos_manifesto.json` e
   `08_Amostras_de_Falas.md`) e acrescente uma linha na tabela acima, com o Porte.
2. **Mudou o C.A.O.S. na Carteira?** O Wally registra no `docs/CAOS_Carteira.md` da Carteira (tabela "Veio do Perfil") e,
   se a mudança servir de volta pro Perfil, avisa o JF pra virar pedido aqui.
3. **Personalidade e travas** (`03`) só mudam com o ok do JF, e mudam nos dois projetos juntos.
4. Versão: a regra de subir número está em `docs/Regras_dos_Logs.md` (Perfil). A Carteira segue a dela.
