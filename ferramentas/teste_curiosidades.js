#!/usr/bin/env node
// 2.0.6 (pedido do JF, 30/11/2026): teste das Curiosidades do C.A.O.S. Confere:
//   1. o banco escrito à mão: cada carta tem 5 curiosidades, sem repetir, e a carta existe e cabe no Júnior;
//   2. o intervalo sorteado (Júnior 5 a 10, outros 15 a 20, Express/Corrida 25 a 30; "Poucas" dobra);
//   3. no fim de uma carta, quando chega a vez, o C.A.O.S. fala "🧠 Curiosidade sobre <resposta>";
//   4. não repete no mesmo aparelho até ouvir todas; o que veio do servidor fica guardado (até 10 por carta);
//   5. desligadas, ele não fala; no celular do convidado, também não (quem fala é o host).
//   node ferramentas/teste_curiosidades.js [mestre.html]
"use strict";
const { acharMestre, abrirNavegador } = require("./_navegador");
const ARQ = acharMestre(process.argv.slice(2).find((a) => a.endsWith(".html")));
(async () => {
  const b = await abrirNavegador();
  const page = await b.newPage({ viewport: { width: 420, height: 760 } });
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.route(/fonts\./, (r) => r.abort());
  await page.goto("file://" + ARQ);
  await page.waitForFunction(() => typeof curiosOuvir === "function" && typeof ADULT_CARDS !== "undefined" && ADULT_CARDS.length > 0);
  const r = await page.evaluate(async () => {
    document.querySelectorAll(".caos-modal-ov, #novidadesModal").forEach((o) => o.remove());
    const out = {};
    const ids = Object.keys(CURIOSIDADES);
    const porId = new Map(ADULT_CARDS.map((c) => [c.id, c]));
    out.bancoEm0ou5 = ids.length % 5 === 0;
    out.cada5 = ids.every((id) => CURIOSIDADES[id].length === 5 && new Set(CURIOSIDADES[id]).size === 5);
    out.cartasExistemNoJunior = ids.every((id) => {
      const c = porId.get(id);
      return c && c.category !== "ANO" && (c.classificacao === "junior" || c.classificacao === "livre");
    });
    out.frasesCurtas = ids.every((id) => CURIOSIDADES[id].every((t) => t.length > 15 && t.length < 160 && /[.!]$/.test(t)));
    // intervalo
    const faixa = (modo, nivel) => {
      CURRENT_MODE = modo;
      acessCfg.curiosidades = nivel;
      const v = [];
      for (let i = 0; i < 300; i++) v.push(curiosSortearAlvo());
      return [Math.min(...v), Math.max(...v)];
    };
    out.intervaloJunior = JSON.stringify(faixa("junior", 2)) === "[5,10]";
    out.intervaloClassico = JSON.stringify(faixa("classico", 2)) === "[15,20]";
    out.intervaloExpress = JSON.stringify(faixa("express", 2)) === "[25,30]";
    out.poucasDobra = JSON.stringify(faixa("junior", 1)) === "[10,20]";
    // fala no fim da carta
    const falas = [];
    const orig = showToastMessage;
    showToastMessage = (m) => falas.push(String(m));
    try {
      JFStore.removeItem(CURIOS_VISTAS_KEY);
      JFStore.removeItem(CURIOS_GUARDADAS_KEY);
      CURRENT_MODE = "junior";
      acessCfg.curiosidades = 2;
      const leao = porId.get("ANIMAL-0014");
      curios = { viva: null, conta: 0, alvo: 1, serial: typeof caosPartidaSerial !== "undefined" ? caosPartidaSerial : null };
      currentCard = leao;
      curiosOuvir({ a: "virarCarta" });
      curiosOuvir({ a: "acertou" });
      await new Promise((res) => setTimeout(res, CURIOS_ATRASO_MS + 400));
      out.falouNoFimDaCarta = falas.length === 1 && falas[0].includes("Curiosidade sobre Leão") && CURIOSIDADES["ANIMAL-0014"].some((t) => falas[0].includes(t));
      out.alvoNovoSorteado = curios.conta === 0 && curios.alvo >= 5 && curios.alvo <= 10;
      // carta descartada não conta
      curios.alvo = 1;
      curios.conta = 0;
      curiosOuvir({ a: "virarCarta" });
      curiosOuvir({ a: "descartarCarta" });
      out.descarteNaoConta = curios.conta === 0;
      // sem repetir até ouvir todas
      JFStore.removeItem(CURIOS_VISTAS_KEY);
      const vistas = [];
      for (let i = 0; i < 5; i++) vistas.push(curiosEscolher("ANIMAL-0015"));
      out.semRepetirAteOuvirTodas = new Set(vistas).size === 5;
      out.depoisRecomecaSemRepetirAUltima = curiosEscolher("ANIMAL-0015") !== vistas[4];
      // o que veio do servidor fica guardado (até 10)
      curiosGuardar("ANIMAL-0016", ["A girafa tem manchas que ajudam a soltar o calor do corpo.", "Uma frase guardada do servidor pra teste."]);
      out.guardaDoServidor = curiosDaCarta("ANIMAL-0016").length === 7;
      curiosGuardar("ANIMAL-0016", Array.from({ length: 15 }, (_, i) => "Curiosidade de teste número " + i + "."));
      out.guardaAte10 = curiosLer(CURIOS_GUARDADAS_KEY)["ANIMAL-0016"].length === 10;
      JFStore.removeItem(CURIOS_GUARDADAS_KEY);
      // desligadas
      falas.length = 0;
      acessCfg.curiosidades = 0;
      curios.alvo = 1;
      curiosOuvir({ a: "virarCarta" });
      curiosOuvir({ a: "acertou" });
      await new Promise((res) => setTimeout(res, CURIOS_ATRASO_MS + 300));
      out.desligadasNaoFala = falas.length === 0;
      // convidado não fala
      acessCfg.curiosidades = 2;
      const redeAntes = typeof rede !== "undefined" ? rede : undefined;
      rede = { papel: "convidado" };
      curios.alvo = 1;
      curiosOuvir({ a: "virarCarta" });
      curiosOuvir({ a: "acertou" });
      rede = redeAntes;
      await new Promise((res) => setTimeout(res, CURIOS_ATRASO_MS + 300));
      out.convidadoNaoFala = falas.length === 0;
      // a opção aparece na Acessibilidade
      acessPainelAbrir();
      out.opcaoNaAcessibilidade = document.querySelectorAll("#acessPainel [data-curios]").length === 3;
      document.getElementById("acessPainel")?.remove();
    } finally {
      showToastMessage = orig;
      JFStore.removeItem(CURIOS_VISTAS_KEY);
    }
    return out;
  });
  // partida de verdade no Júnior: virar a carta, abrir uma dica e acertar conta 1 carta acabada (pela porta de ações)
  const p2 = await b.newPage({ viewport: { width: 390, height: 844 } });
  p2.on("pageerror", (e) => erros.push(e.message));
  await p2.route(/fonts\./, (rt) => rt.abort());
  await p2.addInitScript(() => {
    try {
      localStorage.setItem("perfil5_tutorial_visto", "x");
    } catch (e) {}
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  });
  await p2.goto("file://" + ARQ);
  await p2.waitForFunction(() => typeof dispatchAction === "function" && !document.getElementById("goToRulesBtn").disabled);
  Object.assign(
    r,
    await p2.evaluate(async () => {
      const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
      const out = {};
      const fechar = () => {
        if (activeToastState) closeActiveToast();
        document.querySelectorAll(".caos-modal-ov, #tutorialOverlay").forEach((o) => o.remove());
      };
      document.querySelectorAll(".caos-modal-ov, .jf-modal-bg").forEach((o) => o.remove());
      CURRENT_FORMAT = "versus";
      players = ["Ana", "Beto", "Caio"].map((n, i) => ({ id: jogadorIdNovo(), name: n, score: 0, position: 0, color: PLAYER_COLORS[i], avatar: "😀", humor: "normal", gems: {} }));
      selectMode("junior");
      mestreIndex = 0;
      responderIndex = 1;
      ["splashScreen", "welcomeScreen", "playerPanel"].forEach((id) => (document.getElementById(id).style.display = "none"));
      document.getElementById("gameScreen").style.display = "flex";
      beginGameplay();
      await espera(60);
      fechar();
      curios.alvo = 99; // não fala; só confere a contagem
      if (cardState === "none") dispatchAction({ type: "sacarCarta" });
      await espera(40);
      fechar();
      if (cardState === "hidden") dispatchAction({ type: "virarCarta" });
      await espera(40);
      fechar();
      const carta = currentCard;
      out.partidaGuardouACarta = !!carta && curios.viva === carta;
      const idx = carta.clues.findIndex((c) => c.type === "clue");
      dispatchAction({ type: "escolherDica", data: [idx] });
      await espera(40);
      fechar();
      dispatchAction({ type: "acertou", data: [responderIndex] });
      await espera(60);
      fechar();
      out.partidaContouACarta = curios.conta === 1 && curios.viva === null;
      return out;
    }),
  );
  await p2.close();
  const linhas = Object.entries(r).map(([k, v]) => [k, v === true]);
  linhas.forEach(([k, ok]) => console.log((ok ? "ok     " : "FALHOU ") + k));
  if (erros.length) console.log("Erros na página: " + erros.slice(0, 3).join(" | "));
  await b.close();
  const tudo = linhas.every((x) => x[1]) && !erros.length;
  console.log(tudo ? "CURIOSIDADES OK" : "CURIOSIDADES COM PROBLEMA");
  process.exit(tudo ? 0 : 1);
})();
