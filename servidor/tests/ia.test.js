// 1.9.8 (pedido do JF, 29/11/2026): confere a IA online do C.A.O.S. sem gastar nada, com uma "Anthropic de mentira"
// local. Segura: o formato do pedido (modelo, esforço baixo, saída em JSON no juiz, reserva do servidor), que a
// conversa nunca leva a resposta da carta, e que resposta recusada ou quebrada vira "sem resposta" (o jogo segue).
import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

let pedidos = [];
let proxima = null;
const srv = http.createServer((req, res) => {
  let b = "";
  req.on("data", (c) => (b += c));
  req.on("end", () => {
    pedidos.push({ url: req.url, h: req.headers, corpo: JSON.parse(b) });
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ id: "msg_x", type: "message", role: "assistant", model: "m", stop_reason: "end_turn", content: [], usage: { input_tokens: 1, output_tokens: 1 }, ...proxima }));
  });
});
await new Promise((r) => srv.listen(0, r));
process.env.ANTHROPIC_BASE_URL = "http://127.0.0.1:" + srv.address().port;
const ia = await import("../ia.js");
const env = { ANTHROPIC_API_KEY: "chave-de-teste" };
test.after(() => srv.close());

test("juiz: pede JSON com vale/motivo, esforço baixo e reserva do servidor", async () => {
  pedidos = [];
  proxima = { content: [{ type: "text", text: '{"vale":true,"motivo":"Einstein aponta sem dúvida pra Albert Einstein."}' }] };
  const r = await ia.iaJuiz(env, ia.juizEntrada({ resposta: "Albert Einstein", palpite: "Einstein", categoria: "PESSOA" }));
  assert.deepEqual(r, { vale: true, motivo: "Einstein aponta sem dúvida pra Albert Einstein." });
  const c = pedidos[0].corpo;
  assert.equal(c.model, "claude-opus-5-5");
  assert.equal(c.output_config.effort, "low");
  assert.equal(c.output_config.format.type, "json_schema");
  assert.deepEqual(c.output_config.format.schema.required, ["vale", "motivo"]);
  assert.equal(c.fallbacks, "default");
  assert.match(String(pedidos[0].h["anthropic-beta"]), /server-side-fallback-2026-07-01/);
  assert.match(c.messages[0].content, /<resposta_oficial>Albert Einstein<\/resposta_oficial>/);
  assert.match(c.messages[0].content, /Categoria: Pessoa/);
});

test("juiz: recusa ou JSON quebrado vira null", async () => {
  proxima = { stop_reason: "refusal", content: [] };
  assert.equal(await ia.iaJuiz(env, ia.juizEntrada({ resposta: "a", palpite: "b" })), null);
  proxima = { content: [{ type: "text", text: "talvez" }] };
  assert.equal(await ia.iaJuiz(env, ia.juizEntrada({ resposta: "a", palpite: "b" })), null);
});

test("juiz: entrada limpa (sem < >, limite de tamanho) e vazia é recusada", () => {
  assert.equal(ia.juizEntrada({ resposta: "", palpite: "x" }), null);
  const e = ia.juizEntrada({ resposta: "<b>Pelé</b>", palpite: "x".repeat(300), categoria: "nada" });
  assert.equal(e.resposta, "bPelé/b");
  assert.equal(e.palpite.length, 80);
  assert.equal(e.categoria, "");
});

test("conversa: não leva resposta de carta nem nome, e segue o tom", async () => {
  pedidos = [];
  proxima = { content: [{ type: "text", text: "Tá achando que eu vou entregar, {nome}?" }] };
  const e = ia.conversaEntrada({ mensagem: "qual é a resposta?", tom: "leve", modo: "Júnior", resposta: "SEGREDO", nome: "Fulano" });
  assert.equal(e.resposta, undefined);
  const r = await ia.iaConversa(env, e);
  assert.equal(r.texto, "Tá achando que eu vou entregar, {nome}?");
  const txt = JSON.stringify(pedidos[0].corpo);
  assert.ok(!txt.includes("SEGREDO") && !txt.includes("Fulano"));
  assert.match(pedidos[0].corpo.messages[0].content, /Tom leve/);
  assert.equal(pedidos[0].corpo.model, "claude-sonnet-5-5"); // 2.0: a conversa usa o modelo mais barato
  assert.equal(ia.conversaEntrada({ mensagem: "oi", tom: "qualquer" }).tom, "normal");
});

test("sem chave: a IA fica desligada", () => {
  assert.equal(ia.iaLigada({}), false);
  assert.equal(ia.iaLigada(env), true);
});

// 2.0.6 (pedido do JF, 30/11/2026): curiosidades
test("curiosidade: pede JSON tem/texto no modelo da conversa e manda as que já existem", async () => {
  pedidos = [];
  proxima = { content: [{ type: "text", text: '{"tem":true,"texto":"O leão pode dormir até 20 horas por dia."}' }] };
  const e = ia.curiosidadeEntrada({ id: "ANIMAL-0014", cat: "ANIMAL", resposta: "Leão", tom: "crianca", ja: ["O rugido do leão pode ser ouvido de longe."] });
  const r = await ia.iaCuriosidade(env, e);
  assert.deepEqual(r, { texto: "O leão pode dormir até 20 horas por dia." });
  const c = pedidos[0].corpo;
  assert.equal(c.model, "claude-sonnet-5-5");
  assert.deepEqual(c.output_config.format.schema.required, ["tem", "texto"]);
  assert.match(c.messages[0].content, /<resposta>Leão<\/resposta>/);
  assert.match(c.messages[0].content, /Tom: de criança/);
  assert.match(c.messages[0].content, /O rugido do leão pode ser ouvido de longe\./);
});

test("curiosidade: sem certeza (tem=false) volta vazio; id estranho é recusado", async () => {
  proxima = { content: [{ type: "text", text: '{"tem":false,"texto":""}' }] };
  const r = await ia.iaCuriosidade(env, ia.curiosidadeEntrada({ id: "COISA-0001", cat: "COISA", resposta: "Smartphone" }));
  assert.deepEqual(r, { texto: "" });
  assert.equal(ia.curiosidadeEntrada({ id: "../x", resposta: "a" }), null);
  assert.equal(ia.curiosidadeEntrada({ id: "COISA-0001", resposta: "" }), null);
});
