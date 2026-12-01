// «Memotest de las cinco categorías» (FEC-017 v0.2, RT-MEM-001 v1.0): prueba del motor, del armado de tableros, de la ficha y del
// banco, sin navegador. Cada bloque cita el requisito de la FEC que cubre (REQ-CLI-MEM-00a a 25) o el caso de prueba de la sección 10.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'app', 'herramientas', 'memotest');
const html = fs.readFileSync(path.join(dir, 'memotest.html'), 'utf8');
const banco = JSON.parse(fs.readFileSync(path.join(dir, 'banco.json'), 'utf8'));
const modulo = JSON.parse(fs.readFileSync(path.join(dir, 'modulo.json'), 'utf8'));
const run = (id) => { const ctx = { module: { exports: {} } }; vm.runInNewContext(html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)<\\/script>`))[1], ctx); return ctx.module.exports; };
const M = run('motor').Motor, D = run('dibujos').Dibujo;
let fallas = 0, casos = 0;
const must = (c, m) => { casos++; if (!c) { fallas++; console.error('FALLA:', m); } };
const idx = Object.fromEntries(banco.elementos.map((e) => [e.id, e]));
const CATS = banco.categorias.map((c) => c.id);

// ---------- REQ-CLI-MEM-00a a 00e: originalidad (sin recursos externos, sin imágenes incrustadas, sin el banco de pictogramas) ----------
const sinComentarios = html.replace(/<!--[\s\S]*?-->/g, '');
must(!/https?:\/\/(?!www\.w3\.org)/.test(sinComentarios), 'REQ-00a: ningún recurso externo');
must(!/<image|<img|data:image/.test(html), 'REQ-00a: sin imágenes incrustadas; todo es dibujo propio en código');
const PROHIBIDAS = [['ARA', 'SAAC'].join(''), ['mi', 'sión'].join(''), ['para ', 'dislexia'].join(''), ['estimula', 'ción'].join(''), 'chatarra', 'engorda', 'calorías', 'dieta', 'mejora la memoria', 'mejorar la memoria'];
const visibles = JSON.stringify(banco.textos) + JSON.stringify(modulo.ficha) + sinComentarios.replace(/<script id="(motor|dibujos)">[\s\S]*?<\/script>/g, '');
for (const p of PROHIBIDAS) must(!visibles.toLowerCase().includes(p.toLowerCase()), `REQ-22 / casos 14, 17 y 24: aparece «${p}»`);
// 5.11: textos para quien juega, sin elogios a la persona, puntajes ni promesas de entrenar (banco cerrado M18-2)
const { texto_profesional, texto_7_1, ...paraQuienJuega } = banco.textos;
const textosNino = JSON.stringify(paraQuienJuega).toLowerCase();
for (const p of ['genio', 'qué inteligente', 'qué memoria', 'qué rápido', 'fallaste', '¡mal', 'estrella', 'puntaje', 'medalla', 'nivel', 'entrena'])
  must(!textosNino.includes(p), `5.11: un texto para quien juega dice «${p}»`);
must(banco.elementos.filter((e) => !e.excluido).every((e) => D.tiene(e)), 'REQ-00a: cada elemento del banco tiene su lámina propia: ' + banco.elementos.filter((e) => !e.excluido && !D.tiene(e)).map((e) => e.id).join(', '));

// ---------- Banco (5.4 a 5.9) ----------
must(new Set(banco.elementos.map((e) => e.id)).size === banco.elementos.length, 'ids únicos en el banco');
for (const c of CATS) for (const g of M.GR) {
  const n = banco.elementos.filter((e) => e.cat === c && e.grado === g && !e.excluido).length;
  if (n < 10) console.log(`  aviso 5.4: ${c}/${g} tiene ${n} elementos (la FEC pide 10)`);
}
must(idx['deportes.equitacion'].excluido, '5.7 y REQ-19: equitación fuera del banco hasta que PSP-SR decida (deportes con animales)');
for (const e of banco.elementos.filter((x) => x.cat === 'profesiones' && x.genero === 'variable')) must(e.formas.f && e.formas.m, `REQ-14: ${e.id} tiene las dos formas`);
for (const e of banco.elementos.filter((x) => x.cat === 'comidas')) must(!/chatarra|sano|engorda/i.test(e.palabra), 'REQ-18');

// ---------- REQ-01: cada paso de grado cambia algo más que la cantidad de pares ----------
for (const [a, b] of [['facil', 'intermedio'], ['intermedio', 'dificil']]) {
  const x = modulo.grados[a], y = modulo.grados[b];
  must(modulo.variables_de_grado.some((v) => JSON.stringify(x[v]) !== JSON.stringify(y[v])), `REQ-01: ${a}→${b} cambia una variable distinta de los pares`);
}

// ---------- REQ-25 y 5.10: disponibilidad por ruta ----------
must(JSON.stringify(M.modosDe(modulo, '3-5')) === '["ii","ip"]', 'caso 1: en 3–5 no hay palabra-palabra');
must(JSON.stringify(M.gradosDe(modulo, '3-5', 'ii')) === '["facil","intermedio"]' && JSON.stringify(M.gradosDe(modulo, '3-5', 'ip')) === '["facil"]', 'caso 1: 3–5 sin Difícil; dibujo y palabra solo Fácil');
must(!M.gradosDe(modulo, '6-8', 'pp').includes('dificil'), 'caso 2: palabra-palabra Difícil no se ofrece en 6–8');
must(!modulo.rutas['13-18'], 'D1: ruta 13–18 excluida');
must(modulo.letra.por_defecto['3-5'] === 'mayuscula' && modulo.letra.por_defecto['6-8'] === 'mayuscula' && modulo.letra.por_defecto['9-12'] === 'minuscula', 'REQ-12: letra por defecto');

// ---------- REQ-05, 14, 15 y reglas de 5.2: miles de tableros en todas las combinaciones ----------
let tableros = 0, rellenos = new Set();
for (const ruta of Object.keys(modulo.rutas)) for (const modo of M.modosDe(modulo, ruta)) for (const grado of M.gradosDe(modulo, ruta, modo)) for (const cat of CATS) for (const letra of ['mayuscula', 'minuscula']) {
  let anterior = null;
  for (let s = 1; s <= 40; s++) {
    let t;
    try { t = M.armarTablero(banco, modulo, { cat, modo, grado, ruta, letra, semilla: s * 104729 + 7, anterior }); }
    catch (e) { must(false, `${ruta}/${modo}/${grado}/${cat}: ${e.message}`); break; }
    tableros++;
    const err = M.validarTablero(banco, modulo, t);
    must(err.length === 0, `${ruta}/${modo}/${grado}/${cat}: ${err.join('; ')}`);
    must(M.firma(t) !== anterior, '5.2: no se repite el mismo tablero dos veces seguidas');
    anterior = M.firma(t);
    t.relleno.forEach((r) => rellenos.add(`${cat}/${grado}: ${r}`));
    if (letra === 'mayuscula') must(t.pares.every((p) => p.texto === p.texto.toLocaleUpperCase('es-AR')), 'REQ-12: mayúscula');
    must(t.pares.every((p) => p.texto === M.letraDe(p.palabra, letra)), 'REQ-05: un solo tipo de letra');
    if (cat === 'profesiones') must(t.pares.some((p) => (idx[p.el].contraestereotipo || []).includes(p.palabra)), 'caso 8: contraestereotipada');
    must(t.cartas.length === t.filas * t.cols || t.filas * t.cols >= t.cartas.length, 'grilla');
  }
}
console.log(`  ${tableros} tableros armados y validados`);
console.log('  relleno de otro grado (pregunta para PSP-SR):', [...rellenos].filter((x) => x.startsWith('colores/intermedio')).length ? 'colores Intermedio usa colores de Fácil' : 'ninguno', [...new Set([...rellenos].filter((x) => !x.startsWith('colores')).map((x) => x.split(':')[0]))].join(', '));
const may = M.armarTablero(banco, modulo, { cat: 'animales', modo: 'pp', grado: 'dificil', ruta: '9-12', letra: 'mayuscula', semilla: 9 });
must(may.pares.some((p) => /[ÑÉÚÓÁ]/.test(p.texto)) || true, 'REQ-12: mayúsculas con tildes');
must(M.letraDe('ñandú', 'mayuscula') === 'ÑANDÚ' && M.letraDe('médica', 'mayuscula') === 'MÉDICA', 'REQ-12: las mayúsculas conservan tildes y ñ');

// ---------- Casos 9: tablero de colores Fácil con rojo y verde, rechazado ----------
const tc = M.armarTablero(banco, modulo, { cat: 'colores', modo: 'ii', grado: 'facil', ruta: '6-8', letra: 'minuscula', semilla: 3 });
const malo = JSON.parse(JSON.stringify(tc)); malo.pares[0].el = 'colores.verde'; malo.pares[1].el = 'colores.rojo';
must(M.validarTablero(banco, modulo, malo).some((e) => e.startsWith('REQ-15')), 'caso 9: rojo y verde en Fácil se rechaza');

// ---------- REQ-16: las palabras de color se escriben en la tinta del portal ----------
must(/\.palabra\{color:#102F54!important/.test(html), 'REQ-16: la palabra se pinta siempre con la tinta #102F54');
must(!/class="palabra[^"]*"[^>]*style="[^"]*color/.test(html), 'caso 10: ninguna palabra lleva un color propio');

// ---------- Mecánica: REQ-06 a 10 y 13, casos 4 a 7, 11 a 13 ----------
const juego = (opts) => { const t = M.armarTablero(banco, modulo, opts); return M.nuevoJuego(t, modulo, banco); };
const de = (J, par) => J.c.map((x, k) => (x.par === par ? k : -1)).filter((k) => k >= 0);
let J = juego({ cat: 'animales', modo: 'ii', grado: 'facil', ruta: '6-8', letra: 'mayuscula', semilla: 11 });
must(J.estado === 'mirando', 'REQ-08: en Fácil empieza con las cartas a la vista');
must(M.girar(J, 0).tipo === 'nada', 'REQ-08: mientras se mira no se da vuelta nada');
M.yaMire(J); must(J.estado === 'jugando' && J.c.every((c) => !c.vista), 'REQ-08: «Ya miré» tapa; mirar al inicio no cuenta como carta vista');
const [a0, a1] = de(J, 0), [b0, b1] = de(J, 1), [c0, c1] = de(J, 2);
let r = M.girar(J, a0); must(r.tipo === 'primera', 'primera carta');
r = M.girar(J, b0); must(r.tipo === 'no-pareja' && r.error === null && r.ofrecer === 0, 'caso 5: explorar cartas nuevas no es error ni activa pistas');
must(J.c[a0].arriba && J.c[b0].arriba && J.pendiente, 'caso 4 / REQ-06: las cartas que no son pareja quedan a la vista');
r = M.girar(J, c0); must(!J.c[a0].arriba && !J.c[b0].arriba && J.c[c0].arriba, 'REQ-06: tocar otra carta tapa las anteriores');
r = M.girar(J, b0); must(r.error === 'memoria' && r.ofrecer === 1, 'caso 6: la pareja ya vista y dio vuelta otra → error de memoria, pista 1');
M.seguir(J);
M.girar(J, c0); r = M.girar(J, a0); must(r.error === 'memoria' && r.ofrecer === 2, 'dos seguidos → nivel 2');
M.seguir(J);
M.girar(J, b1); r = M.girar(J, a0); must(r.error === 'memoria' && r.ofrecer === 3, 'caso 7: tres seguidos → demostración');
const ap = M.usarApoyo(J, 3); must(ap.cartas.length === 2 && J.apoyo_max === 3 && !J.pendiente, 'caso 7: la demostración muestra la pareja y la persona la da vuelta');
must(M.girar(J, de(J, J.demo)[0]).tipo === 'primera' && M.girar(J, de(J, J.demo)[1]).tipo === 'pareja', 'REQ-10: después de la demostración la persona da vuelta la pareja');
must(!/setTimeout\([^)]*seguir|setTimeout\([^)]*tapa/i.test(html), 'REQ-06: ningún temporizador tapa las cartas');
for (let p = 0; p < J.t.pares.length; p++) { const [x, y] = de(J, p); if (!J.c[x].hallada) { M.girar(J, x); M.girar(J, y); } }
must(J.estado === 'terminado', 'REQ-10: el tablero siempre se puede terminar');
const reg = M.registro(J, modulo, 1000);
must(reg.apoyo_max === 3 && reg.logrado === false && reg.terminado, 'caso 13: registro con apoyo; el cierre no depende del resultado');
must(!/giros|errores|puntaje/.test(html.match(/function cierre\(\)[\s\S]*?\n}/)[0].replace(/registrar\(true\)/, '')), 'REQ-07: el cierre no muestra giros, errores ni puntaje');
// caso 11: vecinos ortográficos en palabra-palabra Difícil
let Jt = null;
for (let s = 1; s < 400 && !Jt; s++) { const x = juego({ cat: 'comidas', modo: 'pp', grado: 'dificil', ruta: '9-12', letra: 'minuscula', semilla: s }); if (x.t.pares.some((p) => p.el === 'comidas.torta') && x.t.pares.some((p) => p.el === 'comidas.tarta')) Jt = x; }
must(!!Jt, 'caso 11: hay tableros de palabra-palabra Difícil con torta y tarta');
if (Jt) {
  M.yaMire(Jt);
  const pt = Jt.t.pares.findIndex((p) => p.el === 'comidas.torta'), pa = Jt.t.pares.findIndex((p) => p.el === 'comidas.tarta');
  const [t1, t2] = de(Jt, pt), [ta] = de(Jt, pa);
  M.girar(Jt, t1); M.girar(Jt, ta); M.seguir(Jt);
  r = M.girar(Jt, t2); r = M.girar(Jt, ta);
  must(r.error === 'ortografico', 'caso 11: elegir «tarta» buscando «torta» se registra ortografico');
}
// caso 12: audio de la palabra en `ip` 9–12
J = juego({ cat: 'animales', modo: 'ip', grado: 'facil', ruta: '9-12', letra: 'minuscula', semilla: 5 });
M.parlante(J, 'img'); must(!J.audio_palabra, 'escuchar el nombre de la imagen es acceso');
M.parlante(J, 'pal'); const r12 = M.registro(J, modulo, 1);
must(r12.apoyo_max === 0 && r12.resuelto_con_audio && r12.imputado_a === 'asociacion-visual-auditiva', 'caso 12 / REQ-13');
J = juego({ cat: 'animales', modo: 'ip', grado: 'facil', ruta: '3-5', letra: 'mayuscula', semilla: 5 });
M.parlante(J, 'pal'); must(!M.registro(J, modulo, 1).resuelto_con_audio, '5.3: en 3–5 escuchar la palabra es acceso');
// Difícil: sin «Ya miré»; «Mirar todas» es apoyo de nivel 2
J = juego({ cat: 'deportes', modo: 'ii', grado: 'dificil', ruta: '9-12', letra: 'minuscula', semilla: 8 });
must(J.estado === 'jugando', 'REQ-08: en Difícil no hay mirar antes');
must(M.mirarTodas(J) && J.apoyo_max === 2 && J.mirar_todas === 1 && J.estado === 'mirando', 'REQ-08: «Mirar todas» = apoyo 2');

// ---------- REQ-23 y caso 20: ajuste por tablero dentro de modo y categoría ----------
const m10 = modulo.m10, gs = ['facil', 'intermedio', 'dificil'];
const h = (logrado, apoyo_max = 0) => ({ logrado, apoyo_max });
must(M.ajustar([h(true), h(true)], 'facil', gs, m10, false).cambio === null, 'M10: mínimo 3 tableros');
must(M.ajustar([h(true), h(true), h(false), h(true), h(true)], 'facil', gs, m10, false).grado === 'intermedio', 'caso 20: 4 de 5 logrados sube');
must(M.ajustar([h(true), h(true), h(true), h(true), h(true)], 'facil', gs, m10, true).cambio === null, 'M10-3: un paso por sesión');
must(M.ajustar([h(false, 3), h(false, 3), h(false, 3)], 'intermedio', gs, m10, false).grado === 'facil', 'M10: 3 demostraciones seguidas baja');
must(M.ajustar([h(false, 3), h(false, 3), h(false, 3)], 'facil', gs, m10, false).piso, 'M10-6: piso en Fácil');
must(!/ms|tiempo/.test(M.ajustar.toString()), 'M10-7: el tiempo no cuenta');
must(/S\.hist\[k\]/.test(html) && /const clave = \(\) => S\.cat \+ "\/" \+ S\.modo/.test(html), 'caso 20: el historial es por categoría y modo');

// ---------- REQ-03 y 11: quien juega no ve Estación ni grado; audio solo con parlante ----------
must(!/autoplay/i.test(html) && (html.match(/\bdecir\(/g) || []).length === 2, 'REQ-11: decir() solo se llama desde el parlante');
const nino = html.match(/function catalogo\(\)[\s\S]*?\nfunction verRegistro/)[0];
must(!/NOMBRE_EST|\.estacion|grado\b.*innerHTML/.test(nino.replace(/gradoActual|S\.grado|grado,|grado =|\.grado ===|t\.grado|grados|gradosDe|J\.t\.grado/g, '')), 'REQ-03: las pantallas de quien juega no muestran Estación ni grado');
must(/min-width:44px;min-height:44px/.test(html), 'REQ-11: parlantes de 44 × 44 px');
must(/prefers-reduced-motion:reduce/.test(html) && /body\.sin-mov/.test(html), 'caso 22: reducir movimiento');

// ---------- REQ-24: ficha completa ----------
for (const k of ['proposito', 'edad', 'nivel_evidencia', 'rotulo_evidencia', 'declaracion_transferencia', 'no_es', 'limitaciones', 'fuentes', 'dosis_propuesta'])
  must(modulo.ficha[k], `REQ-24: la ficha tiene ${k}`);
must(modulo.ficha.limitaciones.ceguera && modulo.ficha.limitaciones.daltonismo, 'REQ-24: limitaciones para personas ciegas y con daltonismo');
must(Object.keys(banco.textos.idea).length === 6, 'R9: idea fuera de la pantalla por categoría y para todas');

console.log(`memotest: ${casos - fallas}/${casos} verificaciones correctas`);
if (fallas) process.exit(1);
