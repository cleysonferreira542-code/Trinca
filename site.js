(() => {
"use strict";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const A = typeof AJUSTES === "object" ? AJUSTES : { nomes: {}, comVoz: false, baixar: {} };
const DENTRO = window.DENTRO || { voz: {}, figuras: {} };
const figura = q => DENTRO.figuras[q] || "figuras/" + q + ".svg";
const guarda = { le(k) { try { return localStorage.getItem(k); } catch { return null; } }, poe(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const cria = (tag, dados = {}, ...filhos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(dados)) k === "texto" ? e.textContent = comNomes(v) : k in e && k !== "style" ? e[k] = v : e.setAttribute(k, v);
  e.append(...filhos.filter(x => x != null)); return e;
};
const img = (q, t) => cria("img", { src: figura(q), alt: "", width: t, height: t });

/* ---------- nomes ---------- */
const trocas = Object.entries(A.nomes).filter(([a, b]) => b && a !== b), mapa = Object.fromEntries(trocas);
const comNomes = t => trocas.length ? String(t).replace(new RegExp(Object.keys(mapa).join("|"), "g"), x => mapa[x]) : t;
if (trocas.length) {
  const anda = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (anda.nextNode()) if (!/SCRIPT|STYLE/.test(anda.currentNode.parentNode.nodeName)) anda.currentNode.data = comNomes(anda.currentNode.data);
  $$("[aria-label]").forEach(e => e.setAttribute("aria-label", comNomes(e.getAttribute("aria-label"))));
}

/* ---------- voz: o desenho do volume (ONDAS) mexe o núcleo ---------- */
let comSom = !!A.comVoz, voz = null, aoParar = null;
const calar = fim => {
  if (voz) { voz.a.onended = voz.a.onerror = null; voz.a.pause(); voz = null; Som.baixar(false); }
  Nucleo.forca(0); if (aoParar) { const f = aoParar; aoParar = null; f(fim === true); }
};
/* quando a voz vem dentro da página, ela toca pelo mesmo caminho dos sons: há lugares que bloqueiam o áudio comum */
const falaDentro = dado => {
  const ctx = Som.ctx; let fonte = null, inicio = 0, parou = false;
  const o = { duration: 0, onended: null, onerror: null, get currentTime() { return fonte ? Math.max(0, ctx.currentTime - inicio) : 0; }, pause() { parou = true; if (fonte) { fonte.onended = null; try { fonte.stop(); } catch {} } },
    async play() { const b = atob(dado.split(",")[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const som = await ctx.decodeAudioData(u.buffer); if (parou) return; o.duration = som.duration; fonte = ctx.createBufferSource(); fonte.buffer = som; fonte.connect(ctx.destination); fonte.onended = () => o.onended && o.onended(); inicio = ctx.currentTime; fonte.start(); } };
  return o;
};
const tocar = (qual, fim, marcas) => {
  calar(); const dado = DENTRO.voz[qual], a = dado && Som.acorda() ? falaDentro(dado) : new Audio(dado || "voz/" + qual + ".mp3"); voz = { a, onda: ONDAS[qual] || "", marcas: (marcas || []).slice() }; aoParar = fim || null; Som.baixar(true);
  a.onended = () => voz && voz.a === a && calar(true); a.onerror = () => voz && voz.a === a && calar(); a.play().catch(() => { if (voz && voz.a === a) { calar(); bilhete("Não consegui tocar a voz aqui. O texto está na tela."); } });
};
const volume = t => voz ? (+voz.onda[Math.floor(voz.a.currentTime * 20)] || 0) / 9 : 0;
const desenhaOnda = (tela, t, v) => {
  const c = tela.getContext("2d"), w = tela.width, h = tela.height, n = Math.floor(w / 14); c.clearRect(0, 0, w, h); c.fillStyle = getComputedStyle(tela).getPropertyValue("--cor");
  for (let i = 0; i < n; i++) { const m = Math.sin(Math.PI * (i + .5) / n), a = 4 + m * h * .9 * (v * (.45 + .55 * Math.abs(Math.sin(i * 1.7 + t * 11))) + .03 * (1 + Math.sin(i * .5 + t * 2))); c.fillRect(i * 14 + 4, (h - a) / 2, 6, a); }
};
Nucleo.aCada(t => {
  const v = volume(t); Nucleo.forca(v); Som.passo(t);
  $("#marca").classList.toggle("falando-topo", !!voz);
  while (voz && voz.marcas.length && voz.a.duration && voz.a.currentTime / voz.a.duration >= voz.marcas[0][0]) marcaFicha(voz.marcas.shift()[1]);
  $$(".area.aberta canvas.onda").forEach(o => o.offsetParent && desenhaOnda(o, t, v));
});

/* ---------- botões de escuta: a voz é só da Sexta-Feira ---------- */
const escutar = (b, k, onda) => {
  const texto = b.lastChild.textContent;
  b.onclick = () => { if (b.dataset.on) { delete b.dataset.on; b.lastChild.textContent = texto; b.classList.remove("on"); return calar(); } falar(k, b, texto); }; b.dataset.voz = k; return b;
};
const falar = (k, b, texto) => {
  calar(); if (b) { b.dataset.on = 1; b.lastChild.textContent = "Parar"; b.classList.add("on"); }
  const volta = () => { marcaFicha(); if (b) { delete b.dataset.on; b.lastChild.textContent = texto; b.classList.remove("on"); } };
  const dono = Object.keys(IRMAOS).find(x => IRMAOS[x].voz === k);
  /* fichas e leis passam uma por uma enquanto ela explica */
  const fila = k === "tres" ? ["sexta", "jarvis", "ultron"].map(q => [IRMAOS[q].voz, q]) : k === "leis" ? [["rob-0"], ["rob-1", "lei1"], ["rob-2", "lei2"], ["rob-3", "lei3"], ["rob-4"], ...LEIS.map((l, i) => ["n" + (i + 1), "nossa" + (i + 1)])] : [[k, dono]];
  const passa = i => { if (i === fila.length) return volta(); marcaFicha(fila[i][1]); tocar(fila[i][0], fim => fim && i + 1 < fila.length ? setTimeout(() => b && b.dataset.on ? passa(i + 1) : volta(), 250) : volta()); };
  passa(0);
};
const marcaFicha = q => { if (/^nossa/.test(q)) { const b = $$("#anel button")[q.slice(5) - 1]; b.dataset.mostra = 1; b.click(); delete b.dataset.mostra; $("#anel").scrollIntoView({ block: "center", behavior: calmo ? "auto" : "smooth" }); } $$("#resumos>li,#tres-leis>li").forEach(l => { const s = l.classList.contains(q); l.classList.toggle("agora", s); if (s) l.scrollIntoView({ block: "nearest", behavior: calmo ? "auto" : "smooth" }); }); };
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const botaoVoz = (texto, k) => escutar(cria("button", { type: "button", className: "botao cheio" }, cria("i", { className: "tocar" }), cria("span", { texto })), k);
$$("[data-escuta]").forEach(e => { if (!A.comVoz) return e.remove(); e.append(botaoVoz("Ouvir a explicação", e.dataset.escuta), cria("canvas", { className: "onda", width: 280, height: 46 })); });
["sexta", "jarvis", "ultron"].forEach(q => { const d = IRMAOS[q]; $("#resumos").append(cria("li", { className: q }, img(q, 132), cria("div", {}, cria("h3", { texto: d.nome }), cria("p", { className: "papel", texto: d.papel }), cria("p", { texto: d.texto }), cria("ul", { className: "faz" }, ...d.faz.map(x => cria("li", { texto: x }))), A.comVoz ? botaoVoz("Ouvir", d.voz) : null))); });
/* cada página é explicada sozinha na primeira vez que abre */
const ouvidas = new Set();
const explicar = (n, sempre) => { const e = $(`[data-area=${n}] [data-escuta]`); if (!e || (!sempre && (!comSom || ouvidas.has(n)))) return; ouvidas.add(n); const b = e.querySelector("button"); if (!b.dataset.on) b.click(); else if (sempre) calar(); };
$("#marca").onclick = () => explicar(aqui, true);

/* ---------- áreas ---------- */
const TITULO = { inicio: "Início", explicacoes: "Explicações", aplicativo: "O aplicativo", instalar: "Instalar", leis: "Leis", duvidas: "Dúvidas", baixar: "Baixar", creditos: "Créditos" };
let aqui = "";
const abrirArea = () => {
  const n = TITULO[location.hash.slice(1)] ? location.hash.slice(1) : "inicio"; if (n === aqui) return;
  const primeira = !aqui; aqui = n; document.body.dataset.aqui = n; if (!visitando) calar();
  $$(".area").forEach(a => { const s = a.dataset.area === n; a.classList.toggle("aberta", s); a.style.display = s ? "" : "none"; if (s && getComputedStyle(a).display === "none") a.style.display = "block"; });
  $$(".topo nav a").forEach(a => { const s = a.hash === "#" + n; s ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); if (s && !primeira) a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 60; });
  document.title = comNomes((n === "inicio" ? "" : TITULO[n] + " | ") + "Jarvis, Sexta-Feira e Ultron"); scrollTo(0, 0);
  if (!primeira && !visitando) { $("#conteudo").focus({ preventScroll: true }); if (n !== "inicio") explicar(n); }
};
addEventListener("hashchange", abrirArea);
document.addEventListener("click", e => { if (e.target.closest("button,a,summary,.sistemas label") && !e.target.closest(".liga,#anel,[data-voz],#marca,#j-ouvir,#falar,#de-novo,#perguntar")) Som.clique(); });

/* ---------- site e aplicativo ---------- */
LUGARES.forEach(([t, l]) => $("#lugares").append(cria("div", {}, cria("h3", { texto: t }), cria("ul", {}, ...l.map(x => cria("li", { texto: x }))))));
FLUXO.forEach(([t, q, d], i) => {
  const b = cria("button", { type: "button" }, q ? img(q, 56) : cria("i", { className: "voce" }), cria("span", { texto: t }));
  b.onclick = () => { $$("#fluxo button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#conta-fluxo").textContent = comNomes(d); };
  $("#fluxo").append(b); if (!i) b.onclick();
});

/* ---------- instalador de treino ---------- */
const treino = { passo: 0, pacote: "todos", disco: "D", nomes: 0, timer: 0 };
const ETAPAS = ["Escolher o pacote", "Abrir o arquivo", "Conferir o aviso", "Escolher o disco", "Medir o PC", "Apresentar a voz", "Pronto"];
const pacoteNome = () => treino.pacote === "todos" ? "Pacote completo" : IRMAOS[treino.pacote].pacote;
const opcao = (marcado, dentro, faz) => { const b = cria("button", { type: "button" }, ...dentro); b.setAttribute("aria-pressed", marcado); b.onclick = faz; return b; };
const enche = (e, ms, fim) => {
  const seg = $("#j-segue"); seg.disabled = true; let v = 0; clearInterval(treino.timer);
  treino.timer = setInterval(() => { v = Math.min(100, v + 100 / (ms / 60)); e(v); if (v >= 100) { clearInterval(treino.timer); seg.disabled = false; Som.certo(); fim && fim(); } }, 60);
};
const TELAS = [
  () => [cria("h3", { texto: "Quem você quer levar?" }), cria("div", { className: "opcoes" }, ...[["sexta", ["sexta"]], ["jarvis", ["jarvis"]], ["ultron", ["ultron"]], ["todos", ["jarvis", "sexta", "ultron"]]].map(([k, r]) => opcao(treino.pacote === k, [...r.map(x => img(x, 42)), cria("span", { texto: k === "todos" ? "Pacote completo" : IRMAOS[k].pacote })], () => { treino.pacote = k; desenha(true); }))), cria("p", { className: "intro", texto: "Se levar só um, os irmãos ficam escondidos até você ligar nas configurações." })],
  () => { const i = cria("i"), p = cria("p", { texto: "Buscando só o que falta…" }); setTimeout(() => enche(v => i.style.width = v + "%", 2200, () => p.textContent = "Tudo aqui. Pode continuar."), 0); return [cria("h3", { texto: "Baixando: " + pacoteNome() }), cria("div", { className: "progresso" }, i), p, cria("p", { className: "intro", texto: "O arquivo que você baixa é pequeno. Ele busca o resto sozinho, então deixe a internet ligada." })]; },
  () => [cria("h3", { texto: "Pode aparecer um aviso azul" }), cria("div", { className: "alerta" }, cria("strong", { texto: "Exemplo do aviso" }), cria("p", { texto: "O Windows avisa que não conhece o aplicativo. É comum em programa novo." })), cria("p", { texto: "Antes de continuar, confira se você baixou deste site. Se o arquivo veio de outro lugar, feche e apague." })],
  () => [cria("h3", { texto: "Onde vai ficar?" }), cria("div", { className: "opcoes" }, ...[["C", "120 GB livres"], ["D", "410 GB livres"], ["E", "2 GB livres"]].map(([d, l]) => opcao(treino.disco === d, [cria("span", { texto: "Disco " + d }), cria("small", { texto: l })], () => { treino.disco = d; desenha(true); }))), cria("p", { className: "intro", texto: treino.disco === "E" ? "Aqui não cabe. Deixe uns 4 GB livres, porque o cérebro é a parte mais pesada." : "Cabe bem. O cérebro é a parte mais pesada, com quase 3 GB." })],
  () => { const l = ["Memória", "Processador", "Espaço"].map(t => [t, cria("i")]), r = cria("p", { texto: "Medindo…" }); setTimeout(() => enche(v => l.forEach(([, i], n) => i.style.width = Math.min(100, Math.max(0, (v - n * 25) * 2)) * [.5, .42, .8][n] + "%"), 2600, () => r.textContent = "Neste exemplo, a máquina é simples. Vai a versão leve."), 0); return [cria("h3", { texto: "Agora é com ele" }), cria("ul", { className: "medidas" }, ...l.map(([t, i]) => cria("li", {}, cria("span", { texto: t }), cria("div", { className: "progresso" }, i)))), r, cria("p", { className: "intro", texto: "Você não escolhe nada aqui. Um cérebro grande demais trava o computador." })]; },
  () => { const n = treino.pacote === "todos" ? "jarvis" : treino.pacote, b = cria("button", { type: "button", className: "botao", texto: treino.nomes < 3 ? "Falar “" + IRMAOS[n].nome + "”" : "Falou três vezes" }); b.disabled = treino.nomes > 2; b.onclick = () => { treino.nomes++; Som.acender(treino.nomes - 1); desenha(true); if (treino.nomes < 3) $("#dentro .botao").focus(); else { Som.certo(); $("#j-segue").focus(); } }; return [cria("h3", { texto: "Diga o nome três vezes" }), cria("div", { className: "nomes" }, ...[0, 1, 2].map(i => cria("i", { className: i < treino.nomes ? "on" : "" }))), b, cria("p", { className: "intro", texto: "Neste exemplo é só clicar: o seu microfone não é usado. Na instalação de verdade, quem não tem microfone pode digitar." })]; },
  () => [cria("h3", { texto: "Pronto, você já sabe instalar" }), cria("p", { texto: pacoteNome() + ", no disco " + treino.disco + "." }), cria("p", { texto: "Na instalação de verdade, o aplicativo abre aqui, e aí sim vocês conversam." }), cria("p", { className: "intro", texto: "Foi só um exemplo. Quando o download abrir, os passos serão estes." })]
];
const desenha = igual => {
  clearInterval(treino.timer); const p = treino.passo; $("#dentro").replaceChildren(...TELAS[p]().filter(Boolean));
  $("#j-conta").textContent = p < 6 ? (p + 1) + " de 6" : "Fim"; $("#j-volta").disabled = p === 0; $("#j-ouvir").hidden = p > 5 || !A.comVoz;
  const s = $("#j-segue"); s.textContent = p === 6 ? "Ver de novo" : "Continuar"; s.disabled = (p === 3 && treino.disco === "E") || (p === 5 && treino.nomes < 3);
  $$("#etapas li").forEach((l, i) => { l.classList.toggle("feito", i < p); i === p ? l.firstChild.setAttribute("aria-current", "step") : l.firstChild.removeAttribute("aria-current"); }); if (!igual) calar();
};
ETAPAS.forEach((t, i) => { const b = cria("button", { type: "button" }, cria("i"), cria("span", { texto: t })); b.onclick = () => { treino.passo = i; desenha(); }; $("#etapas").append(cria("li", {}, b)); });
$("#j-segue").onclick = () => { if (treino.passo === 6) { treino.passo = 0; treino.nomes = 0; } else treino.passo++; if (treino.passo === 6) Som.certo(); desenha(); };
$("#j-volta").onclick = () => { treino.passo--; desenha(); };
$("#j-ouvir").onclick = () => { const b = $("#j-ouvir"); if (b.dataset.on) return calar(); b.dataset.on = 1; b.textContent = "Parar"; tocar("p" + (treino.passo + 1), () => { delete b.dataset.on; b.textContent = "Ouvir este passo"; }); };

/* ---------- leis e dúvidas ---------- */
ROBOTICA.forEach(([t, d, n], i) => $("#tres-leis").append(cria("li", { className: "lei" + (i + 1) }, cria("h3", { texto: t }), cria("p", { texto: d }), cria("p", { className: "nao", texto: n }))));
LEIS.forEach(([t, d], i) => {
  const a = i / 8 * Math.PI * 2 - Math.PI / 2, b = cria("button", { type: "button", texto: String(i + 1), style: `--x:${Math.cos(a).toFixed(3)};--y:${Math.sin(a).toFixed(3)}` }); b.setAttribute("aria-label", "Lei " + (i + 1) + ": " + t);
  b.onclick = () => { $$("#anel button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#lei").replaceChildren(cria("h3", { texto: (i + 1) + ". " + t }), cria("p", { texto: d })); if (!b.dataset.mostra && b.dataset.pronto && A.comVoz) tocar("n" + (i + 1)); }; $("#anel").append(b); if (!i) b.onclick(); b.dataset.pronto = 1;
});
DUVIDAS.forEach(([q, r]) => $("#lista-duvidas").append(cria("details", {}, cria("summary", { texto: q }), cria("p", { texto: r }))));

CREDITOS.forEach(([n, t, l, u]) => $("#lista-creditos").append(cria("div", {}, cria("dt", { texto: n }), cria("dd", {}, cria("p", { texto: t }), l && cria("p", { className: "licenca" }, l + ". ", cria("a", { href: u, target: "_blank", rel: "noopener", texto: "Ver a página" }))))));

/* ---------- Sexta-Feira ---------- */
const guia = $("#guia"), fala = $("#fala"); let visitando = false;
const abrir = visita => { guia.hidden = false; guia.classList.toggle("visita", !!visita); };
const fechar = () => { pararOuvir(); calar(); acabar(); guia.hidden = true; $("#falar").focus({ preventScroll: true }); };
const estado = (t, ouvindo) => { $("#estado").textContent = t || ""; $("#estado").classList.toggle("ouvindo", !!ouvindo); $("#falar").classList.toggle("ouvindo", !!ouvindo); $("#de-novo").textContent = ouvindo ? "Parar de ouvir" : "Falar de novo"; };
const dizer = (texto, { voz: v, sua, ir, marcas, quieta } = {}) => {
  fala.replaceChildren(...[sua && cria("p", { className: "sua" }), texto && cria("p", { texto }), ir && cria("a", { href: ir[0], texto: ir[1] })].filter(Boolean)); if (sua) fala.firstChild.textContent = sua;
  calar(); if (v && A.comVoz && !quieta) tocar(v, () => marcaFicha(), marcas);
};
const vozLigada = v => { comSom = v; if (!v) calar(); };
$("#fechar").onclick = fechar;

/* perguntar falando: o próprio navegador transforma a fala em texto */
const Ouvido = window.SpeechRecognition || window.webkitSpeechRecognition; let ouvido = null;
const pararOuvir = () => { if (ouvido) { const o = ouvido; ouvido = null; o.onresult = o.onerror = o.onend = null; try { o.abort(); } catch {} } estado(""); Som.baixar(false); };
const escrever = aviso => { estado(aviso || "Escreva a sua pergunta."); $("#form").hidden = false; $("#texto").focus({ preventScroll: true }); };
const PROBLEMA = { "not-allowed": "O microfone está bloqueado aqui. Libere nas permissões do navegador, ou escreva.", "service-not-allowed": "Este navegador não deixa usar a fala. Tente no Chrome, ou escreva.", network: "Este navegador não conseguiu entender a fala. Tente no Chrome, ou escreva.", "audio-capture": "Não achei nenhum microfone. Pode escrever.", "language-not-supported": "Este navegador não entende português falado. Pode escrever." };
const ouvir = () => {
  if (ouvido) return pararOuvir(); calar(); acabar(); abrir(); fala.replaceChildren(); $("#form").hidden = true;
  if (!Ouvido) return escrever("Este navegador não tem reconhecimento de fala. No Chrome funciona. Aqui, pode escrever.");
  const o = ouvido = new Ouvido(); let texto = ""; o.lang = "pt-BR"; o.interimResults = true; o.maxAlternatives = 1; Som.baixar(true); estado("Estou ouvindo. Pode falar.", true);
  o.onresult = e => { texto = [...e.results].map(x => x[0].transcript).join(" ").trim(); fala.replaceChildren(cria("p", { className: "sua" })); fala.firstChild.textContent = texto; };
  o.onerror = e => { if (ouvido !== o || e.error === "no-speech" || e.error === "aborted") return; pararOuvir(); escrever(PROBLEMA[e.error] || "Não consegui usar o microfone. Pode escrever."); };
  o.onend = () => { if (ouvido !== o) return; pararOuvir(); texto ? responder(texto) : dizer(FALAS["r-repete"][1], { voz: "r-repete" }); };
  try { o.start(); } catch { pararOuvir(); escrever("Não consegui abrir o microfone. Pode escrever."); }
};
$("#falar").onclick = $("#de-novo").onclick = ouvir; $("#perguntar").onclick = ouvir; $("#escrever").onclick = () => { pararOuvir(); escrever(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("#liga").hidden) entrar(); else if (!guia.hidden) fechar(); } });

const VISITA = [["oi", "inicio"], ["tres", "explicacoes", [[.2, "jarvis"], [.47, "sexta"], [.64, "ultron"]]], ["aplicativo", "aplicativo"], ["instalar", "instalar"], ["leis", "leis"], ["baixar", "baixar"], ["duvidas", "duvidas"], ["fim", "inicio"]];
let onde = -1;
const parada = n => {
  onde = n; const [f, lugar, marcas] = VISITA[n]; calar(); location.hash = lugar; abrirArea(); ouvidas.add(lugar); dizer(FALAS[f][1], { voz: f, marcas });
  $("#conta").textContent = (n + 1) + " de " + VISITA.length; $("#volta").disabled = n === 0; $("#segue").textContent = n === VISITA.length - 1 ? "Terminar" : "Próximo";
};
const acabar = () => { visitando = false; onde = -1; $("#passeio").hidden = true; $("#acoes").hidden = false; guia.classList.remove("visita"); };
$("#visita").onclick = () => { pararOuvir(); visitando = true; abrir(true); $("#passeio").hidden = false; $("#acoes").hidden = true; $("#form").hidden = true; parada(0); $("#segue").focus({ preventScroll: true }); };
$("#volta").onclick = () => onde > 0 && parada(onde - 1);
$("#segue").onclick = () => { if (onde < VISITA.length - 1) parada(onde + 1); else fechar(); };
$("#para").onclick = fechar;

const limpo = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const RESPOSTAS = [
  [/socorro|passando mal|emergencia|infart|me machuc|quero morrer|me matar|suicid/, "Isso é sério, e eu sou só a guia deste site. Se alguém estiver em perigo agora, ligue 192 para o SAMU. Para conversar com alguém, o CVV atende no 188, de dia e de noite.", null, "r-perigo"],
  [/(falar|conversar|fala|conversa) com (o|os|eles|jarvis|ultron)|diferenca|site e (o )?aplicativo/, FALAS.aplicativo[1], ["#aplicativo", "Ver a diferença"], "aplicativo"],
  [/aviso|tela azul|desconhecid|smartscreen/, "O Windows pode mostrar um aviso azul, porque o programa é novo. Antes de continuar, confira se você baixou daqui mesmo.", ["#instalar", "Ver como instala"], "p3"],
  [/celular|android|iphone|telefone/, FALAS["r-celular"][1], ["#duvidas", "Ver as dúvidas"], "r-celular"],
  [/\bmac\b|macos|mac os|apple/, FALAS["r-mac"][1], ["#baixar", "Ver os sistemas"], "r-mac"],
  [/linux|linox|ubuntu/, FALAS["r-linux"][1], ["#baixar", "Ver os pacotes"], "r-linux"],
  [/(precis\w*|cri\w*|ter|sem|minha|uma|com) (de |uma |a |minha )*conta\b(?! de (mais|menos|vezes|dividir|mat))|login|cadastr|entrar com|\bgmail\b/, FALAS["r-conta"][1], ["#baixar", "Ver o aviso"], "r-conta"],
  [/coletiva|aprend\w+ (junto|com todo)|compartilh|vai para o site/, FALAS["r-memoria"][1], ["#baixar", "Ver o aviso"], "r-memoria"],
  [/marvel|disney|credito|licenca|quem fez/, FALAS.creditos[1], ["#creditos", "Ver os créditos"], "creditos"],
  [/senha|privacidade|meus arquivos|meus dados|mexe|permiss|espion|virus|perigos|segur[oa]/, FALAS["r-seguro"][1], ["#leis", "Ver as leis"], "r-seguro"],
  [/robotica|asimov|tres leis|maquina nao pode/, FALAS["r-robotica"][1], ["#leis", "Ver as leis"], "r-robotica"],
  [/\bleis?\b|regra/, FALAS.leis[1], ["#leis", "Ver as leis"], "leis"],
  [/xing|lembrete|agenda|calcul|fazer conta/, FALAS["r-ultron"][1], ["#explicacoes", "Ver as fichas"], "r-ultron"],
  [/qual .*(pacote|pego|baix|escolh|melhor)|que pacote/, FALAS["r-pacote"][1], ["#baixar", "Ver os pacotes"], "r-pacote"],
  [/quem e voce|seu nome|voce faz|sexta/, FALAS["eu-sexta"][1], ["#explicacoes", "Ver as fichas"], "eu-sexta"],
  [/ultron|outron|ultra|altron/, FALAS["ex-ultron"][1], ["#explicacoes", "Ver as fichas"], "ex-ultron"],
  [/jarvis|jarves|jardis|charles|javis|programar|(fazer|criar) (um |meu )?site|codigo/, FALAS["ex-jarvis"][1], ["#explicacoes", "Ver as fichas"], "ex-jarvis"],
  [/roda|requisito|memoria|\bram\b|fraco|pesad|leve|gigas?|\bgb\b|espaco|disco/, FALAS["r-roda"][1], ["#instalar", "Ver como instala"], "r-roda"],
  [/internet|wi-?fi|offline/, FALAS["r-internet"][1], ["#duvidas", "Ver as dúvidas"], "r-internet"],
  [/microfone|minha voz/, FALAS.p6[1], ["#instalar", "Ver como instala"], "p6"],
  [/preco|custa|gratis|gratuit|pag(ar|o)|comprar|de graca/, FALAS["r-preco"][1], ["#baixar", "Ver os pacotes"], "r-preco"],
  [/instal/, FALAS.instalar[1], ["#instalar", "Ver os seis passos"], "instalar"],
  [/baix|download|pacote|quando|pronto|breve/, FALAS.baixar[1], ["#baixar", "Ver os pacotes"], "baixar"],
  [/quem sao|os tres|todos|irmaos|site|como funciona|ajuda/, FALAS.tres[1], ["#explicacoes", "Ver as fichas"], "tres"],
  [/^(oi|ola|opa|eai|e ai|bom dia|boa tarde|boa noite)\b/, FALAS["r-oi"][1], null, "r-oi"],
  [/obrigad|valeu/, FALAS["r-nada"][1], null, "r-nada"]
];
const responder = q => { const t = limpo(q), r = RESPOSTAS.find(x => x[0].test(t)); estado(""); r ? dizer(r[1], { sua: q, ir: r[2], voz: r[3] }) : dizer(FALAS["r-naosei"][1], { sua: q, voz: "r-naosei" }); };
$("#form").onsubmit = e => { e.preventDefault(); const c = $("#texto"), q = c.value.trim(); if (q) { responder(q); c.value = ""; } };
fala.addEventListener("click", e => { const a = e.target.closest("a"); if (a) { ouvidas.add(a.hash.slice(1)); if (innerWidth <= 560) guia.hidden = true; } });

/* ---------- baixar ---------- */
const AVISO = { windows: "A versão de Windows vai ser a primeira a abrir.", linux: "A versão de Linux vem depois da de Windows.", mac: "Ainda não tem para macOS. Falta um Mac para a gente testar." };
const PACOTES = [["sexta", "Para quem quer aprender. Ela explica e ensina a planejar."], ["jarvis", "Para quem quer criar sites e programas."], ["ultron", "Para quem quer organizar o dia e não esquecer nada."], ["todos", "Os três juntos, com o mesmo cérebro. Pesa só um pouco mais que um sozinho."]];
const sistema = () => $("[name=so]:checked").value;
const pacotes = () => {
  const s = sistema(); $("#aviso").textContent = AVISO[s];
  $("#pacotes").replaceChildren(...PACOTES.map(([k, t]) => {
    const url = (A.baixar[s] || {})[k], todos = k === "todos", nome = todos ? "Pacote completo" : IRMAOS[k].pacote;
    const b = url ? cria("a", { className: "botao cheio", href: url, texto: "Baixar" }) : cria("button", { type: "button", className: "botao" + (todos ? " cheio" : ""), texto: s === "mac" ? "Não tem ainda" : "Em breve" });
    if (!url) b.onclick = () => { acabar(); abrir(); estado(""); $("#form").hidden = true; s === "mac" ? dizer(FALAS["r-mac"][1], { voz: "r-mac" }) : dizer(FALAS.baixar[1], { voz: "baixar" }); };
    const li = cria("li", { className: "pacote " + k }, todos ? cria("span", { className: "rostos" }, img("jarvis", 96), img("sexta", 96), img("ultron", 96)) : img(k, 84), cria("div", {}, cria("h3", { texto: nome }), cria("p", { texto: t })), b);
    return li;
  }));
};
$$("[name=so]").forEach(r => r.onchange = pacotes);
const ua = navigator.userAgent; $(`[name=so][value=${/Android|iPhone|iPad/.test(ua) ? "windows" : /Mac/.test(ua) ? "mac" : /Linux|X11/.test(ua) ? "linux" : "windows"}]`).checked = true;

/* ---------- controles ---------- */
let some = 0; const bilhete = t => { const b = $("#bilhete"); b.textContent = t; b.hidden = false; clearTimeout(some); some = setTimeout(() => b.hidden = true, 3500); };
const aperta = (id, v) => $(id).setAttribute("aria-pressed", v);
$("#musica").onclick = () => { Som.musica(!Som.tocando); Som.sons(Som.tocando); aperta("#musica", Som.tocando); guarda.poe("musica", Som.tocando ? 1 : 0); };
$("#leve").onclick = () => { Nucleo.leve(!Nucleo.ehLeve); aperta("#leve", Nucleo.ehLeve); guarda.poe("leve", Nucleo.ehLeve ? 1 : 0); };
Nucleo.aoFicarLeve(() => { aperta("#leve", true); bilhete("Liguei o modo leve para o site não travar."); });
if (guarda.le("leve") === "1" || (guarda.le("leve") === null && navigator.deviceMemory && navigator.deviceMemory <= 2)) { Nucleo.leve(true); aperta("#leve", true); }

/* ---------- ligar o sistema ---------- */
let entrou = false; const relogios = [];
const fundo = ["#topo", "#conteudo", "#fim"];
const entrar = () => {
  if (entrou) return; entrou = true; relogios.forEach(clearTimeout); Nucleo.ligar(true); $("#liga").classList.add("sai"); fundo.forEach(s => $(s).inert = false);
  try { sessionStorage.setItem("ligado", 1); } catch {} setTimeout(() => { $("#liga").hidden = true; $("#nucleo").classList.remove("frente"); }, 750); $("#conteudo").focus({ preventScroll: true });
};
const ligar = mudo => {
  $("#liga").dataset.on = 1; $("#pular").hidden = false; $("#pular").focus();
  if (mudo) { vozLigada(false); Som.sons(false); } else { Som.acorda(); Som.musica(true); aperta("#musica", true); }
  Som.acender(1); Nucleo.espalhar(1.1); Nucleo.ligar(true);
  if (mudo || !A.comVoz) { relogios.push(setTimeout(entrar, 1500)); return; }
  relogios.push(setTimeout(() => { $("#recado").textContent = comNomes(FALAS.boas[1]); tocar("boas", entrar); }, 900));
};
$("#ligar").onclick = () => ligar(false); $("#ligar-mudo").onclick = () => ligar(true); $("#pular").onclick = () => { calar(); entrar(); };

Nucleo.virar("sexta"); Som.virar("sexta"); pacotes(); desenha(true); abrirArea();
let ja = null; try { ja = sessionStorage.getItem("ligado"); } catch {}
if (ja || location.hash.length > 1) { entrou = true; $("#liga").hidden = true; Nucleo.ligar(true); } else { fundo.forEach(s => $(s).inert = true); Nucleo.espalhar(1.9); $("#nucleo").classList.add("frente"); $("#ligar").focus(); }
if (!A.comVoz) comSom = false;
})();
