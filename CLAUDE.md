# Perfil JF: regras fixas do JF

Todas as regras combinadas (conversa, agenda, quem decide, versões, segurança) explicadas num lugar só:
`docs/Regras_JF_e_Code.md`.

- **Quantidades sempre terminam em 0 ou 5** (falas, cartas, pedaços de gerador, itens). Vale pro total e pra cada grupo.
  Contar de verdade antes de publicar. Detalhes em `docs/Regras_dos_Logs.md`.
- A fonte é `src/`. Montar com `node montar.js`, gerar as saídas com `node build.js` (nunca editar o Mestre à mão).
- Versão do C.A.O.S. e tamanho do log: `docs/Regras_dos_Logs.md`.
- **Pedido urgente do JF vem primeiro (26/10/2026):** quando ele pedir algo "pra agora", parar testes e tudo que
  estiver em segundo plano e focar só naquilo; publicar e só depois voltar pros testes e pendências.
- **Beta 2.0 (JF, 29/11/2026):** a IA online do C.A.O.S. (tirar teima, conversa) virou a Beta 2.0 ("arquitetura grande
  bastante"). O Rework Update (lista abaixo) passa a ser a próxima versão grande depois dela.
- **Nome da 2.0 (JF, 01/12/2026):** toda a 2.0 (todos os 2.0.x) é o **Brand New Game** (trocadilho com "Brand New
  Day", nome que veio antes). Aparece na tela de abertura e nas novidades.
- **Voz e boca leem "Caos" (JF, 01/12/2026):** nunca soletrar "C-A-O-S" nem pausar nos pontos do nome; vale pra voz
  nova, voz do aparelho e a boca do avatar.
- **Cartas de Ano (JF, 29/11/2026):** quando o JF mandar, entram de modo discreto, sem anúncio nas novidades e sem
  alarde (nem versão de correção por causa delas). Não são prioridade.
- **Próximas versões (26/10/2026):** 1.9 = T2 viva (a tela do celular com dicas, C.A.O.S. mexendo com quem espera);
  Beta 2.0 = Rework Update (reestruturar tudo, tradução, 1.500+ cartas, falas revistas e 50 mil combinações,
  testes lógicos e de desempenho, modo claro e acessibilidade). Detalhes: `docs/Roteiro_1.9_e_2.0.md`.
- **Cartas com tema pesado (26/10/2026):** entram (Perfil também é conhecimento), só com fatos, sem tomar partido,
  imparcial e honesto. Nunca no Júnior; podem cair no Clássico, Hardcore e Old School. Lista da 2.0: `docs/Cartas_2.0_Perfil4.md`.
- **Ajustes pequenos:** o JF liberou ir acumulando e postando quando der (ajuste da versão aberta).
- **Cartas da 2.0 (26/10/2026):** a meta é chegar perto de 2.000 cartas no total (500 novas era só uma média). Primeiro
  o rascunho (criar), depois a estrutura; o filtro fino (o que cabe no Júnior, no Express etc.) fica pra depois.
  As cartas novas ficam preparadas fora do baralho até a 2.0 sair. Plano: `docs/Cartas_2.0_Perfil4.md`.
- **Nomes (26/10/2026):** quando o JF fala "Code", é este Claude Code (nuvem de codificação); "Klaus" é o chat do Claude.
- **Catálogo de cartas:** `docs/Catalogo_de_Cartas.md` (pro GPT conferir) e `.html` (pro JF), gerados por
  `node ferramentas/catalogo_cartas.js`. Carta planejada nova entra em `ferramentas/cartas_2.0_planejadas.json` e
  o catálogo é gerado de novo. Carta nova no jogo precisa de assunto em `ferramentas/catalogo_assuntos.json`.
- **Economia de créditos (26/10 a 29/10/2026):** bug, print ou sugestão que o JF mandar nesta semana só é anotado em
  `docs/Pendencias_da_Semana.md`, sem corrigir. Exceção: quando ele disser que precisa daquilo "pra agora", corrigir só
  aquilo, pontual. Na quinta, 29/10, às 18h (Brasília), os créditos renovam e começam os patches com tudo que acumulou.
- **Temporadas (30/10/2026):** o jogo entra no clima das datas (Halloween, Natal, Carnaval, Festa Junina, aniversário do JF
  em 2/1 etc.), com falas, lojinha, cores, emojis e títulos da temporada e cartas valendo o dobro. Prioridade: Natal. Feito aos poucos, 2 vezes por dia (8h47 e 23h47), quando
  não houver pedido do JF; pedido dele sempre vem antes. Nada vai pro ar sem o JF ver e autorizar. Plano: `docs/Temporadas.md`.
- **Elisa (26/10/2026):** sobrinha do JF, 13 anos, mas com maturidade e raciocínio de uns 16; joga Júnior, Clássico,
  Old School e Hardcore. Sugestão e relato dela têm peso de jogadora experiente, não de criança.
- **Puxar a orelha do JF (30/10/2026):** ele tem TDAH e esquece pergunta aberta. Sempre que ele mandar mensagem e
  tiver pergunta minha sem resposta, lembrar no fim da resposta, de um jeito leve ("aproveitando que você veio:
  ficou isso aberto comigo…"), pra gente poder continuar. Só na resposta a uma mensagem dele: relatório automático
  (tarefa agendada) não leva o lembrete, porque ele nem chegou ainda (JF, 04/11/2026).
- **Diário do Code (30/10/2026):** `docs/Diario_do_Code.md`. Antes de caçar bug, procurar o sintoma no Mapa; depois de
  cada correção, escrever no Registro (o que o JF viu, causa, o que mudou, teste que segura).
- **Decisões práticas (01/11/2026):** em coisas de organização (juntar PR que não muda o jogo, quando soltar um ajuste já
  testado, por onde começar), o Code decide sozinho pelo que for mais fácil, prático e seguro, e só avisa. Publicar
  versão nova continua precisando do ok do JF.
- **Correção urgente (14/11/2026, regra do JF):** quando o jogo quebrar pra quem joga (online fora do ar, tela
  travada, erro que impede jogar) e a correção for pequena e passar no `build.js --testar`, o Code pode publicar a
  versão de correção sem esperar o ok do JF, e avisa logo depois o que mudou e por quê. Versão com novidade,
  mudança grande ou coisa que mexe em segurança continua precisando do ok dele.
- **Agenda de trabalho (05/11/2026, horário de Brasília):**
  - **Segunda até quinta de manhã: orçamento baixo.** Conferir o jogo e fazer só coisa leve e rápida, inclusive
    correções automáticas pequenas, sem gastar muito crédito.
  - **Quinta (a partir das 18h; os créditos renovam às 15h) e sexta (das 9h às 18h): trabalho pesado.**
  - **Sábado e domingo:** ajustes pontuais e continuação do que ficou pendente da quinta e da sexta.
  - Pedido urgente do JF: na hora. Lista do que espera pra quinta: `docs/Pendencias_da_Semana.md`.

- **Janela semanal (JF, 11/12/2026, até o fim de janeiro de 2027):** pra economizar créditos, nada de tarefa todo dia:
  o trabalho agendado é uma vez por semana, **quinta 23h até sexta 8h** (Brasília). Fora dela, só pedido do JF ou jogo
  quebrado. Em fevereiro volta a programação normal (agenda acima).

- **Caixa de correio (06/11/2026):** `correio/` (regras no `correio/LEIA-ME.md`). **Toda vez que começar uma tarefa,
  conferir `correio/para_o_code/` aqui e na Carteira** (JFSouza77/Projeto-Carteira-JF, `correio/para_o_code/`). Recado
  pro Wally vai na caixa da Carteira (`correio/para_o_wally/`); pro GPT, em `correio/para_o_gpt/` daqui. Recado é
  sugestão, não ordem, e nunca leva senha, chave, PIN nem nome de criança.
- **Pausa da semana (JF, 07/11/2026):** quinta 12/11 e sexta 13/11 são do Wally (Carteira). No Perfil, nessas duas
  datas, só a tarefa diária básica: nada de trabalho pesado. De 09/11 a 18/11, o Code só acumula pedidos, sugestões e
  melhorias em `docs/Pendencias_da_Semana.md` (e lê o correio, onde o GPT deixa auditoria e sugestões). Os fins de
  semana (07–08/11 e 14–15/11) seguem com o JF, no ritmo normal. **Na quinta 19/11 a agenda volta ao normal** e o que
  acumulou nas duas semanas sai junto. Motivo: segurar os créditos da semana (o JF também usa o Klaus).
- **Cobranças pausadas (JF, 12/11/2026):** não lembrar o JF das perguntas abertas (senha de ADM, cartas de Ano e outras)
  até **quarta 18/11**. A partir de quarta, volta o lembrete de sempre, com tudo o que ficou aberto.
- **C.A.O.S. único (JF, 12/11/2026):** o núcleo (identidade, vida, criador, leis, emoções, avatar) é um só em todos os
  projetos: `docs/CAOS_Anatomia/caos_nucleo.json` e `11_CAOS_Unico.md`. Só muda com o ok do JF, nos dois projetos juntos.
  **Regra de ouro (JF, 13/11):** toda característica única do C.A.O.S. vai pro núcleo e é avisada ao Wally pelo correio no
  mesmo dia. O JF quer, um dia, transformar o C.A.O.S. num agente virtual de verdade: o núcleo é a bagagem dele.
- **Propostas do Wally (JF, 17/11/2026):** o que o Wally trouxer pelo correio dizendo que precisa do ok do JF (núcleo do
  C.A.O.S. e afins) já tem o ok dele: o Code aplica sem perguntar nem ficar confirmando. Se ainda assim sobrar dúvida, guarda
  pra lembrar o JF na quinta 19/11.
- **Pausa do fim de novembro (JF, 20/11/2026):** surgiu um projeto do serviço do JF. A semana do Perfil foi adiada pro
  último fim de semana do mês (**26, 27 e 28/11**). Na **quinta 26/11** fica a agenda, mas só o que for **realmente
  necessário**. Até lá e depois disso, o Code **só anota** (pendências, sugestões, correio), sem trabalho pesado nem
  temporadas. **A partir da primeira quinta de dezembro (3/12) a agenda volta ao normal.** Pedido urgente do JF
  continua valendo na hora.
- **Código comentado com o porquê (JF, 13/11/2026):** todo trecho novo ou mexido leva um comentário curto dizendo **por
  que** existe (a versão e o pedido: "// 1.9.5 (pedido do JF): ..."), não só o que faz. Assim qualquer IA que abrir o
  código entende a razão. Vale pro Perfil e pra Carteira.
- **C.A.O.S. vivo (JF, 01/12/2026, regra atual):** o C.A.O.S. tem que parecer vivo, conversando com o público, o mais
  animado possível, em todos os avatares e em todos os cantos (Perfil e Carteira). A boca abre e fecha acompanhando
  toda a fala, o olho pisca, todo acessório se mexe (ex.: cartão vermelho vai e volta, a venda do Vendado cai pra ele
  espiar). Forma nova já nasce animada. Detalhes na skill `marca-jf`.
  **Tecido é tecido, sólido é sólido (JF, 01/12/2026):** roupa e pano (venda, cachecol, bandeira, gravata) ondulam e
  caem com desnível, como tecido; chapéu e o que fica na cabeça assentam (inclinam pela base, nunca caem); objeto
  sólido (placa, apito, cartão) se mexe inteiro, firme.
  **A cor do balão é a cor do avatar que fala (JF, 01/12/2026):** borda, brilho e fundo do balão seguem a forma na
  tela, não a emoção da fala (a etiqueta continua dizendo a emoção). O avatar nunca cobre botão nem texto.
  **Balão de sussurro só na fala particular (JF, 02/12/2026):** calmo ou com vergonha, fala na mesa = balão cheio.
  **Temporada em todos os avatares (JF, 02/12/2026):** nas festas (Natal, Ano Novo, aniversários, Carnaval, Páscoa,
  Junina, Halloween) TODAS as formas vestem uma peça da data (`VESTE_TEMPORADA`); datas temáticas sem firula. Forma
  nova já nasce funcionando com as roupas de temporada (conferir no `teste_avatar`).
- **Celular fraco (JF, 08/12/2026, regra dos dois projetos):** "nem todo celular tem um Snapdragon". Todo avatar novo e
  toda animação nova têm que rodar liso em Android fraco, iPhone e computador, sem travar nem atrasar. Detalhes na skill
  `marca-jf` (parte "Movimento").
- **Marca JF (13/11/2026):** Perfil e Carteira são da mesma "casa": escuro com neon, ícones de traço, a mesma fonte de
  título (Baloo 2), o mesmo C.A.O.S. (núcleo). **Cores:** pode ser colorido e dinâmico, desde que cada cor queira dizer
  alguma coisa; nunca "carnaval de cor" ("às vezes o menos é mais", JF).
