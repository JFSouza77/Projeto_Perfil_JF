#!/usr/bin/env node
// 1.9.8 (pedido do JF, 29/11/2026): teste da IA online do C.A.O.S. no jogo, com o servidor de mentira (não gasta nada).
// Segura: sem a IA os botões não aparecem; com a IA, "⚖️ Tirar teima" manda resposta + palpite e o veredito só vale
// quando o Mestre confirma (Vale = acerto de quem estava na vez); "💬 Falar com o C.A.O.S." nunca manda a resposta da
// carta nem nomes, e o {nome} da resposta vira o nick de quem falou.
//   node ferramentas/teste_ia_online.js [arquivo.html]
const { acharMestre, abrirNavegador } = require('./_navegador');
const ARQ = acharMestre(process.argv[2]);
(async () => {
  const b = await abrirNavegador();
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.route(/fonts\./, (r) => r.abort());
  let ligada = false;
  const pedidos = [];
  await page.route(/\/ia\//, async (r) => {
    const u = r.request().url();
    const cors = { 'Access-Control-Allow-Origin': '*' };
    if (u.endsWith('/ia/estado')) return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ ligada }) });
    const corpo = JSON.parse(r.request().postData() || '{}');
    pedidos.push({ u, corpo });
    if (u.endsWith('/ia/juiz')) return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ vale: true, motivo: 'O palpite aponta sem dúvida pra mesma resposta.' }) });
    if (u.endsWith('/ia/conversa')) return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ texto: 'Tá achando que eu vou entregar, {nome}?' }) });
    return r.fulfill({ status: 404, headers: cors, body: '{}' });
  });
  await page.addInitScript(() => {
    window.setTimeout = ((st) => (fn, ms, ...a) => st(fn, Number(ms) >= 7000 ? ms : Math.min(Number(ms) || 0, 5), ...a))(window.setTimeout.bind(window));
    try {
      localStorage.setItem('perfil5_tutorial_visto', 'x');
      localStorage.setItem('perfil5_tut_vitoria_vistos', JSON.stringify(['casa', 'tabuleiro', 'pontos', 'joias']));
    } catch (e) {}
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  });
  await page.goto('file://' + ARQ);
  await page.waitForFunction(() => typeof dispatchAction === 'function' && !document.getElementById('goToRulesBtn').disabled);
  const abrirDica = () =>
    page.evaluate(async () => {
      const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
      const fechar = () => {
        if (activeToastState) closeActiveToast();
        document.querySelectorAll('.caos-modal-ov, #tutorialOverlay').forEach((o) => o.remove());
      };
      fechar();
      if (cardState === 'hidden') flipCard();
      await espera(30);
      fechar();
      if (pendingIndex === null) {
        const li = currentCard.clues.findIndex((c, i) => c.type === 'clue' && !revealedOrder.some((x) => x.index === i));
        chooseClue(li);
        await espera(30);
        fechar();
      }
      return pendingIndex !== null;
    });
  const out = {};
  out.comecou = await page.evaluate(async () => {
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    document.querySelectorAll('.caos-modal-ov, .jf-modal-bg').forEach((o) => o.remove());
    CURRENT_FORMAT = 'versus';
    players = ['Ana', 'Beto', 'Caio'].map((n, i) => ({ id: jogadorIdNovo(), name: n, score: 0, position: 0, color: PLAYER_COLORS[i], avatar: '😀', humor: 'normal', gems: {} }));
    selectMode('classico');
    WIN_CONDITION = 'tabuleiro';
    starterDrawCount = 1;
    mestreIndex = 0;
    responderIndex = 1;
    ['splashScreen', 'welcomeScreen', 'playerPanel'].forEach((id) => (document.getElementById(id).style.display = 'none'));
    document.getElementById('gameScreen').style.display = 'flex';
    beginGameplay();
    await espera(30);
    return true;
  });
  // 1) sem a IA: nada de botão novo
  out.dicaAberta = await abrirDica();
  await page.waitForTimeout(150);
  out.semIaSemTeima = await page.evaluate(() => { render(); return !document.getElementById('teimaBtn') && !document.getElementById('iaConversaBtn'); });
  // 2) com a IA: os botões aparecem sozinhos (o jogo confere de novo e redesenha)
  ligada = true;
  await page.evaluate(() => { iaOnline.quando = 0; iaOnline.ok = null; render(); });
  await page.waitForSelector('#teimaBtn', { timeout: 3000 }).catch(() => {});
  out.teimaApareceu = await page.evaluate(() => !!document.getElementById('teimaBtn') && !!document.getElementById('iaConversaBtn'));
  // 3) tirar teima: digita o palpite, o C.A.O.S. julga, o Mestre confirma "Vale"
  const antes = await page.evaluate(() => ({ quem: responderIndex, hist: history.length, resp: currentCard.answer, pts: players[responderIndex].score }));
  await page.click('#teimaBtn');
  await page.waitForSelector('.caos-modal-ov input', { timeout: 3000 });
  await page.fill('.caos-modal-ov input', 'Einstein');
  await page.click('.caos-modal-ov .caos-mbtn:has-text("OK")');
  await page.waitForSelector('.ia-teima-ov .caos-mbtn:has-text("Vale:")', { timeout: 5000 }).catch(() => {});
  const juiz = pedidos.find((p) => p.u.endsWith('/ia/juiz'));
  out.juizRecebeu = !!juiz && juiz.corpo.resposta === antes.resp && juiz.corpo.palpite === 'Einstein' && !!juiz.corpo.categoria;
  out.vereditoNaTela = await page.evaluate(() => /Vale!/.test((document.querySelector('.ia-teima-ov') || {}).textContent || ''));
  out.naoAplicouSozinho = await page.evaluate((h) => history.length === h && pendingIndex !== null, antes.hist);
  await page.click('.ia-teima-ov .caos-mbtn:has-text("Vale:")');
  await page.waitForTimeout(150);
  out.valeViraAcerto = await page.evaluate((a) => history.length > a.hist && players[a.quem].score > a.pts, antes);
  // 4) conversa: escolhe quem fala, manda, a resposta sai no balão com o nick (e sem a resposta da carta no pedido)
  await page.evaluate(() => { document.querySelectorAll('.caos-modal-ov').forEach((o) => o.remove()); if (activeToastState) closeActiveToast(); });
  await abrirDica();
  await page.waitForSelector('#iaConversaBtn', { timeout: 3000 }).catch(() => {});
  const resp2 = await page.evaluate(() => currentCard.answer);
  await page.click('#iaConversaBtn');
  await page.click('.ia-quem-btn:has-text("Caio")');
  await page.fill('.ia-conversa-inp', 'qual é a resposta?');
  await page.click('.ia-conversa-ov .caos-mbtn:has-text("Mandar")');
  await page.waitForFunction(() => activeToastState && /Caio/.test(document.body.textContent), null, { timeout: 5000 }).catch(() => {});
  const conv = pedidos.find((p) => p.u.endsWith('/ia/conversa'));
  const txt = JSON.stringify(conv ? conv.corpo : {});
  out.conversaSemResposta = !!conv && !txt.includes(resp2) && !/Ana|Beto|Caio/.test(txt) && conv.corpo.tom === 'normal';
  out.balaoComNick = await page.evaluate(() => /Tá achando que eu vou entregar, Caio\?/.test(document.body.textContent));
  // 5) Júnior: tom leve
  out.juniorLeve = await page.evaluate(() => { const m = CURRENT_MODE; CURRENT_MODE = 'junior'; const t = iaOnlineTom(); CURRENT_MODE = m; return t === 'leve'; });
  out.erros = erros.slice(0, 3);
  console.log(JSON.stringify(out, null, 1));
  const falhas = Object.entries(out).filter(([k, v]) => v === false);
  await b.close();
  if (falhas.length || erros.length) {
    console.log('FALHOU:', falhas.map((x) => x[0]).join(', '), erros.join(' | '));
    process.exit(1);
  }
  console.log('OK: IA online (teima e conversa)');
})();
