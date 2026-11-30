/* Perfil JF · servidor da sala (Cloudflare Worker + Durable Object)
 *
 * Faz três coisas, numa conta só do Cloudflare (plano grátis):
 *   1. Apresenta os aparelhos (sinalização compatível com o PeerJS 1.5): o host abre a sala com o id
 *      "perfiljf-sala-<código>" e cada convidado manda a oferta do WebRTC por aqui. Depois que a ligação
 *      abre, os dados vão direto entre os celulares (ou pela ponte TURN), sem passar por este servidor.
 *   2. Lista as salas da mesma rede (GET /salas): quem está no mesmo Wi-Fi sai na internet pelo mesmo
 *      endereço público, então o servidor mostra só as salas abertas desse endereço.
 *   3. Entrega as credenciais da ponte TURN do Cloudflare (GET /ponte), sem expor a chave da conta.
 *
 * Rotas (o jogo usa key "perfiljf" e path "/"):
 *   GET  /perfiljf/id      → id aleatório pro PeerJS (convidado)
 *   WS   /peerjs?key=&id=&token=  → sinalização (Durable Object "Sinal", com hibernação)
 *   GET  /salas            → [{ sala, modo, jogadores, desde }] da mesma rede (só as anunciadas)
 *   POST /sala             → o host anuncia a sala (modo e quantos jogadores; sem nome; o Júnior pede pra não listar)
 *   GET  /ponte            → { iceServers: [...] } (vazio se a ponte não estiver configurada)
 *   POST /reporte          → carta reportada por qualquer aparelho (1.7.10: id, dica, motivo; nada pessoal)
 *                            ou problema da partida (tipo "problema": categoria, descrição, retrato sem nomes)
 *                            ou sugestão de jogador (tipo "sugestao", 05/11/2026: categoria e texto, nada pessoal)
 *   GET  /reportes?chave=… → página do JF com os reportes (senha no segredo REPORTES_SENHA); &formato=texto
 *   POST /reportes/apagar  → apaga todos (com a senha)
 *   GET  /reportes/img?chave=…&id=…&n=… → imagem de um reporte (print da tela ou foto anexada, 25/10/2026)
 *   GET  /voz/estado       → { ligada } (1.7.10.2: a voz nova do C.A.O.S. está configurada?)
 *   POST /voz              → { t, r, p } → MP3 da fala (Azure, voz pt-BR). Cada fala gerada fica guardada
 *                            (as falas se repetem muito) e há um teto de letras por mês (VOZ_TETO_MES).
 *   GET  /ia/estado        → { ligada } (1.9.8: a IA online do C.A.O.S. está configurada? segredo ANTHROPIC_API_KEY)
 *   POST /ia/juiz          → { resposta, palpite, categoria } → { vale, motivo } (tirar teima; a mesa confirma)
 *   POST /ia/curiosidade   → { id, cat, resposta, tom, ja } → { curiosidades: [...] } (2.0.6: as guardadas da carta,
 *                            pra todas as mesas; com a chave e menos de 10 guardadas, a IA cria mais uma e guarda)
 *   POST /ia/conversa      → { mensagem, tom, emocao, modo, momento } → { texto } (brincar com o C.A.O.S.; sem a
 *                            resposta da carta e sem nomes; ele escreve {nome} e o jogo troca pelo nick)
 *                            Ritmo por endereço e teto de pedidos por mês (IA_TETO_MES, padrão 500: cabe numa chave de US$ 5, JF 30/11).
 *   POST /conta/existe     → { nick } → { existe, semPin } (11/2026 · cadastro opcional do jogador: nick + PIN)
 *   POST /conta/criar      → { nick, pin } → { token, ficha } (o PIN fica só embaralhado, PBKDF2 com sal)
 *   POST /conta/entrar     → { nick, pin } → { token, ficha } (5 PINs errados seguidos = 15 min bloqueado)
 *   POST /conta/ficha      → { nick, token } → { ficha }       · POST /conta/salvar → { nick, token, ficha }
 *   POST /conta/sair       → { nick, token } (esquece o login daquele aparelho)
 *   GET  /contas?chave=…   → página do JF com os cadastros (mesma senha dos reportes); &formato=json baixa tudo
 *   POST /contas/pin · /contas/apagar · /contas/limpar → zera o PIN de um nick · apaga um nick · apaga quem
 *                            sumiu há mais de N dias (com a senha)
 *
 * Segredos (wrangler secret put): TURN_KEY_ID, TURN_KEY_API_TOKEN, REPORTES_SENHA, AZURE_SPEECH_KEY e
 * AZURE_SPEECH_REGION (e, opcional, AZURE_MAI_KEY + AZURE_MAI_REGION: voz com emoção, com a grátis de reserva). Variáveis: ORIGENS (sites aceitos), AZURE_VOZ (nome da voz), AZURE_ESTILOS (1 = a voz tem estilos de emoção) e VOZ_TETO_MES.
 * Como publicar: servidor/LEIA-ME.md.
 */
// 1.9.8 (pedido do JF, 29/11/2026): IA online do C.A.O.S. (juiz da teima e conversa), igual à Carteira
import { iaLigada, iaJuiz, iaConversa, juizEntrada, conversaEntrada, iaCuriosidade, curiosidadeEntrada } from "./ia.js";
const CHAVE = "perfiljf";
const PREFIXO_SALA = "perfiljf-sala-";
const MORTO_MS = 20000; // sem batida (o PeerJS bate a cada 5 s) por 20 s = aparelho sumiu
const MAX_MSG = 64 * 1024;
const TIPOS = ["OFFER", "ANSWER", "CANDIDATE", "LEAVE", "EXPIRE"];

// Cadastro: a chave do nick é a mesma do jogo (nameKeyPlain): sem acento, minúscula, sem espaço nas pontas
const contaChave = (n) =>
  String(n || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .slice(0, 15);
async function sha256hex(t) {
  const dig = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(dig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function pinHash(pin, sal) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sal), iterations: 100000 }, base, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const idValido = (id) => typeof id === "string" && /^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(id) && id.length <= 64;

function cors(req, env, livre) {
  const origem = req.headers.get("Origin") || "";
  const aceitas = String(env.ORIGENS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const ok =
    livre ||
    !origem ||
    origem === "null" || // arquivo offline aberto do aparelho
    aceitas.includes(origem) ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origem);
  return {
    ok,
    h: {
      "Access-Control-Allow-Origin": ok ? origem || "*" : "null",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    },
  };
}
// 1.7.10.3.1 · Emoção na voz nova. [volume, pausa do "…" em ms, estilo da Microsoft (só nas vozes com estilos),
// ajuste de velocidade em %]. C.A.O.S. 4.1.4 (calibragem pedida pelo JF): fala do dia a dia sai normal, sem
// "ator de novela" (estilo neutral); vergonha mais baixa e lenta; recompondo mais rápido e leve; deboche seco e
// provocativo (neutro, um pouco mais lento, pausa maior); estilos que vêm com suspiro (hopeful, relieved,
// regretful) fora. As emoções fortes (festa, surpresa, raiva, tristeza, tédio...) ficam como estavam.
const VOZ_EMOCOES = {
  calmo: ["+0%", 380, "neutral", 0],
  orgulho: ["+8%", 320, "joyful", 0],
  raiva: ["+15%", 260, "angry", 0],
  furia: ["+22%", 220, "shouting", 0],
  deboche: ["+4%", 470, "neutral", -3], // 4.3 (JF: "um pouco dos dois"): seco, mas com um sorrisinho na voz
  tedio: ["-10%", 650, "", 0],
  carinho: ["-6%", 420, "softvoice", 0],
  desafio: ["+10%", 300, "determined", 0],
  pensando: ["-4%", 600, "confused", 0],
  preocupado: ["+0%", 380, "fearful", 0],
  festa: ["+15%", 260, "excited", 0],
  surpresa: ["+12%", 300, "surprised", 0],
  triste: ["-12%", 650, "sad", 0],
  julgando: ["-3%", 520, "", 0],
  espiando: ["-18%", 500, "whispering", 0],
  recompondo: ["-3%", 300, "neutral", 8],
  medo: ["+5%", 280, "fearful", 0],
  ansiedade: ["+5%", 260, "fearful", 5],
  vergonha: ["-8%", 480, "embarrassed", -5], // 4.2: "sem jeito", leve, sem ficar caricato
  nojo: ["+0%", 450, "disgusted", 0],
  nostalgia: ["-6%", 560, "neutral", -5],
  alivio: ["-3%", 340, "neutral", 5],
};
const VOZ_SSML_VERSAO = 7;
// Texto já limpo (sem < > & ") → SSML: "⏸" vira pausa, PALAVRA EM CAIXA ALTA (4+ letras) sai mais forte,
// palavra esticada ("PASTEEEL", "NÃÃÃO") vira a palavra normal, mais lenta e forte (lida letra a letra, saía
// "pastil"), interjeição no começo ganha um respiro, e a emoção muda o volume (e o estilo, se a voz tiver).
// Voz com estilos (Caio): sem mexer no tom (o estilo cuida da entonação; tom mexido deixava a voz murcha).
function vozSsml(nome, t, rateN, pitch, e, estilos) {
  const [vol, pausa, estilo, dRate] = VOZ_EMOCOES[e] || VOZ_EMOCOES.calmo;
  const rn = Math.round((Number(rateN) || 0) + (dRate || 0)), rate = (rn >= 0 ? "+" : "") + rn + "%";
  // sem pontuação no fim, a voz às vezes "solta o ar" (suspiro avulso): fecha a frase
  if (!/[.!?…]$/.test(t)) t += ".";
  let corpo = t
    .replace(/^(ah+|hm+|hum+|u[eé]|ops|opa|uau|eita|nossa|vish|oxe|aff)([,!.]?)\s+(?!⏸)/i, (m, a, pt) => `${a}${pt || ","}<break time="220ms"/> `)
    .replace(/\s*⏸\s*/g, `<break time="${pausa}ms"/> `)
    .replace(/\p{L}*(\p{L})\1{2,}\p{L}*/gu, (w) => `<prosody rate="-15%" volume="+20%">${w.replace(/(\p{L})\1{2,}/gu, "$1").toLowerCase()}</prosody>`)
    .replace(/(^|[^\p{L}])(\p{Lu}{4,})(?![\p{L}])/gu, (m, a, w) => `${a}<prosody volume="+25%"${estilos ? "" : ' pitch="+8%"'}>${w.toLowerCase()}</prosody>`);
  corpo = `<prosody rate="${rate}"${estilos ? "" : ` pitch="${pitch}"`} volume="${vol}">${corpo}</prosody>`;
  if (estilos && estilo) corpo = `<mstts:express-as style="${estilo}">${corpo}</mstts:express-as>`;
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="http://www.w3.org/2001/mstts" xml:lang="pt-BR"><voice name="${nome}">${corpo}</voice></speak>`;
}
// 1.7.10.3.1 · Vozes do servidor, na ordem de tentativa. "mai" (opcional): voz com emoção de verdade (MAI-Voice,
// paga; AZURE_MAI_KEY + AZURE_MAI_REGION, voz em AZURE_MAI_VOZ). "padrao": a voz grátis (AZURE_SPEECH_KEY +
// AZURE_SPEECH_REGION, voz em AZURE_VOZ). Se a "mai" falhar (crédito acabou, chave errada), cai na "padrao".
function vozesDoServidor(env) {
  const url = (reg, teste) => teste || `https://${String(reg).replace(/[^a-z0-9]/g, "")}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const nome = (n, pad) => String(n || pad).replace(/[^A-Za-z0-9:.-]/g, "");
  const out = [];
  if (env.AZURE_MAI_KEY && env.AZURE_MAI_REGION)
    out.push({ id: "mai", chave: env.AZURE_MAI_KEY, url: url(env.AZURE_MAI_REGION, env.AZURE_MAI_URL), nome: nome(env.AZURE_MAI_VOZ, "pt-BR-Caio:MAI-Voice-2.1-Flash"), estilos: true });
  if (env.AZURE_SPEECH_KEY && env.AZURE_SPEECH_REGION)
    out.push({ id: "padrao", chave: env.AZURE_SPEECH_KEY, url: url(env.AZURE_SPEECH_REGION, env.AZURE_URL), nome: nome(env.AZURE_VOZ, "pt-BR-AntonioNeural"), estilos: !!env.AZURE_ESTILOS && env.AZURE_ESTILOS !== "0" });
  return out;
}
const json = (dados, status, h) => new Response(JSON.stringify(dados), { status: status || 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...(h || {}) } });

// Mesma rede: IPv4 igual, ou IPv6 com o mesmo prefixo /64 (cada celular tem o seu IPv6, mas a rede é a mesma).
function rede(ip) {
  ip = String(ip || "");
  if (!ip.includes(":")) return ip;
  const partes = ip.split("::")[0].split(":");
  while (partes.length < 4) partes.push("0");
  return partes.slice(0, 4).join(":").toLowerCase();
}

async function ponte(env) {
  if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return { iceServers: [] };
  const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ttl: 86400 }),
  });
  if (!r.ok) return { iceServers: [], erro: r.status };
  const j = await r.json();
  const lista = Array.isArray(j.iceServers) ? j.iceServers : j.iceServers ? [j.iceServers] : [];
  // a porta 53 é bloqueada por alguns navegadores e atrasa a conexão: fica de fora
  const limpa = lista
    .map((s) => ({ ...s, urls: [].concat(s.urls || []).filter((u) => !/:53(\?|$)/.test(u)) }))
    .filter((s) => s.urls.length);
  return { iceServers: limpa, validade: Date.now() + 86400 * 1000 };
}

// 11/2026 (relato do JF: "o servidor dá umas crashadas"): o Cloudflare às vezes reinicia ou sobrecarrega o Durable
// Object (no plano grátis isso acontece). Antes o erro estourava cru e virava 500 sem cabeçalho de CORS (o jogo nem
// conseguia ler). Agora: tenta de novo uma vez quando o próprio Cloudflare diz que dá pra repetir, registra no log
// (Workers Logs, ligado no wrangler.toml) e responde um erro limpo que o jogo entende.
async function doFetch(stub, req) {
  // o corpo de um pedido só pode ser lido uma vez: a cópia é que vai na segunda tentativa
  const copia = req.method === "GET" || req.method === "HEAD" ? req : req.clone();
  try {
    return await stub.fetch(req);
  } catch (e) {
    if (e && e.retryable && !e.overloaded) {
      console.warn("DO: tentando de novo:", e.message);
      return await stub.fetch(copia);
    }
    throw e;
  }
}
// 1.9.6 (conferência de segurança, dica do Wally/GPT): mede o pedido em BYTES enquanto lê e para no limite, sem
// guardar o resto na memória. Antes o corpo era lido inteiro e só depois medido (e em letras, não em bytes).
async function lerCorpoLimitado(req, maxBytes) {
  const cl = Number(req.headers.get("Content-Length") || 0);
  if (cl > maxBytes) return null;
  if (!req.body) return "";
  const leitor = req.body.getReader();
  const partes = [];
  let total = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      try {
        await leitor.cancel();
      } catch (e) {}
      return null;
    }
    partes.push(value);
  }
  const tudo = new Uint8Array(total);
  let i = 0;
  for (const pt of partes) {
    tudo.set(pt, i);
    i += pt.byteLength;
  }
  return new TextDecoder().decode(tudo);
}
export default {
  async fetch(req, env) {
    try {
      return await atender(req, env);
    } catch (e) {
      console.error("erro no servidor:", new URL(req.url).pathname, e && e.message, e && e.stack);
      const { h } = cors(req, env, true);
      return json({ erro: "servidor", tentar: true }, 503, h);
    }
  },
};
async function atender(req, env) {
  {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, "") || "/";
    const livre = p === `/${CHAVE}/id` || p === "/";
    const { ok, h } = cors(req, env, livre);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    if (p === "/") return new Response("Perfil JF · servidor da sala\n", { headers: { "Content-Type": "text/plain; charset=utf-8", ...h } });
    if (p === `/${CHAVE}/id`) return new Response(crypto.randomUUID(), { headers: { "Content-Type": "text/html", "Cache-Control": "no-store", ...h } });
    if (p === `/${CHAVE}/peers`) return new Response("", { status: 401, headers: h });
    const sinal = () => env.SINAL.get(env.SINAL.idFromName("sinal"));
    if (p === "/peerjs") {
      if (req.headers.get("Upgrade") !== "websocket") return new Response("só WebSocket", { status: 426 });
      return doFetch(sinal(), req);
    }
    const caixa = () => env.SINAL.get(env.SINAL.idFromName("reportes"));
    // 1.7.10: a página dos reportes abre direto no navegador do JF (protegida pela senha)
    if (p === "/reportes" || p === "/reportes/apagar" || p === "/reportes/img") {
      if (!env.REPORTES_SENHA) return new Response("Senha dos reportes não configurada (segredo REPORTES_SENHA).", { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      return doFetch(caixa(), req);
    }
    // 11/2026 · cadastro dos jogadores (instância "contas"): a página do JF abre direto no navegador, com a senha
    // 1.9.6.1 (JF, 24/11/2026): fica antes da checagem de origem, como os reportes. O botão "Zerar PIN" da própria
    // página manda o pedido com a origem do servidor (workers.dev), que não é o site do jogo, e dava {"erro":"origem"}.
    const contas = () => env.SINAL.get(env.SINAL.idFromName("contas"));
    if (p === "/contas" || p === "/contas/pin" || p === "/contas/apagar" || p === "/contas/limpar") {
      if (!env.REPORTES_SENHA) return new Response("Senha não configurada (segredo REPORTES_SENHA).", { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      return doFetch(contas(), req);
    }
    if (!ok) return json({ erro: "origem" }, 403, h);
    if (p === "/reporte" && req.method === "POST") {
      // 25/10/2026: com imagens (até 3 prints/fotos reduzidos) o corpo cresce; o texto continua limitado a 3000 no DO
      const corpo = await lerCorpoLimitado(req, 900000);
      if (corpo === null) return json({ erro: "grande" }, 413, h);
      const r = await doFetch(caixa(), new Request("https://caixa/reporte", { method: "POST", body: corpo, headers: { "CF-Connecting-IP": req.headers.get("CF-Connecting-IP") || "" } }));
      return json(await r.json(), r.status, h);
    }
    if (p === "/salas" && req.method === "GET") {
      const r = await doFetch(sinal(), new Request("https://sinal/salas", { headers: { "CF-Connecting-IP": req.headers.get("CF-Connecting-IP") || "" } }));
      return json(await r.json(), 200, h);
    }
    if (p === "/sala" && req.method === "POST") {
      const corpo = await lerCorpoLimitado(req, 4000);
      if (corpo === null) return json({ erro: "grande" }, 413, h);
      const r = await doFetch(sinal(), new Request("https://sinal/sala", { method: "POST", body: corpo, headers: { "CF-Connecting-IP": req.headers.get("CF-Connecting-IP") || "" } }));
      return json(await r.json(), r.status, h);
    }
    if (p.startsWith("/conta/") && req.method === "POST") {
      const corpo = await lerCorpoLimitado(req, 24000);
      if (corpo === null) return json({ erro: "grande" }, 413, h);
      const r = await doFetch(contas(), new Request("https://contas" + p, { method: "POST", body: corpo, headers: { "CF-Connecting-IP": req.headers.get("CF-Connecting-IP") || "" } }));
      return json(await r.json(), r.status, h);
    }
    // 1.7.10.2 · voz nova do C.A.O.S. (Azure); instância "voz" do Durable Object guarda as falas e o teto do mês
    const voz = () => env.SINAL.get(env.SINAL.idFromName("voz"));
    if (p === "/voz/estado" && req.method === "GET") return json({ ligada: vozesDoServidor(env).length > 0 }, 200, h);
    if (p === "/voz" && req.method === "POST") {
      if (!vozesDoServidor(env).length) return json({ erro: "sem_voz" }, 503, h);
      const corpo = await lerCorpoLimitado(req, 3000);
      if (corpo === null) return json({ erro: "grande" }, 413, h);
      const r = await doFetch(voz(), new Request("https://voz/voz", { method: "POST", body: corpo, headers: { "CF-Connecting-IP": req.headers.get("CF-Connecting-IP") || "" } }));
      const cab = new Headers(r.headers);
      Object.entries(h).forEach(([k, v]) => cab.set(k, v));
      return new Response(r.body, { status: r.status, headers: cab });
    }
    // 1.9.8 (pedido do JF, 29/11/2026): IA online. A instância "ia" do Durable Object conta o ritmo e o teto do mês
    const ia = () => env.SINAL.get(env.SINAL.idFromName("ia"));
    if (p === "/ia/estado" && req.method === "GET") return json({ ligada: iaLigada(env) }, 200, h);
    if ((p === "/ia/juiz" || p === "/ia/conversa") && req.method === "POST") {
      if (!iaLigada(env)) return json({ erro: "sem_ia" }, 503, h);
      const corpo = await lerCorpoLimitado(req, 4000);
      if (corpo === null) return json({ erro: "grande" }, 413, h);
      const r = await doFetch(ia(), new Request("https://ia" + p, { method: "POST", body: corpo, headers: { "CF-Connecting-IP": req.headers.get("CF-Connecting-IP") || "" } }));
      return json(await r.json(), r.status, h);
    }
    // 2.0.6 (pedido do JF, 30/11/2026): curiosidades. Sem a chave, ainda entrega as que já estão guardadas.
    if (p === "/ia/curiosidade" && req.method === "POST") {
      const corpo = await lerCorpoLimitado(req, 6000);
      if (corpo === null) return json({ erro: "grande" }, 413, h);
      const r = await doFetch(ia(), new Request("https://ia/ia/curiosidade", { method: "POST", body: corpo, headers: { "CF-Connecting-IP": req.headers.get("CF-Connecting-IP") || "" } }));
      return json(await r.json(), r.status, h);
    }
    if (p === "/ponte" && req.method === "GET") {
      try {
        return json(await ponte(env), 200, h);
      } catch (e) {
        return json({ iceServers: [], erro: "ponte" }, 200, h);
      }
    }
    return new Response("não achei", { status: 404, headers: h });
  }
}

// Um Durable Object só pra todas as salas (escala de família). Os WebSockets hibernam entre mensagens,
// então o objeto não gasta tempo parado; o estado de cada aparelho fica no "attachment" do socket.
export class Sinal {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }
  // aparelho conectado com esse id (o mais recente, vivo)
  vivo(id) {
    let melhor = null;
    for (const ws of this.ctx.getWebSockets(id)) {
      const a = ws.deserializeAttachment();
      if (!a || a.id !== id || a.morto || Date.now() - a.visto > MORTO_MS) continue;
      if (!melhor || a.desde > melhor.a.desde) melhor = { ws, a };
    }
    return melhor;
  }
  async fetch(req) {
    const url = new URL(req.url);
    const ip = req.headers.get("CF-Connecting-IP") || "";
    if (url.pathname === "/peerjs") return this.conectar(url, ip);
    if (url.pathname === "/salas") return json(this.salas(ip));
    if (url.pathname === "/sala") return this.contarSala(await req.text(), ip);
    if (url.pathname === "/reporte") return this.guardarReporte(await req.text(), ip);
    if (url.pathname === "/reportes") return this.paginaReportes(url);
    if (url.pathname === "/reportes/apagar") return this.apagarReportes(req);
    if (url.pathname === "/reportes/img") return this.imagemReporte(url);
    if (url.pathname === "/voz") return this.falar(await req.text(), ip);
    if (url.pathname === "/ia/juiz" || url.pathname === "/ia/conversa") return this.pensar(url.pathname.slice(4), await req.text(), ip);
    if (url.pathname === "/ia/curiosidade") return this.curiosidade(await req.text(), ip);
    if (url.pathname.startsWith("/conta/")) return this.conta(url.pathname.slice(7), await req.text(), ip);
    if (url.pathname === "/contas") return this.paginaContas(url);
    if (url.pathname.startsWith("/contas/")) return this.adminContas(url.pathname.slice(8), req);
    return new Response("?", { status: 404 });
  }
  /* --- 1.7.10.2 · Voz nova do C.A.O.S. (instância "voz") ---
     Recebe o texto já limpo pelo jogo (t), a velocidade (r) e o tom (p) e devolve o MP3 do Azure. A mesma fala
     com o mesmo jeito sai do storage (sem gastar o Azure de novo). Teto de letras por mês (VOZ_TETO_MES, padrão
     400 mil, abaixo do grátis do Azure) e ritmo por endereço; passou disso, o jogo usa a voz do aparelho. */
  async falar(corpo, ip) {
    let d;
    try {
      d = JSON.parse(corpo);
    } catch (e) {
      return json({ erro: "json" }, 400);
    }
    const t = String((d && d.t) || "").replace(/[\u0000-\u001f<>&"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 400);
    if (!t) return json({ erro: "vazio" }, 400);
    const num = (v, a, b) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : 1));
    const r = Math.round(num(d.r, 0.5, 2) * 20) / 20, p = Math.round(num(d.p, 0.5, 2) * 20) / 20;
    // 1.7.10.3.1: a emoção da fala (vem do jogo) muda volume e pausas; numa voz com estilos (MAI-Voice, ex.: Caio)
    // também vira o estilo da Microsoft (alegre, triste, bravo...).
    const e = Object.prototype.hasOwnProperty.call(VOZ_EMOCOES, d.e) ? d.e : "";
    const vozes = vozesDoServidor(this.env);
    const st = this.ctx.storage;
    const mp3 = (dados, origem) => new Response(dados, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=604800", "X-Voz": origem } });
    const chaveDe = async (v) => {
      const dig = await crypto.subtle.digest("SHA-256", new TextEncoder().encode([v.nome, r, p, t, e, v.estilos ? 1 : 0, VOZ_SSML_VERSAO].join("|")));
      return "v:" + [...new Uint8Array(dig)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
    };
    // Voz principal fora do ar (crédito acabou, chave trocada...): pula ela por 10 min e usa a reserva
    this.vozFora = this.vozFora || {};
    const agora = Date.now();
    const pausa = Number(this.env.VOZ_PAUSA_MS) > 0 ? Number(this.env.VOZ_PAUSA_MS) : 600e3; // (o teste encurta)
    const ativas = vozes.filter((v, i) => i === vozes.length - 1 || !(agora - (this.vozFora[v.id] || 0) < pausa));
    for (const v of ativas) {
      const g = await st.get(await chaveDe(v));
      if (g) return mp3(g, "guardada");
    }
    // ritmo: 400 falas novas por hora por endereço (em memória)
    this.ritmoVoz = this.ritmoVoz || new Map();
    const rv = (this.ritmoVoz.get(ip) || []).filter((x) => agora - x < 3600e3);
    if (rv.length >= 400) return json({ erro: "calma" }, 429);
    rv.push(agora);
    this.ritmoVoz.set(ip, rv);
    // teto do mês
    const mes = new Date().toISOString().slice(0, 7);
    const teto = Number(this.env.VOZ_TETO_MES) > 0 ? Number(this.env.VOZ_TETO_MES) : 400000;
    const gasto = (await st.get("mes:" + mes)) || 0;
    if (gasto + t.length > teto) return json({ erro: "teto" }, 429);
    const pct = (x, k) => (x >= 1 ? "+" : "") + Math.round((x - 1) * k) + "%";
    let ultimo = 0;
    for (const v of ativas) {
      let az;
      try {
        az = await fetch(v.url, {
          method: "POST",
          headers: { "Ocp-Apim-Subscription-Key": v.chave, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "perfil-jf" },
          body: vozSsml(v.nome, t, Math.round((r - 1) * 100), pct(p, 40), e, v.estilos),
        });
      } catch (err) {
        az = null;
      }
      if (!az || !az.ok) {
        ultimo = az ? az.status : 0;
        this.vozFora[v.id] = agora;
        continue;
      }
      const dados = await az.arrayBuffer();
      await st.put("mes:" + mes, gasto + t.length);
      if (dados.byteLength > 0 && dados.byteLength < 1900000) await st.put(await chaveDe(v), dados);
      return mp3(dados, "nova:" + v.id);
    }
    return json({ erro: "azure", status: ultimo }, 502);
  }
  /* --- 2.0.6 · Curiosidades (instância "ia"; pedido do JF, 30/11/2026) ---
     "cu:<id da carta>" guarda até 10 curiosidades criadas pela IA, pra sempre, e todas as mesas recebem as mesmas
     (cada uma é paga uma vez só). Com a chave e menos de 10 guardadas, cria mais uma (diferente das que já existem,
     inclusive as escritas à mão que o aparelho mandou em "ja"). Usa o mesmo ritmo por endereço e o mesmo teto do mês. */
  async curiosidade(corpo, ip) {
    let d;
    try {
      d = JSON.parse(corpo);
    } catch (e) {
      return json({ erro: "json" }, 400);
    }
    const e = curiosidadeEntrada(d);
    if (!e) return json({ erro: "vazio" }, 400);
    const st = this.ctx.storage;
    const chave = "cu:" + e.id;
    const guardadas = (await st.get(chave)) || [];
    if (guardadas.length >= 10 || !iaLigada(this.env)) return json({ curiosidades: guardadas });
    const agora = Date.now();
    this.ritmoIa = this.ritmoIa || new Map();
    const k = "curiosidade:" + ip;
    const ri = (this.ritmoIa.get(k) || []).filter((x) => agora - x < 3600e3);
    if (ri.length >= 30) return json({ curiosidades: guardadas });
    const mes = new Date().toISOString().slice(0, 7);
    const teto = Number(this.env.IA_TETO_MES) > 0 ? Number(this.env.IA_TETO_MES) : 500;
    const gasto = (await st.get("ia:" + mes)) || 0;
    if (gasto >= teto) return json({ curiosidades: guardadas });
    ri.push(agora);
    this.ritmoIa.set(k, ri);
    let r = null;
    try {
      r = await iaCuriosidade(this.env, { ...e, ja: e.ja.concat(guardadas) });
    } catch (err) {
      console.error("erro na IA:", "curiosidade", err && err.status, err && err.message);
      return json({ curiosidades: guardadas });
    }
    await st.put("ia:" + mes, gasto + 1);
    if (r && r.texto && !guardadas.includes(r.texto)) {
      guardadas.push(r.texto);
      await st.put(chave, guardadas.slice(-10));
    }
    return json({ curiosidades: guardadas });
  }
  /* --- 1.9.8 · IA online do C.A.O.S. (instância "ia") ---
     Pedido do JF (29/11/2026): o C.A.O.S. julga a teima e conversa com a mesa usando a IA da Anthropic.
     Ritmo por endereço (em memória) e teto de pedidos por mês (IA_TETO_MES, padrão 500: cabe numa chave de US$ 5, JF 30/11) pra conta não
     disparar. A teima igual (mesma resposta e mesmo palpite) sai guardada: o juiz não muda de ideia. */
  async pensar(tipo, corpo, ip) {
    let d;
    try {
      d = JSON.parse(corpo);
    } catch (e) {
      return json({ erro: "json" }, 400);
    }
    const juiz = tipo === "juiz";
    const e = juiz ? juizEntrada(d) : conversaEntrada(d);
    if (!e) return json({ erro: "vazio" }, 400);
    const st = this.ctx.storage;
    let chave = "";
    if (juiz) {
      chave = "j:" + (await sha256hex([e.categoria, e.resposta.toLowerCase(), e.palpite.toLowerCase()].join("|"))).slice(0, 40);
      const g = await st.get(chave);
      if (g) return json({ ...g, guardada: true });
    }
    const agora = Date.now();
    this.ritmoIa = this.ritmoIa || new Map();
    const lim = juiz ? 60 : 120; // por hora, por endereço (uma mesa inteira sai pelo mesmo Wi-Fi)
    const k = tipo + ":" + ip;
    const ri = (this.ritmoIa.get(k) || []).filter((x) => agora - x < 3600e3);
    if (ri.length >= lim) return json({ erro: "calma" }, 429);
    const mes = new Date().toISOString().slice(0, 7);
    const teto = Number(this.env.IA_TETO_MES) > 0 ? Number(this.env.IA_TETO_MES) : 500;
    const gasto = (await st.get("ia:" + mes)) || 0;
    if (gasto >= teto) return json({ erro: "teto" }, 429);
    ri.push(agora);
    this.ritmoIa.set(k, ri);
    let r = null;
    try {
      r = juiz ? await iaJuiz(this.env, e) : await iaConversa(this.env, e);
    } catch (err) {
      console.error("erro na IA:", tipo, err && err.status, err && err.message);
      return json({ erro: "ia", status: (err && err.status) || 0 }, 502);
    }
    await st.put("ia:" + mes, gasto + 1);
    if (!r) return json({ erro: "sem_resposta" }, 502);
    if (juiz) await st.put(chave, r);
    return json(r);
  }
  /* --- 1.7.10 · Reportes de cartas (instância "reportes"; storage do Durable Object) ---
     Guarda só o que serve pra conferir a carta: id, resposta, categoria, dica, motivo, nota curta, modo,
     versão e hora. Nada de nome, IP ou aparelho (o IP só limita a enxurrada, em memória). Até 3000. */
  async guardarReporte(corpo, ip) {
    let d;
    try {
      d = JSON.parse(corpo);
    } catch (e) {
      return json({ erro: "json" }, 400);
    }
    const t = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
    // 25/10/2026: imagens (print da tela / foto anexada) vão à parte; o resto continua no limite de 3000
    const imgs = d && Array.isArray(d.imagens) ? d.imagens.filter((x) => typeof x === "string" && x.length <= 300000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x)).slice(0, 3) : [];
    if (d && typeof d === "object") delete d.imagens;
    if (JSON.stringify(d || {}).length > 3000) return json({ erro: "grande" }, 413);
    const problema = !!d && d.tipo === "problema", sugestao = !!d && d.tipo === "sugestao";
    if (!d || (!problema && !sugestao && !/^[A-Z]{3,8}-\d{4}$/.test(String(d.id || "")))) return json({ erro: "carta" }, 400);
    // 05/11/2026 · sugestão de jogador (aba 💡 Sugestões): precisa de texto; sem imagem e sem retrato da partida
    if (sugestao && !t(d.nota, 500)) return json({ erro: "vazia" }, 400);
    // no máximo 40 por hora por endereço (em memória; só pra ninguém lotar a caixa)
    const agora = Date.now();
    this.ritmo = this.ritmo || new Map();
    const r = (this.ritmo.get(ip) || []).filter((x) => agora - x < 3600e3);
    if (r.length >= 40) return json({ erro: "calma" }, 429);
    r.push(agora);
    this.ritmo.set(ip, r);
    const id = String(agora).padStart(15, "0") + ":" + Math.random().toString(36).slice(2, 8);
    const nImg = sugestao ? 0 : await this.guardarImagens(id, imgs, ip, agora);
    if (sugestao) {
      const st = this.ctx.storage;
      await st.put("s:" + id, {
        cat: ["ideia", "modo", "cartas", "caos", "visual", "outro"].includes(d.cat) ? d.cat : "outro",
        nota: t(d.nota, 500),
        modo: t(d.modo, 16),
        versao: t(d.versao, 20),
        quando: Number.isFinite(d.quando) ? d.quando : agora,
        chegou: agora,
      });
      const ns = ((await st.get("ns")) || 0) + 1;
      if (ns > 1000) {
        const velhos = await st.list({ prefix: "s:", limit: ns - 1000 });
        await st.delete([...velhos.keys()]);
        await st.put("ns", 1000);
      } else await st.put("ns", ns);
      return json({ ok: true });
    }
    // 25/10/2026 · problema da partida (bug): categoria, descrição curta e o retrato da partida (sem nomes)
    if (problema) {
      let anexo = null;
      try {
        anexo = d.anexo && typeof d.anexo === "object" ? JSON.stringify(d.anexo).slice(0, 2500) : null;
      } catch (e) {}
      const pr = {
        cat: ["travou", "botao", "placar", "caos", "online", "visual", "outro"].includes(d.cat) ? d.cat : "outro",
        nota: t(d.nota, 300),
        anexo,
        modo: t(d.modo, 16),
        versao: t(d.versao, 20),
        quando: Number.isFinite(d.quando) ? d.quando : agora,
        chegou: agora,
        img: nImg ? id : null,
        imgs: nImg,
      };
      const st = this.ctx.storage;
      await st.put("p:" + id, pr);
      const np = ((await st.get("np")) || 0) + 1;
      if (np > 1000) {
        const velhos = await st.list({ prefix: "p:", limit: np - 1000 });
        await st.delete([...velhos.keys()]);
        await st.put("np", 1000);
      } else await st.put("np", np);
      return json({ ok: true });
    }
    const dica = d.dica && Number.isInteger(d.dica.pos) ? { pos: d.dica.pos, id: t(d.dica.id, 24) || null, texto: t(d.dica.texto, 300) } : null;
    const rep = {
      id: d.id,
      resposta: t(d.resposta, 80),
      categoria: t(d.categoria, 12),
      dica,
      motivo: ["fato", "velha", "entrega", "confusa", "outro"].includes(d.motivo) ? d.motivo : "outro",
      nota: t(d.nota, 120),
      modo: t(d.modo, 16),
      versao: t(d.versao, 20),
      quando: Number.isFinite(d.quando) ? d.quando : agora,
      chegou: agora,
      img: nImg ? id : null,
      imgs: nImg,
    };
    const st = this.ctx.storage;
    await st.put("r:" + id, rep);
    const n = ((await st.get("n")) || 0) + 1;
    if (n > 3000) {
      const velhos = await st.list({ prefix: "r:", limit: n - 3000 });
      await st.delete([...velhos.keys()]);
      await st.put("n", 3000);
    } else await st.put("n", n);
    return json({ ok: true });
  }
  // 25/10/2026 · imagens dos reportes: cada uma em pedaços de 100 mil letras (limite de valor do storage), no máximo
  // 30 por hora por endereço e 600 pedaços no total (as mais antigas saem primeiro)
  async guardarImagens(id, imgs, ip, agora) {
    if (!imgs.length) return 0;
    this.ritmoImg = this.ritmoImg || new Map();
    const ri = (this.ritmoImg.get(ip) || []).filter((x) => agora - x < 3600e3);
    const cabem = Math.max(0, Math.min(imgs.length, 30 - ri.length));
    if (!cabem) return 0;
    const st = this.ctx.storage;
    let pedacos = 0;
    for (let n = 0; n < cabem; n++) {
      const img = imgs[n];
      for (let c = 0; c * 100000 < img.length; c++) {
        await st.put(`i:${id}:${n}:${String(c).padStart(2, "0")}`, img.slice(c * 100000, (c + 1) * 100000));
        pedacos++;
      }
      ri.push(agora);
    }
    this.ritmoImg.set(ip, ri);
    let total = ((await st.get("nic")) || 0) + pedacos;
    while (total > 600) {
      const velhos = await st.list({ prefix: "i:", limit: Math.min(128, total - 600) });
      if (!velhos.size) break;
      await st.delete([...velhos.keys()]);
      total -= velhos.size;
    }
    await st.put("nic", Math.max(0, total));
    return cabem;
  }
  async imagemReporte(url) {
    if (!this.senhaOk(url.searchParams.get("chave"))) return new Response("Senha errada.", { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    const id = String(url.searchParams.get("id") || ""), n = String(url.searchParams.get("n") || "");
    if (!/^\d{15}:[a-z0-9]{1,8}$/.test(id) || !/^[0-2]$/.test(n)) return new Response("?", { status: 400 });
    const partes = [...(await this.ctx.storage.list({ prefix: `i:${id}:${n}:` })).values()];
    const m = partes.join("").match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!m) return new Response("Imagem não encontrada (pode ter saído por ser antiga).", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    const bin = atob(m[2]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Response(bytes, { headers: { "Content-Type": m[1], "Cache-Control": "private, max-age=86400" } });
  }
  senhaOk(chave) {
    const a = String(chave || ""), b = String(this.env.REPORTES_SENHA || "");
    if (!b || a.length !== b.length) return false;
    let x = 0;
    for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return x === 0;
  }
  async paginaReportes(url) {
    if (!this.senhaOk(url.searchParams.get("chave"))) return new Response("Senha errada.", { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    const lista = [...(await this.ctx.storage.list({ prefix: "r:", reverse: true, limit: 1000 })).values()];
    const problemas = [...(await this.ctx.storage.list({ prefix: "p:", reverse: true, limit: 300 })).values()];
    const sugestoes = [...(await this.ctx.storage.list({ prefix: "s:", reverse: true, limit: 300 })).values()];
    const sugNome = { ideia: "💡 Ideia nova", modo: "🎮 Modos e regras", cartas: "🃏 Cartas", caos: "🤖 C.A.O.S.", visual: "🎨 Visual e acessibilidade", outro: "✏️ Outro" };
    const catNome = { travou: "🧊 Travou", botao: "👆 Botão/toque", placar: "🔢 Placar", caos: "🤖 C.A.O.S.", online: "📱 Online", visual: "🎨 Visual", outro: "✏️ Outro" };
    const motivo = { fato: "❌ Fato errado", velha: "🕰️ Desatualizada", entrega: "🙊 Entrega a resposta", confusa: "🤔 Confusa", outro: "✏️ Outro" };
    const quando = (ms) => new Date(ms).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
    if (url.searchParams.get("formato") === "texto") {
      const txt = lista.map((r) => `• ${r.id} (${r.resposta}) · ${r.dica ? `dica ${r.dica.pos + 1}: "${r.dica.texto}"` : "a carta toda"} · ${(motivo[r.motivo] || r.motivo).replace(/^\S+\s/, "")}${r.nota ? " · " + r.nota : ""} · ${r.modo || "?"} · ${r.versao || "?"} · ${quando(r.quando)}`).join("\n");
      const txtP = problemas.map((r) => `• ${(catNome[r.cat] || r.cat).replace(/^\S+\s/, "")}${r.nota ? " · " + r.nota : ""} · ${r.modo || "?"} · ${r.versao || "?"} · ${quando(r.quando)}${r.anexo ? "\n  " + r.anexo : ""}`).join("\n");
      const txtS = sugestoes.map((r) => `• ${(sugNome[r.cat] || r.cat).replace(/^\S+\s/, "")} · ${r.nota} · ${r.modo || "?"} · ${r.versao || "?"} · ${quando(r.quando)}`).join("\n");
      return new Response(`Perfil JF · cartas reportadas (${lista.length})\n` + txt + `\n\nProblemas reportados (${problemas.length})\n` + txtP + `\n\nSugestões (${sugestoes.length})\n` + txtS + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
    }
    const e = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const chave = e(url.searchParams.get("chave"));
    const fotos = (r) =>
      r.img && r.imgs
        ? `<div class="imgs">${Array.from({ length: r.imgs }, (_, n) => { const u = e(`/reportes/img?chave=${encodeURIComponent(url.searchParams.get("chave") || "")}&id=${encodeURIComponent(r.img)}&n=${n}`); return `<a href="${u}" target="_blank"><img src="${u}" loading="lazy" alt="Imagem ${n + 1} do reporte"></a>`; }).join("")}</div>`
        : "";
    const itens = lista
      .map((r) => `<li><b>${e(r.id)}</b> · ${e(r.resposta)} <span>${e(r.categoria)}</span><br>${r.dica ? `Dica ${r.dica.pos + 1}: “${e(r.dica.texto)}”` : "A carta toda"}<br><em>${e(motivo[r.motivo] || r.motivo)}</em>${r.nota ? ` · ${e(r.nota)}` : ""}<small>${e(r.modo)} · ${e(r.versao)} · ${e(quando(r.quando))}</small>${fotos(r)}</li>`)
      .join("");
    const itensP = problemas
      .map((r) => `<li><b>${e(catNome[r.cat] || r.cat)}</b>${r.nota ? `<br>${e(r.nota)}` : ""}<small>${e(r.modo)} · ${e(r.versao)} · ${e(quando(r.quando))}</small>${fotos(r)}${r.anexo ? `<details><summary>Retrato da partida</summary><pre>${e(r.anexo)}</pre></details>` : ""}</li>`)
      .join("");
    const itensS = sugestoes.map((r) => `<li><b>${e(sugNome[r.cat] || r.cat)}</b><br>${e(r.nota)}<small>${e(r.modo)} · ${e(r.versao)} · ${e(quando(r.quando))}</small></li>`).join("");
    const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Cartas reportadas</title><style>body{font-family:system-ui,sans-serif;background:#12121c;color:#eee;margin:0;padding:16px;max-width:760px;margin:auto}h1{font-size:1.3rem}li{list-style:none;background:#1e1e2e;border-radius:12px;padding:12px;margin:10px 0;line-height:1.45}li span{opacity:.7;font-size:.85em}li small{display:block;opacity:.6;margin-top:4px}pre{white-space:pre-wrap;word-break:break-all;font-size:.8em;opacity:.85}.imgs img{width:110px;height:auto;border-radius:8px;margin:8px 8px 0 0;border:1px solid #333}em{color:#fbbf24;font-style:normal}a,button{color:#22d3ee}button{background:none;border:1px solid #e11d48;color:#fda4af;border-radius:10px;padding:10px 14px;margin-top:16px}</style></head><body><h1>⚑ Cartas reportadas (${lista.length})</h1><p><a href="?chave=${chave}&formato=texto">Ver como texto (pra copiar)</a></p><ul style="padding:0">${itens || "<li>Nenhuma carta reportada ainda.</li>"}</ul><h1>🐞 Problemas reportados (${problemas.length})</h1><ul style="padding:0">${itensP || "<li>Nenhum problema reportado ainda.</li>"}</ul><h1>💡 Sugestões (${sugestoes.length})</h1><ul style="padding:0">${itensS || "<li>Nenhuma sugestão ainda.</li>"}</ul><form method="post" action="/reportes/apagar" onsubmit="return confirm('Apagar todos os reportes?')"><input type="hidden" name="chave" value="${chave}"><button>🗑️ Apagar todos</button></form></body></html>`;
    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }
  async apagarReportes(req) {
    let chave = "";
    try {
      chave = (await req.formData()).get("chave");
    } catch (e) {}
    if (req.method !== "POST" || !this.senhaOk(chave)) return new Response("Senha errada.", { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    const st = this.ctx.storage;
    let lista;
    while ((lista = await st.list({ prefix: "r:", limit: 128 })).size) await st.delete([...lista.keys()]);
    while ((lista = await st.list({ prefix: "p:", limit: 128 })).size) await st.delete([...lista.keys()]);
    while ((lista = await st.list({ prefix: "s:", limit: 128 })).size) await st.delete([...lista.keys()]);
    while ((lista = await st.list({ prefix: "i:", limit: 128 })).size) await st.delete([...lista.keys()]);
    await st.put("nic", 0);
    await st.put("n", 0);
    await st.put("np", 0);
    await st.put("ns", 0);
    return new Response(null, { status: 303, headers: { Location: "/reportes?chave=" + encodeURIComponent(chave) } });
  }
  /* --- 11/2026 · Cadastro dos jogadores (instância "contas"; pedido do JF, ideia do Henrique) ---
     Opcional. Nick + PIN de 4 números. Guarda só o que o C.A.O.S. lembra do jogador (a ficha: partidas, acertos,
     última vez, último resultado...), nada pessoal. O PIN nunca fica guardado: só o resultado do PBKDF2 com sal.
     O login de cada aparelho é um token aleatório (guardado só como SHA-256). Até 6 aparelhos por nick. */
  async conta(acao, corpo, ip) {
    let d;
    try {
      d = JSON.parse(corpo);
    } catch (e) {
      return json({ erro: "json" }, 400);
    }
    const agora = Date.now();
    this.ritmoConta = this.ritmoConta || new Map();
    const rc = (this.ritmoConta.get(ip) || []).filter((x) => agora - x < 3600e3);
    if (rc.length >= 300) return json({ erro: "calma" }, 429);
    rc.push(agora);
    this.ritmoConta.set(ip, rc);
    const nick = String((d && d.nick) || "").replace(/[\u0000-\u001f<>&"'`\\]/g, "").trim().slice(0, 15);
    const k = contaChave(nick);
    if (k.length < 2) return json({ erro: "nick" }, 400);
    const st = this.ctx.storage;
    const rec = await st.get("c:" + k);
    if (acao === "existe") return json({ existe: !!rec, semPin: !!(rec && !rec.hash) });
    const pinOk = (pin) => /^\d{4}$/.test(String(pin || ""));
    const novoLogin = async (c) => {
      const token = [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");
      c.tokens = [await sha256hex(token)].concat(c.tokens || []).slice(0, 6);
      c.visto = agora;
      await st.put("c:" + k, c);
      return json({ ok: true, token, nick: c.nick, ficha: c.ficha || null });
    };
    const tokenOk = async (c) => !!(c && d.token && (c.tokens || []).includes(await sha256hex(String(d.token))));
    if (acao === "criar") {
      if (!pinOk(d.pin)) return json({ erro: "pin" }, 400);
      if (rec && rec.hash) return json({ erro: "existe" }, 409);
      const sal = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
      const c = rec || { nick, criado: agora, ficha: null };
      c.nick = nick;
      c.sal = sal;
      c.hash = await pinHash(String(d.pin), sal);
      c.falhas = null;
      c.tokens = [];
      return novoLogin(c);
    }
    if (acao === "entrar") {
      if (!rec) return json({ erro: "sem_conta" }, 404);
      if (!rec.hash) return json({ erro: "sem_pin" }, 409);
      const f = rec.falhas || { n: 0, ate: 0 };
      if (f.n >= 5 && agora < f.ate) return json({ erro: "bloqueado", ate: f.ate }, 429);
      if (!pinOk(d.pin) || (await pinHash(String(d.pin), rec.sal)) !== rec.hash) {
        f.n = f.ate && agora >= f.ate ? 1 : f.n + 1;
        f.ate = f.n >= 5 ? agora + 15 * 60e3 : 0;
        rec.falhas = f;
        await st.put("c:" + k, rec);
        return json({ erro: "pin", restam: Math.max(0, 5 - f.n) }, 401);
      }
      rec.falhas = null;
      return novoLogin(rec);
    }
    if (!(await tokenOk(rec))) return json({ erro: "login" }, 401);
    if (acao === "ficha") {
      rec.visto = agora;
      await st.put("c:" + k, rec);
      return json({ ok: true, nick: rec.nick, ficha: rec.ficha || null });
    }
    if (acao === "salvar") {
      const f = d.ficha && typeof d.ficha === "object" ? d.ficha : null;
      const txt = f ? JSON.stringify(f) : "";
      if (!f || txt.length > 8000) return json({ erro: "ficha" }, 400);
      rec.ficha = f;
      rec.visto = agora;
      await st.put("c:" + k, rec);
      return json({ ok: true });
    }
    if (acao === "sair") {
      const hx = await sha256hex(String(d.token));
      rec.tokens = (rec.tokens || []).filter((x) => x !== hx);
      await st.put("c:" + k, rec);
      return json({ ok: true });
    }
    return json({ erro: "acao" }, 404);
  }
  async todasContas() {
    const out = [];
    let ini = "c:";
    for (let i = 0; i < 50; i++) {
      const lista = await this.ctx.storage.list({ prefix: "c:", start: ini, limit: 256 });
      if (!lista.size) break;
      for (const [chave, v] of lista) if (chave !== ini || i === 0) out.push([chave, v]);
      const ult = [...lista.keys()].pop();
      if (lista.size < 256) break;
      ini = ult;
    }
    const vistos = new Set();
    return out.filter(([c]) => (vistos.has(c) ? false : vistos.add(c)));
  }
  async paginaContas(url) {
    if (!this.senhaOk(url.searchParams.get("chave"))) return new Response("Senha errada.", { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    const lista = (await this.todasContas()).map(([, c]) => c).sort((a, b) => (b.visto || 0) - (a.visto || 0));
    if (url.searchParams.get("formato") === "json") {
      const limpa = lista.map((c) => ({ nick: c.nick, criado: c.criado, visto: c.visto, semPin: !c.hash, aparelhos: (c.tokens || []).length, ficha: c.ficha || null }));
      return new Response(JSON.stringify(limpa, null, 1), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Content-Disposition": "attachment; filename=cadastros-perfil-jf.json" } });
    }
    const e = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const quando = (ms) => (ms ? new Date(ms).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) : "?");
    const chave = e(url.searchParams.get("chave"));
    const form = (acao, nick, rotulo, pergunta, cor) =>
      `<form method="post" action="/contas/${acao}" onsubmit="return confirm('${pergunta}')"><input type="hidden" name="chave" value="${chave}"><input type="hidden" name="nick" value="${e(nick)}"><button style="border-color:${cor}">${rotulo}</button></form>`;
    const itens = lista
      .map((c) => {
        const f = c.ficha || {};
        return `<li><b>${e(c.nick)}</b>${c.hash ? "" : " <em>· PIN zerado (cria outro na próxima vez)</em>"}<small>Criado ${e(quando(c.criado))} · visto ${e(quando(c.visto))} · ${(c.tokens || []).length} aparelho(s) · ${f.partidas || 0} partida(s), ${f.vitorias || 0} vitória(s)</small><div class="acoes">${form("pin", c.nick, "🔑 Zerar PIN", "Zerar o PIN de " + e(c.nick) + "? A memória continua.", "#fbbf24")}${form("apagar", c.nick, "🗑️ Apagar", "Apagar o cadastro e a memória de " + e(c.nick) + "?", "#e11d48")}</div></li>`;
      })
      .join("");
    const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Cadastros</title><style>body{font-family:system-ui,sans-serif;background:#12121c;color:#eee;margin:0;padding:16px;max-width:760px;margin:auto}h1{font-size:1.3rem}li{list-style:none;background:#1e1e2e;border-radius:12px;padding:12px;margin:10px 0;line-height:1.45}li small{display:block;opacity:.7;margin-top:4px}em{color:#fbbf24;font-style:normal}a{color:#22d3ee}.acoes{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}button{background:none;border:1px solid #22d3ee;color:#eee;border-radius:10px;padding:8px 12px}input[type=number]{width:70px;background:#1e1e2e;color:#eee;border:1px solid #555;border-radius:8px;padding:6px}</style></head><body><h1>👤 Cadastros dos jogadores (${lista.length})</h1><p><a href="?chave=${chave}&formato=json">Baixar tudo (JSON)</a></p><form method="post" action="/contas/limpar" onsubmit="return confirm('Apagar quem não aparece há mais desses dias?')"><input type="hidden" name="chave" value="${chave}">Limpar quem sumiu há mais de <input type="number" name="dias" value="365" min="30"> dias <button>🧹 Limpar</button></form><ul style="padding:0">${itens || "<li>Nenhum cadastro ainda.</li>"}</ul></body></html>`;
    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }
  async adminContas(acao, req) {
    let fd = null;
    try {
      fd = await req.formData();
    } catch (e) {}
    const chave = fd && fd.get("chave");
    if (req.method !== "POST" || !this.senhaOk(chave)) return new Response("Senha errada.", { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    const st = this.ctx.storage;
    const k = contaChave(fd.get("nick"));
    if (acao === "pin" && k) {
      const c = await st.get("c:" + k);
      if (c) {
        c.hash = null;
        c.sal = null;
        c.tokens = [];
        c.falhas = null;
        await st.put("c:" + k, c);
      }
    } else if (acao === "apagar" && k) await st.delete("c:" + k);
    else if (acao === "limpar") {
      const dias = Math.max(30, Number(fd.get("dias")) || 365);
      const limite = Date.now() - dias * 864e5;
      const velhos = (await this.todasContas()).filter(([, c]) => (c.visto || c.criado || 0) < limite).map(([ch]) => ch);
      for (let i = 0; i < velhos.length; i += 128) await st.delete(velhos.slice(i, i + 128));
    }
    return new Response(null, { status: 303, headers: { Location: "/contas?chave=" + encodeURIComponent(chave) } });
  }
  conectar(url, ip) {
    const id = url.searchParams.get("id") || "";
    const token = url.searchParams.get("token") || "";
    const key = url.searchParams.get("key") || "";
    const par = new WebSocketPair();
    const [cliente, servidor] = [par[0], par[1]];
    const recusar = (tipo, msg) => {
      servidor.accept();
      servidor.send(JSON.stringify({ type: tipo, payload: { msg } }));
      servidor.close(1008, msg);
      return new Response(null, { status: 101, webSocket: cliente });
    };
    if (!id || !token || !key) return recusar("ERROR", "No id, token, or key supplied to websocket server");
    if (key !== CHAVE) return recusar("INVALID-KEY", "Invalid key provided");
    if (!idValido(id)) return recusar("ERROR", "Invalid id");
    // o mesmo id já está aqui: se é o mesmo aparelho voltando (mesmo token) ou um aparelho que sumiu,
    // o novo assume; se é outro aparelho vivo, o id está ocupado (o jogo trata: outro código ou outro host)
    let herdada = null; // o mesmo aparelho voltando (mesmo token) mantém o anúncio da sala (revisão 1.7.10)
    for (const ws of this.ctx.getWebSockets(id)) {
      const a = ws.deserializeAttachment();
      if (!a || a.morto) continue;
      if (a.token === token || Date.now() - a.visto > MORTO_MS) {
        if (a.token === token && a.info) herdada = a.info;
        ws.serializeAttachment({ ...a, morto: true });
        try {
          ws.close(1000, "substituido");
        } catch (e) {}
      } else return recusar("ID-TAKEN", "ID is taken");
    }
    this.ctx.acceptWebSocket(servidor, [id]);
    const agora = Date.now();
    servidor.serializeAttachment({ id, token, rede: rede(ip), visto: agora, desde: agora, info: herdada });
    servidor.send(JSON.stringify({ type: "OPEN" }));
    return new Response(null, { status: 101, webSocket: cliente });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > MAX_MSG) return;
    const a = ws.deserializeAttachment();
    if (!a || a.morto) return;
    a.visto = Date.now();
    ws.serializeAttachment(a);
    let m;
    try {
      m = JSON.parse(msg);
    } catch (e) {
      return;
    }
    if (!m || m.type === "HEARTBEAT" || !TIPOS.includes(m.type)) return;
    const dst = typeof m.dst === "string" ? m.dst : "";
    if (!dst) {
      if (m.type === "LEAVE") {
        a.morto = true;
        ws.serializeAttachment(a);
        try {
          ws.close(1000, "saiu");
        } catch (e) {}
      }
      return;
    }
    const alvo = this.vivo(dst);
    if (alvo) {
      try {
        alvo.ws.send(JSON.stringify({ type: m.type, src: a.id, dst, payload: m.payload }));
        return;
      } catch (e) {
        alvo.a.morto = true;
        try {
          alvo.ws.serializeAttachment(alvo.a);
        } catch (x) {}
        try {
          ws.send(JSON.stringify({ type: "LEAVE", src: dst, dst: a.id }));
        } catch (x) {}
        return;
      }
    }
    // ninguém com esse id: o PeerJS de quem chamou avisa "peer-unavailable" (sala não existe ainda)
    if (m.type === "OFFER") {
      try {
        ws.send(JSON.stringify({ type: "EXPIRE", src: dst, dst: a.id }));
      } catch (e) {}
    }
  }
  webSocketClose(ws, code) {
    try {
      ws.close(code === 1005 || code === 1006 ? 1000 : code, "fechou");
    } catch (e) {}
  }
  webSocketError(ws) {
    try {
      ws.close(1011, "erro");
    } catch (e) {}
  }
  salas(ip) {
    const minha = rede(ip);
    const lista = [];
    if (!minha) return lista;
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (!a || a.morto || Date.now() - a.visto > MORTO_MS || a.rede !== minha || !a.id.startsWith(PREFIXO_SALA)) continue;
      // só aparece a sala que o host anunciou (o Júnior não anuncia) e sem nome de ninguém
      const i = a.info;
      if (!i || !i.listar) continue;
      lista.push({ sala: a.id.slice(PREFIXO_SALA.length).toUpperCase(), modo: i.modo || null, jogadores: i.jogadores || 0, desde: a.desde });
    }
    return lista.sort((x, y) => y.desde - x.desde).slice(0, 12);
  }
  contarSala(corpo, ip) {
    let d;
    try {
      d = JSON.parse(corpo);
    } catch (e) {
      return json({ erro: "json" }, 400);
    }
    const sala = String((d && d.sala) || "").toLowerCase();
    if (!/^[a-z0-9]{3,8}$/.test(sala)) return json({ erro: "sala" }, 400);
    const v = this.vivo(PREFIXO_SALA + sala);
    // só quem está na mesma rede do host atualiza o cartão da sala
    if (!v || v.a.rede !== rede(ip)) return json({ erro: "sem_sala" }, 404);
    const limpa = (s, n) => String(s || "").replace(/[<>&"'`\\\u0000-\u001f\u200b-\u200f\u2028-\u202e]/g, "").slice(0, n) || null;
    v.a.info = { listar: d.listar !== false, modo: limpa(d.modo, 24), jogadores: Math.max(0, Math.min(12, d.jogadores | 0)) };
    v.ws.serializeAttachment(v.a);
    return json({ ok: true });
  }
}
