#!/usr/bin/env node
// Teste do avatar do C.A.O.S. (1.9.6, em teste). Confere:
//   1. começa ligado (2.0, pedido do JF; dá pra desligar na Acessibilidade) e não aparece fora da partida;
//   2. ligado, em qualquer modo (1.9.8, pedido do JF), aparece no canto e não pega toque;
//   3. cada humor do console vira a forma combinada com o JF (e raiva forte vira o capeta bravo);
//   4. desligar a opção some com ele na hora; sem erro na página.
//   node ferramentas/teste_avatar.js [mestre.html] [--prints=pasta]
"use strict";
const path = require("path");
const { acharMestre, abrirNavegador } = require("./_navegador");
const ARQ = acharMestre(process.argv.slice(2).find((a) => a.endsWith(".html")));
const PRINTS = (process.argv.find((a) => a.startsWith("--prints=")) || "").slice(9);
(async () => {
  const b = await abrirNavegador();
  const page = await b.newPage({ viewport: { width: 420, height: 760 } });
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.route(/fonts\./, (r) => r.abort());
  await page.goto("file://" + ARQ);
  await page.waitForFunction(() => typeof caosAvatarAtualizar === "function" && typeof CaosAvatar === "object");
  const r = {};
  Object.assign(
    r,
    await page.evaluate(() => {
      document.querySelectorAll(".caos-modal-ov, #novidadesModal").forEach((o) => o.remove());
      const out = {};
      out.padraoLigado = acessCfg.avatar === true; // 2.0 (JF): ligado pra todo mundo
      CURRENT_MODE = "classico";
      gameEnded = false;
      // 1.9.8: fora da partida (tela do jogo escondida) não aparece; no Clássico, com a partida, aparece
      document.getElementById("gameScreen").style.display = "none";
      acessCfg.avatar = true;
      caosAvatarAtualizar();
      const el0 = document.getElementById("caosAvatarMesa");
      out.foraDaPartida = !el0 || el0.hidden;
      document.getElementById("gameScreen").style.display = "flex";
      caosAvatarAtualizar();
      const elC = document.getElementById("caosAvatarMesa");
      out.noClassico = !!elC && !elC.hidden;
      CURRENT_MODE = "caos";
      caosAvatarAtualizar();
      const el = document.getElementById("caosAvatarMesa");
      // 2.0.8 (pedido do JF): agora dá pra tocar nele (ele responde); é botão de verdade pro leitor de tela
      out.aparece = !!el && !el.hidden && !!el.querySelector("svg") && getComputedStyle(el).pointerEvents === "auto" && el.getAttribute("role") === "button" && !!el.getAttribute("aria-label");
      return out;
    }),
  );
  const esperado = {
    calmo: "anjinho",
    carinho: "anjinho",
    alegria: "feliz",
    raiva: "tentado",
    tristeza: "triste",
    medo: "alerta",
    ansiedade: "alerta",
    curiosidade: "pensando",
    tedio: "sonolento",
    vergonha: "envergonhado",
    nojo: "nojinho",
  };
  r.formas = {};
  for (const [emo, forma] of Object.entries(esperado)) {
    const f = await page.evaluate((emo) => {
      caosConsole.atual = emo;
      caosConsole.g = caosConsole.g || {};
      caosConsole.g.raiva = 0;
      caosAvatarAtualizar();
      return document.getElementById("caosAvatarMesa").dataset.forma;
    }, emo);
    // 2.0.1 (formas novas): no Natal, o Anjinho da mesa vira o Papai Noel
    const tf = await page.evaluate(() => (typeof temporadaForma === "function" ? temporadaForma() : null)); // 2.0.3
    // 2.0.2: calmo e carinho giram entre formas tranquilas (CAOS_AVATAR_CALMOS); no Natal o Anjinho vira Papai Noel
    const calmos = await page.evaluate(() => CAOS_AVATAR_CALMOS.slice());
    const ok = forma === "anjinho" ? calmos.map((c) => (tf && c === "anjinho" ? tf : c)).includes(f) : f === forma;
    r.formas[emo] = ok;
    if (PRINTS) {
      await page.waitForTimeout(900);
      await page.locator("#caosAvatarMesa").screenshot({ path: path.join(PRINTS, `avatar_${emo}.png`) });
    }
  }
  r.furia = await page.evaluate(() => {
    caosConsole.atual = "raiva";
    caosConsole.g.raiva = 9;
    caosAvatarAtualizar();
    return document.getElementById("caosAvatarMesa").dataset.forma === "perturbado";
  });
  if (PRINTS) {
    await page.waitForTimeout(900);
    await page.locator("#caosAvatarMesa").screenshot({ path: path.join(PRINTS, "avatar_furia.png") });
    await page.screenshot({ path: path.join(PRINTS, "avatar_tela.png") });
  }
  // 2.0.8 (pedido do JF): tocar no avatar faz ele falar no humor do momento; o balão mostra o AVATAR (sem o rostinho
  // de texto) e o avatar do canto some enquanto o balão está na tela; os rostos vão trocando dentro da mesma emoção
  Object.assign(
    r,
    await page.evaluate(async () => {
      const o = {};
      caosSilenced = false;
      caosSorteioSilencio = false;
      caosConsole.atual = "alegria";
      caosConsole.g.raiva = 0;
      caosToqueEm = 0;
      document.getElementById("caosAvatarMesa").click();
      // antes de falar ele passa um instante "pensando": espera a fala aparecer (até 5 s)
      const t = document.getElementById("jfToast");
      const quer = CAOS_TOQUE_FALAS.alegria.map((f) => f.replace("[C.A.O.S.] ", ""));
      for (let i = 0; i < 50 && !(t && quer.some((f) => t.textContent.includes(f))); i++) await new Promise((ok) => setTimeout(ok, 100));
      const txt = t ? t.textContent : "";
      o.toqueFalaNoHumor = CAOS_TOQUE_FALAS.alegria.some((f) => txt.includes(f.replace("[C.A.O.S.] ", "")));
      o.falasEm0ou5 = Object.values(CAOS_TOQUE_FALAS).every((l) => l.length === 5) && Object.keys(CAOS_TOQUE_FALAS).length * 5 === 55;
      o.balaoComAvatar = !!t && t.classList.contains("toast-av-on") && !!t.querySelector(".toast-av svg") && getComputedStyle(t, "::before").display === "none";
      caosAvatarAtualizar();
      o.cantoSomeComBalao = document.getElementById("caosAvatarMesa").hidden === true;
      const rosto0 = t.querySelector(".av-boca") && t.querySelector(".av-boca").getAttribute("d");
      const olho0 = t.querySelector(".av-olhoE") && t.querySelector(".av-olhoE").getAttribute("d");
      await new Promise((ok) => setTimeout(ok, CAOS_BALAO_ROSTO_MS * 2 + 400));
      const olho1 = t.querySelector(".av-olhoE") && t.querySelector(".av-olhoE").getAttribute("d");
      const rosto1 = t.querySelector(".av-boca") && t.querySelector(".av-boca").getAttribute("d");
      o.rostoVaria = !!olho0 && (olho0 !== olho1 || rosto0 !== rosto1);
      o.rostosExistem = Object.values(CAOS_ROSTOS_DA_EMO).every((l) => l.length === 3 && l.every((f) => !!CaosAvatar.FORMAS[f]));
      closeActiveToast();
      await new Promise((ok) => setTimeout(ok, 400));
      caosAvatarAtualizar();
      o.cantoVoltaDepois = document.getElementById("caosAvatarMesa").hidden === false;
      return o;
    }),
  );
  r.desliga = await page.evaluate(() => {
    acessCfg.avatar = false;
    aplicarAcessibilidade();
    return document.getElementById("caosAvatarMesa").hidden === true;
  });
  await b.close();
  const linhas = [
    ["Começa ligado (2.0)", r.padraoLigado],
    ["Ligado, mas fora da partida: não aparece", r.foraDaPartida],
    ["Ligado no Clássico (1.9.8: todos os modos): aparece", r.noClassico],
    ["Ligado no Modo C.A.O.S.: aparece no canto e é tocável (2.0.8)", r.aparece],
    ["Tocar no avatar: ele fala no humor do momento", r.toqueFalaNoHumor],
    ["Falas do toque: 5 por emoção, 55 no total", r.falasEm0ou5],
    ["Balão com o avatar no lugar do rostinho de texto", r.balaoComAvatar],
    ["Com o balão na tela, o avatar do canto some", r.cantoSomeComBalao],
    ["O rosto do balão varia dentro da mesma emoção", r.rostoVaria],
    ["Os rostos de cada emoção existem (3 formas cada)", r.rostosExistem],
    ["Fechou o balão: o avatar do canto volta", r.cantoVoltaDepois],
    ...Object.entries(r.formas).map(([e, v]) => [`Humor ${e}: forma combinada`, v]),
    ["Raiva forte: capeta bravo", r.furia],
    ["Desligar a opção some com ele na hora", r.desliga],
  ];
  linhas.forEach(([n, v]) => console.log(`${v ? "ok    " : "FALHOU"}  ${n}`));
  if (erros.length) console.log("Erros na página: " + erros.slice(0, 3).join(" | "));
  const tudo = linhas.every((x) => x[1]) && !erros.length;
  if (!tudo) console.log("Error: teste do avatar falhou");
  console.log(tudo ? "AVATAR OK" : "AVATAR FALHOU");
  process.exit(tudo ? 0 : 1);
})();
