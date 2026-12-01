#!/usr/bin/env node
// 2.0 (pedido do JF, 30/11/2026: "o avatar não tem que ter fundo, tem que ser animado, igual na Carteira"): a tela de
// carregamento aparece ANTES do jogo rodar, então não dá pra usar o avatar vivo (JS). Este script tira o desenho pronto
// das formas do avatar (sem fundo, sem os pedacinhos que dependem do JS, só os acessórios ligados) e grava em
// src/html/02-corpo.html, entre os marcadores avatar-carregando. O piscar, a boca e o flutuar vêm só do CSS
// (13-tela-inicial.css). Rodar de novo quando o desenho do avatar mudar:  node ferramentas/gerar_avatar_carregando.js
const fs = require("fs");
const path = require("path");
const { acharMestre, abrirNavegador } = require("./_navegador");
const FORMAS = ["crupie", "pensando", "guia", "feliz"]; // 2.0: o Crupiê (embaralha) abre; depois a sequência da proposta
(async () => {
  const b = await abrirNavegador();
  const p = await b.newPage();
  await p.route(/fonts\./, (r) => r.abort());
  await p.goto("file://" + acharMestre(process.argv[2]));
  await p.waitForFunction(() => typeof CaosAvatar === "object");
  const svgs = await p.evaluate((formas) => {
    CaosAvatar.configurarAvatar({ menosMovimento: () => true });
    return formas.map((f) => {
      const el = document.createElement("div");
      document.body.appendChild(el);
      const av = CaosAvatar.criarAvatar(el, { tamanho: "grande", forma: f });
      av.mostrar(f, { imediato: true });
      if (av._bocaPos) av._bocaPos(); // 2.0.9.2: a boca de fala já sai no lugar da boca da forma (o CSS faz ela falar)
      const svg = el.querySelector("svg");
      svg.querySelector(".av-particulas")?.replaceChildren();
      svg.querySelectorAll(".acc:not(.on)").forEach((g) => g.remove());
      const cor = CaosAvatar.FORMAS[f].cor;
      const html = svg.outerHTML.replace(/\s+/g, " ");
      el.remove();
      return { f, cor, html };
    });
  }, FORMAS);
  await b.close();
  const filtro =
    '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><filter id="av-brilho" filterUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="520"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>';
  const bloco =
    "<!-- avatar-carregando:inicio (gerado por ferramentas/gerar_avatar_carregando.js; não edite à mão) -->\n    " +
    filtro +
    "\n    " +
    svgs.map((s, i) => `<div class="caos-avatar caos-avatar-grande carr-av carr-av-${i + 1}" data-forma="${s.f}" style="--cor:${s.cor}" aria-hidden="true">${s.html}</div>`).join("\n    ") +
    "\n    <!-- avatar-carregando:fim -->";
  const arq = path.join(__dirname, "..", "src", "html", "02-corpo.html");
  const html = fs.readFileSync(arq, "utf8");
  const re = /<!-- avatar-carregando:inicio[\s\S]*?<!-- avatar-carregando:fim -->/;
  if (!re.test(html)) throw new Error("Não achei os marcadores avatar-carregando em src/html/02-corpo.html");
  fs.writeFileSync(arq, html.replace(re, bloco));
  console.log("Avatar da tela de carregamento: " + svgs.map((s) => `${s.f} (${(s.html.length / 1024).toFixed(1)} KB)`).join(", "));
})();
