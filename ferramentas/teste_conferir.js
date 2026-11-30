#!/usr/bin/env node
// 2.0.7 (base do Perfil às Cegas, pedido do JF em 30/11/2026): confere o juiz de resposta digitada (05z4).
//   1. exemplos do JF: "Einstein" vale pra "Albert Einstein", erro de digitação passa, "Pato" não vira "Rato";
//   2. em TODAS as cartas: a própria resposta vale, e com 1 letra trocada (respostas de 8+ letras) também vale;
//   3. falso positivo: a resposta de outra carta da MESMA categoria quase nunca vale (lista os casos);
//   4. resposta de outra categoria vira "absurdo".
//   node ferramentas/teste_conferir.js [mestre.html]
"use strict";
const { acharMestre, abrirNavegador } = require("./_navegador");
const ARQ = acharMestre(process.argv.slice(2).find((a) => a.endsWith(".html")));
(async () => {
  const b = await abrirNavegador();
  const page = await b.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.route(/fonts\./, (r) => r.abort());
  await page.goto("file://" + ARQ);
  await page.waitForFunction(() => typeof conferirResposta === "function" && typeof ADULT_CARDS !== "undefined" && ADULT_CARDS.length > 500);
  const r = await page.evaluate(() => {
    const out = {};
    const C = (id) => ADULT_CARDS.find((c) => c.id === id) || ADULT_CARDS.find((c) => c.answer === id);
    const v = (resp, chute) => conferirResposta(C(resp), chute).v;
    const falso = { answer: "Albert Einstein", category: "PESSOA", aceitas: [] };
    out.sobrenomeVale = conferirResposta(falso, "Einstein").v === "certo";
    out.primeiroNomeQuase = conferirResposta(falso, "Albert").v === "quase";
    out.digitacaoVale = conferirResposta(falso, "Albert Einstien").v === "certo" && conferirResposta(falso, "albert einstein!").v === "certo";
    out.patoNaoViraRato = conferirResposta({ answer: "Rato", category: "ANIMAL" }, "Pato").v !== "certo";
    out.hifenEspaco = conferirResposta({ answer: "Beija-flor", category: "ANIMAL" }, "beija flor").v === "certo";
    out.acento = conferirResposta({ answer: "São Paulo", category: "LUGAR" }, "sao paulo").v === "certo";
    out.aceita = conferirResposta({ answer: "Ônibus", category: "COISA", aceitas: ["busão"] }, "Busao").v === "certo";
    out.anoCerto = conferirResposta({ answer: "2001", category: "ANO" }, "foi em 2001").v === "certo";
    out.anoQuase = conferirResposta({ answer: "2001", category: "ANO" }, "2002").v === "quase";
    out.anoErrado = conferirResposta({ answer: "2001", category: "ANO" }, "1990").v === "errado";
    out.genericaNaoVale = conferirResposta({ answer: "Monte Everest", category: "LUGAR" }, "Monte").v === "errado";
    out.pedacoQuase = conferirResposta({ answer: "Monte Everest", category: "LUGAR" }, "Everest").v === "quase";
    // em todas as cartas
    const todas = ADULT_CARDS.filter((c) => c.answer && c.category);
    out.propriaRespostaVale = todas.filter((c) => conferirResposta(c, c.answer).v !== "certo").map((c) => c.answer).slice(0, 5);
    out.propriaRespostaValeOk = out.propriaRespostaVale.length === 0;
    // troca uma letra no meio da MAIOR palavra (como quem digita rápido)
    const troca = (t) => {
      const ws = t.split(" ");
      const k = ws.reduce((m, w, i) => (w.length > ws[m].length ? i : m), 0);
      const w = ws[k];
      let i = Math.floor(w.length / 2);
      while (i < w.length - 1 && !/[a-záéíóúâêôãõç]/i.test(w[i])) i++; // troca letra, não hífen
      ws[k] = w.slice(0, i) + (w[i] === "x" ? "z" : "x") + w.slice(i + 1);
      return ws.join(" ");
    };
    const longas = todas.filter((c) => c.category !== "ANO" && conferirJunto(c.answer).length >= 8);
    out.umaLetraErradaVale = longas.filter((c) => conferirResposta(c, troca(c.answer)).v !== "certo").map((c) => c.answer).slice(0, 5);
    out.umaLetraErradaValeOk = out.umaLetraErradaVale.length === 0;
    // falso positivo dentro da mesma categoria
    const fp = [];
    const porCat = {};
    todas.forEach((c) => (porCat[c.category] = porCat[c.category] || []).push(c));
    Object.values(porCat).forEach((lista) => {
      lista.forEach((a) =>
        lista.forEach((bb) => {
          if (a === bb || conferirJunto(a.answer) === conferirJunto(bb.answer)) return;
          if (conferirResposta(a, bb.answer).v === "certo") fp.push(bb.answer + " → " + a.answer);
        }),
      );
    });
    out.falsosPositivos = fp.slice(0, 20);
    out.falsosPositivosQtd = fp.length;
    out.semFalsoPositivo = fp.length === 0;
    // absurdo
    const lugar = todas.find((c) => c.category === "LUGAR" && conferirJunto(c.answer).length >= 6);
    const pessoa = todas.find((c) => c.category === "PESSOA");
    out.absurdo = conferirResposta(pessoa, lugar.answer).v === "absurdo";
    out.cobraNaoViraCabra = v("Cabra", "Cobra") !== "certo" && v("Grifo", "Grilo") !== "certo";
    return out;
  });
  const checks = Object.entries(r).filter(([k, v]) => typeof v === "boolean");
  checks.forEach(([k, ok]) => console.log((ok ? "ok     " : "FALHOU ") + k));
  if (r.falsosPositivosQtd) console.log("Falsos positivos (" + r.falsosPositivosQtd + "): " + r.falsosPositivos.join(" | "));
  if (!r.propriaRespostaValeOk) console.log("Não vale a própria resposta: " + r.propriaRespostaVale.join(" | "));
  if (!r.umaLetraErradaValeOk) console.log("1 letra errada não vale: " + r.umaLetraErradaVale.join(" | "));
  if (erros.length) console.log("Erros na página: " + erros.slice(0, 3).join(" | "));
  await b.close();
  const tudo = checks.every((x) => x[1]) && !erros.length;
  console.log(tudo ? "CONFERIR OK" : "CONFERIR COM PROBLEMA");
  process.exit(tudo ? 0 : 1);
})();
