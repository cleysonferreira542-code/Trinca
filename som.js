/* Sons e música feitos na hora pelo navegador, sem arquivo nenhum. */
const Som = (() => {
  "use strict";
  let ctx = null, geral, cama, notas = [], filtro, eco, sons = true, musica = false, prox = 0, quem = "jarvis";
  const ACORDE = { jarvis: [55, 82.41, 110, 164.81], sexta: [65.41, 98, 130.81, 196], ultron: [51.91, 77.78, 103.83, 146.83] };
  const ESCALA = { jarvis: [440, 523.25, 659.25, 783.99], sexta: [523.25, 659.25, 783.99, 987.77, 1174.66], ultron: [207.65, 246.94, 311.13, 369.99] };
  const acorda = () => {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    if (!ctx) {
      ctx = new AC(); geral = ctx.createGain(); geral.gain.value = .8; geral.connect(ctx.destination);
      cama = ctx.createGain(); cama.gain.value = 0; filtro = ctx.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = 420; filtro.Q.value = 2; filtro.connect(cama); cama.connect(geral);
      eco = ctx.createDelay(1); eco.delayTime.value = .42; const volta = ctx.createGain(); volta.gain.value = .45; eco.connect(volta); volta.connect(eco); eco.connect(cama);
      ACORDE[quem].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i % 2 ? "triangle" : "sawtooth"; o.frequency.value = f; o.detune.value = i * 4 - 6; g.gain.value = [.3, .2, .16, .1][i]; o.connect(g); g.connect(filtro); o.start(); notas.push(o); });
    }
    if (ctx.state === "suspended") ctx.resume(); return true;
  };
  const toque = (f, dur, vol, tipo, para, quando = 0) => {
    if (!ctx) return; const t = ctx.currentTime + quando, o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (para) o.frequency.exponentialRampToValueAtTime(para, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(geral); o.start(t); o.stop(t + dur + .02);
  };
  const subir = (v, s = 1.2) => { if (ctx) { cama.gain.cancelScheduledValues(ctx.currentTime); cama.gain.setTargetAtTime(v, ctx.currentTime, s / 3); } };
  return {
    acorda, get ctx() { return ctx; },
    clique() { if (sons && acorda()) toque({ jarvis: 660, sexta: 990, ultron: 196 }[quem], .09, .07, quem === "ultron" ? "square" : "sine"); },
    virar(q) { quem = q; if (!ctx) return; ACORDE[q].forEach((f, i) => notas[i].frequency.setTargetAtTime(f, ctx.currentTime, .5)); if (sons) { const e = ESCALA[q]; toque(e[0], .35, .06, q === "ultron" ? "sawtooth" : "sine"); toque(e[2], .5, .05, q === "ultron" ? "sawtooth" : "sine", 0, .09); } },
    acender(i) { if (sons && acorda()) { toque([220, 330, 146][i], .9, .11, i === 2 ? "sawtooth" : "sine", [440, 660, 73][i]); toque([880, 1320, 292][i], .5, .035, "sine", 0, .12); } },
    certo() { if (sons && acorda()) [523.25, 659.25, 783.99].forEach((f, i) => toque(f, .4, .06, "sine", 0, i * .09)); },
    musica(v) { musica = v; if (v) acorda(); subir(v ? .075 : 0); },
    baixar(v) { if (musica) subir(v ? .025 : .075, .5); },
    sons(v) { sons = v; }, get tocando() { return musica; }, get comSons() { return sons; },
    passo(t) {
      if (!ctx || !musica) return; filtro.frequency.setTargetAtTime(380 + 220 * Math.sin(t * .17), ctx.currentTime, .4);
      if (t > prox) { prox = t + 1.6 + Math.random() * 2.6; const e = ESCALA[quem], o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime; o.type = "sine"; o.frequency.value = e[Math.floor(Math.random() * e.length)]; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.22, n + .03); g.gain.exponentialRampToValueAtTime(.0001, n + 1.8); o.connect(g); g.connect(cama); g.connect(eco); o.start(); o.stop(n + 1.9); }
    }
  };
})();
