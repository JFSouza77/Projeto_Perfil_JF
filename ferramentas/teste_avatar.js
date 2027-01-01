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
      starterChosen = true; // 2.0.9.3 (prints do JF): no cadastro (antes do sorteio) ele não aparece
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
    // 2.0.9.2 (pedido do JF, 01/12/2026: cada humor com a sua cara): medo e ansiedade não dividem mais a Sirene, e o
    // tédio não é mais o Sonolento
    medo: "apavorado",
    ansiedade: "ansioso",
    curiosidade: "pensando",
    tedio: "entediado",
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
    // 2.0.9.9.2: desde a 2.0.9.6 o Anjinho só vira a forma da temporada 1 minuto em 3 (caosAvatarNatal): os dois valem
    // (antes o teste dependia do minuto em que rodava e falhava 2 vezes em 3 no Natal)
    const ok = forma === "anjinho" ? calmos.concat(tf ? [tf] : []).includes(f) : f === forma;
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
      o.balaoComAvatar = !!t && t.classList.contains("toast-av-on") && !!t.querySelector(".toast-av svg") && getComputedStyle(t, "::before").content === '""' && getComputedStyle(t, "::before").position === "absolute"; // 2.0.9: o ::before agora é o balão (não o rostinho)
      if (!o.balaoComAvatar) o.diagBalao = JSON.stringify({ cls: t && t.className, emo: t && t.dataset.emo, av: !!(t && t.querySelector(".toast-av svg")), box: !!t._avBox, dentro: !!(t._avBox && t.contains(t._avBox)), boxHtml: t._avBox ? t._avBox.innerHTML.length : -1, primeiro: t.firstChild && (t.firstChild.className || t.firstChild.nodeName), antes: getComputedStyle(t, "::before").content, pos: getComputedStyle(t, "::before").position, txt: txt.slice(0, 60) });
      caosAvatarAtualizar();
      o.cantoSomeComBalao = document.getElementById("caosAvatarMesa").hidden === true;
      const rosto0 = t.querySelector(".av-boca") && t.querySelector(".av-boca").getAttribute("d");
      const olho0 = t.querySelector(".av-olhoE") && t.querySelector(".av-olhoE").getAttribute("d");
      // 2.0.9: o rosto troca num tempo sorteado (2,4 a 3,8 s); o teste confere a regra e adianta o relógio
      o.rostoSemPressa = CAOS_BALAO_ROSTO_ENTRE[0] >= 2000 && caosBalaoRostoProximo() - Date.now() >= 2000;
      t._avProx = 0;
      await new Promise((ok) => setTimeout(ok, CAOS_BALAO_ROSTO_MS * 2 + 400));
      const olho1 = t.querySelector(".av-olhoE") && t.querySelector(".av-olhoE").getAttribute("d");
      const rosto1 = t.querySelector(".av-boca") && t.querySelector(".av-boca").getAttribute("d");
      o.rostoVaria = !!olho0 && (olho0 !== olho1 || rosto0 !== rosto1);
      o.rostosExistem = Object.values(CAOS_ROSTOS_DA_EMO).every((l) => l.length === 3 && l.every((f) => !!CaosAvatar.FORMAS[f]));
      // 2.0.9 (pedido do JF): cutucar o avatar do balão enquanto ele fala
      const txtEl = () => t.querySelector(".toast-txt");
      const original = txtEl().textContent;
      t.querySelector(".toast-av").click();
      await new Promise((ok) => setTimeout(ok, 120));
      o.cutucada1Reclama = CAOS_CUTUCADA_FALAS[1].includes(txtEl().textContent) && t.classList.contains("toast-cutucado");
      o.cutucadaMudaEtiqueta = (t.querySelector(".toast-rotulo") || {}).textContent === CAOS_EMOS.julgando.nome;
      await new Promise((ok) => setTimeout(ok, CAOS_CUTUCADA_MS + 300));
      o.cutucadaVoltaPraFala = txtEl().textContent === original && !t.classList.contains("toast-cutucado") && !!activeToastState;
      for (let i = 0; i < 3; i++) {
        t.querySelector(".toast-av").click();
        await new Promise((ok) => setTimeout(ok, 80));
      }
      o.quartoToqueEsquece = CAOS_CUTUCADA_FALAS.esqueceu.includes(txtEl().textContent) && (t.querySelector(".toast-rotulo") || {}).textContent === CAOS_EMOS.furia.nome;
      await new Promise((ok) => setTimeout(ok, CAOS_ESQUECEU_MS + 300));
      o.lembraETerminaAFala = CAOS_CUTUCADA_FALAS.lembrou.some((l) => txtEl().textContent.startsWith(l)) && txtEl().textContent.endsWith(original) && !!activeToastState;
      o.cutucadaFalasEm5 = Object.values(CAOS_CUTUCADA_FALAS).every((l) => l.length === 5);
      closeActiveToast();
      await new Promise((ok) => setTimeout(ok, 400));
      caosAvatarAtualizar();
      o.cantoVoltaDepois = document.getElementById("caosAvatarMesa").hidden === false;
      // 2.0.9.2 (JF): a escada do toque pelo humor. Alegre: o 2º toque já desconfia; do 4º em diante, irritado
      const tocar = async (quer) => {
        caosToqueEm = 0;
        document.getElementById("caosAvatarMesa").click();
        for (let i = 0; i < 50 && !quer.some((f) => t.textContent.includes(f.replace("[C.A.O.S.] ", ""))); i++) await new Promise((ok) => setTimeout(ok, 100));
        const ok = quer.some((f) => t.textContent.includes(f.replace("[C.A.O.S.] ", "")));
        closeActiveToast();
        await new Promise((ok2) => setTimeout(ok2, 150));
        return ok;
      };
      delete caosReacoes.toque;
      caosConsole.atual = "alegria";
      const raivaAntes = (caosConsole.g && caosConsole.g.raiva) || 0;
      const t1 = await tocar(CAOS_TOQUE_FALAS.alegria);
      caosConsole.atual = "alegria";
      const t2 = await tocar(CAOS_TOQUE_ESCADA.bem[0].falas) && caosAvatarMom.forma === "desconfiado";
      caosConsole.atual = "alegria";
      const t3 = await tocar(CAOS_TOQUE_ESCADA.bem[1].falas);
      const t4 = await tocar(CAOS_TOQUE_IRRITADO);
      o.toqueEscadaAlegre = t1 && t2 && t3 && t4 && ((caosConsole.g && caosConsole.g.raiva) || 0) > raivaAntes;
      // no tédio, o 3º toque já é o Estressado
      delete caosReacoes.toque;
      for (const quer of [CAOS_TOQUE_FALAS.tedio, CAOS_TOQUE_ESCADA.tedio[0].falas]) { caosConsole.atual = "tedio"; await tocar(quer); }
      caosConsole.atual = "tedio";
      o.toqueTedioEstressa = (await tocar(CAOS_TOQUE_ESCADA.tedio[1].falas)) && caosAvatarMom.forma === "estressado";
      o.escadaFalasEm5 = Object.values(CAOS_TOQUE_ESCADA).every((g) => g.every((d) => d.falas.length === 5));
      // a cor troca pelo círculo das cores: do azul pro vermelho passa pelo roxo
      const el = document.createElement("div");
      el.style.setProperty("--cor", "#3b82f6");
      CaosAvatar.trocarCor(el, "--cor", "#ef4444", 400);
      await new Promise((ok) => setTimeout(ok, 200));
      const meio = el.style.getPropertyValue("--cor");
      const h = +((meio.match(/hsl\(([\d.]+)/) || [])[1] || -1);
      o.corPassaPeloRoxo = h > 240 && h < 345;
      await new Promise((ok) => setTimeout(ok, 350));
      o.corChegaNoVermelho = el.style.getPropertyValue("--cor") === "#ef4444";
      // uma tabela só: a forma da mesa sai da mesma tabela do balão
      o.tabelaUnica = Object.keys(CAOS_EMO_DO_CONSOLE).every((k) => caosFormaDoConsole(k) === CAOS_ROSTOS_DA_EMO[CAOS_EMO_DO_CONSOLE[k]][0]);
      return o;
    }),
  );
  // 2.0.9 (pedido do JF): quem cutuca demais fica marcado (mesmo motor de quem pula/silencia as falas)
  Object.assign(
    r,
    await page.evaluate(() => {
      const o = {};
      const antes = { players, starterChosen, gameEnded, mestreIndex, CURRENT_MODE };
      players = [{ id: "j1", name: "Ana", humor: "normal" }, { id: "j2", name: "Beto", humor: "normal" }];
      caosVinculoReset();
      starterChosen = true;
      gameEnded = false;
      mestreIndex = 0;
      CURRENT_MODE = "classico";
      caosPartidaSerial++;
      for (let i = 0; i < 3; i++) caosCutucouRegistrar(caosQuemCutucou(), 0.6);
      o.marcaQuemCutuca = caosEhMarcado(players[0]) && !caosEhMarcado(players[1]) && (caosVinc.ress.Ana || 0) > 0;
      o.bancosDoCaderninho = ["marcou", "castigo", "elogioCutucador"].every((k) => REACTIVE_VOICE.vinculo[k] && REACTIVE_VOICE.vinculo[k].length === 5);
      CURRENT_MODE = "junior";
      caosPartidaSerial++;
      for (let i = 0; i < 4; i++) caosCutucouRegistrar(players[1], 0.6);
      o.juniorNaoMarca = !caosEhMarcado(players[1]);
      Object.assign(window, {});
      players = antes.players;
      starterChosen = antes.starterChosen;
      gameEnded = antes.gameEnded;
      mestreIndex = antes.mestreIndex;
      CURRENT_MODE = antes.CURRENT_MODE;
      return o;
    }),
  );
  // 2.0.9.3 (prints do JF): o avatar do canto some no cadastro; o "[C.A.O.S.]" some do balão com avatar;
  // as falas da memória (troca de emoji) saem como fala do C.A.O.S., não como aviso comum
  Object.assign(
    r,
    await page.evaluate(() => {
      const o = {};
      const antes = starterChosen,
        tela = document.getElementById("gameScreen"),
        disp = tela.style.display;
      tela.style.display = "block";
      starterChosen = false;
      o.cadastroSemCanto = caosAvatarNaHora() === false;
      starterChosen = true;
      o.partidaComCanto = caosAvatarNaHora() === true;
      starterChosen = antes;
      tela.style.display = disp;
      const t = document.createElement("div");
      t.className = "jf-toast-overlay toast-av-on";
      document.body.appendChild(t);
      caosToastTexto(t, "[C.A.O.S.] Teste do prefixo.");
      const pf = t.querySelector(".toast-pref");
      o.prefixoSomeComAvatar = !!pf && getComputedStyle(pf).display === "none" && t.querySelector(".toast-txt").textContent.indexOf("[C.A.O.S.]") === 0;
      t.classList.remove("toast-av-on");
      o.prefixoVoltaSemAvatar = getComputedStyle(pf).display !== "none";
      t.remove();
      const fala = REACTIVE_VOICE.memoria.trocouEmoji.paraConfiante[1]("Ana", "👸", "👑");
      o.memoriaViraFalaDoCaos = fala.indexOf("[C.A.O.S.]") === -1 && caosComPrefixo(fala).indexOf("[C.A.O.S.] ") === 0 && caosComPrefixo(caosComPrefixo(fala)) === caosComPrefixo(fala);
      return o;
    }),
  );
  // 2.0.9.4 (pedido do JF): cachecol de tecido (só a ponta balança), lupa que aumenta o olho, venda que espia e pisca
  Object.assign(
    r,
    await page.evaluate(async () => {
      const o = {};
      const caixa = document.createElement("div");
      document.body.appendChild(caixa);
      const nomes = (el) => el.getAnimations().map((x) => x.animationName).join(",");
      const a1 = CaosAvatar.criarAvatar(caixa, { tamanho: "medio", forma: "parceiro" });
      const ponta = caixa.querySelector(".av-cachecolPonta");
      o.cachecolDeTecido = !!ponta && /av-cachecolPonta/.test(nomes(ponta)) && !ponta.closest(".mexe");
      a1.mostrar("formiga", { imediato: true });
      await new Promise((ok) => setTimeout(ok, 500)); // o olho cresce suave (transição de 0,35 s)
      const sD = getComputedStyle(caixa.querySelector(".av-olhoD")).scale,
        sE = getComputedStyle(caixa.querySelector(".av-olhoE")).scale;
      o.lupaAumentaOOlho = sD === "1.35" && sE === "1 0.45";
      a1.mostrar("desconfiado", { imediato: true });
      o.lupaTrocaOOlho = /av-lupaOlhoD/.test(nomes(caixa.querySelector(".av-olhoD"))) && /av-lupaOlhoE/.test(nomes(caixa.querySelector(".av-olhoE")));
      // venda de pano (2.0.9.4): passa das bordas da cabeça (100 a 300), o lado do nó cai com desnível (curva, não
      // barra reta) e volta; o ciclo cai, quica e sobe
      const V = CaosAvatar.venda;
      const pontos = (d) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
      const p0 = pontos(V.pano(0, 0)), p1 = pontos(V.pano(1, 0));
      const xs = p0.map((x) => x[0]);
      const larga = Math.min(...xs) < 100 && Math.max(...xs) > 300;
      const fimC = (pts) => pts[16][1]; // a borda de cima no lado do nó
      const meioC = (pts) => pts[8][1];
      const cai = fimC(p1) - fimC(p0), caiMeio = meioC(p1) - meioC(p0);
      const desnivel = cai > 40 && caiMeio > 5 && caiMeio < cai * 0.5; // o meio cai bem menos que a ponta: curva de pano
      const ciclo = V.queda(0.3) === 0 && V.queda(0.7) > 0.9 && V.queda(0.95) === 0;
      a1.mostrar("vendado", { imediato: true });
      o.vendaEspiaEPisca = larga && desnivel && ciclo && !!caixa.querySelector(".av-vendaPano");
      // regra do JF: chapéu assenta (não cai da cabeça), pendurado é pêndulo, bandeira tremula, roupa respira
      const M = CaosAvatar.ANIM_ACC;
      o.tecidoESolido = ["chapeuDetetive", "chapeu", "gorroNoel", "cartola", "coroa"].every((k) => M[k] === "assenta") && M.gravata === "pendulo" && M.bandeira === "tremula" && M.terno === "respira" && !M.cachecol && M.apito === "balanca" && M.cartaoVermelho === "vaivem";
      caixa.remove();
      return o;
    }),
  );
  // 2.0.9.5 (prints do JF, 01/12/2026): avatar do canto arrastável (lugar salvo no aparelho) e que sai de cima dos
  // botões; balão com a cor do avatar que fala; o lado do avatar no balão varia; o sorteio espera o carregamento
  Object.assign(
    r,
    await page.evaluate(async () => {
      const o = {};
      const espera = (ms) => new Promise((res) => setTimeout(res, ms));
      document.querySelectorAll(".caos-modal-ov").forEach((x) => x.remove());
      closeActiveToast();
      CURRENT_MODE = "classico";
      gameEnded = false;
      starterChosen = true;
      acessCfg.avatar = true;
      document.getElementById("gameScreen").style.display = "flex";
      caosAvatarAtualizar();
      const el = document.getElementById("caosAvatarMesa");
      o.cantoMaior = el.classList.contains("livre") && el.getBoundingClientRect().width >= 110;
      // arrasta pro meio da tela e solta
      const r0 = el.getBoundingClientRect();
      const ev = (t, x, y) => new PointerEvent(t, { pointerId: 7, clientX: x, clientY: y, bubbles: true, button: 0 });
      el.dispatchEvent(ev("pointerdown", r0.left + 20, r0.top + 20));
      window.dispatchEvent(ev("pointermove", r0.left + 60, r0.top - 100));
      window.dispatchEvent(ev("pointermove", 200, 300));
      window.dispatchEvent(ev("pointerup", 200, 300));
      let salvo = null;
      try {
        salvo = JSON.parse(JFStore.getItem(CAOS_AVATAR_LUGAR_KEY) || "null");
      } catch (e) {}
      o.arrastaESalva = !!salvo && salvo.fy < 0.8 && salvo.fy > 0.1;
      o.arrastoNaoFala = Date.now() < caosAvatarLugar.semToqueAte;
      // um botão de mentira bem no lugar escolhido: ele escorrega pra fora
      await espera(450);
      const ra = el.getBoundingClientRect();
      const bt = document.createElement("button");
      bt.textContent = "Botão de teste";
      bt.style.cssText = `position:fixed;left:${ra.left}px;top:${ra.top}px;width:${ra.width}px;height:${ra.height}px;z-index:1`;
      document.body.appendChild(bt);
      caosAvatarLugar.ult = "";
      caosAvatarLugarAjustar();
      await espera(450);
      const rb = el.getBoundingClientRect(),
        q = bt.getBoundingClientRect();
      o.saiDeCimaDoBotao = !(rb.right > q.left && rb.left < q.right && rb.bottom > q.top && rb.top < q.bottom);
      bt.remove();
      try {
        JFStore.removeItem(CAOS_AVATAR_LUGAR_KEY);
      } catch (e) {}
      // balão: a cor é a da forma que fala (o Treinador do "desafio" fala em laranja, não no azul do desafio)
      const toast = document.getElementById("jfToast");
      caosToastEmo(toast, "desafio", null);
      await espera(700);
      const f = toast._avForma;
      o.balaoNaCorDoAvatar = f === "treinador" && toast.style.getPropertyValue("--emo-cor").trim().toLowerCase() === CaosAvatar.FORMAS.treinador.cor.toLowerCase();
      o.treinadorSemChama = !CaosAvatar.FORMAS.treinador.acc.includes("chama");
      caosToastEmo(toast, null);
      // o lado do avatar no balão varia entre as falas
      const lados = new Set();
      let ultima = "";
      for (let i = 0; i < 25 && lados.size < 3; i++) {
        toast.classList.add("toast-av-on");
        ultima = "[C.A.O.S.] Fala de teste " + i;
        caosToastTexto(toast, ultima);
        lados.add(toast.classList.contains("av-dir") ? "dir" : toast.classList.contains("av-cima") ? "cima" : "esq");
      }
      o.balaoMudaDeLado = lados.size === 3;
      const antes = toast.className;
      caosToastTexto(toast, ultima); // a virada de emoção repinta o balão com o mesmo texto
      o.mesmaFalaMesmoLado = toast.className === antes;
      toast.classList.remove("toast-av-on", "av-dir", "av-cima");
      // o sorteio visível espera a tela de carregamento sair
      let rodou = 0;
      carregarModoMostrar("classico");
      carregarModoDepois(() => rodou++);
      o.sorteioEsperaCarregamento = rodou === 0;
      carregarModoFechar(true);
      o.sorteioDepoisDoCarregamento = rodou === 1;
      carregarModoDepois(() => rodou++);
      o.semCarregamentoRodaNaHora = rodou === 2;
      // 2.0.9.5 (pedido do JF): balão de grito espetado, de sussurro tracejado, o resto normal
      // 2.0.9.6 (JF: "tamanhos que façam sentido; pílula, oval, sussurro e grito"): só o grito é desenhado
      const desenho = () => decodeURIComponent(toast.style.getPropertyValue("--bal-img"));
      toast.classList.add("toast-av-on");
      caosToastEmo(toast, "raiva", null);
      o.balaoGrito = toast.classList.contains("bal-grito") && toast.classList.contains("bal-svg") && /<path/.test(desenho());
      // 2.0.9.6 (JF: "sussurro só quando é mensagem privada; mesmo calmo ou com vergonha, fala normal"): calmo e vergonha
      // da mesa = balão cheio; a fala particular (caosFalarPara com privado) = tracejado
      caosToastEmo(toast, "calmo", null);
      const calmoCheio = !toast.classList.contains("bal-sussurro");
      caosToastEmo(toast, "vergonha", null);
      const vergonhaCheio = !toast.classList.contains("bal-sussurro");
      closeActiveToast();
      caosUltimaFalaPrivada = null;
      // (caosFalarPara marca a fala como particular; aqui a fala é mostrada direto, sem o orçamento de comentários)
      caosUltimaFalaPrivada = "[C.A.O.S.] Psiu, só entre nós: essa você sabe.";
      showToastMessage(caosUltimaFalaPrivada, null, true, true);
      await espera(900);
      const priv = document.getElementById("jfToast");
      o.balaoSussurro = calmoCheio && vergonhaCheio && priv.classList.contains("bal-sussurro") && getComputedStyle(priv, "::before").borderTopStyle === "dashed";
      closeActiveToast();
      caosUltimaFalaPrivada = null;
      toast.classList.add("toast-av-on");
      caosToastEmo(toast, "surpresa", null);
      o.balaoOval = toast.classList.contains("bal-oval") && !toast.classList.contains("bal-svg") && parseFloat(getComputedStyle(toast, "::before").borderTopLeftRadius) >= 40;
      caosToastEmo(toast, "desafio", null);
      o.balaoPilula = !toast.classList.contains("bal-oval") && !toast.classList.contains("bal-grito") && !toast.classList.contains("bal-sussurro") && parseFloat(getComputedStyle(toast, "::before").borderTopLeftRadius) === 26;
      caosToastEmo(toast, "pensando", null);
      o.balaoNormal = !toast.classList.contains("bal-sussurro") && !toast.classList.contains("bal-grito");
      caosToastEmo(toast, null);
      // tamanhos (celular): avatar 104 px (2.0.9.6, JF: maior), botões de 34 px dentro do balão, texto dentro do balão, nos 3 lados
      closeActiveToast();
      showToastMessage("[C.A.O.S.] Uma fala de teste com tamanho normal, pra conferir o balão.", null, false, true);
      await espera(900);
      const tela = document.getElementById("jfToast");
      const dentro = (r, q) => r.left >= q.left - 1 && r.right <= q.right + 1 && r.top >= q.top - 1 && r.bottom <= q.bottom + 1;
      const caixaDoBalao = () => {
        const t = tela.getBoundingClientRect(),
          cs = getComputedStyle(tela, "::before");
        const l = t.left + tela.clientLeft + parseFloat(cs.left), tp = t.top + tela.clientTop + parseFloat(cs.top); // o ::before mede a partir de dentro da borda
        return { left: l, top: tp, right: l + parseFloat(cs.width), bottom: tp + parseFloat(cs.height) };
      };
      let tamanhosOk = true;
      for (const lado of ["", "av-dir", "av-cima"]) {
        tela.classList.remove("av-dir", "av-cima");
        if (lado) tela.classList.add(lado);
        await espera(500); // o balão anima a troca de lado (0,35 s)
        const q = caixaDoBalao();
        const av = tela.querySelector(".toast-av").getBoundingClientRect();
        const bts = [...tela.querySelectorAll(".toast-skip, .toast-mute")].map((x) => x.getBoundingClientRect());
        const tx = tela.querySelector(".toast-txt").getBoundingClientRect();
        const ok = Math.abs(av.width - 104) <= 3 && bts.length > 0 && bts.every((r) => dentro(r, q) && Math.abs(r.height - 44) <= 2) && dentro(tx, q) && tela.getBoundingClientRect().width <= window.innerWidth;
        if (!ok) {
          tamanhosOk = false;
          o.diagTamanho = (o.diagTamanho || "") + ` [${lado || "esq"}] av=${av.width} bts=${bts.map((r) => [r.left, r.top, r.right, r.bottom, r.height].map(Math.round).join(",")).join("|")} tx=${[tx.left, tx.top, tx.right, tx.bottom].map(Math.round).join(",")} balao=${[q.left, q.top, q.right, q.bottom].map(Math.round).join(",")} largura=${Math.round(tela.getBoundingClientRect().width)}/${window.innerWidth}`;
        }
      }
      o.balaoTamanhosPadrao = tamanhosOk;
      closeActiveToast();
      o.pensamentosEm0ou5 = CAOS_PENSAMENTOS.length % 5 === 0 && CAOS_PENSA_DESCULPA.length === 5 && CAOS_PENSA_PARO.length === 5;
      // pensar em voz alta: nuvem com avatar, sem voz (boca parada), o avatar do canto some
      closeActiveToast();
      caosPensarAlto("Teste de pensamento.");
      const nuvem = document.getElementById("caosPensa");
      o.pensaAparece = !!nuvem && !!nuvem.querySelector(".cp-av svg") && /Teste de pensamento/.test(nuvem.textContent);
      o.pensaSemBoca = !nuvem.querySelector(".av-boca.falando");
      // 2.0.9.5 (JF: "pensando não é dormindo, ele só está distraído"; "pensamento é 💭"): sem Sonolento, nuvem com moldura
      o.pensaDistraidoNaoDormindo = !CAOS_PENSA_FORMAS.includes("sonolento") && CAOS_PENSA_FORMAS.includes("distraido") && /<path/.test(decodeURIComponent(nuvem.querySelector(".cp-nuvem").style.getPropertyValue("--nuvem-img")));
      caosAvatarAtualizar();
      o.pensaEscondeOCanto = document.getElementById("caosAvatarMesa").hidden === true;
      // pulou: ele pede desculpa (sem raiva); no 3º pulo da partida para
      const raiva0 = (caosConsole && caosConsole.g && caosConsole.g.raiva) || 0;
      caosPensa.pulos = 0;
      caosPensa.parou = false;
      nuvem.querySelector(".cp-pula").click();
      await espera(700);
      const fala1 = (activeToastState && activeToastState.msg) || "";
      o.pulouPedeDesculpa = !document.getElementById("caosPensa") && CAOS_PENSA_DESCULPA.some((d) => fala1.indexOf(d) !== -1);
      closeActiveToast();
      caosPensarAlto("Segundo.");
      document.querySelector("#caosPensa .cp-pula").click();
      await espera(500);
      closeActiveToast();
      caosPensarAlto("Terceiro.");
      document.querySelector("#caosPensa .cp-pula").click();
      await espera(700);
      const fala3 = (activeToastState && activeToastState.msg) || "";
      o.terceiroPuloPara = caosPensa.parou === true && CAOS_PENSA_PARO.some((d) => fala3.indexOf(d) !== -1);
      o.pensaNaoIrrita = ((caosConsole && caosConsole.g && caosConsole.g.raiva) || 0) <= raiva0;
      closeActiveToast();
      // limite do arrasto: nunca acima da barra de notificações nem abaixo da linha do aparelho
      const cx = caosAvatarLugarCaixa(el);
      o.arrastoComLimite = cx.yMin >= 56 && cx.yMax + cx.h <= window.innerHeight - 24;
      // 2.0.9.6 (pedido do JF): roupa de temporada em todas as formas; Diabinho de gorro no Natal; nada nas datas temáticas
      const V = CaosAvatar.vesteDaTemporada, F = CaosAvatar.FORMAS;
      const comTemporada = (t, fn) => { CaosAvatar.configurarAvatar({ temporada: () => t }); try { return fn(); } finally { CaosAvatar.configurarAvatar({ temporada: () => null }); } };
      o.vesteTodasAsFormas = Object.keys(CaosAvatar.VESTE_TEMPORADA).every((t) => comTemporada(t, () => Object.keys(F).filter((n) => F[n].grupo !== "temporada").every((n) => V(n, F[n]).length > 0)));
      o.diabinhoDeGorro = comTemporada("natal", () => V("tentado", F.tentado).includes("gorroNoel"));
      // 2.0.9.9.3 (print do JF): com o gorro, o chifre fica escondido (não aparece no vão da ponta do gorro)
      { const dx = document.createElement("div"); document.body.appendChild(dx);
        comTemporada("natal", () => CaosAvatar.criarAvatar(dx, { tamanho: "pequeno", forma: "tentado" }));
        const ch = dx.querySelector('.acc[data-acc="chifres"]');
        o.diabinhoDeGorro = o.diabinhoDeGorro && !!ch && getComputedStyle(ch).opacity === "0"; dx.remove(); }
      o.semFirulaNasDatas = comTemporada("maes", () => V("calmo", F.calmo).length === 0) && comTemporada(null, () => V("calmo", F.calmo).length === 0);
      // não briga com o que a forma já tem: chapéu não vai em cima de chapéu
      o.vesteNaoBriga = comTemporada("natal", () => Object.keys(F).every((n) => { const v = V(n, F[n]); return !(v.includes("gorroNoel") && F[n].acc.some((a) => ["cartola", "chapeuDetetive", "coroa", "chapeu", "chapeuPalha", "chapeuBruxa"].includes(a))); }));
      // 2.0.9.7 (pedido do JF): duende e rena no Natal; orelha de duende nunca em cima de objeto segurado do lado
      const natalDe = () => Object.keys(F).filter((n) => F[n].grupo !== "temporada").map((n) => [n, V(n, F[n])]);
      o.duendeNoNatal = comTemporada("natal", () => natalDe().some(([, v]) => v.includes("tGorroDuende")));
      o.renaNoNatal = comTemporada("natal", () => natalDe().some(([, v]) => v.includes("tGorroRena")) && natalDe().some(([, v]) => v.includes("tChifreRena")));
      o.orelhaSemObjeto = comTemporada("natal", () => !V("bronca", F.bronca).includes("tOrelhaDuende") && !V("varJuiz", F.varJuiz).includes("tOrelhaDuende") && natalDe().some(([, v]) => v.includes("tOrelhaDuende")) && natalDe().every(([n, v]) => !v.includes("tOrelhaDuende") || !F[n].acc.some((x) => ["cartao", "telaVar", "fone", "asas", "cartaoVermelho", "microfone"].includes(x))));
      // 2.0.9.8 (JF: orelha na frente do cartão; dobra do gorro feia): a orelha é o 1º acessório (fica atrás de tudo) e os gorros não têm a linha da dobra
      { const sv = document.createElement("div"); document.body.appendChild(sv); CaosAvatar.criarAvatar(sv, { tamanho: "pequeno", forma: "calmo" });
        const primeira = sv.querySelector(".acc"); const semDobra = !sv.querySelector('.acc[data-acc="gorroNoel"] path[stroke="#991b1b"], .acc[data-acc="tGorroDuende"] path[stroke="#166534"]');
        o.orelhaSemObjeto = o.orelhaSemObjeto && comTemporada("natal", () => natalDe().every(([, v]) => !v.includes("tGorroDuende") || v.includes("tOrelhaDuende"))) && primeira && primeira.dataset.acc === "tOrelhaDuende" && semDobra; sv.remove(); }
      o.renaSemChifre = comTemporada("natal", () => natalDe().every(([n, v]) => !(v.includes("tGorroRena") || v.includes("tChifreRena")) || !F[n].acc.includes("chifres")));
      o.chapeuNovoNaoBriga = comTemporada("natal", () => natalDe().every(([n, v]) => !(v.includes("tGorroDuende") || v.includes("tGorroRena")) || !F[n].acc.some((x) => ["cartola", "chapeuDetetive", "coroa", "chapeu", "chapeuPalha", "chapeuBruxa", "touca", "bone", "capacete"].includes(x))));
      // 2.0.9.9.2 (pedido do JF): caras extras do Wally (4 por emoção + a da forma = 5), até 2 por fala no balão
      { const emos = Object.keys(CAOS_ROSTOS_DA_EMO);
        o.carasTodas = emos.length === 25 && emos.every((e) => CAOS_CARAS_EXTRAS[e] && caosCarasDaEmo(e).length === 4);
        const cx3 = document.createElement("div"); document.body.appendChild(cx3);
        CaosAvatar.criarAvatar(cx3, { tamanho: "pequeno", forma: "calmo" });
        const antes = cx3.querySelector(".av-boca").getAttribute("d") + cx3.querySelector(".av-olhoE").getAttribute("d");
        o.caraMuda = caosAplicarCara(cx3, "calmo", 2) && cx3.dataset.cara === "2" && antes !== cx3.querySelector(".av-boca").getAttribute("d") + cx3.querySelector(".av-olhoE").getAttribute("d");
        // a cara extra é só olho, sobrancelha e boca: a forma (corpo e acessórios) continua
        o.caraMantemForma = cx3.dataset.forma === "calmo" && !!cx3.querySelector(".acc.on");
        // no balão: fala nova zera a conta; no máximo 2 caras extras por fala; nunca repete a que está
        const fake = { _avBox: cx3, _avEmo: "calmo", _av: null, _avExtras: 0 };
        for (let i = 0; i < 20; i++) if (fake._avExtras < 2) caosBalaoCaraExtra(fake);
        o.caraNoMaximo2 = fake._avExtras === 2;
        o.caraSemRepetir = [0, 1, 2, 3, 4].every((at) => Array.from({ length: 40 }, () => caosBalaoCaraEscolher(at)).every((v) => v >= 1 && v <= 4 && v !== at));
        cx3.remove(); }
      // na tela: o avatar veste a roupa de verdade (o grupo acende)
      const cx2 = document.createElement("div");
      document.body.appendChild(cx2);
      const avT = comTemporada("halloween", () => CaosAvatar.criarAvatar(cx2, { tamanho: "pequeno", forma: "calmo" }));
      o.vesteAcende = !!cx2.dataset.veste && cx2.dataset.veste.split(" ").every((a) => cx2.querySelector(`.acc.on[data-acc="${a}"]`));
      // 2.0.9.9.1 (regra do JF, celular fraco): acessório escondido parado, peça neon sem filtro próprio, brilho só no svg
      { const esc = cx2.querySelector(".acc:not(.on)"), neon = cx2.querySelector(".neon"), sv = cx2.querySelector("svg");
        o.vesteAcende = o.vesteAcende && !!esc && getComputedStyle(esc).animationPlayState.split(",").every((x) => x.trim() === "paused") &&
          (!neon || getComputedStyle(neon).filter === "none") && /drop-shadow/.test(getComputedStyle(sv).filter); }
      avT.destruir();
      cx2.remove();
      // o calmo não é mais o Papai Noel o tempo todo (só 1 minuto a cada 3)
      const tfOrig = window.temporadaForma;
      window.temporadaForma = () => "noel";
      const nowOrig = Date.now;
      const vistos = new Set();
      for (let m = 0; m < 6; m++) { Date.now = () => m * 60000 + 1000; vistos.add(caosAvatarNatal("anjinho")); }
      Date.now = nowOrig;
      window.temporadaForma = tfOrig;
      o.calmoNemSempreNoel = vistos.has("anjinho") && vistos.has("noel");
      // Papai Noel novo: gorro, barba que passa do queixo (y > 285, o fim da caixa) e bigode próprio
      o.noelNovo = F.noel.acc.includes("bigodeNoel") && !F.noel.acc.includes("bigodao") && (() => { const d = document.createElement("div"); document.body.appendChild(d); CaosAvatar.criarAvatar(d, { tamanho: "pequeno", forma: "noel" }); const bb = d.querySelector('[data-acc="barbaNoel"] path').getBBox(); d.remove(); return bb.y + bb.height > 320; })();
      // Ho, ho, ho! (só no Natal, com medida, nunca na fala particular)
      const taOrig = window.temporadaAtual;
      window.temporadaAtual = () => ({ id: "natal" });
      const rOrig = Math.random;
      Math.random = () => 0.01;
      temporadaTemperoConta = 99;
      const t1 = temporadaTempero("[C.A.O.S.] Boa jogada, mesa.");
      const t2 = temporadaTempero("[C.A.O.S.] Outra fala logo depois.");
      window.temporadaAtual = () => ({ id: "maes" });
      temporadaTemperoConta = 99;
      const t3 = temporadaTempero("[C.A.O.S.] Fala no Dia das Mães.");
      Math.random = rOrig;
      window.temporadaAtual = taOrig;
      o.hoHoHo = t1 !== "[C.A.O.S.] Boa jogada, mesa." && /Ho, ho|Jingle|panetone|trenó|rena|Natal|Grinch|pisca|presente|lista|peru|amigo secreto|meia|Papai Noel/i.test(t1) && t2 === "[C.A.O.S.] Outra fala logo depois." && t3 === "[C.A.O.S.] Fala no Dia das Mães.";
      o.hoHoHoEm0ou5 = TEMPORADA_HOHOHO.length % 5 === 0 && TEMPORADA_TROCADILHOS_NATAL.length % 5 === 0;
      // o varal de luzinhas é o teto: fixo, por cima da partida, sem pegar toque
      // 2.0.9.9.4: força o Natal também no temporadaAplicar (ele lê a data; em 1º de janeiro já é Ano Novo e o teste caía)
      document.documentElement.dataset.temporada = "natal";
      const taNatal = window.temporadaAtual;
      window.temporadaAtual = () => TEMPORADAS.find((x) => x.id === "natal") || { id: "natal" };
      temporadaAplicar();
      window.temporadaAtual = taNatal;
      const teto = document.getElementById("temporadaTeto");
      const cs = teto && getComputedStyle(teto);
      o.varalNoTeto = !!cs && cs.position === "fixed" && +cs.zIndex > 1000 && cs.pointerEvents === "none" && !!teto.querySelector(".tmp-luzes");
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
    ["O rosto troca sem pressa (2,4 a 3,8 s, sorteado)", r.rostoSemPressa],
    ["Os rostos de cada emoção existem (3 formas cada)", r.rostosExistem],
    ["Fechou o balão: o avatar do canto volta", r.cantoVoltaDepois],
    ["Cutucou falando: ele reclama (2.0.9)", r.cutucada1Reclama],
    ["Cutucou: a etiqueta muda pro humor da bronca", r.cutucadaMudaEtiqueta],
    ["Depois da bronca, ele volta pra fala", r.cutucadaVoltaPraFala],
    ["4º toque: ele esquece e fica furioso", r.quartoToqueEsquece],
    ["Lembra e termina a fala", r.lembraETerminaAFala],
    ["Falas da cutucada: 5 em cada", r.cutucadaFalasEm5],
    ["Toque no alegre: desconfia no 2º, irrita no 4º", r.toqueEscadaAlegre],
    ["Toque no tédio: estressa no 3º", r.toqueTedioEstressa],
    ["Escada do toque: 5 falas em cada degrau", r.escadaFalasEm5],
    ["Cor do azul pro vermelho passa pelo roxo", r.corPassaPeloRoxo],
    ["Cor chega na cor final", r.corChegaNoVermelho],
    ["Uma tabela só liga cérebro, emoção e avatar", r.tabelaUnica],
    ["Quem cutuca demais fica marcado (e o ressentimento sobe)", r.marcaQuemCutuca],
    ["Falas do caderninho: 5 em cada", r.bancosDoCaderninho],
    ["No Júnior ele reclama mas não marca ninguém", r.juniorNaoMarca],
    ...Object.entries(r.formas).map(([e, v]) => [`Humor ${e}: forma combinada`, v]),
    ["Raiva forte: capeta bravo", r.furia],
    ["Cadastro: o avatar do canto não aparece (2.0.9.3)", r.cadastroSemCanto],
    ["Partida rolando: o avatar do canto aparece", r.partidaComCanto],
    ["Balão com avatar esconde o [C.A.O.S.] (texto segue inteiro)", r.prefixoSomeComAvatar],
    ["Balão sem avatar mostra o [C.A.O.S.]", r.prefixoVoltaSemAvatar],
    ["Troca de emoji vira fala do C.A.O.S.", r.memoriaViraFalaDoCaos],
    ["Cachecol de tecido: só a ponta balança (2.0.9.4)", r.cachecolDeTecido],
    ["Lupa: o olho embaixo aumenta, o outro aperta", r.lupaAumentaOOlho],
    ["Lupa troca de olho e os olhos trocam junto", r.lupaTrocaOOlho],
    ["Vendado: venda de pano, larga, cai com desnível e volta", r.vendaEspiaEPisca],
    ["Tecido é tecido, sólido é sólido (chapéu assenta)", r.tecidoESolido],
    ["Avatar do canto maior (2.0.9.5)", r.cantoMaior],
    ["Arrasta e o lugar fica salvo no aparelho", r.arrastaESalva],
    ["Soltar do arrasto não conta como toque", r.arrastoNaoFala],
    ["Lugar em cima de botão: ele escorrega pra fora", r.saiDeCimaDoBotao],
    ["Cor do balão = cor do avatar que fala", r.balaoNaCorDoAvatar],
    ["Treinador sem a chama da Carteira", r.treinadorSemChama],
    ["Avatar do balão varia de lado (esquerda, direita, cima)", r.balaoMudaDeLado],
    ["A mesma fala não troca de lado", r.mesmaFalaMesmoLado],
    ["Sorteio espera a tela de carregamento", r.sorteioEsperaCarregamento],
    ["Sorteio roda quando a tela sai", r.sorteioDepoisDoCarregamento],
    ["Sem tela de carregamento, roda na hora", r.semCarregamentoRodaNaHora],
    ["Varal de luzinhas fixo no teto, sem pegar toque", r.varalNoTeto],
    ["Balão de grito espetado (raiva, festa)", r.balaoGrito],
    ["Sussurro só na fala particular (calmo e vergonha falam normal)", r.balaoSussurro],
    ["Temporada: todas as formas vestem a roupa (7 festas)", r.vesteTodasAsFormas],
    ["Natal: o Diabinho fica de gorro de Papai Noel (chifre escondido embaixo)", r.diabinhoDeGorro],
    ["Datas temáticas e dia comum: sem firula", r.semFirulaNasDatas],
    ["Roupa da temporada não vai em cima de chapéu", r.vesteNaoBriga],
    ["A roupa aparece de verdade no avatar; avatar leve (acessório escondido parado, brilho num filtro só)", r.vesteAcende],
    ["Calmo nem sempre é o Papai Noel", r.calmoNemSempreNoel],
    ["Caras extras: as 25 emoções têm 4 caras a mais", r.carasTodas],
    ["Cara extra troca olho e boca", r.caraMuda],
    ["Cara extra mantém a forma (corpo e acessório)", r.caraMantemForma],
    ["Balão: no máximo 2 caras extras por fala", r.caraNoMaximo2],
    ["Cara extra nunca repete a que está", r.caraSemRepetir],
    ["Natal: gorro de duende aparece", r.duendeNoNatal],
    ["Natal: touca e tiara de rena aparecem", r.renaNoNatal],
    ["Duende sempre com orelha, nunca com objeto do lado (Bronca, VAR); orelha atrás; gorros sem dobra", r.orelhaSemObjeto],
    ["Rena nunca por cima de chifre", r.renaSemChifre],
    ["Gorro de duende e touca de rena não vão em cima de chapéu", r.chapeuNovoNaoBriga],
    ["Papai Noel novo (barba abaixo do queixo, bigode próprio)", r.noelNovo],
    ["Natal: ho, ho, ho com medida (não em seguida, não fora do Natal)", r.hoHoHo],
    ["Ho, ho, ho e trocadilhos: 0 ou 5", r.hoHoHoEm0ou5],
    ["Outras emoções: balão de sempre", r.balaoNormal],
    ["Balão oval (pensando, surpresa…)", r.balaoOval],
    ["Balão pílula (o de sempre)", r.balaoPilula],
    ["Balão: avatar 104 px, botões de 44 px e texto dentro, nos 3 lados", r.balaoTamanhosPadrao],
    ["Pensamentos e desculpas: 0 ou 5", r.pensamentosEm0ou5],
    ["Pensar alto: nuvem com o avatar", r.pensaAparece],
    ["Pensar alto: sem voz, boca parada", r.pensaSemBoca],
    ["Pensar alto: distraído (não sonolento), nuvem 💭", r.pensaDistraidoNaoDormindo],
    ["Pensar alto: o avatar do canto some", r.pensaEscondeOCanto],
    ["Pulou o pensamento: ele pede desculpa", r.pulouPedeDesculpa],
    ["3º pulo: ele avisa e para de pensar alto", r.terceiroPuloPara],
    ["Pular o pensamento não deixa ele bravo", r.pensaNaoIrrita],
    ["Arrasto com limite (topo e fundo da tela)", r.arrastoComLimite],
    ["Desligar a opção some com ele na hora", r.desliga],
  ];
  linhas.forEach(([n, v]) => console.log(`${v ? "ok    " : "FALHOU"}  ${n}`));
  if (r.diagBalao) console.log("DIAG balão: " + r.diagBalao);
  if (r.diagTamanho) console.log("DIAG tamanho: " + r.diagTamanho);
  if (erros.length) console.log("Erros na página: " + erros.slice(0, 3).join(" | "));
  const tudo = linhas.every((x) => x[1]) && !erros.length;
  if (!tudo) console.log("Error: teste do avatar falhou");
  console.log(tudo ? "AVATAR OK" : "AVATAR FALHOU");
  process.exit(tudo ? 0 : 1);
})();
