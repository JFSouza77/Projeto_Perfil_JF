/* --- 1.9.8 · IA online do C.A.O.S. (pedido do JF, 29/11/2026: "ligar ele na IA online igual a Carteira") ---
   Duas coisas, pelo servidor da sala (servidor/ia.js; a chave fica só no Cloudflare):
   · ⚖️ Tirar teima: a resposta é "Albert Einstein" e a pessoa disse "Einstein". O Mestre não aceitou? O C.A.O.S.
     julga, de modo imparcial, e explica em uma frase. Ele só PROPÕE (1ª lei do núcleo: quem decide é a mesa): o
     Mestre toca em "Vale" ou "Não vale" e o jogo segue pelos botões de sempre (markCorrect / markWrong).
   · 💬 Falar com o C.A.O.S.: alguém da mesa manda uma mensagem e ele responde no balão (e na voz). Ele nunca recebe
     a resposta da carta nem nomes: o servidor manda {nome} e aqui vira o nick de quem falou.
   Sem internet, sem o servidor ou sem a chave configurada: os botões somem e o jogo fica como era. */
const iaOnline = { ok: null, quando: 0, ocupado: false };
function iaOnlineUrl(c) {
  try {
    return typeof redeServidorUrl === "function" ? redeServidorUrl(c) : null;
  } catch (e) {
    return null;
  }
}
// Mesmo jeito da voz nova: "ligada" vale 10 min; "desligada" é conferida de novo em 1 min
function iaOnlineConferir() {
  const url = iaOnlineUrl("/ia/estado");
  if (!url || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  if (iaOnline.ok !== null && Date.now() - iaOnline.quando < (iaOnline.ok ? 10 * 60e3 : 60e3)) return;
  iaOnline.quando = Date.now();
  fetch(url)
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      const antes = iaOnline.ok;
      iaOnline.ok = !!(j && j.ligada);
      // ligou agora: redesenha a carta pra os botões aparecerem
      if (iaOnline.ok && !antes && typeof render === "function" && currentCard && !gameEnded) {
        try {
          render();
        } catch (e) {}
      }
    })
    .catch(() => (iaOnline.ok = false));
}
function iaOnlinePronta() {
  iaOnlineConferir();
  return iaOnline.ok === true && !(typeof navigator !== "undefined" && navigator.onLine === false);
}
function iaOnlinePedir(rota, corpo) {
  const url = iaOnlineUrl(rota);
  if (!url) return Promise.reject(new Error("sem servidor"));
  const ctl = typeof AbortController === "function" ? new AbortController() : null;
  const tempo = setTimeout(() => ctl && ctl.abort(), 20000);
  return fetch(url, { method: "POST", body: JSON.stringify(corpo), signal: ctl ? ctl.signal : void 0 })
    .then((r) => {
      if (r.status === 503) iaOnline.ok = false;
      return r.json().then((j) => (r.ok ? j : Promise.reject(Object.assign(new Error((j && j.erro) || "ia"), { cod: j && j.erro }))));
    })
    .finally(() => clearTimeout(tempo));
}
// Tom da conversa: Júnior ou criança na mesa = leve (núcleo: com criança, nada de zoeira pesada)
function iaOnlineTom() {
  const crianca = typeof players !== "undefined" && Array.isArray(players) && players.some((p) => typeof jogadorMenor12 === "function" && jogadorMenor12(p));
  return CURRENT_MODE === "junior" || crianca ? "leve" : "normal";
}
function iaOnlineErroTexto(e) {
  const c = e && e.cod;
  if (c === "calma") return "Calma, mesa! Muita pergunta seguida. Espera um pouquinho e tenta de novo.";
  if (c === "teto") return "Meu crédito de pensar deste mês acabou. Hoje a mesa decide sozinha.";
  return "Não consegui falar com a minha central agora (internet ou servidor). A mesa decide desta vez.";
}

/* 2.0.6 (pedido do JF, 30/11/2026): 🧠 Curiosidades. O servidor devolve as que já guardou daquela carta (memória
   compartilhada por todas as mesas) e, se tiver menos de 10, pede uma nova à IA e guarda. Manda a resposta da carta
   (a carta já acabou) e as que este aparelho já conhece, pra IA não repetir. Volta uma lista de textos. */
function iaCuriosidade(carta, ja) {
  return iaOnlinePedir("/ia/curiosidade", {
    id: carta.id,
    cat: carta.category,
    resposta: carta.answer,
    tom: CURRENT_MODE === "junior" ? "crianca" : iaOnlineTom(),
    ja: (ja || []).slice(-10),
  }).then((j) => (j && Array.isArray(j.curiosidades) ? j.curiosidades : []));
}

/* ⚖️ Tirar teima: botão nos controles do Mestre (ao lado de Pulou e Absurdo) */
function iaTeimaBtnHtml() {
  if (!iaOnlinePronta() || !currentCard || !currentCard.answer) return "";
  return '<button type="button" class="btn-teima" id="teimaBtn" title="A mesa não concorda se a resposta vale? O C.A.O.S. julga (a mesa confirma)" aria-label="Tirar teima: o C.A.O.S. julga se a resposta vale">⚖️ Tirar teima</button>';
}
function iaTeimaAbrir(scorerIdx) {
  if (iaOnline.ocupado || !currentCard) return;
  const quem = players[scorerIdx];
  caosPromptModal(
    `⚖️ Tirar teima\nO que ${quem ? quem.name : "a pessoa"} respondeu, do jeitinho que falou?`,
    "",
    (palpite) => {
      palpite = String(palpite || "").trim();
      if (!palpite) return;
      iaTeimaJulgar(scorerIdx, palpite);
    },
  );
}
function iaTeimaJulgar(scorerIdx, palpite) {
  const carta = currentCard;
  if (!carta) return;
  iaOnline.ocupado = true;
  const { ov, box } = caosModalBase();
  ov.classList.add("ia-teima-ov");
  // 2.0.9.2 (pedido do JF, 01/12/2026: "chama o VAR!"): enquanto ele confere, é o VAR
  const varFala = typeof caosChamaVar === "function" ? caosChamaVar() : "📺 Chama o VAR!";
  box.append(caosModalMsg(varFala + "\nComparando a resposta com o que foi dito, sem puxar sardinha pra ninguém."));
  document.body.appendChild(ov);
  iaOnlinePedir("/ia/juiz", { resposta: carta.answer, palpite, categoria: carta.category })
    .then((v) => {
      ov.remove();
      if (currentCard !== carta) return; // a carta mudou enquanto ele pensava: o veredito não vale mais
      iaTeimaVeredito(scorerIdx, palpite, v);
    })
    .catch((e) => {
      ov.remove();
      caosAvisoModal("⚖️ " + iaOnlineErroTexto(e));
    })
    .finally(() => (iaOnline.ocupado = false));
}
function iaTeimaVeredito(scorerIdx, palpite, v) {
  const quem = players[scorerIdx];
  const nome = quem ? quem.name : "a pessoa";
  // 2.0.9.2: decidiu o VAR: vale = o Juiz da balança; não vale = cartão vermelho
  if (typeof caosAvatarMomento === "function") caosAvatarMomento(v && v.vale ? "juiz" : "vermelho", 4500, "veredito do VAR");
  const { ov, box } = caosModalBase();
  ov.classList.add("ia-teima-ov");
  box.style.borderColor = v.vale ? "#22c55e" : "#f87171";
  const tit = document.createElement("p");
  tit.style.cssText = "margin:0 0 6px;font-size:1.25rem;font-weight:700";
  tit.textContent = v.vale ? "⚖️ Vale!" : "⚖️ Não vale.";
  const sub = caosModalMsg(`"${palpite}" pra "${currentCard.answer}"\n\n${v.motivo || ""}\n\nO C.A.O.S. só propõe: o Mestre confirma.`);
  const row = caosModalRow();
  const fechar = () => ov.remove();
  row.append(
    caosModalBtn(`✓ Vale: ${nome} acertou`, "#16a34a", () => {
      fechar();
      markCorrect(scorerIdx);
    }),
    caosModalBtn("✕ Não vale", "#b91c1c", () => {
      fechar();
      markWrong();
    }),
    caosModalBtn("Deixar como está", "#444a66", fechar),
  );
  // 2.0 (forma nova do Perfil): quem dá o veredito é o C.A.O.S. de Juiz, com a balança "VALE / NÃO VALE"
  const juiz = document.createElement("div");
  juiz.className = "ia-teima-juiz";
  juiz.setAttribute("aria-hidden", "true");
  box.append(juiz, tit, sub, row);
  document.body.appendChild(ov);
  try {
    const a = CaosAvatar.criarAvatar(juiz, { tamanho: "medio", forma: "juiz" });
    if (a.falarPor) a.falarPor(sub.textContent); // 2.0.9.2: a boca acompanha o veredito inteiro
    else a.falando(true);
  } catch (e) {
    juiz.remove();
  }
  try {
    caosSpeak((v.vale ? "Vale. " : "Não vale. ") + (v.motivo || ""));
  } catch (e) {}
}

/* 💬 Falar com o C.A.O.S.: escolhe quem está falando, escreve, e ele responde no balão */
function iaConversaBtnHtml() {
  if (!iaOnlinePronta()) return "";
  return '<button type="button" class="discard-btn ia-conversa-btn" id="iaConversaBtn">💬 Falar com o C.A.O.S.</button>';
}
function iaConversaAbrir() {
  if (iaOnline.ocupado) return;
  const { ov, box } = caosModalBase();
  ov.classList.add("ia-conversa-ov");
  box.style.borderColor = "#a855f7";
  box.append(caosModalMsg("💬 Quem vai falar com o C.A.O.S.?"));
  const lista = document.createElement("div");
  lista.className = "ia-quem";
  let quem = null;
  (players || []).forEach((p, i) => {
    if (!p || !p.name) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ia-quem-btn";
    b.textContent = p.name;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      quem = i;
      lista.querySelectorAll(".ia-quem-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      inp.focus();
    });
    lista.appendChild(b);
  });
  const inp = document.createElement("input");
  inp.type = "text";
  inp.maxLength = 200;
  inp.placeholder = "Fala aí… (ele não sabe a resposta da carta)";
  inp.setAttribute("aria-label", "Mensagem pro C.A.O.S.");
  inp.className = "ia-conversa-inp";
  const row = caosModalRow();
  const enviar = () => {
    const msg = inp.value.trim();
    if (!msg) return inp.focus();
    ov.remove();
    iaConversaEnviar(quem, msg);
  };
  row.append(caosModalBtn("Cancelar", "#444a66", () => ov.remove()), caosModalBtn("Mandar", "#7c3aed", enviar));
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      enviar();
    }
  });
  box.append(lista, inp, row);
  document.body.appendChild(ov);
  setTimeout(() => inp.focus(), 50);
}
function iaConversaMomento() {
  if (!currentCard) return "entre uma carta e outra";
  const cat = (GEM_INFO[gemCategoryFor(currentCard.category)] || {}).name || "";
  const dicas = typeof revealedOrder !== "undefined" ? revealedOrder.length : 0;
  return `carta de ${cat || "categoria surpresa"}, ${dicas} dica${dicas === 1 ? "" : "s"} aberta${dicas === 1 ? "" : "s"}`;
}
function iaConversaEnviar(quemIdx, msg) {
  iaOnline.ocupado = true;
  let emocao = "";
  try {
    emocao = caosEmocaoGlobal();
  } catch (e) {}
  const p = quemIdx !== null && players[quemIdx] ? players[quemIdx] : null;
  iaOnlinePedir("/ia/conversa", {
    mensagem: msg,
    tom: iaOnlineTom(),
    emocao,
    modo: (typeof MODE_LABELS !== "undefined" && MODE_LABELS[CURRENT_MODE]) || CURRENT_MODE,
    momento: iaConversaMomento(),
  })
    .then((r) => {
      // ele escreve {nome}; sem saber quem falou, a frase fica sem o nome (e sem vírgula sobrando)
      let t = String(r.texto || "").trim();
      t = p ? t.split("{nome}").join(p.name) : t.replace(/,?\s*\{nome\}\s*,?/g, " ").replace(/\s+([?!.,])/g, "$1").trim();
      if (!t) return;
      if (p && typeof caosFalarPara === "function") caosFalarPara(p.id || p.name, t);
      else showToastMessage(t);
    })
    .catch((e) => showToastMessage(iaOnlineErroTexto(e)))
    .finally(() => (iaOnline.ocupado = false));
}
