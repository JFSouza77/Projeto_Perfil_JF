#!/usr/bin/env node
// 2.0 (pedido do JF, 30/11/2026): teste da tela inicial nova, da tela de carregamento e do tutorial com o avatar.
// Segura: o avatar do C.A.O.S. aparece animado e sem fundo na tela inicial; o balão pega a cor da forma; o carrossel
// tem os 7 modos e troca pelos pontinhos; Online e Como jogar continuam funcionando; a tela de carregamento traz as
// 4 formas desenhadas (sem JS); o tutorial mostra uma forma por passo.
//   node ferramentas/teste_tela_inicial.js [arquivo.html]
const fs = require("fs");
const { acharMestre, abrirNavegador } = require("./_navegador");
const ARQ = acharMestre(process.argv[2]);
(async () => {
  const b = await abrirNavegador();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const erros = [];
  p.on("pageerror", (e) => erros.push(e.message));
  await p.route(/fonts\./, (r) => r.abort());
  await p.addInitScript(() => {
    try {
      localStorage.setItem("perfil5_tutorial_visto", "x");
    } catch (e) {}
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  });
  // tela de carregamento: o desenho vem pronto no HTML (antes do jogo rodar)
  const html = fs.readFileSync(ARQ, "utf8");
  const carr = (html.match(/<div id="carregando"[\s\S]*?<!-- avatar-carregando:fim -->/) || [""])[0];
  const out = {};
  out.carregandoTem4Formas = (carr.match(/class="caos-avatar caos-avatar-grande carr-av/g) || []).length === 4 && /<svg/.test(carr);
  out.carregandoSemFundo = !/<rect[^>]*width="(360|400)"/.test(carr);
  await p.goto("file://" + ARQ);
  await p.waitForFunction(() => typeof iniciar === "function" && !document.getElementById("goToRulesBtn").disabled);
  await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelectorAll(".caos-modal-ov,#novidadesModal").forEach((o) => o.remove()));
  const r = await p.evaluate(async () => {
    const o = {};
    const av = document.querySelector("#splashAvatar svg");
    o.avatarNaTela = !!av && av.getBoundingClientRect().width > 60;
    o.avatarSemFundo = getComputedStyle(document.getElementById("splashAvatar")).backgroundColor === "rgba(0, 0, 0, 0)";
    o.avatarAnimado = !document.getElementById("splashAvatar").classList.contains("parado");
    const heroi = document.getElementById("splashHeroi");
    const recado = document.getElementById("splashCaos");
    const cor1 = heroi.style.getPropertyValue("--av-cor");
    let mudou = false;
    for (let i = 0; i < 6 && !mudou; i++) {
      recado.click();
      await new Promise((r) => setTimeout(r, 30));
      mudou = heroi.style.getPropertyValue("--av-cor") !== cor1;
    }
    o.balaoNaCorDoAvatar = mudou && heroi.style.getPropertyValue("--av-cor") === CaosAvatar.FORMAS[document.getElementById("splashAvatar").dataset.forma].cor;
    o.carrosselTemTodosOsModos = document.querySelectorAll("#splashModosPalco .ini-modo").length === TELA_INICIAL_MODOS.length && document.querySelectorAll("#splashModosPontos .ini-ponto").length === TELA_INICIAL_MODOS.length && TELA_INICIAL_MODOS.length === 8; // 2.0.7: 8 com o Às Cegas
    document.querySelectorAll("#splashModosPontos .ini-ponto")[3].click();
    o.pontinhoTroca = document.querySelectorAll("#splashModosPalco .ini-modo")[3].classList.contains("on") && document.querySelectorAll("#splashModosPontos .ini-ponto")[3].getAttribute("aria-pressed") === "true";
    o.soUmVisivel = [...document.querySelectorAll("#splashModosPalco .ini-modo")].filter((m) => m.getAttribute("aria-hidden") !== "true").length === 1;
    o.jogarVermelho = /255, 31, 75/.test(getComputedStyle(document.getElementById("goToRulesBtn")).boxShadow) || document.getElementById("goToRulesBtn").style.getPropertyValue("--mc").trim() === "#ff1f4b";
    // 2.0.9.5 (pedido do JF): Online e Como jogar saíram da tela inicial e ficam no começo do Jogar (Versus ou Equipe?)
    o.inicioMaisLimpo = !document.querySelector("#splashScreen #splashEmBreve, #splashScreen #btnTutorial");
    const fmt = document.getElementById("formatSelectScreen"),
      spl = document.getElementById("splashScreen");
    o.atalhosNoJogar = !!fmt.querySelector("#splashEmBreve") && !!fmt.querySelector("#btnTutorial");
    spl.style.display = "none";
    fmt.style.display = "block";
    o.ladoALado = (() => {
      const a = document.getElementById("splashEmBreve").getBoundingClientRect(),
        t = document.getElementById("btnTutorial").getBoundingClientRect();
      return Math.abs(a.top - t.top) < 2 && a.right <= t.left + 1;
    })();
    o.textoCentralizado = getComputedStyle(document.getElementById("btnTutorial")).textAlign === "center";
    o.semPalavrasNoFundo = getComputedStyle(document.getElementById("floatingWordsContainer")).display === "none";
    o.semRolarDeLado = document.documentElement.scrollWidth <= 390;
    return o;
  });
  Object.assign(out, r);
  // Como jogar abre o tutorial com o avatar (2.0.9.5: o botão mora no Jogar, que ficou aberto acima)
  await p.click("#btnTutorial");
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll(".caos-modal-ov").forEach((o) => [...o.querySelectorAll("button")][0]?.click()));
  await p.waitForTimeout(300);
  out.tutorialComAvatar = await p.evaluate(() => {
    if (!document.getElementById("tutorialOverlay")) openTutorial();
    const el = document.getElementById("tutIcon");
    const ok = !!el.querySelector("svg") && !!el.dataset.forma;
    // volta pra tela inicial (os testes de baixo usam a abertura)
    document.getElementById("formatSelectScreen").style.display = "none";
    document.getElementById("splashScreen").style.display = "";
    return ok;
  });
  // 2.0.2 (JF: "o avatar tem que variar e reagir"): momentos da partida vestem a forma certa; o calmo gira
  Object.assign(out, await p.evaluate(() => {
    const o = {};
    caosAvatarOuvirJogada({ a: "errou", d: ["absurdo"] });
    o.momentoAbsurdo = ["chocado", "vermelho"].includes(caosAvatarForma()) && /absurdo/.test(caosAvatarPorque()); // 2.0.9.2: sorteia Sem reação ou Cartão vermelho
    const cc = currentCard;
    currentCard = { category: "LUGAR" };
    caosAvatarOuvirJogada({ a: "virarCarta", d: [] });
    o.momentoCartaDeLugar = caosAvatarForma() === "turista";
    currentCard = cc;
    o.calmoVaria = CAOS_AVATAR_CALMOS.length >= 5 && new Set(CAOS_AVATAR_CALMOS).size === CAOS_AVATAR_CALMOS.length;
    o.mesaDestaque = (() => {
      const m = document.getElementById("splashMesa");
      return !m || m.hidden || /Neste aparelho/.test(m.textContent);
    })();
    return o;
  }));
  // 2.0.9.1 (pedido do JF, 01/12/2026): a tela de carregamento de cada modo (8 modos, 5 frases cada, forma que existe,
  // não pega o toque, fecha sozinha e com um toque)
  Object.assign(out, await p.evaluate(async () => {
    const o = {};
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    o.carrModoTodos = TELA_INICIAL_MODOS.every((m) => { const i = carregarModoInfo(m.id); return i && i.frases.length === 5 && !!CaosAvatar.FORMAS[i.forma]; });
    // 2.0.9.2 (JF): as 5 formas da casa Perfil e onde elas entram
    o.formasNovas = ["hardcore", "varJuiz", "vendado", "cronometrista", "relampago"].every((f) => CaosAvatar.FORMAS[f] && CaosAvatar.FORMAS[f].grupo === "casaPerfil");
    o.formasTotal0ou5 = Object.keys(CaosAvatar.FORMAS).length % 5 === 0;
    o.hardcoreSemCartao = carregarModoInfo("hardcore").forma === "hardcore" && carregarModoInfo("cegas").forma === "vendado";
    o.chamaVar = (() => { const f = caosChamaVar(); const ok = /📺/.test(f) && CAOS_VAR_FALAS.every((x) => x.startsWith("📺")) && caosAvatarMom.forma === "varJuiz"; caosAvatarMom = { forma: null, ate: 0 }; return ok && CAOS_VAR_FALAS.length === 5; })();
    // 2.0.9.2 (regra do JF: "deixar o C.A.O.S. vivo"): todo acessório se mexe (a balança e a tontura, pelo JS)
    o.todoAcessorioMexe = (() => {
      const d = document.createElement("div");
      document.body.appendChild(d);
      CaosAvatar.criarAvatar(d, { tamanho: "medio", forma: "calmo" });
      // 2.0.9.4 (pedido do JF: "tecido tem que parecer tecido"): a venda virou pano desenhado pelo código (quadro a quadro),
      // sem animação de CSS; quem confere que ela cai, ondula e sobe é o teste_avatar (vendaTecido)
      const parados = [...d.querySelectorAll(".acc")].filter((g) => !["balanca", "tontura", "venda"].includes(g.dataset.acc) && ![g, ...g.querySelectorAll("*")].some((x) => getComputedStyle(x).animationName !== "none"));
      d.remove();
      if (parados.length) console.log("acessórios parados: " + parados.map((g) => g.dataset.acc).join(", "));
      return !parados.length;
    })();
    // 2.0.9.2 (pedido do JF: "o C.A.O.S. reativo, o humor escalando quando você repete"): a escada sobe e desce
    delete caosReacoes.teste;
    const n1 = caosReagir("teste"), n2 = caosReagir("teste"), n3 = caosReagir("teste");
    caosReacoes.teste.ult -= 130e3; // 2 min e pouco sem repetir: desce 2 degraus
    o.escadaSobeEDesce = n1 === 1 && n2 === 2 && n3 === 3 && caosReagir("teste") === 2;
    o.reativoFalasEm0ou5 = [CAOS_CONFIG_FALAS, CAOS_DEDO_FALAS].every((g) => g.every((d) => d.falas.length === 5)) && CAOS_RECLAMA_GALERA.length === 5 && CAOS_PIADAS.length % 5 === 0 && CAOS_PIADA_RABO.length === 5;
    caosPiadaSaco = [];
    const piadas = new Set(Array.from({ length: CAOS_PIADAS.length }, () => caosPiada().replace(/^😂 /, "").split(/ (…|Ba dum|Tá, essa|Pode rir|Essa eu)/)[0]));
    o.piadaSemRepetir = piadas.size === CAOS_PIADAS.length;
    o.carrModoFrases0ou5 = Object.values(CARREGAR_MODO).reduce((n, m) => n + m.frases.length, 0) % 5 === 0;
    carregarModoMostrar("hardcore");
    const el = document.getElementById("carrModo");
    o.carrModoAparece = !!el && /Hardcore/.test(el.textContent) && !!el.querySelector(".carr-modo-av svg") && el.querySelectorAll(".carr-cartas i").length === 4;
    o.carrModoNaoPegaToque = !!el && getComputedStyle(el).pointerEvents === "none";
    carregarModoFechar(true);
    // 2.0.9.5 (pedido do JF): no Júnior o A é de Animal (amarelo), não de Ano (azul)
    o.juniorAAmarelo = (() => {
      const corA = () => document.querySelector("#carrModo .carr-cartas i").style.getPropertyValue("--c").trim().toLowerCase();
      carregarModoMostrar("hardcore");
      const hc = corA();
      carregarModoFechar(true);
      carregarModoMostrar("junior");
      const jr = corA();
      carregarModoFechar(true);
      return hc === "#3b82f6" && jr === GEM_INFO.ANIMAL.color.toLowerCase();
    })();
    o.carrModoDesconhecido = (carregarModoMostrar("__proto__"), !document.getElementById("carrModo"));
    carregarModoMostrar("caos");
    await espera(CARREGAR_MODO_MS + 600);
    o.carrModoFechaSozinha = !document.getElementById("carrModo");
    carregarModoMostrar("junior");
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await espera(500);
    o.carrModoToqueFecha = !document.getElementById("carrModo");
    // 2.0.9.4 (pedido do JF): a volta do intervalo tem cortina suave (não pega toque, some sozinha, não entra no fim)
    const geAntes = gameEnded;
    gameEnded = false;
    voltaIntervaloMostrar("corrida");
    const vi = document.getElementById("voltaIntervalo");
    o.voltaIntervaloAparece = !!vi && getComputedStyle(vi).pointerEvents === "none" && !!vi.querySelector(".volta-av svg") && VOLTA_FRASES.length % 5 === 0;
    await espera(VOLTA_INTERVALO_MS + 700);
    o.voltaIntervaloSome = !document.getElementById("voltaIntervalo");
    gameEnded = true;
    voltaIntervaloMostrar("classico");
    o.voltaNaoEntraNoFim = !document.getElementById("voltaIntervalo");
    gameEnded = geAntes;
    // 2.0.9.2 (regra do JF: "a boca acompanha toda a fala"): falando, a boca de fala abre (até na boca reta do VAR) e
    // fecha quando a fala acaba
    const d = document.createElement("div");
    d.style.cssText = "width:200px;height:200px";
    document.body.appendChild(d);
    const av = CaosAvatar.criarAvatar(d, { tamanho: "medio", forma: "varJuiz" });
    av.falarPor(400);
    await espera(60);
    const bf = d.querySelector(".av-bocaFala");
    o.bocaFalaAbre = d.querySelector(".av-rosto").classList.contains("fala") && getComputedStyle(bf).opacity === "1" && getComputedStyle(bf).animationName === "av-tagarela";
    await espera(700);
    o.bocaFalaFecha = !d.querySelector(".av-rosto").classList.contains("fala");
    // 2.0.9.2 (JF: "parou de falar ou foi respirar, a boca para junto; milimetricamente"): sem voz, a fala sai em
    // trechos e a boca fecha nas vírgulas e nos pontos
    const r = d.querySelector(".av-rosto");
    const linha = CaosAvatar.linhaDaFala("Oi, gente. Bora!");
    o.falaEmTrechos = linha.length === 3 && linha[0][1] === 230 && linha[1][1] === 460 && CaosAvatar.linhaDaFala("💭 ···").length === 0;
    av.falarPor("Oi, gente. Bora!");
    await espera(60);
    const abriu1 = r.classList.contains("fala");
    await espera(linha[0][0] + 80); // dentro da respiração da vírgula
    const respirou = !r.classList.contains("fala");
    await espera(linha[0][1]); // voltou a falar
    o.respiraNaVirgula = abriu1 && respirou && r.classList.contains("fala");
    av.falando(false);
    // com a voz: a boca espera o som, abre no "inicio", fecha na "pausa", abre de novo e fecha no "fim"
    const sinal = (fase, x) => window.dispatchEvent(new CustomEvent("caos-voz", { detail: Object.assign({ fase, t: Date.now() }, x || {}) }));
    av.falarPor("Oi, gente. Bora!");
    sinal("pedido");
    await espera(30);
    const esperaSom = !r.classList.contains("fala");
    sinal("inicio");
    const abre = r.classList.contains("fala");
    sinal("palavra", { fecharEm: 60 }); // palavra com vírgula: fecha logo depois dela
    await espera(110);
    const respiraVoz = !r.classList.contains("fala");
    sinal("palavra");
    const reabre = r.classList.contains("fala");
    sinal("pausa");
    const fechaPausa = !r.classList.contains("fala") && respiraVoz && reabre;
    sinal("inicio");
    sinal("nivel", { n: 0.5 });
    const pelaVoz = r.classList.contains("fala") && av._volume > 0.5;
    sinal("nivel", { n: 0.01 });
    await espera(20);
    sinal("nivel", { n: 0.01 });
    await espera(110);
    sinal("nivel", { n: 0.01 });
    const silencioFecha = av._volume === 0; // silêncio: a abertura vai a zero (os formatos seguem o tempo do áudio)
    sinal("fim");
    // 2.0.9.2 (JF: "falar é a boca sincronizada com as palavras"): cada som tem o seu formato de boca, na ordem
    const vs = CaosAvatar.visemasDe("Oi, mamãe!");
    o.visemasNaOrdem = !!vs && vs.seq.map((x) => x.v).join("") === "oi_mamae";
    av.falando(false);
    av._boca(true, "mmmm aaaa", 800); // primeiro lábios fechados (M), depois bem aberta (A)
    await espera(120);
    const ebf = d.querySelector(".av-bocaFala");
    const altura = () => { const p = (ebf.style.scale || "1").split(" "); return parseFloat(p[1] ?? p[0]); }; // "1 1" vira "1"
    const yM = altura();
    await espera(520);
    const yA = altura();
    o.bocaFazOsSons = yM < 0.2 && yA > 0.8;
    av.falando(false);
    o.bocaSegueAVoz = esperaSom && abre && fechaPausa && pelaVoz && silencioFecha && !r.classList.contains("fala");
    d.remove();
    return o;
  }));
  // 2.0.9.4 (JF: "na tela inicial o avatar se mexe, mas não tem som"): com a voz ligada o recado é dito; o que gira
  // sozinho não fala de novo antes de 30 s; tocar pra trocar a frase fala na hora
  await p.evaluate(() => {
    ["splashScreen"].forEach((id) => (document.getElementById(id).style.display = ""));
    document.getElementById("gameScreen").style.display = "none";
  });
  await p.mouse.click(2, 2); // o navegador só deixa sair som depois de um toque na página
  Object.assign(out, await p.evaluate(() => {
    const o = {};
    const fal = [];
    const orig = caosSpeak;
    caosSpeak = (t) => (fal.push(t), true);
    const vozAntes = caosVoiceOn;
    caosVoiceOn = true;
    telaIni.falouEm = 0;
    telaInicialRecado("calmo");
    const primeira = fal.length === 1 && fal[0].indexOf("[C.A.O.S.] ") === 0 && fal[0].length > 12;
    telaInicialRecado("calmo");
    const semFalatorio = fal.length === 1;
    telaIni.falarJa = true;
    telaInicialRecado("calmo");
    const tocouFala = fal.length === 2;
    caosVoiceOn = false;
    telaIni.falarJa = true;
    telaInicialRecado("calmo");
    const vozDesligadaCala = fal.length === 2;
    o.telaInicialFalaComVoz = primeira && semFalatorio && tocouFala && vozDesligadaCala;
    caosVoiceOn = vozAntes;
    caosSpeak = orig;
    return o;
  }));
  out.erros = erros.slice(0, 3);
  await b.close();
  const falhas = Object.entries(out).filter(([, v]) => v === false);
  Object.entries(out).forEach(([k, v]) => k !== "erros" && console.log((v ? "ok   " : "FALHA") + "  " + k));
  if (falhas.length || erros.length) {
    console.log("FALHOU:", falhas.map((x) => x[0]).join(", "), erros.join(" | "));
    process.exit(1);
  }
  console.log("TELA INICIAL OK");
})();
