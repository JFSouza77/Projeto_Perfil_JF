/* ----------------------------------------------------------------------
 * 5b. ACESSIBILIDADE (1.7.6): configuração do aparelho, pra todos os modos.
 * Antes ela existia só no Old School Acessibilidade. Agora fica no menu ⋮ (e na Pausa):
 * letra maior (2 níveis), mais tempo pra escolher/responder, ler as dicas em voz alta,
 * volume da voz e dos sons, alto contraste e menos movimento.
 * 1.7.9.5 (correção do JF): "Menos movimento" é acessibilidade e NÃO é o Modo Batata.
 *  · Menos movimento (acessCfg.calmo, classe acess-calmo no <html>): pra quem tem vertigem ou vista
 *    cansada. Tira só o que mexe: tremer, pular, flutuar, girar a carta, deslizar, peão andando,
 *    confete caindo. Cores, neon, brilho e luzes continuam. Também vale quando o aparelho pede
 *    "reduzir movimento" (prefers-reduced-motion). Pergunte com movimentoReduzido().
 *  · Modo Batata (menu ⋮, body.batata-mode): otimização pra celular fraco. Desliga tudo que pesa:
 *    neon, brilho, sombras, degradês animados, efeitos e também o movimento.
 * O Old School Acessibilidade continua: ele liga letra grande e mais tempo naquela partida.
 * ---------------------------------------------------------------------- */
const ACESS_KEY = "perfil5_acessibilidade";
// Segundos a mais por tipo de relógio quando "Mais tempo" está ligado.
const ACESS_TEMPO_EXTRA = { pick: 15, response: 30, special: 10, turn: 5 };
const ACESS_PADRAO = { letra: 0, tempo: false, lerDicas: false, volVoz: 1, volSom: 1, contraste: false, calmo: false, temporadas: true, avatar: true, curiosidades: 2 }; // 2.0 (JF, 30/11/2026): avatar ligado pra todo mundo
let acessCfg = { ...ACESS_PADRAO };
function acessCarregar() {
  try {
    const o = JSON.parse(JFStore.getItem(ACESS_KEY) || "{}");
    // 1.7.7 (revisão GPT): só as chaves conhecidas, cada uma no tipo certo. "false" em texto,
    // número no lugar de booleano ou lixo de versão velha voltam pro padrão.
    const ok = o && typeof o === "object" && !Array.isArray(o) ? o : {};
    acessCfg = { ...ACESS_PADRAO };
    Object.keys(ACESS_PADRAO).forEach((k) => {
      if (k in ok) acessCfg[k] = ok[k];
    });
    ["tempo", "lerDicas", "contraste", "calmo", "avatar"].forEach((k) => {
      acessCfg[k] = acessCfg[k] === true;
    });
    acessCfg.temporadas = acessCfg.temporadas !== false; // temporadas: ligadas, a não ser que desligue
    // 2.0 (pedido do JF, 30/11/2026: "avatar na mesa ligado pra todo mundo, com a função de desligar"): quem tinha o
    // "desligado" salvo de antes (era o padrão) passa a ver o avatar; só vale o desligado escolhido a partir da 2.0.
    acessCfg.avatar = ok.avatarV2 === true ? ok.avatar === true : true;
    acessCfg.letra = [0, 1, 2].includes(acessCfg.letra) ? acessCfg.letra : 0;
    acessCfg.curiosidades = [0, 1, 2].includes(acessCfg.curiosidades) ? acessCfg.curiosidades : 2; // 2.0.6
    ["volVoz", "volSom"].forEach((k) => {
      const v = Number(acessCfg[k]);
      acessCfg[k] = Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1;
    });
  } catch (e) {
    acessCfg = { ...ACESS_PADRAO };
  }
}
function acessSalvar() {
  try {
    JFStore.setItem(ACESS_KEY, JSON.stringify({ ...acessCfg, avatarV2: true }));
  } catch (e) {}
}
// Segundos a mais no relógio (o Old School Acessibilidade já vem com mais tempo de resposta).
function acessTempoExtra(kind) {
  if (typeof oldSchoolAcess !== "undefined" && oldSchoolAcess)
    return { pick: 15, response: 0, special: 10, turn: 0 }[kind] || 0;
  return acessCfg.tempo ? ACESS_TEMPO_EXTRA[kind] || 0 : 0;
}
function acessVolVoz() {
  return acessCfg.volVoz;
}
function acessVolSom() {
  return acessCfg.volSom;
}
// Letra e contraste na página inteira (classes no <html>).
function aplicarAcessibilidade() {
  const h = document.documentElement;
  const os = typeof CURRENT_MODE !== "undefined" && CURRENT_MODE === "oldschool" && oldSchoolAcess;
  h.classList.toggle("os-acess", os);
  h.classList.toggle("acess-letra-1", acessCfg.letra === 1);
  h.classList.toggle("acess-letra-2", acessCfg.letra === 2);
  h.classList.toggle("acess-contraste", !!acessCfg.contraste);
  h.classList.toggle("acess-calmo", !!acessCfg.calmo);
  if (typeof temporadaAplicar === "function") temporadaAplicar();
  if (typeof caosAvatarAtualizar === "function") caosAvatarAtualizar(); // 1.9.6: liga ou some na hora
}
// Menos movimento: a opção do jogo ou o "reduzir movimento" do aparelho. O Batata também tira o
// movimento, mas por outro motivo (desempenho) e junto com o resto; quem quer saber do Batata
// pergunta visualFxAllowed().
function movimentoReduzido() {
  if (acessCfg.calmo) return true;
  try {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  } catch (e) {
    return false;
  }
}
function semMovimento() {
  return movimentoReduzido() || (typeof document !== "undefined" && document.body && document.body.classList.contains("batata-mode"));
}
// Lê a dica em voz alta quando ela abre (usa a voz do aparelho; entra na fila depois do C.A.O.S.).
function acessLerDica(num, item) {
  if (!acessCfg.lerDicas || !item || typeof CAOS_VOICE_OK === "undefined" || !CAOS_VOICE_OK) return;
  try {
    const especial = item.type === "special";
    const txt = (especial ? "Instrução especial. " : "Dica " + num + ". ") + String(item.text || "");
    // 2.0.9.4 (pedido do JF): a dica que cita o C.A.O.S. era soletrada; a voz lê "Caos"
    const u = new SpeechSynthesisUtterance(txt.replace(/C\.\s?A\.\s?O\.\s?S\.?/g, "Caos"));
    u.lang = "pt-BR";
    const v = typeof caosPickVoice === "function" ? caosPickVoice() : null;
    if (v) u.voice = v;
    u.rate = 1;
    u.volume = acessVolVoz();
    window.speechSynthesis.speak(u);
  } catch (e) {}
}
// Painel de acessibilidade (menu ⋮ da tela inicial e Pausa).
function acessPainelAbrir() {
  const antigo = document.getElementById("acessPainel");
  if (antigo) antigo.remove();
  const ov = document.createElement("div");
  ov.id = "acessPainel";
  ov.className = "caos-modal-ov acess-ov";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-label", "Acessibilidade");
  const box = document.createElement("div");
  box.className = "acess-box";
  ov.appendChild(box);
  let caosFala = null; // 2.0.9.2: a faixinha do C.A.O.S. falando com quem abriu (sobrevive ao redesenho)
  const pintar = () => {
    const sel = (on) => (on ? ' aria-pressed="true" class="acess-op on"' : ' aria-pressed="false" class="acess-op"');
    box.innerHTML = `<div class="acess-tit">♿ Acessibilidade</div>
      <div class="acess-sub">Vale pra este aparelho, em todos os modos.</div>
      <div class="acess-grupo"><div class="acess-rot">🔠 Tamanho da letra</div>
        <div class="acess-seg" role="group" aria-label="Tamanho da letra">
          <button type="button" data-letra="0"${sel(acessCfg.letra === 0)}>Normal</button>
          <button type="button" data-letra="1"${sel(acessCfg.letra === 1)}>Grande</button>
          <button type="button" data-letra="2"${sel(acessCfg.letra === 2)}>Enorme</button>
        </div></div>
      <button type="button" data-tog="tempo"${sel(acessCfg.tempo)}>⏳ Mais tempo <small>+15 s pra escolher a dica, +30 s pra responder</small></button>
      <button type="button" data-tog="lerDicas"${sel(acessCfg.lerDicas)}${CAOS_VOICE_OK ? "" : " disabled"}>🔊 Ler as dicas em voz alta <small>${CAOS_VOICE_OK ? "cada dica é lida quando abre" : "este aparelho não tem voz"}</small></button>
      <button type="button" data-tog="contraste"${sel(acessCfg.contraste)}>🌗 Alto contraste <small>texto mais forte, sem brilho neon</small></button>
      <button type="button" data-tog="calmo"${sel(acessCfg.calmo)}>🐢 Menos movimento <small>nada treme, pula, gira ou desliza. Cores, neon e brilho continuam</small></button>
      <button type="button" data-tog="temporadas"${sel(acessCfg.temporadas)}>🎄 Temporadas <small>o jogo entra no clima das datas (Natal, Halloween, Carnaval...). Desligado, fica sempre o visual normal</small></button>
      <button type="button" data-tog="avatar"${sel(acessCfg.avatar)}>🤖 Avatar do C.A.O.S. <small>ele aparece no canto da tela durante a partida e muda de forma com o humor (toque pra desligar)</small></button>
      <div class="acess-grupo"><div class="acess-rot">🧠 Curiosidades do C.A.O.S. <small>depois de algumas cartas, ele conta algo legal sobre a carta que acabou</small></div>
        <div class="acess-seg" role="group" aria-label="Curiosidades do C.A.O.S.">
          <button type="button" data-curios="2"${sel(acessCfg.curiosidades === 2)}>Normal</button>
          <button type="button" data-curios="1"${sel(acessCfg.curiosidades === 1)}>Poucas</button>
          <button type="button" data-curios="0"${sel(acessCfg.curiosidades === 0)}>Desligadas</button>
        </div></div>
      <div class="acess-grupo"><label class="acess-rot" for="acessVolVoz">🗣️ Volume da voz <b>${Math.round(acessCfg.volVoz * 100)}%</b></label>
        <input id="acessVolVoz" type="range" min="0" max="1" step="0.05" value="${acessCfg.volVoz}"></div>
      <div class="acess-grupo"><label class="acess-rot" for="acessVolSom">🎵 Volume dos sons <b>${Math.round(acessCfg.volSom * 100)}%</b></label>
        <input id="acessVolSom" type="range" min="0" max="1" step="0.05" value="${acessCfg.volSom}"></div>
      <div class="acess-nota">🥔 O Modo Batata (menu ⋮) é outra coisa: deixa o jogo leve pra dispositivo fraco e desliga neon, brilho e efeitos.</div>
      <div class="acess-nota">🌎 Idioma: Português (Brasil). Outros idiomas vêm numa próxima atualização.</div>
      <div class="acess-acoes"><button type="button" class="acess-fechar" id="acessFechar">Pronto</button></div>`;
    box.querySelectorAll("[data-letra]").forEach((b) =>
      b.addEventListener("click", () => {
        acessCfg.letra = +b.dataset.letra;
        acessSalvar();
        aplicarAcessibilidade();
        pintar();
      }),
    );
    // 2.0.6 (pedido do JF): normal, poucas (o dobro de cartas entre uma e outra) ou desligadas
    box.querySelectorAll("[data-curios]").forEach((b) =>
      b.addEventListener("click", () => {
        acessCfg.curiosidades = +b.dataset.curios;
        acessSalvar();
        pintar();
      }),
    );
    box.querySelectorAll("[data-tog]").forEach((b) =>
      b.addEventListener("click", () => {
        const k = b.dataset.tog;
        acessCfg[k] = !acessCfg[k];
        acessSalvar();
        aplicarAcessibilidade();
        if (k === "lerDicas" && acessCfg.lerDicas) acessLerDica(1, { type: "clue", text: "Assim as dicas vão ser lidas." });
        pintar();
      }),
    );
    [
      ["acessVolVoz", "volVoz"],
      ["acessVolSom", "volSom"],
    ].forEach(([id, k]) => {
      const inp = box.querySelector("#" + id);
      inp.addEventListener("input", () => {
        acessCfg[k] = +inp.value;
        inp.previousElementSibling.querySelector("b").textContent = Math.round(acessCfg[k] * 100) + "%";
      });
      inp.addEventListener("change", () => {
        acessSalvar();
        if (k === "volSom" && typeof playSfx === "function") playSfx("vitoriaCarta");
        if (k === "volVoz") acessLerDica(1, { type: "clue", text: "Volume da voz." });
      });
    });
    box.querySelector("#acessFechar").addEventListener("click", () => ov.remove());
  };
  ov.addEventListener("click", (e) => {
    if (e.target === ov) ov.remove();
  });
  pintar();
  document.body.appendChild(ov);
  // 2.0.9.2 (pedido do JF): ele fala com quem está mexendo nos ajustes, dentro da própria janela
  if (typeof caosReagirConfig === "function") {
    caosReagirConfig(box);
    caosFala = box.querySelector(".caos-janela-fala");
    if (caosFala) new MutationObserver(() => caosFala && !box.contains(caosFala) && box.prepend(caosFala)).observe(box, { childList: true });
  }
}

/* --- Toque duplo (1.7.7, revisão GPT/Google) ---
 * Depois de um veredito (Acertou, Errou, Pulou, Absurdo, Passar) ou de escolher um número, a
 * tela se redesenha na hora. O 2º toque de um toque duplo, ou um dedo que tremeu, caía no botão
 * que nasceu no mesmo lugar (Errou e logo em seguida um número da grade). Por 400 ms depois de
 * um desses toques, outro toque nesses mesmos botões é ignorado. Ninguém escolhe de propósito
 * tão rápido; quem toca duas vezes sem querer não perde a vez. */
const TOQUE_JOGO_SEL =
  "#correctBtn, #wrongBtn, #pularBtn, #absurdoBtn, #expressCorrectBtn, #expressNextBtn, .number-btn, [data-scorer], .palpite-hit, .palpite-miss";
const TOQUE_TRAVA_MS = 400;
let toqueJogoUltimo = 0;
document.addEventListener(
  "click",
  (e) => {
    const alvo = e.target && e.target.closest ? e.target.closest(TOQUE_JOGO_SEL) : null;
    if (!alvo) return;
    const agora = Date.now();
    if (agora - toqueJogoUltimo < TOQUE_TRAVA_MS) {
      e.stopImmediatePropagation();
      e.preventDefault();
      return;
    }
    toqueJogoUltimo = agora;
  },
  true,
);

/* --- Atalhos de teclado (1.7.10.5.7, sugestão aprovada pelo JF) ---
 * Pra quem joga com teclado (Mestre no computador ou na TV com teclado): Espaço vira a carta (ou segue a
 * especial), os números abrem a dica (dois dígitos: digite rápido, ex. 1 e 2 = dica 12), A = Acertou, E = Errou,
 * R = conferir a resposta. Só aperta o botão que já está na tela: nenhuma regra nova, nada no telão nem no convidado. */
let atalhoNum = "",
  atalhoNumTimer = null;
function atalhoTocar(el) {
  if (!el || el.disabled || el.offsetParent === null) return false;
  const antes = typeof acoesOrigemAtual !== "undefined" ? acoesOrigemAtual : null;
  try {
    if (typeof acoesOrigemAtual !== "undefined") acoesOrigemAtual = "toque";
    toqueJogoUltimo = 0;
    el.click();
  } finally {
    if (typeof acoesOrigemAtual !== "undefined") acoesOrigemAtual = antes;
  }
  return true;
}
function atalhoAbrirDica(n) {
  atalhoNum = "";
  clearTimeout(atalhoNumTimer);
  const b = document.querySelector(`#cardArea .number-btn[data-idx="${n - 1}"]:not(.aberta)`);
  if (b) atalhoTocar(b);
}
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const t = e.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  const jogo = document.getElementById("gameScreen");
  if (!jogo || jogo.style.display === "none" || document.getElementById("telao") || (typeof rede !== "undefined" && rede && rede.papel === "convidado")) return;
  if (document.querySelector(".jf-modal-bg, .caos-modal-ov, #tutorialOverlay") || document.getElementById("pauseScreen").style.display === "block") return;
  const k = e.key;
  // com um botão focado, Espaço e Enter já apertam ESSE botão (padrão do navegador): o atalho não entra junto
  if ((k === " " || k === "Enter") && t && t.closest && t.closest("button, a, [role='button'], summary")) return;
  if (k === " ") {
    const alvo = ["#rouletteDoneBtn", "#flipBtn", "#continueSpecialBtn", "#drawBtn"].map((s) => document.querySelector(s)).find((el) => el && el.offsetParent !== null && el.style.display !== "none");
    if (alvo && atalhoTocar(alvo)) e.preventDefault();
    return;
  }
  if (/^[0-9]$/.test(k)) {
    const total = currentCard && currentCard.clues ? currentCard.clues.length : 0;
    if (!total || cardState !== "revealed") return;
    atalhoNum += k;
    clearTimeout(atalhoNumTimer);
    const n = +atalhoNum;
    // espera o 2º dígito só se ele ainda pode formar um número de dica (ex.: "1" com 20 dicas pode virar 12)
    if (atalhoNum.length >= 2 || n * 10 > total) {
      if (n >= 1 && n <= total) atalhoAbrirDica(n);
      atalhoNum = "";
    } else atalhoNumTimer = setTimeout(() => (n >= 1 && n <= total ? atalhoAbrirDica(n) : (atalhoNum = "")), 650);
    e.preventDefault();
    return;
  }
  const mapa = { a: "#correctBtn", e: "#wrongBtn", r: "#conferirBtn" };
  const sel = mapa[k.toLowerCase()];
  if (sel && atalhoTocar(document.querySelector(sel))) e.preventDefault();
});
