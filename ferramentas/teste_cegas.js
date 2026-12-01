#!/usr/bin/env node
// Teste das regras do Perfil às Cegas (2.0.9.3, pedido do JF em 01/12/2026: "definir como se vence e montar a
// lojinha"; regras em docs/Perfil_as_Cegas_Regras.md). Roda a lógica no aparelho do host (sem rede) e confere:
//   fichas do começo, compra e limite, cada item (Régua, Primeira Letra, Dica Secreta, Relógio Extra, Segunda Chance),
//   o segredo (o que os itens mostram vai só pra quem usou; a resposta nunca vai no retrato antes do fim da carta),
//   coroa por acerto, fichas pelas dicas, "quase" dá 1, toda carta dá 1 pra todos, Carta de Ouro em dobro,
//   primeiro a 3 coroas vence, duelo só entre os empatados, desempate por fichas, quem pode comandar o quê,
//   e a Corrida só online (2.0.9.3).
//   node ferramentas/teste_cegas.js [arquivo.html]
"use strict";
const { acharMestre, abrirNavegador } = require("./_navegador");
const ARQ = acharMestre(process.argv[2]);
(async () => {
  const b = await abrirNavegador();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const erros = [];
  p.on("pageerror", (e) => erros.push(e.message));
  await p.route(/fonts\.|peerjs|workers\.dev|google/, (r) => r.abort());
  await p.goto("file://" + ARQ);
  await p.waitForFunction(() => typeof cgIniciar === "function" && typeof saveGameState === "function");
  const o = await p.evaluate(async () => {
    const o = {};
    const esp = (ms) => new Promise((ok) => setTimeout(ok, ms));
    document.querySelectorAll(".caos-modal-ov, #novidadesModal").forEach((x) => x.remove());
    caosSilenced = true; // falas não atrapalham o teste
    const novaPartida = () => {
      CURRENT_MODE = "cegas";
      players = [
        { id: "a", name: "Ana", color: "#f00", avatar: "🙂", score: 0 },
        { id: "b", name: "Beto", color: "#0f0", avatar: "🙂", score: 0 },
        { id: "c", name: "Caio", color: "#00f", avatar: "🙂", score: 0 },
      ];
      gameEnded = false;
      starterChosen = true;
      cgZerar();
      cgIniciar();
      clearInterval(cgTique); // o teste controla o tempo
      cgTique = null;
    };
    novaPartida();
    const vez = () => cgVezId();
    const outro = (id) => cg.ordem.find((x) => x !== id);
    // 1) começo: 5 fichas pra todos, coroas zeradas
    o.fichasDoComeco = cg.ordem.every((id) => cg.fichas[id] === CG_FICHAS_INICIO) && players.every((x) => x.score === 0);
    // 2) compra: desconta, guarda, respeita o saldo e o limite de 2
    const v1 = vez();
    cgComprar(v1, "regua");
    o.compraDesconta = cg.fichas[v1] === CG_FICHAS_INICIO - CG_LOJA.regua.preco && cg.inv[v1].regua === 1;
    o.semSaldoNaoCompra = !cgPodeComprar(v1, "letra");
    cg.fichas[v1] = 50;
    cgComprar(v1, "regua");
    o.limiteDe2 = cg.inv[v1].regua === 2 && !cgPodeComprar(v1, "regua");
    o.itemInexistente = !cgPodeComprar(v1, "__proto__") && !cgPodeComprar(v1, "toString");
    // 3) Régua: só pra quem usou, com o tamanho certo das palavras
    cgUsar(v1, "regua");
    const pv = cgPrivado(v1), po = cgPrivado(outro(v1));
    const pal = String(cg.carta.resp).split(/[\s-]+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
    o.reguaCerta = !!pv.regua && JSON.stringify(pv.regua.letras) === JSON.stringify(pal.map((w) => w.length));
    o.reguaSoPraQuemUsou = !po.regua && cg.inv[v1].regua === 1 && !cgPodeUsar(v1, "regua"); // 1 uso por carta
    // 4) Primeira Letra
    cgComprar(v1, "letra");
    cgUsar(v1, "letra");
    o.primeiraLetra = cgPrivado(v1).letra === (String(cg.carta.resp).match(/[\p{L}\p{N}]/u) || ["?"])[0].toUpperCase() && !cgPrivado(outro(v1)).letra;
    // 5) Dica Secreta: uma dica fechada, só pra quem usou
    cgComprar(v1, "secreta");
    cgUsar(v1, "secreta");
    const sec = cgPrivado(v1).secretas;
    o.dicaSecreta = sec.length === 1 && !cg.abertas.includes(sec[0].n) && sec[0].t === cg.carta.dicas[sec[0].n] && cgPrivado(outro(v1)).secretas.length === 0;
    // 6) a resposta não vai no retrato público antes do fim da carta (nem no painel de quem não usou nada)
    const resp = JSON.stringify(cg.carta.resp);
    o.respostaFora = !JSON.stringify(cgRetrato()).includes(resp) && !JSON.stringify(cgPrivado(outro(v1))).includes(resp);
    // 7) Relógio Extra: só na sua vez, depois de abrir a dica; +20 s
    cgComprar(v1, "relogio");
    o.relogioSoNaVez = !cgPodeUsar(v1, "relogio"); // ainda está escolhendo a dica
    cgDica(v1, 0);
    const ate0 = cg.ate;
    cgUsar(v1, "relogio");
    o.relogioMais20 = cg.ate - ate0 === CG_RELOGIO_MS;
    // 8) Segunda Chance: errou, chuta de novo na mesma vez
    cgComprar(v1, "segunda");
    cgUsar(v1, "segunda");
    o.segundaArmada = cgPrivado(v1).segunda === true;
    cgChutar(v1, "zzzz resposta errada zzzz");
    o.segundaChance = cg.fase === "decidir" && vez() === v1 && cgPrivado(v1).segunda === false;
    // 9) quem pode comandar: cada um só manda por si (a rede confere dados[0] === quem mandou)
    o.soPorSi = cgPodeComandar("cgComprar", "b", ["b", "regua"]) && !cgPodeComandar("cgComprar", "b", ["a", "regua"]) && !cgPodeComandar("cgUsar", "c", ["a", "letra"]);
    // 10) acerto: coroa + fichas pelas dicas (1 dica aberta = 10), e toda carta que acaba dá 1 pra todos
    const fAntes = { ...cg.fichas };
    cgChutar(v1, cg.carta.resp);
    o.acertoDaCoroa = (jogadorPorId(v1).score === 1) && cg.fase === "revela";
    o.fichasDoAcerto = cg.fichas[v1] === fAntes[v1] + cgPontos(1) + CG_FICHA_CARTA && cg.ordem.filter((x) => x !== v1).every((x) => cg.fichas[x] === fAntes[x] + CG_FICHA_CARTA);
    o.respostaNoFimDaCarta = JSON.stringify(cgRetrato()).includes(resp); // agora pode
    o.itensSomemNoFim = !cgPrivado(v1).regua && !cgPrivado(v1).letra && cgPrivado(v1).secretas.length === 0;
    // 11) "quase" dá 1 ficha, uma vez por carta
    cgNovaCarta();
    const v2 = vez();
    cgDica(v2, 0);
    const conf = conferirResposta;
    conferirResposta = () => ({ v: "quase", por: "teste" });
    const fq = cg.fichas[v2];
    cgChutar(v2, "quase");
    conferirResposta = conf;
    o.quaseDa1 = cg.fichas[v2] === fq + CG_FICHA_QUASE;
    // 12) Carta de Ouro (a 5ª): fichas em dobro
    while (cg.cartaN < 5) cgNovaCarta();
    o.quintaEhOuro = cg.ouro === true && cgRetrato().ouro === true;
    const v5 = vez();
    cgDica(v5, 0);
    const f5 = cg.fichas[v5];
    cgChutar(v5, cg.carta.resp);
    o.ouroEmDobro = cg.fichas[v5] === f5 + cgPontos(1) * 2 + CG_FICHA_CARTA;
    o.sextaNaoEhOuro = (cgNovaCarta(), cg.ouro === false && cg.cartaN === 6);
    // 13) primeiro a 3 coroas vence (a partida acaba na próxima carta)
    jogadorPorId("c").score = 3;
    cgNovaCarta();
    o.tresCoroasVence = gameEnded === true;
    // 14) duelo: acabaram as 10 cartas com empate no topo → só os empatados jogam
    document.querySelectorAll(".caos-modal-ov").forEach((x) => x.remove());
    novaPartida();
    cg.cartaN = CG_CARTAS;
    jogadorPorId("a").score = 2;
    jogadorPorId("b").score = 2;
    jogadorPorId("c").score = 1;
    cgNovaCarta();
    o.dueloEntreEmpatados = !!cg.duelo && JSON.stringify(cg.duelo.ids.slice().sort()) === '["a","b"]' && ["a", "b"].includes(vez()) && !gameEnded;
    o.foraDoDueloNaoJoga = !cgPodeDica("c", 0) && !cgJoga("c");
    const vd = vez();
    cgDica(vd, 0);
    cgChutar(vd, cg.carta.resp);
    cgNovaCarta();
    o.dueloAcabaNoAcerto = gameEnded === true && jogadorPorId(vd).score === 3;
    // 15) desempate final por fichas; sem coroa nenhuma, ninguém vence
    document.querySelectorAll(".caos-modal-ov").forEach((x) => x.remove());
    novaPartida();
    jogadorPorId("a").score = 2;
    jogadorPorId("b").score = 2;
    cg.fichas.a = 9;
    cg.fichas.b = 4;
    o.desempatePorFichas = rankValue(jogadorPorId("a")) > rankValue(jogadorPorId("b")) && Math.floor(rankValue(jogadorPorId("a"))) === 2;
    // 16) a tela: lojinha com os 5 itens, a caixinha do que é só seu, sem a resposta
    cgDesenharHost();
    const tela = document.getElementById("cgTela");
    o.telaTemLoja = !!tela && tela.querySelectorAll(".cg-loja li").length === Object.keys(CG_LOJA).length && !!tela.querySelector(".cg-priv") && !tela.innerHTML.includes(cg.carta.resp);
    o.lojaEm0ou5 = Object.keys(CG_LOJA).length % 5 === 0 && Object.values(CG_FALAS).every((l) => l.length === 5);
    // 16b) 2.0.9.3 (pedido do JF): musiquinha de elevador só com a lojinha aberta; segue o 🔊 Som
    soundOn = true;
    const gsDisp = document.getElementById("gameScreen").style.display;
    document.getElementById("gameScreen").style.display = "flex"; // a música só toca com a lojinha visível na tela
    cgLojaAberta = true;
    cgDesenharHost();
    lojaMusicaVigiar();
    const tocouAberta = lojaMusica.tocando === true;
    await esp(700); // o agendador já colocou notas na fila
    const andou = lojaMusica.tempoIdx > 0;
    cgLojaAberta = false;
    cgDesenharHost();
    lojaMusicaVigiar();
    const parouFechada = lojaMusica.tocando === false;
    cgLojaAberta = true;
    cgDesenharHost();
    soundOn = false;
    lojaMusicaVigiar();
    const semSom = lojaMusica.tocando === false;
    soundOn = true;
    cgLojaAberta = false;
    cgDesenharHost();
    lojaMusicaVigiar();
    const previa = await lojaMusicaPrevia(3);
    let pico = 0;
    previa.getChannelData(0).forEach((x) => (pico = Math.max(pico, Math.abs(x))));
    document.getElementById("gameScreen").style.display = gsDisp;
    o.musicaDaLojinha = tocouAberta && andou && parouFechada && semSom && pico > 0.01 && pico < 1;
    // 2.0.9.4 (pedido do JF): intervalo sem lojinha toca a música do intervalo; com lojinha, volta a da loja
    const lobby = document.createElement("div");
    lobby.id = "tabLobby";
    lobby.textContent = "intervalo";
    document.body.appendChild(lobby);
    lojaMusicaVigiar();
    const tocaIntervalo = lojaMusica.tocando && lojaMusica.faixa === "intervalo";
    lobby.remove();
    lojaMusicaVigiar();
    const paraSemIntervalo = !lojaMusica.tocando;
    const pi = await lojaMusicaPrevia(3, "intervalo");
    let picoI = 0;
    pi.getChannelData(0).forEach((x) => (picoI = Math.max(picoI, Math.abs(x))));
    o.musicaDoIntervalo = tocaIntervalo && paraSemIntervalo && picoI > 0.01 && picoI < 1;
    // 2.0.9.4 (pedido do JF): as 5 categorias rodam (5 cartas seguidas = 5 categorias diferentes) e cada coroa
    // guarda a categoria, com cor e formato próprios
    novaPartida();
    const cats5 = [cg.carta.cat];
    for (let i = 0; i < 4; i++) {
      cgNovaCarta();
      cats5.push(cg.carta.cat);
    }
    o.cincoCategoriasRodam = new Set(cats5).size === 5;
    const vc = vez(),
      catC = cg.carta.cat;
    cgAcertou(vc);
    const lin = cgRetrato().placar.find((x) => x.id === vc);
    o.coroaGuardaCategoria = JSON.stringify(cg.coroasDe[vc]) === JSON.stringify([catC]) && JSON.stringify(lin.cats) === JSON.stringify([catC]);
    const svgs = Object.keys(GEM_INFO).map((k) => cgCoroaSvg(k));
    o.coroaTemCorEFormato =
      Object.keys(GEM_INFO).every((k, i) => svgs[i].includes(GEM_INFO[k].color) && svgs[i].includes("<svg")) &&
      new Set(Object.values(CG_COROA_FORMA).map((f) => f.d)).size === 5 &&
      cgCoroasHtml([catC]).includes("cg-coroa") && cgCoroasHtml([]).includes("👑 0");
    // 17) a Corrida é só online: sem sala, não começa (a chave volta tudo como era)
    const salaOrig = salaOnlineAberta;
    salaOnlineAberta = () => false;
    CORRIDA_SO_ONLINE = true;
    const trava = corridaPodeComecar() === false;
    CORRIDA_SO_ONLINE = false;
    const solta = corridaPodeComecar() === true;
    CORRIDA_SO_ONLINE = true;
    salaOnlineAberta = () => true;
    o.corridaSoOnline = trava && solta && corridaPodeComecar() === true;
    salaOnlineAberta = salaOrig;
    gameEnded = true;
    cgZerar();
    return o;
  });
  await b.close();
  let falhou = 0;
  for (const [k, v] of Object.entries(o)) {
    console.log((v ? "ok   " : "FALHA") + "  " + k);
    if (!v) falhou++;
  }
  if (erros.length) console.log("Erros na página:", erros.slice(0, 3).join(" | "));
  if (falhou || erros.length) {
    console.log("CEGAS COM FALHA");
    process.exit(1);
  }
  console.log("CEGAS OK");
})();
