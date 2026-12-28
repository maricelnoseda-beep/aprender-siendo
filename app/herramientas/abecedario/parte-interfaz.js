"use strict";
/* ---------- Interfaz: pantallas de la persona adulta, de quien juega y del profesional (FEC-018 §4) ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const leer = (id) => { try { return JSON.parse($(id).textContent); } catch (e) { return {}; } };
const BANCO = leer("#datos-banco"), MODULO = leer("#datos-modulo"), INICIO = leer("#datos-inicio") || {};
const T = BANCO.textos, B = T.botones, D = Dibujo, M = Motor;
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LETRA = M.porLetra(BANCO);
const animal = (dib) => M.animalDe(BANCO, dib);

/* Estado de la sesión: solo en memoria, con datos sintéticos (entorno de prueba). Nada se guarda en el dispositivo ni sale de él. */
const S = {
  ruta: MODULO.rutas[INICIO.ruta] ? INICIO.ruta : "6-8", tipo: null, tipoProx: null, grande: false, contraste: false, sinMov: false,
  audioLetra: "sonido", variar: false, juntos: false, gradoDe: { ver: "facil", oir: "facil" }, fijo: false, elegidas: null,
  registros: [], hist: { ver: [], oir: [] }, movio: {}, album: {}, jugadas: {}, anterior: null, vioEjemplo: false, t0Sesion: null,
  alertas: [], J: null, ultimoReg: null, ofrecerModo: null
};
const tipoDeRuta = () => MODULO.rutas[S.ruta].tipo_letra;
S.tipo = tipoDeRuta();

/* ---------- Audio (D7, REQ-CLI-ABC-10): nada suena solo; solo al tocar un parlante. Voz sintética del dispositivo (R8). ---------- */
const DICHOS = [];                                   // para la prueba: lo que se pidió decir, en orden
const HAY_VOZ = typeof speechSynthesis !== "undefined";
let VOZ = null;
function elegirVoz() { try { const v = speechSynthesis.getVoices(); VOZ = v.find((x) => /^es[-_]AR/i.test(x.lang)) || v.find((x) => /^es[-_](419|US|MX)/i.test(x.lang)) || v.find((x) => /^es/i.test(x.lang)) || null; } catch (e) { } }
if (HAY_VOZ) { elegirVoz(); speechSynthesis.onvoiceschanged = elegirVoz; }
function decir(t) {
  if (!t) return; DICHOS.push(t);
  if (S.J) S.J.parlantes++;
  if (!HAY_VOZ) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = VOZ ? VOZ.lang : "es-AR"; if (VOZ) u.voice = VOZ; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) { }
}
const escuchar = (t, et = "Escuchar") => `<button class="parlante" data-decir="${esc(t)}" aria-label="${esc(et)}">${D.parlante}</button>`;
document.addEventListener("click", (e) => { const b = e.target.closest("[data-decir]"); if (b) decir(b.dataset.decir); });
const anunciar = (t) => { $("#anuncio").textContent = ""; setTimeout(() => ($("#anuncio").textContent = t), 30); };
const avisarMarco = (m) => { try { if (parent !== window) parent.postMessage(m, "*"); } catch (e) { } };

/* Qué dice el parlante de una letra: el sonido (propuesta P5) o el nombre si la persona adulta lo elige. La H no suena. */
function sonidoDeLetra(l) {
  const L = LETRA[l];
  if (S.audioLetra === "nombre") return L.nombre_letra;
  if (l === "H") return "La H no suena.";
  return L.sonido_tts;
}
const fonemaVisible = (dib) => "/" + animal(dib).fonema + "/";
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);

/* ---------- Encabezado y ajustes ---------- */
function aplicarCuerpo() {
  // en pantallas grandes las piezas crecen; en celulares quedan en el mínimo de la ficha (96 px en 3–5, 72 px en 6–12, §5.6)
  const pz = MODULO.rutas[S.ruta].pieza_px * (S.grande ? 1.3 : 1) * (innerWidth >= 760 && innerHeight >= 720 ? 1.35 : 1);
  document.documentElement.style.setProperty("--pz", Math.round(pz) + "px");
  document.body.classList.toggle("contraste", S.contraste);
  document.body.classList.toggle("sin-mov", S.sinMov);
  document.body.classList.toggle("cursiva", M.esCursiva(S.tipo)); document.body.classList.toggle("cursiva-may", S.tipo === "cursiva_mayuscula");
}
function encabezado() {
  $("#hd").innerHTML = `<span class="marca" aria-hidden="true"></span><span class="nm">${esc(T.nombre_trabajo)}</span>`;
}

/* ---------- Inicio: persona adulta (y profesional). Acá sí figura la Estación, como dato del modo en el catálogo (EST-04). ---------- */
function inicio() {
  cerrarBarra(); S.J = null; aplicarCuerpo();
  const R = MODULO.rutas[S.ruta], prox = S.tipoProx || S.tipo;
  const gradoSel = (modo) => `<label>${esc(T.modos[modo])}: <select data-grado-de="${modo}">${(R.modos[modo] || []).map((g) => `<option value="${g}" ${S.gradoDe[modo] === g ? "selected" : ""}>${{ facil: "Fácil", intermedio: "Intermedio", dificil: "Difícil" }[g]}</option>`).join("")}</select></label>`;
  const letras = BANCO.letras.filter((l) => !l.sin_pieza);
  $("#app").innerHTML = `<section class="panel">
    <h1>${esc(T.nombre_trabajo)}</h1>
    <p><span class="rotulo">${esc(T.rotulo_nivel)}</span> <span class="rotulo">Prueba · datos sintéticos · ${esc(MODULO.version)}</span></p>
    <div class="fila-texto"><p>${esc(T.para_que_sirve)}</p>${escuchar(T.para_que_sirve)}</div>
    <details class="prof"><summary>Para profesionales</summary><p class="small">Nivel de evidencia C.</p><p class="small">${esc(T.texto_profesional)}</p><p class="small">${esc(MODULO.ficha.no_es)}</p>
      <p class="small">${esc(MODULO.ficha.audio_provisorio)}</p><ul class="small">${MODULO.ficha.fuentes.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></details>
    <div class="grupo"><h2>Edad de quien juega</h2><div class="elige">${Object.keys(MODULO.rutas).map((r) => `<button data-ruta="${r}" aria-pressed="${S.ruta === r}">${r.replace("-", " a ")} años</button>`).join("")}</div></div>
    <div class="grupo"><h2>${esc(T.ajustes_lectura)}</h2><div class="elige">${["mayuscula", "minuscula", "cursiva", "cursiva_mayuscula"].map((t) => `<button data-tipo="${t}" aria-pressed="${prox === t}" class="${M.esCursiva(t) ? "muestra-cursiva" : ""}">${esc(T.tipos_letra[t])}</button>`).join("")}</div>
      ${S.tipoProx && S.J ? `<p class="small">Rige desde el tablero siguiente.</p>` : ""}</div>
    <div class="grupo casillas"><h2>Comodidad</h2>
      <label><input type="checkbox" id="a-grande" ${S.grande ? "checked" : ""}> Piezas más grandes</label>
      <label><input type="checkbox" id="a-contraste" ${S.contraste ? "checked" : ""}> Más contraste</label>
      <label><input type="checkbox" id="a-mov" ${S.sinMov ? "checked" : ""}> Reducir movimiento</label></div>
    <div class="grupo"><h2>El parlante de la letra dice</h2><div class="elige">
      <button data-audio="sonido" aria-pressed="${S.audioLetra === "sonido"}">El sonido (/p/)</button><button data-audio="nombre" aria-pressed="${S.audioLetra === "nombre"}">El nombre (pe)</button></div>
      <p class="small">Decisión P5: el sonido. En esta prueba lo dice la voz del dispositivo; en las letras como P, T o K dice la sílaba más corta.</p></div>
    <div class="grupo casillas"><h2>Más opciones</h2>
      <label><input type="checkbox" id="a-variar" ${S.variar ? "checked" : ""}> Variar los animales entre sesiones (usa los alternativos de la ficha)</label>
      <label><input type="checkbox" id="a-juntos" ${S.juntos ? "checked" : ""}> ${esc(T.juntos)}: se turnan en el mismo dispositivo, sin ganador; no se registra el desempeño</label></div>
    <details class="grupo prof" ${S.fijo || S.elegidas ? "open" : ""}><summary>Profesional vinculado: modo, grado y letras</summary>
      <div class="casillas">${Object.keys(R.modos).map(gradoSel).join("<br>")}
        <label><input type="checkbox" id="a-fijo" ${S.fijo ? "checked" : ""}> Fijar el grado (sin ajuste automático)</label></div>
      <p class="small">Letras para practicar (sin marcar: todas). W y X no tienen pieza (D4).</p>
      <div class="letras-prof">${letras.map((l) => `<label><input type="checkbox" data-elegida="${l.letra}" ${S.elegidas && S.elegidas.includes(l.letra) ? "checked" : ""}> ${l.letra}</label>`).join("")}</div></details>
    <h2 style="margin-top:16px">¿A qué juegan?</h2>
    <div class="modos" style="margin-top:8px">${Object.keys(R.modos).map((m) => `<button class="modo ${S.ofrecerModo === m ? "btn ofrecida" : ""}" data-modo="${m}"><span class="t">${esc(T.modos[m])}</span>
      <span class="d">${esc(MODULO.modos[m].estacion)} · ${m === "ver" ? "con el nombre escrito debajo" : "con el nombre tapado hasta encajar"}</span></button>`).join("")}</div>
    <div class="acciones"><button class="btn sec" id="a-album">${esc(T.album)}</button><button class="btn sec" id="a-familia">Vista de la familia</button>
      <button class="btn sec" id="a-registro">Vista profesional</button></div>
  </section>`;
  const v = (s) => $(s).checked;
  const guardar = () => {
    S.grande = v("#a-grande"); S.contraste = v("#a-contraste"); S.sinMov = v("#a-mov"); S.variar = v("#a-variar"); S.juntos = v("#a-juntos"); S.fijo = v("#a-fijo");
    $$("[data-grado-de]").forEach((s) => (S.gradoDe[s.dataset.gradoDe] = s.value));
    const el = $$("[data-elegida]:checked").map((x) => x.dataset.elegida); S.elegidas = el.length ? el : null;
    aplicarCuerpo();
  };
  $$("#app input, #app select").forEach((x) => (x.onchange = guardar));
  $$("[data-ruta]").forEach((b) => (b.onclick = () => { S.ruta = b.dataset.ruta; S.tipo = tipoDeRuta(); S.tipoProx = null;
    for (const m of Object.keys(S.gradoDe)) S.gradoDe[m] = (MODULO.rutas[S.ruta].modos[m] || ["facil"])[0]; inicio(); }));
  $$("[data-tipo]").forEach((b) => (b.onclick = () => { S.tipoProx = b.dataset.tipo; inicio(); }));
  $$("[data-audio]").forEach((b) => (b.onclick = () => { S.audioLetra = b.dataset.audio; inicio(); }));
  $$("[data-modo]").forEach((b) => (b.onclick = () => { guardar(); S.ofrecerModo = null; S.vioEjemplo ? empezar(b.dataset.modo) : ejemplo(b.dataset.modo); }));
  $("#a-album").onclick = album; $("#a-familia").onclick = vistaFamilia; $("#a-registro").onclick = vistaProfesional;
}

/* ---------- Ver cómo se juega (R10): ejemplo resuelto con una pareja, la primera vez y después a pedido ---------- */
function ejemplo(modo) {
  cerrarBarra(); S.vioEjemplo = true; aplicarTipo();
  const ej = { letra: "P", dib: "pato" };
  $("#app").innerHTML = `<section class="panel nino"><div class="consigna"><p>${esc(T.ejemplo)}</p>${escuchar(T.ejemplo)}</div>
    <div style="display:flex;justify-content:center;margin:16px 0"><div class="par-fijo">
      <div class="zona">${piezaLetra(ej.letra, { puesta: true })}</div>${piezaAnimal(ej.dib, { mostrar: true, ini: true, hallada: true, modo })}</div></div>
    <div class="acciones" style="justify-content:center"><button class="btn" id="e-jugar">${esc(B.jugar)}</button><button class="btn sec" id="e-volver">${esc(B.volver)}</button></div></section>`;
  $("#e-jugar").onclick = () => empezar(modo); $("#e-volver").onclick = inicio;
}
function aplicarTipo() { if (S.tipoProx) { S.tipo = S.tipoProx; S.tipoProx = null; } aplicarCuerpo(); }

/* ---------- Piezas ---------- */
function nombreHTML(dib, { ini = false } = {}) {
  const a = animal(dib), n = M.nombreEn(a.nombre, S.tipo), k = a.letra.length;
  return ini ? `<span class="ini">${esc(n.slice(0, k))}</span>${esc(n.slice(k))}` : esc(n);
}
function piezaLetra(l, { forma = "comun", puesta = false, sel = false } = {}) {
  const g = M.glifo(l, S.tipo);
  return `<button class="pieza letra ${puesta ? "puesta hallada" : ""}" data-letra="${l}" aria-pressed="${sel}" aria-label="Letra ${esc(g)}" ${puesta ? 'tabindex="-1"' : ""}>`
    + `<span class="glifo${g.length > 1 ? " doble" : ""}" aria-hidden="true">${esc(g)}</span>${corte(forma, "pestana")}</button>`;
}
function corte(forma, clase) {
  const d = D.CORTES[forma] || D.CORTES.comun, x0 = d.match(/^M([\d.]+)/)[1];
  return `<svg class="${clase}" viewBox="-3 -3 54 30" aria-hidden="true" focusable="false"><path class="relleno" d="${d} V-3 H${x0} Z"/><path class="borde" d="${d}"/></svg>`;
}
function piezaAnimal(dib, { mostrar = true, ini = false, hallada = false, forma = "comun", modo = "ver" } = {}) {
  const a = animal(dib);
  const nombre = mostrar ? `<span class="nombre">${nombreHTML(dib, { ini })}</span>` : `<span class="franja">${esc(T.franja)}</span>`;
  return `<button class="pieza animal ${hallada ? "hallada" : ""}" data-dest="${dib}" aria-label="${esc(mostrar ? M.nombreEn(a.nombre, S.tipo) : T.franja)}">`
    + `${corte(forma, "hueco")}<span class="lam">${D.lamina(dib)}</span>${nombre}</button>`;
}

/* ---------- Tablero ---------- */
function empezar(modo) {
  aplicarTipo();
  const grado = S.gradoDe[modo] && MODULO.rutas[S.ruta].modos[modo].includes(S.gradoDe[modo]) ? S.gradoDe[modo] : MODULO.rutas[S.ruta].modos[modo][0];
  const t = M.armar(BANCO, MODULO, { ruta: S.ruta, modo, grado, tipo: S.tipo, elegidas: S.elegidas, variar: S.variar, jugadas: S.jugadas, anterior: S.anterior, semilla: INICIO.semilla ?? Date.now() + Math.random() });
  if (t.error) { $("#app").innerHTML = `<section class="panel"><p>${esc("Con las letras elegidas no se puede armar este tablero: " + t.error)}</p><button class="btn" id="x-v">${esc(B.volver)}</button></section>`; $("#x-v").onclick = inicio; return; }
  if (!S.t0Sesion) S.t0Sesion = Date.now();
  S.anterior = t.firma;
  S.J = { t, pantallas: [], p: 0, hallada: {}, fallos: {}, nivel: {}, forma: {}, apoyos: [], apoyo_max: 0, no_encajo: { nombre_distinto: 0, forma: 0, sonido: 0, otro: 0 },
    forma_juntar: { arrastre: 0, toque: 0 }, parlantes: 0, audio_letra: false, sel: null, msj: "", t0: Date.now(), terminado: false, demo: null };
  // Cuántas parejas entran por pantalla sin desplazar (§5.6, REQ-CLI-ABC-12): se prueba de mayor a menor, antes de que la persona toque nada.
  const n = t.parejas.length;
  // Para cada cantidad se prueba primero el nombre más grande (20 px) y después más chico, nunca menos de 16 px (REQ-CLI-ABC-12).
  fuera: for (let k = n; k >= 1; k--) {
    S.J.pantallas = M.partir(BANCO, t, k);
    for (let fs = 20; fs >= MODULO.nombre_px_min; fs -= 2) {
      S.J.fsMax = fs;
      if (S.J.pantallas.every((_, i) => { S.J.p = i; dibujarPantalla(); return entra(); })) break fuera;
    }
    if (k === 1) break;
  }
  S.J.p = 0; dibujarPantalla();
  S.J.pantallas_k = S.J.pantallas.map((p) => p.animales.length);
}
const ancho = (() => { const c = document.createElement("canvas").getContext("2d");
  return (t, px) => { c.font = (M.esCursiva(S.tipo) ? `400 ${px}px "Playwrite AR"` : `800 ${px}px Nunito`); return c.measureText(t).width; }; })();
/* Ancho de cada pieza de animal: el de su nombre entero a 16 px o más (REQ-CLI-ABC-12, como REQ-CLI-MEM-26), nunca menos que la
   pieza mínima. Se elige el tamaño de letra que deja menos filas; si todas entran iguales, van iguales. */
function calcularGrilla(dibs) {
  const app = $("#app"), cont = Math.max(240, app.clientWidth - (innerWidth <= 480 ? 4 : 16) * 2 - 2), GAP = innerWidth <= 480 ? 6 : 8;
  const pz = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pz")) || 72;
  const filas = (ws) => { let f = 1, x = 0; for (const w of ws) { if (x && x + GAP + w > cont) { f++; x = w; } else x += (x ? GAP : 0) + w; } return f; };
  let mejor = null;
  // en «Escuchar el sonido», la pieza deja que «¿Cómo se llama?» entre en dos renglones como máximo (REQ-CLI-ABC-21)
  const minimo = S.J.t.modo === "oir" ? Math.max(pz, anchoFranja() + 20) : pz;
  for (let fs = S.J.fsMax || 20; fs >= MODULO.nombre_px_min; fs--) {
    const ws = dibs.map((d) => Math.max(minimo, Math.ceil(ancho(M.nombreEn(animal(d).nombre, S.tipo), fs)) + (M.esCursiva(S.tipo) ? 22 : 14)))   // la cursiva se sale unos px de su ancho a cada lado;
    if (Math.max(...ws) > cont) continue;
    const max = Math.max(...ws), f = filas(ws), porFila = Math.ceil(dibs.length / f);
    const igual = Math.min(Math.floor((cont - GAP * (porFila - 1)) / porFila), Math.max(max, pz * 1.9));
    // en «Escuchar el sonido» todas las piezas tienen el mismo ancho: el largo del nombre tapado no da pistas
    const op = igual >= max ? { fs, anchos: dibs.map(() => igual), f } : S.J.t.modo === "oir" ? { fs, anchos: dibs.map(() => max), f: filas(dibs.map(() => max)) } : { fs, anchos: ws, f };
    if (!mejor || op.f < mejor.f) mejor = op;
  }
  return mejor || { fs: MODULO.nombre_px_min, anchos: dibs.map(() => cont), f: dibs.length };
}
/* Ancho de «¿Cómo se llama?» partido en dos renglones parejos, con la letra de la franja (Nunito 800). */
function anchoFranja() {
  const c = document.createElement("canvas").getContext("2d"), px = parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.72;
  c.font = `800 ${px}px Nunito`; const w = (t) => c.measureText(t).width, p = T.franja.split(" ");
  let mejor = w(T.franja);
  for (let i = 1; i < p.length; i++) mejor = Math.min(mejor, Math.max(w(p.slice(0, i).join(" ")), w(p.slice(i).join(" "))));
  return Math.ceil(mejor);
}
const renglones = (el) => { const lh = parseFloat(getComputedStyle(el).lineHeight) || 12, cs = getComputedStyle(el);
  return Math.round((el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / lh); };
function entra() {
  const el = document.documentElement;
  const nombresOk = $$(".nombre").every((n) => n.scrollWidth <= n.clientWidth + 1);
  const franjaOk = $$(".franja").every((f) => renglones(f) <= 2);
  return el.scrollHeight <= innerHeight + 1 && el.scrollWidth <= innerWidth + 1 && nombresOk && franjaOk;
}
function dibujarPantalla() {
  const J = S.J, t = J.t, P = J.pantallas[J.p];
  document.body.classList.add("en-juego");
  const g = calcularGrilla(P.animales);
  document.documentElement.style.setProperty("--fs", g.fs + "px");
  const iniVer = t.modo === "ver" && MODULO.grados[t.grado].inicial_resaltada_ver;
  const letraDe = Object.fromEntries(t.parejas.map((p) => [p.dib, p.letra]));
  $("#app").innerHTML = `<section class="panel nino">
    <div class="consigna"><button class="btn sec chico" id="t-volver">${esc(B.volver)}</button><p>${esc(T.consigna[t.modo])}</p>${escuchar(T.consigna[t.modo])}</div>
    ${S.juntos ? `<p><span class="rotulo">${esc(T.juntos)}</span></p>` : ""}
    <div class="animales">${P.animales.map((dib, i) => {
      const l = letraDe[dib], h = J.hallada[l];
      return `<div class="celda" data-animal="${dib}" style="width:${g.anchos[i]}px"><div class="zona" data-zona="${dib}">${h ? piezaLetra(l, { puesta: true, forma: J.forma[l] }) : ""}</div>`
        + piezaAnimal(dib, { mostrar: t.modo === "ver" || !!h, ini: iniVer || (t.modo === "oir" && !!h), hallada: !!h, forma: J.forma[l] || "comun", modo: t.modo })
        // el parlante del animal va debajo de su pieza y queda a la vista y se puede tocar también después de encajar (REQ-CLI-ABC-21)
        + `<button class="parlante" data-decir-animal="${dib}" aria-label="Escuchar el nombre">${D.parlante}</button></div>`;
    }).join("")}</div>
    <div class="bandeja" aria-label="Letras">${P.letras.map((l) => `<div class="lugar" data-lugar="${l}">${J.hallada[l] ? `<span style="width:var(--pz);height:var(--pz)"></span>` : piezaLetra(l, { forma: J.forma[l], sel: J.sel === l })}`
      + `<button class="parlante ${J.hallada[l] ? "oculto" : ""}" data-decir-letra="${l}" aria-label="Escuchar la letra">${D.parlante}</button></div>`).join("")}</div>
  </section>`;
  $(".panel.nino").classList.toggle("oir", t.modo === "oir");
  if (t.modo === "oir") {   // alto común de la franja y del nombre (el más alto de los dos), para que al encajar nada se mueva
    const lh = M.esCursiva(S.tipo) ? 1.85 : 1.15, fr = Math.max(0, ...$$(".franja").map((f) => { f.style.minHeight = "0"; const h = f.offsetHeight; f.style.minHeight = ""; return h; }));
    $(".panel.nino").style.setProperty("--fila-nombre", Math.ceil(Math.max(fr, g.fs * lh)) + "px");
  }
  barra();
  conectarTablero();
}
function barra() {
  const J = S.J, completa = pantallaCompleta();
  document.body.classList.add("en-juego");
  let b = $("#barra");
  if (!b) { b = document.createElement("div"); b.id = "barra"; b.className = "barra"; document.body.appendChild(b); }
  b.innerHTML = `<div class="msj-caja"><div class="msj" id="msj" aria-live="polite">${esc(J.msj)}</div><button class="parlante ${J.msj ? "" : "oculto"}" id="msj-p" aria-label="Escuchar el mensaje">${D.parlante}</button></div>
    <div class="barra-botones"><button class="btn sec" id="t-como">${esc(B.como_se_juega)}</button>${completa ? `<button class="btn" id="t-seguir">${esc(B.seguir)}</button>` : `<button class="btn suave" id="t-pista">${esc(B.pista)}</button>`}</div>`;
  $("#msj-p").onclick = () => decir(J.msj); $("#t-como").onclick = verComo;
  if (completa) $("#t-seguir").onclick = seguir; else $("#t-pista").onclick = pedirPista;
  document.documentElement.style.setProperty("--alto-barra", b.offsetHeight + "px");
}
function cerrarBarra() { const b = $("#barra"); if (b) b.remove(); document.body.classList.remove("en-juego"); }
function mensaje(t) { S.J.msj = t; $("#msj").textContent = t; $("#msj-p").classList.toggle("oculto", !t); anunciar(t); }
const pantallaCompleta = () => S.J.pantallas[S.J.p].animales.every((d) => S.J.hallada[S.J.t.parejas.find((p) => p.dib === d).letra]);

function conectarTablero() {
  const J = S.J;
  $("#t-volver").onclick = () => { terminar(false); inicio(); };
  $$("[data-decir-letra]").forEach((b) => (b.onclick = () => {
    const l = b.dataset.decirLetra; decir(sonidoDeLetra(l));
    if (J.t.modo === "oir" && S.ruta !== "3-5" && S.audioLetra === "sonido") J.audio_letra = true;   // REQ-CLI-ABC §5.3 (como MEM-13)
  }));
  $$("[data-decir-animal]").forEach((b) => (b.onclick = () => decir(animal(b.dataset.decirAnimal).nombre)));
  $$(".bandeja .pieza.letra").forEach((el) => arrastrable(el));
  $$(".pieza.animal").forEach((el) => (el.onclick = () => { if (J.sel && !J.hallada[J.sel]) intentar(J.sel, el.dataset.dest, "toque"); }));
}
function seleccionar(l) {
  const J = S.J; J.sel = J.sel === l ? null : l;
  $$(".bandeja .pieza.letra").forEach((x) => x.setAttribute("aria-pressed", x.dataset.letra === J.sel));
  if (J.sel) anunciar("Letra " + M.glifo(l, S.tipo) + " elegida. Tocá su animal.");
}
/* Arrastrar o tocar: las dos formas, con el mismo resultado y sin límite de tiempo (REQ-CLI-ABC-06, WCAG 2.5.7). */
function arrastrable(el) {
  let ini = null, fant = null;
  el.addEventListener("pointerdown", (e) => { if (e.button) return; ini = { x: e.clientX, y: e.clientY, r: el.getBoundingClientRect() }; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => {
    if (!ini) return;
    if (!fant && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 8) {
      fant = el.cloneNode(true); fant.classList.add("fantasma"); fant.removeAttribute("data-letra");
      Object.assign(fant.style, { left: ini.r.left + "px", top: ini.r.top + "px", width: ini.r.width + "px", height: ini.r.height + "px" });
      document.body.appendChild(fant); el.classList.add("levantada");
    }
    if (fant) { fant.style.left = ini.r.left + e.clientX - ini.x + "px"; fant.style.top = ini.r.top + e.clientY - ini.y + "px"; }
  });
  const soltar = (e, cancelado) => {
    if (!ini) return;
    const l = el.dataset.letra;
    if (!fant) { ini = null; if (!cancelado) seleccionar(l); return; }
    const f = fant, r0 = ini.r; ini = null; fant = null;
    f.style.visibility = "hidden"; const bajo = document.elementFromPoint(e.clientX, e.clientY); f.style.visibility = "";
    const celda = bajo && bajo.closest(".celda[data-animal]");
    const ok = !cancelado && celda && !S.J.hallada[S.J.t.parejas.find((p) => p.dib === celda.dataset.animal).letra] && intentar(l, celda.dataset.animal, "arrastre", f);
    if (ok) return;
    // No encajó: la letra vuelve a su lugar, despacio y sin sonido (REQ-CLI-ABC-09)
    const fin = () => { f.remove(); el.classList.remove("levantada"); };
    if (S.sinMov || matchMedia("(prefers-reduced-motion: reduce)").matches) return fin();
    f.classList.add("vuelve"); requestAnimationFrame(() => { f.style.left = r0.left + "px"; f.style.top = r0.top + "px"; }); setTimeout(fin, 470);
  };
  el.addEventListener("pointerup", (e) => soltar(e, false));
  el.addEventListener("pointercancel", (e) => soltar(e, true));
  el.addEventListener("click", (e) => { if (e.detail === 0) seleccionar(el.dataset.letra); });   // teclado y lectores de pantalla
}

/* Un intento: encaja solo si la pareja es correcta (REQ-CLI-ABC-01). Devuelve true si encajó. */
function intentar(l, dib, forma, fantasma = null) {
  const J = S.J, t = J.t, correcta = t.parejas.find((p) => p.dib === dib).letra;
  J.forma_juntar[forma]++;
  if (l === correcta) { encajar(l, dib, fantasma); return true; }
  const tipo = M.tipoError(BANCO, t, l, dib); J.no_encajo[tipo]++;
  J.fallos[l] = (J.fallos[l] || 0) + 1;
  J.sel = null; $$(".bandeja .pieza.letra").forEach((x) => x.setAttribute("aria-pressed", "false"));
  const nivel = M.nivelPorIntentos(MODULO, J.fallos[l]);
  if (nivel > (J.nivel[l] || 0)) apoyo(l, nivel, dib, tipo); else mensaje(T.no_encaja);
  return false;
}
function encajar(l, dib, fantasma) {
  const J = S.J, t = J.t;
  J.hallada[l] = true; J.sel = null;
  const pieza = $(`.bandeja .pieza.letra[data-letra="${l}"]`), r0 = fantasma ? fantasma.getBoundingClientRect() : pieza.getBoundingClientRect();
  if (fantasma) fantasma.remove();
  // la letra pasa a la zona de su animal; el lugar en la bandeja queda vacío (nada se reacomoda)
  const lugar = pieza.parentElement, hueco = document.createElement("span"); hueco.style.cssText = "width:var(--pz);height:var(--pz)";
  lugar.replaceChild(hueco, pieza); $(`[data-decir-letra="${l}"]`).classList.add("oculto");
  pieza.classList.remove("levantada"); pieza.classList.add("puesta", "hallada"); pieza.setAttribute("aria-pressed", "false"); pieza.tabIndex = -1;
  const zona = $(`[data-zona="${dib}"]`); zona.appendChild(pieza);
  const pa = $(`.pieza.animal[data-dest="${dib}"]`); pa.classList.add("hallada"); pa.classList.remove("demo", "apoyo2"); pieza.classList.remove("demo", "apoyo2");
  if (t.modo === "oir") {   // el nombre aparece debajo de la imagen, con la inicial resaltada (REQ-CLI-ABC-08)
    pa.querySelector(".franja").outerHTML = `<span class="nombre">${nombreHTML(dib, { ini: true })}</span>`;
    pa.setAttribute("aria-label", M.nombreEn(animal(dib).nombre, S.tipo));
  }
  // movimiento corto de 280 ms, sin destellos; con «reducir movimiento», sin animación (REQ-CLI-ABC-17)
  if (!S.sinMov && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const r1 = pieza.getBoundingClientRect(); pieza.style.transform = `translate(${r0.left - r1.left}px,${r0.top - r1.top}px)`;
    requestAnimationFrame(() => { pieza.classList.add("mueve"); pieza.style.transform = ""; setTimeout(() => pieza.classList.remove("mueve"), 320); });
  }
  const a = animal(dib), L = M.glifo(l, S.tipo);
  let m = t.modo === "ver" ? T.encajo.ver : fill(T.encajo.oir, { L, animal: M.nombreEn(a.nombre, S.tipo) });
  if (l === "H") m = fill(T.h, { Animal: M.nombreEn(a.nombre.charAt(0).toUpperCase() + a.nombre.slice(1), S.tipo) });
  mensaje(m);
  if (pantallaCompleta()) barra();
}
/* Apoyos 0–3 (§5.3). Nivel 1: pista general. Nivel 2: forma de encastre propia solo para esa pareja. Nivel 3: demostración. */
function apoyo(l, nivel, dibIntento = null, tipoIntento = null) {
  const J = S.J, t = J.t, par = t.parejas.find((p) => p.letra === l);
  J.nivel[l] = nivel; J.apoyos.push({ letra: l, nivel }); J.apoyo_max = Math.max(J.apoyo_max, nivel);
  if (!par) { mensaje(T.no_encaja); return; }            // la letra que sobra no tiene pareja: solo el mensaje neutro
  // En «Escuchar el sonido», si el animal donde la puso es de conocimiento B o C, o si la letra es la de otro nombre del animal
  // (nombre_distinto, aunque el animal sea A), la pista invita a escuchar cómo se llama (FEC-018 v0.4, 5.5 regla b)
  const escucharNombre = t.modo === "oir" && dibIntento && (animal(dibIntento).conoc !== "A" || tipoIntento === "nombre_distinto");
  if (nivel === 1) mensaje(escucharNombre ? T.pista1.oir_otros_nombres : T.pista1[t.modo]);
  if (nivel >= 2 && !J.forma[l]) {
    const usadas = Object.values(J.forma); J.forma[l] = D.PROPIAS.find((f) => !usadas.includes(f)) || D.PROPIAS[Object.keys(J.forma).length % D.PROPIAS.length];
    const pl = $(`.pieza.letra[data-letra="${l}"]`), pa = $(`.pieza.animal[data-dest="${par.dib}"]`);
    if (pl) { pl.querySelector("svg.pestana").outerHTML = corte(J.forma[l], "pestana"); pl.classList.add("apoyo2"); }
    if (pa) { pa.querySelector("svg.hueco").outerHTML = corte(J.forma[l], "hueco"); pa.classList.add("apoyo2"); }
    if (nivel === 2) mensaje(T.pista2);
  }
  if (nivel === 3) demostrar(l, par.dib);
}
function demostrar(l, dib) {
  const J = S.J, a = animal(dib), L = M.glifo(l, S.tipo), n = M.nombreEn(a.nombre, S.tipo);
  const m = l === "H" ? fill(T.h, { Animal: n.charAt(0).toUpperCase() + n.slice(1) }) : fill(T.demostracion, { L, animal: n, sonido: fonemaVisible(dib) });
  mensaje(m + " " + T.demostracion_turno.replace("PROPUESTA DEV-IA: ", ""));
  const pl = $(`.bandeja .pieza.letra[data-letra="${l}"]`), pa = $(`.pieza.animal[data-dest="${dib}"]`);
  [pl, pa].forEach((x) => x && x.classList.add("demo"));
  // muestra la letra junto al animal, las separa y devuelve el turno (R10): la letra vuelve a la bandeja
  if (pl && !S.sinMov && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const r0 = pl.getBoundingClientRect(), z = $(`[data-zona="${dib}"]`).getBoundingClientRect();
    pl.classList.add("mueve"); pl.style.transform = `translate(${z.left + z.width / 2 - r0.left - r0.width / 2}px,${z.top - r0.top}px)`;
    J.demo = setTimeout(() => { pl.style.transform = ""; setTimeout(() => pl.classList.remove("mueve"), 320); }, 1300);
  }
}
function pedirPista() {
  const J = S.J, t = J.t, P = J.pantallas[J.p];
  const l = J.sel && !J.hallada[J.sel] ? J.sel : P.letras.find((x) => !J.hallada[x] && t.parejas.some((p) => p.letra === x));
  if (!l) return;
  apoyo(l, Math.min(3, (J.nivel[l] || 0) + 1));
}
function verComo() {
  const d = document.createElement("div"); d.className = "dialogo"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
  d.innerHTML = `<div class="panel"><div class="consigna"><p>${esc(T.ejemplo)}</p>${escuchar(T.ejemplo)}</div>
    <div style="display:flex;justify-content:center;margin:12px 0"><div class="par-fijo"><div class="zona">${piezaLetra("P", { puesta: true })}</div>${piezaAnimal("pato", { mostrar: true, ini: true, hallada: true })}</div></div>
    <div class="acciones" style="justify-content:center"><button class="btn" id="d-cerrar">${esc(B.seguir)}</button></div></div>`;
  document.body.appendChild(d); $("#d-cerrar").focus(); $("#d-cerrar").onclick = () => d.remove();
}
function seguir() {
  const J = S.J;
  if (J.p < J.pantallas.length - 1) { J.p++; J.msj = ""; dibujarPantalla(); return; }
  terminar(true); cierre();
}

/* ---------- Registro, ajuste de grado y álbum (§5.10, §5.13, §8) ---------- */
function terminar(ok) {
  const J = S.J; if (!J || J.cerrado) return; J.cerrado = true; J.terminado = ok; clearTimeout(J.demo);
  const reg = M.registro(J, MODULO, Date.now() - J.t0); S.ultimoReg = reg;
  // el álbum se ilumina por jugar, con cualquier resultado (REQ-CLI-ABC-13)
  if (ok) for (const p of J.t.parejas) { S.album[p.letra] = p.dib; S.jugadas[p.letra] = (S.jugadas[p.letra] || 0) + 1; }
  if (S.juntos) return reg;                                       // «Jugamos juntos»: no se registra desempeño (§5.12)
  S.registros.push(reg);
  if (ok) {
    const h = S.hist[reg.modo]; h.push(reg);
    const aj = M.ajustar(MODULO, S.ruta, reg.modo, reg.grado, h, { movio: !!S.movio[reg.modo], fijo: S.fijo });
    if (aj.cambio) { S.gradoDe[reg.modo] = aj.grado; S.movio[reg.modo] = true; reg.ajuste = aj.cambio; }
    if (aj.piso) { reg.piso = true; const otro = reg.modo === "ver" ? "oir" : "ver"; if (MODULO.rutas[S.ruta].modos[otro]) S.ofrecerModo = otro;
      S.alertas.push({ tipo: "piso_facil", modo: reg.modo, cuando: new Date().toISOString() }); }
  }
  avisarMarco({ type: "abecedario-tablero", registro: reg });
  return reg;
}
const minutos = () => (S.t0Sesion ? (Date.now() - S.t0Sesion) / 60000 : 0);
function cierre() {
  cerrarBarra();
  const J = S.J, t = J.t, suave = minutos() >= MODULO.rutas[S.ruta].sesion_min[1];
  const idea = T.ideas[S.registros.length % T.ideas.length];
  const pj = (p) => { const a = animal(p.dib), L = M.glifo(p.letra, S.tipo), dicho = fill(T.pareja_cierre, { L: p.letra, animal: a.nombre });
    return `<div class="pj"><div class="par-fijo"><div class="zona">${piezaLetra(p.letra, { puesta: true })}</div>${piezaAnimal(p.dib, { mostrar: true, ini: true, hallada: true })}</div>${escuchar(dicho, fill(T.pareja_cierre, { L, animal: a.nombre }))}</div>`; };
  $("#app").innerHTML = `<section class="panel nino"><div class="consigna"><p>${esc(T.cierre)}</p>${escuchar(T.cierre)}</div>
    <div class="parejas">${t.parejas.map(pj).join("")}</div>
    <p class="small">Se sumaron al álbum: ${t.parejas.map((p) => `<strong>${esc(M.glifo(p.letra, S.tipo))}</strong>`).join(" ")}</p>
    <div class="idea" id="idea"><h2>${esc(T.idea_titulo)}</h2><div class="fila-texto"><p>${esc(idea)}</p>${escuchar(idea)}</div><button class="btn sec chico" id="f-saltar">${esc(B.saltar)}</button></div>
    ${S.ofrecerModo ? `<p class="leyenda">Para la persona adulta: puede probar «${esc(T.modos[S.ofrecerModo])}».</p>` : ""}
    <div class="acciones">${suave ? `<p style="width:100%;font-weight:800">${esc(T.cierre_suave.texto)}</p><button class="btn" id="f-fin">${esc(T.cierre_suave.terminar)}</button>`
      : `<button class="btn" id="f-otra">${esc(B.otra_vez)}</button>`}
      ${S.ofrecerModo ? `<button class="btn ofrecida" id="f-otro">${esc(T.modos[S.ofrecerModo])}</button>` : ""}
      <button class="btn sec" id="f-album">${esc(T.album)}</button>${S.juntos ? "" : `<button class="btn sec" id="f-contar">${esc(T.contar.titulo)}</button>`}<button class="btn sec" id="f-volver">${esc(B.volver)}</button></div></section>`;
  const on = (s, f) => { const b = $(s); if (b) b.onclick = f; };
  on("#f-saltar", () => $("#idea").remove()); on("#f-otra", () => empezar(t.modo)); on("#f-fin", inicio); on("#f-volver", inicio);
  on("#f-album", album); on("#f-contar", contar); on("#f-otro", () => { const m = S.ofrecerModo; S.ofrecerModo = null; empezar(m); });
}
function album() {
  cerrarBarra(); aplicarCuerpo();
  const con = BANCO.letras.filter((l) => !l.sin_pieza), sin = BANCO.letras.filter((l) => l.sin_pieza);
  $("#app").innerHTML = `<section class="panel nino"><div class="consigna"><p>${esc(T.album)}</p>${escuchar(T.album)}</div>
    <div class="album">${con.map((l) => { const d = S.album[l.letra];
      return `<div class="fig ${d ? "on" : "vacia"}"><span class="glifo">${esc(M.glifo(l.letra, S.tipo))}</span>${d ? D.lamina(d, animal(d).nombre) : ""}</div>`; }).join("")}</div>
    <div class="sin-pareja">${sin.map((l) => `<span class="glifo">${esc(M.glifo(l.letra, S.tipo))}</span>`).join("")}<div class="fila-texto" style="flex:1"><p>${esc(T.album_sin_pareja)}</p>${escuchar(T.album_sin_pareja)}</div></div>
    <div class="acciones"><button class="btn" id="al-volver">${esc(B.volver)}</button></div></section>`;
  $("#al-volver").onclick = inicio;
}

/* «Contar» (M07-1): opcional, respuestas cerradas, sin evaluar. En 3–5, con la persona adulta. */
function contar() {
  const C = T.contar;
  $("#app").innerHTML = `<section class="panel nino"><h1>${esc(C.titulo)}</h1>
    <div class="consigna"><p>${esc(C.que_ayudo)}</p>${escuchar(C.que_ayudo)}</div>
    <div class="elige">${Object.entries(C.ayudas).map(([k, v]) => `<span class="fila-texto"><button data-ayudo="${k}" aria-pressed="false">${esc(v)}</button>${escuchar(v)}</span>`).join("")}</div>
    <div class="consigna" style="margin-top:12px"><p>${esc(C.como_resulto)}</p>${escuchar(C.como_resulto)}</div>
    <div class="elige" role="radiogroup">${Object.entries(C.resultados).map(([k, v]) => `<span class="fila-texto"><button role="radio" data-resulto="${k}" aria-checked="false" aria-pressed="false">${esc(v)}</button>${escuchar(v)}</span>`).join("")}</div>
    <div class="acciones"><button class="btn" id="c-listo">${esc(B.seguir)}</button></div></section>`;
  const guardar = () => { if (!S.ultimoReg) return;
    S.ultimoReg.contar = { ayudo: $$("[data-ayudo][aria-pressed=true]").map((b) => b.dataset.ayudo), resultado: ($("[data-resulto][aria-checked=true]") || {}).dataset?.resulto || null }; };
  $$("[data-ayudo]").forEach((b) => (b.onclick = () => { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); guardar(); }));
  $$("[data-resulto]").forEach((b) => (b.onclick = () => { $$("[data-resulto]").forEach((x) => { x.setAttribute("aria-checked", x === b); x.setAttribute("aria-pressed", x === b); }); guardar(); }));
  $("#c-listo").onclick = inicio;
}
/* Sin botón de ayuda ni recursos de emergencia en la experiencia de quien juega (Beta 2, regla 2; FEC-018 v0.3 caso 16):
   el protocolo de riesgo del portal no vive dentro de este juego. */

/* ---------- Vistas de la familia y del profesional (§8, REQ-CLI-ABC-14) ---------- */
function vistaFamilia() {
  const ms = S.registros.reduce((a, r) => a + r.ms, 0), letras = Object.keys(S.album);
  $("#app").innerHTML = `<section class="panel"><h1>Vista de la familia</h1>
    <p>Tiempo de uso: ${Math.round(ms / 60000)} min.</p><p>Letras jugadas: ${letras.length ? letras.map((l) => `<strong>${esc(M.glifo(l, S.tipo))}</strong>`).join(" ") : "todavía ninguna"}.</p>
    <p class="small">En el catálogo: «${esc(T.modos.ver)}» (${esc(MODULO.modos.ver.estacion)}) y «${esc(T.modos.oir)}» (${esc(MODULO.modos.oir.estacion)}).</p>
    <div class="acciones"><button class="btn" id="v-volver">${esc(B.volver)}</button></div></section>`;
  $("#v-volver").onclick = inicio;
}
function vistaProfesional() {
  const porLetra = {};
  for (const r of S.registros) for (const a of r.apoyos) porLetra[a.letra] = Math.max(porLetra[a.letra] || 0, a.nivel);
  const piden = Object.entries(porLetra).sort((a, b) => b[1] - a[1]);
  $("#app").innerHTML = `<section class="panel"><h1>Vista profesional</h1><p class="leyenda">${esc(T.leyenda_profesional)}</p>
    <p><strong>Letras que más piden apoyo:</strong> ${piden.length ? piden.map(([l, n]) => `${esc(l)} (nivel ${n})`).join(", ") : "ninguna todavía"}</p>
    ${S.alertas.length ? `<p class="leyenda">Alertas: ${S.alertas.map((a) => `tres tableros seguidos con demostración en Fácil (${esc(T.modos[a.modo])}); se ofreció el otro modo`).join("; ")}</p>` : ""}
    <h3>Detalle por tablero (datos sintéticos de prueba)</h3><div class="tabla-scroll"><table class="reg"><thead><tr>${["Modo", "Estación", "Grado", "Tipo de letra", "Letras", "Sobra", "Arrastre/toque", "No encajó (forma/sonido/otro nombre/otro)", "Apoyos", "Máx.", "Parlantes", "Audio de la letra", "Pantallas", "Terminado", "Ajuste", "Contó", "s"].map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>
    ${S.registros.map((r) => `<tr><td>${esc(T.modos[r.modo])}</td><td>${esc(r.estacion)}</td><td>${esc(r.grado)}</td><td>${esc(r.tipo_letra)}</td><td>${esc(r.letras.join(" "))}</td><td>${esc(r.sobra || "–")}</td>
      <td>${r.forma_juntar.arrastre}/${r.forma_juntar.toque}</td><td>${r.no_encajo.forma}/${r.no_encajo.sonido}/${r.no_encajo.nombre_distinto}/${r.no_encajo.otro}</td><td>${esc(r.apoyos.map((a) => a.letra + a.nivel).join(", ") || "–")}</td><td>${r.apoyo_max}</td>
      <td>${r.parlantes}</td><td>${r.resuelto_con_audio_letra ? "sí" : "no"}</td><td>${r.pantallas}</td><td>${r.terminado ? "sí" : "abandonado"}</td><td>${esc(r.ajuste || (r.piso ? "piso" : "–"))}</td>
      <td>${r.contar ? esc([...r.contar.ayudo.map((k) => T.contar.ayudas[k]), r.contar.resultado ? T.contar.resultados[r.contar.resultado] : ""].filter(Boolean).join(", ") || "–") : "–"}</td><td>${Math.round(r.ms / 1000)}</td></tr>`).join("")}</tbody></table></div>
    <div class="acciones"><button class="btn" id="p-volver">${esc(B.volver)}</button></div></section>`;
  $("#p-volver").onclick = inicio;
}

encabezado();
/* Subrayado de la inicial debajo de toda su tinta (REQ-CLI-ABC-22): se mide cada inicial nueva que aparece en pantalla. */
const lienzoIni = document.createElement("canvas").getContext("2d");
function subrayarIniciales(raiz = document) {
  raiz.querySelectorAll(".ini:not([data-sub])").forEach((el) => {
    if (!el.isConnected || !el.getClientRects().length) return;
    const cs = getComputedStyle(el);
    lienzoIni.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = lienzoIni.measureText(el.textContent), r = el.getBoundingClientRect();
    const mk = document.createElement("span"); mk.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline"; el.appendChild(mk);
    const base = mk.getBoundingClientRect().top - r.top; mk.remove();
    const x0 = (r.width - m.width) / 2;   // el texto ocupa su ancho de avance dentro de la caja de la letra
    el.style.setProperty("--ini-l", (x0 - m.actualBoundingBoxLeft).toFixed(1) + "px");
    el.style.setProperty("--ini-w", (m.actualBoundingBoxLeft + m.actualBoundingBoxRight).toFixed(1) + "px");
    el.style.setProperty("--ini-t", (base + 3).toFixed(1) + "px");
    el.dataset.sub = "1";
  });
}
new MutationObserver(() => subrayarIniciales()).observe(document.body, { childList: true, subtree: true });
(async () => { try { await Promise.all([document.fonts.load('400 20px "Playwrite AR"', "abcñ"), document.fonts.load("800 20px Nunito")]); } catch (e) { } inicio(); })();
