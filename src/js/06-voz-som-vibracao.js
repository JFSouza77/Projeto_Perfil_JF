/* ======================================================================
 * 6. VOZ, SOM E VIBRAÇÃO
 * ====================================================================== */

function caosVoiceScore(v) {
  let sc = 0;
  if (/^pt[-_]BR/i.test(v.lang)) sc += 10;
  if (v.localService) sc += 5;
  if (/natural|neural|premium|enhanced|aprimorad|google|online/i.test(v.name || "")) sc += 4;
  if (CAOS_MALE_VOICE_RE.test(v.name || "")) sc += 6;
  else if (CAOS_FEMALE_VOICE_RE.test(v.name || "")) sc -= 8;
  return sc;
}
// Tom usado de fato: na voz automática, se o aparelho não tem voz masculina,
// o C.A.O.S. fala um pouco mais grave.
function caosTomEfetivo() {
  if (caosVoiceName) return caosVoicePitch;
  const v = caosPickVoice();
  return v && !CAOS_MALE_VOICE_RE.test(v.name || "") ? caosVoicePitch * 0.8 : caosVoicePitch;
}
// Dica de voz de cada aparelho (iPhone e Android liberam vozes de jeitos diferentes).
function caosVozDicaAparelho() {
  if (aparelhoIOS())
    return " No iPhone/iPad o Safari só libera para sites as vozes de fábrica: vozes baixadas (como Felipe ou as Aprimoradas) não aparecem aqui.";
  if (aparelhoAndroid())
    return " No Android, dá pra baixar outras vozes em Configurações › Sistema › Idiomas › Saída de texto para fala (Google), em Português (Brasil).";
  return "";
}
function caosPtVoices() {
  try {
    return (window.speechSynthesis.getVoices() || [])
      .filter((v) => /^pt/i.test(v.lang))
      .sort((a, b) => caosVoiceScore(b) - caosVoiceScore(a));
  } catch (e) {
    return [];
  }
}
function caosPickVoice() {
  const list = caosPtVoices();
  if (caosVoiceName) {
    const chosen = list.find((v) => (v.voiceURI || v.name) === caosVoiceName);
    if (chosen) return chosen;
  }
  return list.find((v) => v.localService) || list[0] || null;
}
// 2.0.9.2 (regra do JF, 01/12/2026: "se o C.A.O.S. começou a falar, a boca começa a mexer; parou de falar ou foi
// respirar, a boca para junto. Tudo milimetricamente sincronizado"): a voz avisa os avatares de cada passo da fala
// (evento "caos-voz" na janela): "pedido" (a fala vai sair), "inicio" (o som de um pedaço começou), "pausa" (o pedaço
// acabou: é a respiração entre as frases), "nivel" (o volume do som agora, de 0 a 1, na voz natural) e "fim".
// Quem escuta e mexe a boca é o avatar (17-avatar.js).
function caosVozSinal(fase, extra) {
  try {
    window.dispatchEvent(new CustomEvent("caos-voz", { detail: Object.assign({ fase, t: Date.now() }, extra || {}) }));
  } catch (e) {}
}
function caosVoiceCancel() {
  caosVozSinal("fim");
  try {
    if (typeof vozNuvemParar === "function") vozNuvemParar();
    if (CAOS_VOICE_OK) window.speechSynthesis.cancel();
  } catch (e) {}
}
function caosSpeakSample(txt) {
  if (vozNuvemUsa()) return caosFalarNuvem([txt], [[Math.min(2, caosVelVoz()), 1]], null, null, -1);
  try {
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = "pt-BR";
    const v = caosPickVoice();
    if (v) u.voice = v;
    u.rate = Math.min(2, caosVelVoz());
    u.volume = acessVolVoz();
    u.pitch = Math.max(0.4, Math.min(2, caosTomEfetivo()));
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch (e) {}
}
// Voz: número antes de palavra feminina vira palavra no feminino ("2 casas" → "duas casas"),
// senão a voz lê "dois casas".
const CAOS_FEM_RE =
  /(^|[^\d.,:/])(\d{1,3})(\s+(?:casas?|dicas?|vez|vezes|fichas?|joias?|cartas?|partidas?|rodadas?|horas?|pessoas?|perguntas?|respostas?|chances?|jogadas?|categorias?|equipes?|letras?|palavras?|semanas?|emoções|emoção|instruções|instrução|rodadinhas?)(?![\p{L}]))/giu;
function caosNumFem(n) {
  const U = ["", "uma", "duas", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"],
    D10 = ["dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"],
    DZ = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"],
    C = ["", "cento", "duzentas", "trezentas", "quatrocentas", "quinhentas", "seiscentas", "setecentas", "oitocentas", "novecentas"];
  if (n === 0) return "zero";
  if (n === 100) return "cem";
  const h = Math.floor(n / 100),
    r = n % 100,
    p = [];
  if (h) p.push(C[h]);
  if (r) p.push(r < 10 ? U[r] : r < 20 ? D10[r - 10] : DZ[Math.floor(r / 10)] + (r % 10 ? " e " + U[r % 10] : ""));
  return p.join(" e ");
}
// 1.7.10.3.1: com pausa = true, o "…" vira a marca ⏸ (a voz nova faz uma pausa de verdade, do tamanho da emoção)
function caosSpeechText(msg, pausa) {
  return String(msg || "")
    .replace(CAOS_FEM_RE, (m, a, n, b) => a + caosNumFem(+n) + b)
    .replace(/⟦[^⟧]*⟧/g, "")
    .replace(/\[C\.A\.O\.S\.\]/g, "")
    .replace(/C\.\s?A\.\s?O\.\s?S\.?/g, "Caos") // 2.0.9.4 (JF): sem o ponto final ou com espaço também vira "Caos"
    .replace(/\b[Oo]\(A\)\s*/g, "")
    .replace(/\((a|as|o|os)\)/gi, "")
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u25C6]/gu, "")
    // 1.7.10.6 (relato do JF: "Jhennyfer" saía "Guenifer"): nome com "Jh" no começo é J em português, e risada
    // grudada no fim do nick ("Jhenykkk") não entra no nome
    .replace(/([a-zà-ú]{2,})k{3,}\b/gi, "$1")
    .replace(/\bJh(?=[aeiouyà-ú])/g, "J")
    .replace(/\bJH(?=[AEIOUYÀ-Ú])/g, "J")
    // 1.7.10.3.1 (feedback do JF: risada engasgada): em português o H é mudo, então "Hahaha" saía "aaa"
    .replace(/\b(?:k{3,}|(?:ha){2,}h?|(?:há){2,}|(?:rs){2,})\b/gi, "rá rá rá")
    .replace(/\b(?:he){2,}\b/gi, "rê rê")
    .replace(/\b(?:hi){2,}\b/gi, "ri ri")
    .replace(/\b(?:hu){2,}\b/gi, "ru ru")
    .replace(/\s*(?:\.{2,}|…)+\s*/g, pausa ? " ⏸ " : ", ")
    .replace(/\s+/g, " ")
    .replace(/,\s*([.!?,])/g, "$1")
    .replace(/^[,\s]+/, "")
    .replace(/,\s*$/, ".")
    .replace(/\s*⏸\s*([.!?,])/g, "$1")
    .replace(/^\s*⏸\s*/, "")
    .replace(/\s*⏸\s*$/, ".")
    .trim();
}
// 1.9.7 (pedido do JF, 27/11/2026; núcleo fala.porIdade): com alguém de 60+ na mesa, a voz fica ~8% mais calma
// (da base 1,2 cai pra uns 1,1), pra sair clara e sem pressa. A escolha do jogador nas opções continua valendo.
function caosVelVoz() {
  return caosVoiceSpeed * (typeof mesaTem60 === "function" && mesaTem60() ? 0.92 : 1);
}
function caosSemPausa(t) {
  return t.replace(/\s*⏸\s*/g, ", ");
}
// Humor da matriz → emoção da voz nova
const CAOS_VOZ_MATRIZ_EMO = { frustrado: "raiva", orgulhoso: "orgulho", entediado: "tedio", desafiante: "desafio" };
function caosSpeechIsForMaster(txt) {
  return CAOS_MASTER_RE.test(txt);
}
function caosSpeechChunks(txt) {
  const raw = (txt.match(/[^.!?…]+[.!?…]*/g) || [txt]).map((x) => x.trim()).filter(Boolean);
  const out = [];
  raw.forEach((c) => {
    if (out.length && out[out.length - 1].length < 14) out[out.length - 1] += " " + c;
    else out.push(c);
  });
  while (out.length > 5) {
    const last = out.pop();
    out[out.length - 1] += " " + last;
  }
  return out;
}
function caosSpeak(msg, humorForcado, onEnd, onPedaco, vir) {
  // C.A.O.S. 4.4.2: "__emo:<emoção>" = fala vinda do host, com a emoção dela (no dispositivo do convidado)
  const emoRede = typeof humorForcado === "string" && humorForcado.indexOf("__emo:") === 0 ? humorForcado.slice(6) : null;
  if (emoRede) humorForcado = "__normal";
  if (caosMudoCarta && humorForcado !== "__normal") return false;
  if (!caosVoiceOn || !CAOS_VOICE_OK || typeof msg !== "string" || msg.indexOf("[C.A.O.S.]") === -1) return false;
  const txtP = caosSpeechText(msg, true),
    txt = caosSemPausa(txtP);
  if (!txt) return false;
  // 1.9.1 (relato do JF): o guia da mesa cutuca o Mestre ("abre a dica e lê pra mesa") e precisa ser ouvido
  const doGuia =
    typeof caosLastPick !== "undefined" &&
    caosLastPick &&
    /^guia\./.test(String(caosLastPick.bank || "")) &&
    msg.indexOf(String(caosLastPick.text || "").replace(/^\[C\.A\.O\.S\.\]\s*/, "").slice(0, 30)) !== -1;
  if (caosSpeechIsForMaster(txt) && !humorForcado && !doGuia) {
    caosVoiceSilenced++;
    return false;
  }
  try {
    const st0 = CAOS_VOICE_STYLE[caosMood()] || CAOS_VOICE_STYLE.normal;
    const hm = (!humorForcado && typeof caosEmoFalaAtual !== "undefined" && CAOS_VOICE_EMO[caosEmoFalaAtual]) ||
      CAOS_VOICE_MATRIZ[humorForcado || caosHumorMatriz()] || [1, 1];
    const hmR = emoRede && CAOS_VOICE_EMO[emoRede];
    const st = hmR ? [1.05 * hmR[0], 1.05 * hmR[1]] : humorForcado === "__normal" ? [1.05, 1.05] : [st0[0] * hm[0], st0[1] * hm[1]];
    const voice = caosPickVoice();
    caosVoiceCancel();
    let partes = caosSpeechChunks(txtP),
      corteV = -1;
    if (vir && typeof onPedaco === "function") {
      const pos = !vir.depois ? -1 : txtP.indexOf(vir.depois) >= 0 ? txtP.indexOf(vir.depois) : txtP.indexOf(vir.depois.replace(/, /g, " ⏸ "));
      if (pos > 0) {
        const pa = caosSpeechChunks(txtP.slice(0, pos)),
          pb = caosSpeechChunks(txtP.slice(pos));
        if (pa.length && pb.length) {
          partes = pa.concat(pb);
          corteV = pa.length;
        }
      } else if (vir.corte > 0 && vir.corte < partes.length) corteV = vir.corte;
    }
    if (vir && corteV >= 0) vir.corteReal = corteV;
    const hmV = corteV >= 0 && vir && CAOS_VOICE_EMO[vir.para];
    const emo0 =
      hmR
        ? emoRede
        : humorForcado === "__normal"
        ? "calmo"
        : (!humorForcado && typeof caosEmoFalaAtual !== "undefined" && CAOS_VOICE_EMO[caosEmoFalaAtual] && caosEmoFalaAtual) ||
          CAOS_VOZ_MATRIZ_EMO[humorForcado || caosHumorMatriz()] ||
          "calmo";
    // jeito de cada pedaço: [velocidade, tom relativo] (o tom do aparelho vem depois, em caosFalarAparelho)
    const jeitos = partes.map((chunk, pi) => {
      const end = chunk.slice(-1);
      const stP = hmV && pi >= corteV ? [st0[0] * hmV[0], st0[1] * hmV[1]] : st;
      // sem sorteio aqui: a voz nova guarda cada fala pelo jeito exato (o sorteio fica só na voz do aparelho)
      const vel = Math.max(0.93 * caosVelVoz(), Math.min(2, stP[0] * caosVelVoz()));
      return [vel, stP[1] + (end === "?" ? 0.08 : end === "!" ? 0.05 : 0), hmV && pi >= corteV ? vir.para : emo0];
    });
    // 1.7.10.2: com internet, a voz nova (servidor → Azure); sem ela, ou se demorar, a voz do aparelho
    caosVozSinal("pedido"); // 2.0.9.2: o avatar que está mostrando esta fala passa a seguir a voz
    if (vozNuvemUsa()) caosFalarNuvem(partes, jeitos, onEnd, onPedaco, corteV);
    else caosFalarAparelho(partes.map(caosSemPausa), jeitos, onEnd, onPedaco, corteV, voice);
    caosVoiceSpoken++;
    return true;
  } catch (e) {
    return false;
  }
}
function caosFalarAparelho(partes, jeitos, onEnd, onPedaco, corteV, voice) {
  try {
    window.speechSynthesis.cancel();
  } catch (e) {}
  const tom = caosTomEfetivo();
  partes.forEach((chunk, pi) => {
    const u = new SpeechSynthesisUtterance(chunk);
    u.lang = "pt-BR";
    u.volume = acessVolVoz();
    if (voice === undefined) voice = caosPickVoice();
    if (voice) u.voice = voice;
    u.rate = Math.max(0.93 * caosVelVoz(), Math.min(2, jeitos[pi][0] + (Math.random() - 0.5) * 0.06));
    u.pitch = Math.max(Math.max(0.4, 0.88 * tom), Math.min(2, (jeitos[pi][1] + (Math.random() - 0.5) * 0.08) * tom));
    // 2.0.9.2: a voz do aparelho avisa o começo de cada palavra. A boca reabre na palavra e, se ela termina em vírgula
    // (ou ponto-e-vírgula, dois-pontos), fecha logo depois dela: é a respiração no meio da frase
    u.onboundary = (ev) => {
      if (ev.name && ev.name !== "word") return;
      const w = (String(chunk).slice(ev.charIndex || 0).match(/^\S+/) || [""])[0];
      const letras = w.replace(/[^\p{L}\p{N}]/gu, "").length;
      const dur = Math.max(120, (letras * 65) / (u.rate || 1)); // quanto a voz leva pra dizer a palavra
      caosVozSinal("palavra", Object.assign({ palavra: w, dur }, /[,;:]$/.test(w) ? { fecharEm: dur } : {}));
    };
    // 2.0.9.2: começou o som do pedaço = a boca abre; acabou = a boca fecha (a respiração entre as frases)
    u.onstart = () => {
      // o texto do pedaço e o tempo estimado (as palavras, abaixo, acertam o passo)
      caosVozSinal("inicio", { pedaco: pi, texto: chunk, dur: (String(chunk).replace(/[^\p{L}\p{N}]/gu, "").length * 65) / (u.rate || 1) + 400 });
      if (corteV >= 0 && typeof onPedaco === "function")
        try {
          onPedaco(pi, corteV);
        } catch (e) {}
    };
    if (pi === partes.length - 1) {
      let feito = false;
      const fim = () => {
        if (!feito) {
          feito = true;
          caosVozSinal("fim");
          if (typeof onEnd === "function") onEnd();
        }
      };
      u.onend = fim;
      u.onerror = fim;
    } else {
      u.onend = () => caosVozSinal("pausa", { pedaco: pi });
    }
    window.speechSynthesis.speak(u);
  });
}
/* --- 1.7.10.2 · Voz nova do C.A.O.S. (pedido do JF; escolha: Azure) ---
   Com a voz "automática" e internet, cada pedaço da fala vem do servidor da sala (POST /voz → MP3 de uma voz
   brasileira do Azure) e toca pelo mesmo áudio dos efeitos (WebAudio, já destravado no primeiro toque).
   Os pedaços são pedidos juntos e tocam em ordem; a mesma fala fica guardada no aparelho (e no servidor).
   Sem internet, servidor sem a voz configurada, teto do mês, ou o 1º pedaço demorando mais de 4 s: a fala
   sai pela voz do aparelho, como antes. Voz escolhida na lista (do aparelho) também usa o aparelho. */
const vozNuvem = { ok: null, quando: 0, token: 0, fonte: null, cache: new Map() };
function vozNuvemUrl(c) {
  try {
    return typeof redeServidorUrl === "function" ? redeServidorUrl(c) : null;
  } catch (e) {
    return null;
  }
}
function vozNuvemConferir() {
  const url = vozNuvemUrl("/voz/estado");
  if (!url || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  // 1.7.10.6 (relato do JF: no tablet às vezes saía a voz robótica antiga): uma falha passageira prendia o
  // dispositivo 10 min na voz do aparelho; agora "deu certo" vale 10 min e "falhou" é conferido de novo em 1 min
  if (vozNuvem.ok !== null && Date.now() - vozNuvem.quando < (vozNuvem.ok ? 10 * 60e3 : 60e3)) return;
  vozNuvem.quando = Date.now();
  fetch(url)
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (vozNuvem.ok = !!(j && j.ligada)))
    .catch(() => (vozNuvem.ok = false));
}
function vozNuvemUsa() {
  if (vozNuvem.ok !== true) vozNuvemConferir();
  // ainda sem resposta do servidor: tenta a voz nova mesmo assim (se falhar, cai na do aparelho na hora)
  if (caosVoiceName || vozNuvem.ok === false || !vozNuvemUrl("/voz")) return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
  try {
    return !!audioContexto();
  } catch (e) {
    return false;
  }
}
function vozNuvemParar() {
  vozNuvem.token++;
  try {
    if (vozNuvem.fonte) vozNuvem.fonte.stop();
  } catch (e) {}
  vozNuvem.fonte = null;
}
function vozNuvemPedaco(texto, vel, tom, emo) {
  const r = Math.round(vel * 20) / 20, p = Math.round(Math.max(0.5, Math.min(2, tom * caosVoicePitch)) * 20) / 20;
  const e = emo || "calmo";
  const chave = r + "|" + p + "|" + e + "|" + texto;
  if (vozNuvem.cache.has(chave)) return Promise.resolve(vozNuvem.cache.get(chave));
  const ctx = audioContexto();
  return fetch(vozNuvemUrl("/voz"), { method: "POST", body: JSON.stringify({ t: texto, r, p, e }) })
    .then((resp) => {
      if (resp.status === 503) vozNuvem.ok = false; // o servidor ainda não tem a voz configurada
      if (!resp.ok) throw new Error("voz " + resp.status);
      return resp.arrayBuffer();
    })
    .then((buf) => new Promise((ok, erro) => ctx.decodeAudioData(buf, ok, erro)))
    .then((audio) => {
      vozNuvem.cache.set(chave, audio);
      if (vozNuvem.cache.size > 150) vozNuvem.cache.delete(vozNuvem.cache.keys().next().value);
      return audio;
    });
}
// Até 300 letras (o servidor corta em 400) e só quando a fala inteira tem a mesma emoção.
function vozNuvemJuntar(partes, jeitos, corteV) {
  if (corteV >= 0 || partes.length < 2) return null;
  const texto = partes.join(" ");
  if (texto.length > 300 || jeitos.some((j) => j[2] !== jeitos[0][2] || j[0] !== jeitos[0][0])) return null;
  const fim = String(partes[0]).slice(-1);
  const tom = jeitos[0][1] - (fim === "?" ? 0.08 : fim === "!" ? 0.05 : 0);
  return { partes: [texto], jeitos: [[jeitos[0][0], tom, jeitos[0][2]]] };
}
// 2.0.9.2: medidor de volume da voz natural. A cada quadro da tela, mede o som que está saindo (RMS) e avisa o avatar;
// silêncio (fim de frase, respiração) fecha a boca na hora.
function vozNuvemMedidor(ctx) {
  if (!vozNuvem.medidor || vozNuvem.medidor.context !== ctx) {
    vozNuvem.medidor = ctx.createAnalyser();
    vozNuvem.medidor.fftSize = 512;
    vozNuvem.medidorBuf = new Uint8Array(vozNuvem.medidor.fftSize);
  }
  return vozNuvem.medidor;
}
function vozNuvemMedir(fonte) {
  const m = vozNuvem.medidor, buf = vozNuvem.medidorBuf;
  if (!m || typeof requestAnimationFrame !== "function") return;
  const passo = () => {
    if (vozNuvem.fonte !== fonte) return;
    m.getByteTimeDomainData(buf);
    let s = 0;
    for (let k = 0; k < buf.length; k++) {
      const v = (buf[k] - 128) / 128;
      s += v * v;
    }
    caosVozSinal("nivel", { n: Math.min(1, Math.sqrt(s / buf.length) * 5) });
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
function caosFalarNuvem(partes, jeitos, onEnd, onPedaco, corteV) {
  vozNuvemParar();
  try {
    window.speechSynthesis.cancel();
  } catch (e) {}
  // 1.9.4 (pedido do JF: voz mais natural): sem troca de emoção no meio, a fala vai inteira num pedido só. A voz
  // do Azure entoa as frases juntas (sem o "respiro" de MP3 entre os pedaços) e gasta menos pedidos. O tom extra
  // de pergunta e exclamação sai: a própria voz já entoa pela pontuação.
  const juntar = vozNuvemJuntar(partes, jeitos, corteV);
  if (juntar) {
    partes = juntar.partes;
    jeitos = juntar.jeitos;
  }
  const token = vozNuvem.token, ctx = audioContexto();
  const pedidos = partes.map((ch, i) => vozNuvemPedaco(ch, jeitos[i][0], jeitos[i][1], jeitos[i][2]));
  let comecou = false;
  // o 1º pedaço demorou: fala pelo aparelho (e a nuvem não toca mais nada desta fala)
  const plano = (desde) => {
    if (token !== vozNuvem.token) return;
    vozNuvem.token++;
    caosFalarAparelho(partes.slice(desde).map(caosSemPausa), jeitos.slice(desde), onEnd, onPedaco ? (pi, c) => onPedaco(pi + desde, c) : null, corteV >= desde ? corteV - desde : -1);
  };
  // 1.7.10.6: 2,5 s era pouco pra rede de tablet (caía na voz robótica); 4 s ainda é rápido pra mesa
  const espera = setTimeout(() => !comecou && plano(0), 4000);
  const tocar = (i) => {
    if (token !== vozNuvem.token) return;
    if (i >= partes.length) {
      vozNuvem.fonte = null;
      caosVozSinal("fim"); // 2.0.9.2
      if (typeof onEnd === "function") onEnd();
      return;
    }
    pedidos[i]
      .then((audio) => {
        if (token !== vozNuvem.token) return;
        comecou = true;
        clearTimeout(espera);
        const f = ctx.createBufferSource(), g = ctx.createGain();
        f.buffer = audio;
        g.gain.value = acessVolVoz();
        // 2.0.9.2: o som passa por um medidor de volume a caminho da saída; a boca abre na medida do som de verdade
        f.connect(g).connect(vozNuvemMedidor(ctx)).connect(ctx.destination);
        f.onended = () => {
          if (token === vozNuvem.token) caosVozSinal("pausa", { pedaco: i });
          tocar(i + 1);
        };
        vozNuvem.fonte = f;
        if (corteV >= 0 && typeof onPedaco === "function")
          try {
            onPedaco(i, corteV);
          } catch (e) {}
        // voz natural: a duração do áudio é exata, então os formatos da boca andam no tempo do som
        caosVozSinal("inicio", { pedaco: i, texto: partes[i], dur: audio.duration * 1000 });
        f.start();
        vozNuvemMedir(f);
      })
      .catch(() => {
        clearTimeout(espera);
        plano(i);
      });
  };
  tocar(0);
}
function caosBip(emo) {
  if (!soundOn || Date.now() - caosBipAt < 1200) return;
  caosBipAt = Date.now();
  try {
    audioContexto();
    const ac = window.audioCtx;
    audioRetomar(ac);
    const now = ac.currentTime,
      [f1, f2] = CAOS_BIP[emo] || [660, 880];
    const len = Math.floor(ac.sampleRate * 0.04),
      buf = ac.createBuffer(1, len, ac.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const ns = ac.createBufferSource(),
      bp = ac.createBiquadFilter(),
      gn = ac.createGain();
    ns.buffer = buf;
    bp.type = "bandpass";
    bp.frequency.value = 2400;
    bp.Q.value = 0.9;
    gn.gain.value = 0.05 * acessVolSom();
    ns.connect(bp);
    bp.connect(gn);
    gn.connect(ac.destination);
    ns.start(now);
    sfxNote(ac, f1, now + 0.05, 0.06, { type: "sine", vol: 0.045 });
    sfxNote(ac, f2, now + 0.12, 0.08, { type: "sine", vol: 0.04 });
  } catch (e) {}
}
function caosRoletaSom(tipo, passo, total) {
  if (!soundOn) return;
  try {
    audioContexto();
    const c = window.audioCtx;
    audioRetomar(c);
    const t = c.currentTime;
    if (tipo === "tick") {
      const k = total ? Math.min(1, passo / total) : 0;
      sfxNote(c, 520 + k * 560, t, 0.06, { type: "square", vol: 0.045 + 0.03 * k });
      sfxNote(c, 1250 + k * 350, t, 0.04, { type: "triangle", vol: 0.03 });
    } else {
      [784, 988, 1175, 1568].forEach((f, i) =>
        sfxNote(c, f, t + i * 0.07, 0.15 + i * 0.03, { type: "triangle", vol: 0.11 }),
      );
    }
  } catch (e) {}
}
function caosVozCalada() {
  try {
    if (!stats || stats.totalDrawn < 1 || gameEnded || !caosOncePerMatch("voz_calada")) return;
    caosEmoNudge(2, -1);
    caosLog("voz", "voz desligada no meio da partida");
    // C.A.O.S. 4.2: resposta a quem acabou de calar a voz: aparece sempre (fora do orçamento), uma vez, só em texto
    caosFalaAgendar(() => getRandomReaction(REACTIVE_VOICE.vozCalada), 500, "regra");
  } catch (e) {}
}
function caosFalarNormal(txt) {
  try {
    if (!caosVoiceOn || !CAOS_VOICE_OK) return false;
    return caosSpeak(txt, "__normal");
  } catch (e) {
    return false;
  }
}
// iPhone: o Safari deixa o som "suspended" ou "interrupted" (troca de app, tela bloqueada,
// ligação) e só religa num toque. Retoma em qualquer estado que não seja "running";
// contexto fechado é recriado.
function audioContexto() {
  if (!window.audioCtx || window.audioCtx.state === "closed")
    window.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return window.audioCtx;
}
function audioRetomar(c) {
  if (!c || c.state === "running" || c.state === "closed") return;
  try {
    const p = c.resume();
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}
// Qualquer toque na tela religa o som se ele estiver parado. Se 3 toques seguidos não
// adiantarem (contexto travado), troca por um novo.
function audioDestravarNoToque() {
  // 1.9.6 (achado do Wally na Carteira, 17/11): a voz nova do C.A.O.S. também toca pelo WebAudio. Com os efeitos
  // desligados e a voz ligada, o som nunca era destravado e a fala caía na voz robótica do aparelho.
  if (!soundOn && !(typeof caosVoiceOn !== "undefined" && caosVoiceOn)) return;
  const c = window.audioCtx;
  if (c && c.state === "running") {
    audioTravadoToques = 0;
    return;
  }
  if (c && ++audioTravadoToques >= 3) {
    try {
      c.close();
    } catch (e) {}
    window.audioCtx = null;
    audioTravadoToques = 0;
  }
  unlockAudio();
}
function unlockAudio() {
  try {
    audioContexto();
    const audioCtx = window.audioCtx;
    audioRetomar(audioCtx);
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(1e-4, audioCtx.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.01);
  } catch (e) {}
}
function updateSoundBtn() {
  const b = document.getElementById("btnSom");
  if (b) {
    b.textContent = soundOn ? "🔊 Som" : "🔇 Som";
    b.classList.toggle("off", !soundOn);
    b.title = soundOn ? "Som ligado (toque pra desligar)" : "Som desligado (toque pra ligar)";
  }
}
function toggleSound() {
  soundOn = !soundOn;
  try {
    JFStore.setItem("perfil200_som", soundOn ? "1" : "0");
  } catch (e) {}
  updateSoundBtn();
  unlockAudio();
  if (soundOn) playSfx("acerto");
}
function updateVoiceBtn() {
  const b = document.getElementById("btnVoz");
  if (!b) return;
  const aj = document.getElementById("vozAjustes"),
    nome = document.getElementById("btnVozNome"),
    bAj = document.getElementById("btnVozAjustar");
  if (!CAOS_VOICE_OK) {
    b.style.display = "none";
    if (aj) aj.style.display = "none";
    if (bAj) bAj.style.display = "none";
    return;
  }
  pausaAjustesAtualizar();
  b.textContent = caosVoiceOn ? "🗣️ Voz" : "🤐 Voz";
  b.classList.toggle("off", !caosVoiceOn);
  b.title = caosVoiceOn ? "Voz do C.A.O.S. ligada (toque pra desligar)" : "Voz do C.A.O.S. desligada (toque pra ligar)";
  if (bAj) {
    bAj.style.display = caosVoiceOn ? "" : "none";
    bAj.classList.toggle("off", !vozPainelAberto);
  }
  if (aj) {
    aj.style.display = caosVoiceOn && vozPainelAberto ? "" : "none";
    const lv = document.getElementById("lblVozVel");
    if (lv) lv.textContent = caosVoiceSpeed.toFixed(2).replace(/0$/, "") + "x";
    const lt = document.getElementById("lblVozTom");
    if (lt)
      lt.textContent =
        (caosVoicePitch < 0.95 ? "Grave " : caosVoicePitch > 1.05 ? "Agudo " : "Normal ") + caosVoicePitch.toFixed(1);
    const ls = document.getElementById("vozLista");
    if (ls) {
      const list = caosPtVoices();
      ls.textContent = list.length
        ? "Vozes em português neste aparelho: " +
          list.map((v) => v.name).join(", ") +
          (list.some((v) => CAOS_MALE_VOICE_RE.test(v.name || ""))
            ? ""
            : " — nenhuma masculina, então deixei o tom mais grave (ajuste em Tom)." + caosVozDicaAparelho())
        : "Nenhuma voz em português encontrada: o navegador usa a padrão." + caosVozDicaAparelho();
    }
  }
  if (nome) {
    const cur = caosPickVoice();
    nome.textContent =
      "🎙️ Voz: " +
      (caosVoiceName && cur ? cur.name : vozNuvem.ok ? "Caos (voz nova, pela internet)" : "automática" + (cur ? " (" + cur.name + ")" : "")).slice(0, 44);
  }
}
function stepVoice(kind, dir) {
  if (!CAOS_VOICE_OK) return;
  const r = (v) => Math.round(v * 20) / 20;
  if (kind === "vel") caosVoiceSpeed = r(Math.max(1, Math.min(2, caosVoiceSpeed + dir * 0.1)));
  else caosVoicePitch = r(Math.max(0.6, Math.min(1.4, caosVoicePitch + dir * 0.1)));
  try {
    JFStore.setItem(
      kind === "vel" ? "perfil200_voz_vel" : "perfil200_voz_tom",
      String(kind === "vel" ? caosVoiceSpeed : caosVoicePitch),
    );
  } catch (e) {}
  updateVoiceBtn();
  caosSpeakSample(kind === "vel" ? "Assim que eu falo agora." : "E nesse tom?");
}
function cycleVoiceName() {
  if (!CAOS_VOICE_OK) return;
  const ids = [""].concat(caosPtVoices().map((v) => v.voiceURI || v.name));
  caosVoiceName = ids[(Math.max(0, ids.indexOf(caosVoiceName)) + 1) % ids.length];
  try {
    JFStore.setItem("perfil200_voz_nome", caosVoiceName);
  } catch (e) {}
  updateVoiceBtn();
  caosSpeakSample("Oi, eu sou o Caos. Essa é a minha voz.");
}
function toggleVoice() {
  if (!CAOS_VOICE_OK) return;
  caosVoiceOn = !caosVoiceOn;
  try {
    JFStore.setItem("perfil200_voz", caosVoiceOn ? "1" : "0");
  } catch (e) {}
  updateVoiceBtn();
  if (caosVoiceOn) vozNuvemConferir();
  if (caosVoiceOn) caosSpeakSample("Voz do Caos ligada. Podem começar.");
  else caosVoiceCancel();
  // C.A.O.S. 4.3: com a sala online aberta, quem decide a reação é a conta dos ouvintes da sala
  // (todos calaram / só alguns calaram); no aparelho único, a reação de sempre (só texto, uma vez)
  if (typeof salaOnlineAberta === "function" && salaOnlineAberta()) caosOuvinteVoz(redeJogadoresNoHost(), caosVoiceOn);
  else if (!caosVoiceOn) caosVozCalada();
}
// Pedido do JF: ao entrar no cadastro dos jogadores, se a voz deste aparelho está desligada, o C.A.O.S.
// pergunta se pode falar. Sim = liga a voz aqui. Não = comentáriozinho triste, segue só com os balões.
// Aparece em todo aparelho (host e celulares), uma vez por partida; quem já deixou a voz ligada não vê.
let vozPerguntada = false;
function vozPerguntar(seguir, triste) {
  seguir = seguir || (() => {});
  if (vozPerguntada || caosVoiceOn || typeof CAOS_VOICE_OK === "undefined" || !CAOS_VOICE_OK) return seguir();
  vozPerguntada = true;
  document.getElementById("vozPergunta")?.remove();
  const { ov, box } = caosModalBase();
  ov.id = "vozPergunta";
  const fim = (sim) => {
    ov.remove();
    unlockAudio();
    if (sim) {
      if (!caosVoiceOn) toggleVoice();
    } else {
      const t = getRandomReaction(REACTIVE_VOICE.vozRecusada);
      if (triste) triste(t);
      else caosToastAtrasado(() => showToastMessage(t), 250);
    }
    seguir();
  };
  const row = caosModalRow();
  row.append(caosModalBtn("🤐 Não", "#444a66", () => fim(false)), caosModalBtn("🗣️ Ligar a Voz do C.A.O.S.", "#16a34a", () => fim(true)));
  box.append(caosModalMsg("🎙️ Posso falar com vocês?\nLigar a Voz do C.A.O.S. neste aparelho?"), row);
  document.body.appendChild(ov);
}
function sfxNote(ctx, freq, start, dur, opts) {
  opts = opts || {};
  const vol = Math.max(1e-4, (opts.vol || 0.12) * acessVolSom());
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(1e-4, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + Math.min(0.03, dur / 3));
  gain.gain.setValueAtTime(vol, start + Math.max(0.03, dur - 0.06));
  gain.gain.exponentialRampToValueAtTime(1e-4, start + dur);
  let out = gain;
  if (opts.brass) {
    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(2200, start);
    filt.connect(gain);
    out = filt;
  }
  const types = opts.brass
    ? [
        ["sawtooth", 0],
        ["sawtooth", 6],
      ]
    : [[opts.type || "triangle", 0]];
  types.forEach(([type, detune]) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (osc.detune) osc.detune.setValueAtTime(detune, start);
    osc.connect(out);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  });
  gain.connect(ctx.destination);
}
function playFanfare(ctx) {
  const t0 = ctx.currentTime + 0.02;
  const G4 = 392,
    C5 = 523.25,
    E5 = 659.25,
    G5 = 783.99,
    C6 = 1046.5;
  [
    [G4, 0, 0.14],
    [G4, 0.17, 0.14],
    [C5, 0.34, 0.14],
    [E5, 0.51, 0.14],
    [G5, 0.68, 0.4],
    [E5, 1.12, 0.14],
    [G5, 1.29, 0.95],
  ].forEach(([f, s, d]) => sfxNote(ctx, f, t0 + s, d, { brass: true, vol: 0.11 }));
  [C5, E5, C6].forEach((f) => sfxNote(ctx, f, t0 + 1.29, 0.95, { brass: true, vol: 0.07 }));
}
function playBeep(frequency = 440, duration = 0.1) {
  if (!soundOn) return;
  try {
    audioContexto();
    const audioCtx = window.audioCtx;
    audioRetomar(audioCtx);
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}
// 2.0.9.4: "transicao" = sopro macio + sininho (volta do intervalo, tela de cada modo); "coroa" = arpejo de sinos
// subindo (ganhou coroa no Às Cegas). Volume dos efeitos (Acessibilidade) vale aqui também
function sfxDoBrandNewGame(ctx, now, type) {
  const vol = (typeof acessVolSom === "function" ? acessVolSom() : 1) || 0;
  if (vol <= 0) return;
  const out = ctx.createGain();
  out.gain.value = vol;
  out.connect(ctx.destination);
  const sino = (hz, t, dur, pico) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pico, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    [
      [hz, 1],
      [hz * 2.76, 0.18],
    ].forEach(([f, nv]) => {
      const o = ctx.createOscillator(),
        og = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      og.gain.value = nv;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
    g.connect(out);
  };
  if (type === "transicao") {
    const n = Math.floor(ctx.sampleRate * 0.7),
      buf = ctx.createBuffer(1, n, ctx.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / n);
    const src = ctx.createBufferSource(),
      bp = ctx.createBiquadFilter(),
      g = ctx.createGain();
    src.buffer = buf;
    bp.type = "bandpass";
    bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(500, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.6);
    g.gain.value = 0.05;
    src.connect(bp).connect(g).connect(out);
    src.start(now);
    sino(1318.5, now + 0.32, 0.9, 0.035);
    return;
  }
  // coroa: Dó, Mi, Sol, Dó agudo (sinos), o último mais longo
  [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => sino(hz, now + i * 0.085, i === 3 ? 1.1 : 0.45, 0.06));
}
function playSfx(type) {
  if (!soundOn) return;
  try {
    audioContexto();
    const audioCtx = window.audioCtx;
    audioRetomar(audioCtx);
    const now = audioCtx.currentTime;
    if (type === "vitoria") {
      playFanfare(audioCtx);
      return;
    }
    // 2.0.9.4 (pedido do JF: "sons de transição, sons de conquista, mas sem exagerar"): poucos, curtos e baixinhos
    if (type === "transicao" || type === "coroa") return sfxDoBrandNewGame(audioCtx, now, type);
    // musiquinha de vitória ao acertar uma carta (3 variações, pra não enjoar)
    if (type === "vitoriaCarta") {
      const M = [
        [
          [523.25, 0, 0.1],
          [659.25, 0.09, 0.1],
          [783.99, 0.18, 0.1],
          [1046.5, 0.27, 0.38],
        ],
        [
          [783.99, 0, 0.09],
          [880, 0.08, 0.09],
          [987.77, 0.16, 0.09],
          [1174.66, 0.24, 0.36],
        ],
        [
          [523.25, 0, 0.09],
          [523.25, 0.12, 0.07],
          [783.99, 0.22, 0.4],
        ],
      ][Math.floor(Math.random() * 3)];
      M.forEach(([f, t, d]) => sfxNote(audioCtx, f, now + t, d, { vol: 0.12 }));
      const fim = M[M.length - 1][1];
      [659.25, 783.99].forEach((f) => sfxNote(audioCtx, f, now + fim, 0.42, { vol: 0.045, type: "sine" }));
      sfxNote(audioCtx, 2093, now + fim + 0.05, 0.25, { vol: 0.025, type: "sine" });
      return;
    }
    // 1.7.10.5.7 (sugestão aprovada pelo JF): carta virando (sopro curto de papel + estalo) e tique-taque dos últimos 10 s
    if (type === "virar") {
      const n = Math.floor(audioCtx.sampleRate * 0.22), buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const src = audioCtx.createBufferSource(), filtro = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
      src.buffer = buf;
      filtro.type = "bandpass";
      filtro.frequency.setValueAtTime(900, now);
      filtro.frequency.exponentialRampToValueAtTime(3200, now + 0.18);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(1e-4, now + 0.22);
      src.connect(filtro);
      filtro.connect(g);
      g.connect(audioCtx.destination);
      src.start(now);
      sfxNote(audioCtx, 1320, now + 0.19, 0.05, { vol: 0.05, type: "triangle" });
      return;
    }
    if (type === "tique" || type === "taque") {
      sfxNote(audioCtx, type === "tique" ? 1800 : 1350, now, 0.035, { vol: 0.05, type: "square" });
      return;
    }
    if (type === "acerto") {
      sfxNote(audioCtx, 659.25, now, 0.1, { vol: 0.13 });
      sfxNote(audioCtx, 987.77, now + 0.1, 0.2, { vol: 0.13 });
      return;
    }
    if (type === "erroForte") {
      [0, 0.27].forEach((off) => {
        [
          ["sawtooth", 150, 0.24],
          ["square", 158, 0.14],
        ].forEach(([wt, hz, vol]) => {
          const o = audioCtx.createOscillator(),
            g = audioCtx.createGain();
          o.type = wt;
          o.frequency.setValueAtTime(hz, now + off);
          g.gain.setValueAtTime(1e-4, now + off);
          g.gain.exponentialRampToValueAtTime(vol, now + off + 0.02);
          g.gain.setValueAtTime(vol, now + off + 0.19);
          g.gain.exponentialRampToValueAtTime(1e-4, now + off + 0.23);
          o.connect(g);
          g.connect(audioCtx.destination);
          o.start(now + off);
          o.stop(now + off + 0.25);
        });
      });
      return;
    }
    if (type === "joia") {
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) =>
        sfxNote(audioCtx, f, now + i * 0.08, 0.16, { type: "sine", vol: 0.09 }),
      );
      return;
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === "flash") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.25);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "erro") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.3);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === "nega") {
      // "uh-uh" de negação: dois toques curtos descendo
      osc.type = "square";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.setValueAtTime(180, now + 0.14);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.1);
      gain.gain.setValueAtTime(0.09, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.27);
      osc.start(now);
      osc.stop(now + 0.28);
    } else if (type === "agonia") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.setValueAtTime(350, now + 0.15);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch (e) {}
}
function vibrar(tipo) {
  if (!vibraOn || !VIBRA_OK || document.hidden) return;
  try {
    navigator.vibrate(VIBRA_PADROES[tipo] || 30);
  } catch (e) {}
}
function updateVibraBtn() {
  const b = document.getElementById("btnVibra");
  if (!b) return;
  if (!VIBRA_OK) {
    b.style.display = "none";
    b.parentElement && b.parentElement.classList.add("sem-vibra");
    return;
  }
  b.textContent = vibraOn ? "📳 Vibrar" : "📴 Vibrar";
  b.classList.toggle("off", !vibraOn);
  b.title = vibraOn ? "Vibração ligada (toque pra desligar)" : "Vibração desligada (toque pra ligar)";
}
function toggleVibra() {
  vibraOn = !vibraOn;
  try {
    JFStore.setItem("perfil200_vibra", vibraOn ? "1" : "0");
  } catch (e) {}
  updateVibraBtn();
  if (vibraOn) vibrar("acerto");
}


// 1.7.10.2: pergunta ao servidor se a voz nova está ligada (de novo a cada 10 min, se a voz estiver ligada)
try {
  setTimeout(vozNuvemConferir, 3000);
  setInterval(() => caosVoiceOn && vozNuvemConferir(), 10 * 60e3);
} catch (e) {}
