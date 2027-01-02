#!/usr/bin/env node
// Teste do duelo da casa de bônus (1.7.10.5 · relato do Henrique: "desafiei o Rafa, o Vitinho acertou e a
// questão travou"). Joga muitas cartas com duelos forçados, 3 e 4 jogadores, com acerto de duelista, acerto
// por ficha de palpite, erro, esgotar e devolver carta, e confere a cada passo que o jogo nunca fica preso:
// Mestre válido e fora do duelo, quem responde é duelista, o leitor emprestado sempre volta, e sempre há
// um próximo passo possível.
//   node ferramentas/teste_duelo.js [arquivo.html]
const { acharMestre, abrirNavegador } = require('./_navegador');
const ARQ = acharMestre(process.argv[2]);
(async () => {
  const b = await abrirNavegador();
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.route(/fonts\./, (r) => r.abort());
  await page.addInitScript(() => {
    window.setTimeout = ((st) => (fn, ms, ...a) => st(fn, Math.min(Number(ms) || 0, 5), ...a))(window.setTimeout.bind(window));
    try {
      localStorage.setItem('perfil5_tutorial_visto', 'x');
      localStorage.setItem('perfil5_tut_vitoria_vistos', JSON.stringify(['casa', 'tabuleiro', 'pontos', 'joias']));
    } catch (e) {}
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  });
  await page.goto('file://' + ARQ);
  await page.waitForFunction(() => typeof dispatchAction === 'function' && !document.getElementById('goToRulesBtn').disabled);
  const r = await page.evaluate(async () => {
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const fechar = () => {
      try { if (activeToastState) closeActiveToast(); } catch (e) {}
      document.querySelectorAll('.caos-modal-ov, #tutorialOverlay, .casa-sorteio-ov').forEach((o) => o.remove());
    };
    const problemas = [];
    let duelos = 0, palpites = 0, passos = 0, desfeitos = 0, escolhas = 0;
    for (const nomes of [['Henrique', 'Rafa', 'Vitinho'], ['JF', 'Vitinho', 'Rafa', 'Henrique']]) {
      for (let partida = 0; partida < 6; partida++) {
        document.querySelectorAll('.caos-modal-ov, .jf-modal-bg').forEach((o) => o.remove());
        caosSilenced = true;
        gameEnded = false;
        CURRENT_FORMAT = 'versus';
        players = nomes.map((n, i) => ({ id: jogadorIdNovo(), name: n, score: 0, position: 0, color: PLAYER_COLORS[i], avatar: '😀', humor: 'normal', gems: {} }));
        selectMode('classico');
        WIN_CONDITION = 'tabuleiro';
        WINNING_SCORE = 9999;
        starterDrawCount = 1;
        mestreIndex = partida % nomes.length;
        responderIndex = nextIndex(mestreIndex);
        ['splashScreen', 'welcomeScreen', 'playerPanel'].forEach((id) => (document.getElementById(id).style.display = 'none'));
        document.getElementById('gameScreen').style.display = 'flex';
        beginGameplay();
        await espera(20);
        fechar();
        for (let k = 0; k < 160 && !gameEnded; k++) {
          passos++;
          fechar();
          const st = cardState;
          if (st === 'none' || st === 'bonusChoice' && pendingBonusQueue.length === 0) { problemas.push(`p${partida} passo ${k}: estado ${st} sem saída`); break; }
          if (st === 'bonusChoice' && bonusFase() === 'mestre') {
            // 1.7.10.6: quem caiu escolhe o Mestre do duelo; ele tem que ser o Mestre da carta bônus
            const cands = bonusMestreCandidatos(pendingBonusQueue[0]);
            const esc = cands[Math.floor(Math.random() * cands.length)];
            chooseBonusMestre(esc);
            if (!currentCard || !currentCard.isBonus || mestreIndex !== esc) problemas.push(`p${partida} passo ${k}: o Mestre escolhido (${players[esc].name}) não ficou de Mestre`);
            escolhas++;
          } else if (st === 'bonusChoice') {
            const lander = pendingBonusQueue[0].landerIdx;
            const ops = players.map((p, i) => i).filter((i) => i !== lander);
            chooseBonusOpponent(ops[Math.floor(Math.random() * ops.length)]);
            duelos++;
          } else if (st === 'hidden') {
            // força um duelo na próxima carta de vez em quando
            flipCard();
          } else if (st === 'revealed' && pendingIndex === null) {
            const livres = currentCard.clues.map((c, i) => i).filter((i) => !revealedOrder.some((x) => x.index === i));
            if (!livres.length) { problemas.push(`p${partida} passo ${k}: carta aberta sem dica livre e sem fim`); break; }
            chooseClue(livres[Math.floor(Math.random() * livres.length)]);
          } else if (pendingIndex !== null) {
            const item = currentCard.clues[pendingIndex];
            if (item.type !== 'clue') {
              if (Math.random() < 0.5) loseTurnAfterSpecial(); else continueAfterSpecial();
              if (pendingIndex !== null && currentCard && currentCard.clues[pendingIndex].type !== 'clue') afterMoveSpecial();
            } else {
              const x = Math.random();
              const hold = palpiteEligibleScorers();
              if (x < 0.15 && hold.length) { markCorrect(hold[0]); palpites++; }
              else if (x < 0.3) markCorrect();
              else if (x < 0.33) { admDevolverCarta(); drawHidden(); }
              else markWrong();
            }
          } else { problemas.push(`p${partida} passo ${k}: estado estranho ${st} pend=${pendingIndex}`); break; }
          await espera(2);
          fechar();
          // desfaz o último veredito de vez em quando (o desfazer guarda o leitor emprestado do duelo)
          if (desfazerOferta && Math.random() < 0.25) { dispatchAction({ type: 'desfazer' }); desfeitos++; await espera(2); fechar(); }
          // força duelos: antes de cada carta nova, enfileira um
          if (cardState === 'hidden' && !currentCard.isBonus && Math.random() < 0.5 && pendingBonusQueue.length === 0) {
            pendingBonusQueue.push({ landerIdx: Math.floor(Math.random() * players.length), opponentIdx: null });
          }
          // dá ficha de palpite a alguém de vez em quando
          if (Math.random() < 0.1) grantPalpite(Math.floor(Math.random() * players.length));
          // invariantes
          const m = mestreIndex, rsp = responderIndex;
          if (!players[m]) problemas.push(`p${partida} passo ${k}: Mestre inválido ${m}`);
          if (!players[rsp]) problemas.push(`p${partida} passo ${k}: quem responde inválido ${rsp}`);
          if (currentCard && cardState !== 'bonusChoice' && cardState !== 'none') {
            if (currentCard.isBonus) {
              const du = [currentCard.bonusLanderPlayerIdx, currentCard.bonusOpponentPlayerIdx];
              if (!du.includes(rsp)) problemas.push(`p${partida} passo ${k}: duelo com quem responde fora (${players[rsp].name})`);
              if (du.includes(m)) problemas.push(`p${partida} passo ${k}: duelista é o Mestre (${players[m].name})`);
            } else {
              if (m === rsp) problemas.push(`p${partida} passo ${k}: Mestre e quem responde são a mesma pessoa (${players[m].name})`);
              if (bonusOrigMestreIdx !== null) problemas.push(`p${partida} passo ${k}: leitor emprestado não voltou`);
            }
          }
          if (problemas.length > 12) break;
        }
      }
    }
    // 1.7.10.6 · a "previsão da próxima carta" do C.A.O.S. (4% depois de cada carta): a carta que acabou sai da mesa
    // na hora (antes ficava revelada com o Mestre novo, parecendo travada) e o balão não saca carta em dobro
    for (const sacaAntes of [false, true]) {
      gameEnded = false;
      caosSilenced = false;
      caosCardPrediction = null;
      pendingBonusQueue = []; // sem duelo na fila (senão o saque vai, certo, pra escolha do adversário)
      if (activeToastState) closeActiveToast();
      drawHidden();
      flipCard();
      const antes = stats.totalDrawn, rnd = Math.random;
      Math.random = () => 0.01;
      let anunciou;
      const bloq = caosToastBloquear, mudo = caosMudoCarta;
      caosToastBloquear = () => false; // o balão aparece de verdade (sem respiro/orçamento de fala)
      caosMudoCarta = false;
      try { anunciou = maybeAnnounceCardPrediction(); } finally { Math.random = rnd; caosToastBloquear = bloq; caosMudoCarta = mudo; }
      if (!activeToastState) problemas.push('previsão: o balão não apareceu');
      if (!anunciou) { problemas.push('previsão não anunciou'); continue; }
      if (currentCard || cardState !== 'none') problemas.push(`previsão: a carta velha ficou na mesa (${cardState})`);
      if (sacaAntes) drawHidden();
      closeActiveToast();
      await espera(5);
      if (cardState !== 'hidden' || stats.totalDrawn !== antes + 1) problemas.push(`previsão${sacaAntes ? ' (sacou antes)' : ''}: ${cardState}, ${stats.totalDrawn - antes} carta(s) sacada(s)`);
      caosSilenced = true;
    }
    // 1.7.10.6 (JF): carta bônus também dá joia
    {
      gameEnded = false;
      pendingBonusQueue = [];
      if (activeToastState) closeActiveToast();
      drawHidden();
      const cat = currentGemCategories()[0];
      currentCard.isBonus = true;
      currentCard.category = cat;
      players.forEach((p) => (p.gems = {}));
      joiasRodada = {};
      const wc = WIN_CONDITION;
      WIN_CONDITION = 'joias';
      if (!awardGemIfEarned(0, 1)) problemas.push('carta bônus não deu joia');
      WIN_CONDITION = wc;
    }
    // 2.0.9.9.4 (relato do JF, 01/01/2027: "uns 3 a 4 duelos seguidos"): no máximo 2 duelos seguidos; no duelo, o
    // descarte online não vira votação
    {
      gameEnded = false; CURRENT_FORMAT = 'versus'; WINNING_SCORE = 9999;
      pendingBonusQueue = []; duelosSeguidos = 2;
      checkBonusLanding(0, 5, BONUS_HOUSE_INTERVAL);
      if (pendingBonusQueue.length) problemas.push('limite: abriu o 3º duelo seguido');
      duelosSeguidos = 1; checkBonusLanding(0, 5, BONUS_HOUSE_INTERVAL);
      if (pendingBonusQueue.length !== 1) problemas.push('limite: não abriu o 2º duelo');
      checkBonusLanding(1, 5, BONUS_HOUSE_INTERVAL);
      if (pendingBonusQueue.length !== 1) problemas.push('limite: 1 jogado + 1 na fila, abriu mais um');
      pendingBonusQueue = []; duelosSeguidos = 0;
      const cc = currentCard, rd = typeof rede !== 'undefined' ? rede : null;
      currentCard = { isBonus: true, clues: [] };
      rede = { papel: 'host', hostEu: players[0].id, hostJunto: [], assentos: Object.fromEntries(players.slice(1).map((p) => [p.id, { visto: Date.now(), sessao: 's' + p.id }])) };
      if (redeVotacaoPrecisa()) problemas.push('duelo: descartar ainda pede votação');
      currentCard = { isBonus: false, clues: [] };
      if (!redeVotacaoPrecisa()) problemas.push('carta comum: votação sumiu');
      currentCard = cc; rede = rd;
      // 2.0.9.9.5 (pedido do JF): no modo pontos, Avance/Volte viram pontos (1 casa = 1 ponto, nunca abaixo de zero)
      const wc = WIN_CONDITION, cs = casaSorteado, fe = afterMoveSpecial;
      WIN_CONDITION = 'casa'; casaSorteado = 'pontos'; window.afterMoveSpecial = () => {};
      players[1].score = 5; const pos = players[1].position;
      applySpecialMove(1, 2);
      if (players[1].score !== 7 || players[1].position !== pos) problemas.push('pontos: avance 2 não deu +2 pontos');
      players[1].score = 1; applySpecialMove(1, -3);
      if (players[1].score !== 0) problemas.push('pontos: volte 3 passou de zero');
      if (moveAcaoTxt(2) !== 'Ganhar 2 pontos') problemas.push('pontos: botão ainda fala em casas');
      casaSorteado = 'tabuleiro';
      if (moveAcaoTxt(-2) !== 'Voltar 2 casas') problemas.push('tabuleiro: botão perdeu as casas');
      WIN_CONDITION = wc; casaSorteado = cs; window.afterMoveSpecial = fe;
    }
    return { duelos, palpites, passos, desfeitos, escolhas, problemas: problemas.slice(0, 15) };
  });
  console.log(JSON.stringify(r, null, 1));
  if (erros.length) console.log('erros de página:', erros.slice(0, 5));
  const ok = r.problemas.length === 0 && erros.length === 0 && r.duelos > 10 && r.escolhas > 5;
  console.log(ok ? 'DUELO OK' : 'FALHOU duelo');
  await b.close();
  process.exit(ok ? 0 : 1);
})();
