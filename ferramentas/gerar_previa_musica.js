#!/usr/bin/env node
// 2.0.9.4 (pedido do JF: músicas da lojinha e do intervalo): gera a prévia em .wav de uma faixa da trilha do jogo
// (a música é feita no WebAudio, sem arquivo; a prévia é pro JF ouvir fora do jogo).
//   node ferramentas/gerar_previa_musica.js loja|intervalo [segundos] [saida.wav]
"use strict";
const fs = require("fs");
const path = require("path");
const { acharMestre, abrirNavegador } = require("./_navegador");
const faixa = process.argv[2] || "loja";
const seg = Number(process.argv[3]) || 24;
const saida = process.argv[4] || path.join(__dirname, "..", "docs", `musica_${faixa}_previa.wav`);
(async () => {
  const b = await abrirNavegador();
  const p = await b.newPage();
  await p.route(/fonts\.|peerjs|workers\.dev|google/, (r) => r.abort());
  await p.goto("file://" + acharMestre());
  await p.waitForFunction(() => typeof lojaMusicaPrevia === "function");
  const dados = await p.evaluate(
    async ([f, s]) => {
      const buf = await lojaMusicaPrevia(s, f);
      const ch = buf.getChannelData(0);
      return Array.from(ch, (x) => Math.max(-1, Math.min(1, x)));
    },
    [faixa, seg],
  );
  await b.close();
  // a prévia sai normalizada (pico 0,85) pra dar pra ouvir; no jogo ela toca bem baixinha (LOJA_MUSICA_NIVEL)
  const pico = dados.reduce((m, x) => Math.max(m, Math.abs(x)), 0) || 1;
  for (let i = 0; i < dados.length; i++) dados[i] = (dados[i] / pico) * 0.85;
  const sr = 44100,
    n = dados.length,
    wav = Buffer.alloc(44 + n * 2);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + n * 2, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sr, 24);
  wav.writeUInt32LE(sr * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round(dados[i] * 32767), 44 + i * 2);
  fs.writeFileSync(saida, wav);
  console.log(`Prévia (${faixa}, ${seg} s): ${saida}`);
})();
