// «Letras que encajan» (FEC-018 v0.4, RT-ABC-001 v1.2): prueba del motor, del banco, de las láminas y de los textos, sin
// navegador. Corre sobre el archivo armado (python3 app/build.py --abecedario). Cada bloque cita el requisito o el caso de la FEC.
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..', 'app');
const html = fs.readFileSync(path.join(raiz, 'dist-abecedario', 'Letras_que_encajan.html'), 'utf8');
const memotest = fs.readFileSync(path.join(raiz, 'herramientas', 'memotest', 'memotest.html'), 'utf8');
const banco = JSON.parse(fs.readFileSync(path.join(raiz, 'herramientas', 'abecedario', 'banco.json'), 'utf8'));
const mod = JSON.parse(fs.readFileSync(path.join(raiz, 'herramientas', 'abecedario', 'modulo.json'), 'utf8'));
const bloque = (h, id) => h.match(new RegExp(`<script id="${id}">([\\s\\S]*?)<\\/script>`))[1];
const run = (id) => { const ctx = { module: { exports: {} } }; vm.runInNewContext(bloque(html, id), ctx); return ctx.module.exports; };
const M = run('motor').Motor, D = run('dibujos').Dibujo;
let fallas = 0, casos = 0;
const must = (c, m) => { casos++; if (!c) { fallas++; console.error('FALLA:', m); } };

// ---------- Banco (§5.5, D2, D3, D4) ----------
const L = Object.fromEntries(banco.letras.map((l) => [l.letra, l]));
must(banco.letras.length === 29, '27 letras más CH y LL: ' + banco.letras.length);
must(L.W.sin_pieza && L.X.sin_pieza && !L.W.animales.length && !L.X.animales.length, 'D4: W y X sin pieza');
must(L.CH.digrafo && L.LL.digrafo && L.CH.animales[0].dib === 'chancho' && L.LL.animales[0].dib === 'llama', 'D3: CH chancho y LL llama');
must(['N:nutria', 'Q:quirquincho', 'U:urraca', 'I:iguana'].every((x) => { const [l, d] = x.split(':'); return L[l].animales[0].dib === d; }), 'D2: nutria, quirquincho, urraca, iguana');
const PRINC = { A: 'abeja', B: 'ballena', C: 'caballo', D: 'delfin', E: 'elefante', F: 'foca', G: 'gato', H: 'hipopotamo', J: 'jirafa', K: 'koala', L: 'leon', M: 'mono', Ñ: 'nandu', O: 'oso', P: 'pato', R: 'raton', S: 'sapo', T: 'tortuga', V: 'vaca', Y: 'yacare', Z: 'zorro' };
for (const [l, d] of Object.entries(PRINC)) must(L[l].animales[0].dib === d, `§5.5: principal de la ${l} es ${d}`);
for (const l of banco.letras) for (const a of l.animales) {
  must(M.empiezaCon(a.nombre, l.letra), `REQ-01: ${a.nombre} empieza con ${l.letra}`);
  must(D.tiene(a.dib), `REQ-00a / REQ-11: ${a.dib} tiene lámina`);
  must(!banco.excluidas.palabras.includes(a.nombre), `5.4: ${a.nombre} excluida`);
}
must(!M.empiezaCon('chancho', 'C') && !M.empiezaCon('llama', 'L'), 'REQ-18: chancho no es de la C ni llama de la L');
must(M.empiezaCon('águila', 'A'), '§5.2: la A de águila es pareja de la A');
// caso 13: búsqueda en el banco
const nombres = banco.letras.flatMap((l) => l.animales.map((a) => a.nombre));
for (const p of ['burro', 'rata', 'kiwi', 'cebra', 'unicornio', 'dinosaurio']) must(!nombres.includes(p), `caso 13: «${p}» en el banco`);
// O6 y 5.5 regla d: sin hornero (hasta tener lámina sin nido) y sin cocodrilo mientras esté yacaré
must(!nombres.includes('hornero') && !nombres.includes('cocodrilo'), 'O6 / 5.5 d: ni hornero ni cocodrilo en el banco');
const OTROS = { iguana: ['lagartija', 'lagarto'], yacare: ['cocodrilo'], quirquincho: ['mulita', 'peludo'], nutria: ['castor'], urraca: ['pájaro'], sapo: ['rana'], nandu: ['avestruz'] };
for (const [d, o] of Object.entries(OTROS)) must(JSON.stringify(M.animalDe(banco, d).otros_nombres) === JSON.stringify(o), `5.5: otros nombres de ${d}`);
must(banco.parecidos_forma.cursiva.some(([a, b]) => a === 'u' && b === 'v'), 'O7: u–v parecidas en cursiva');
must(M.parecidas(banco, 'G', 'Y', 'cursiva') === 'forma' && M.parecidas(banco, 'G', 'J', 'cursiva_mayuscula') === 'forma', 'O10: g–y en cursiva minúscula y G–J en Cursiva mayúscula');
for (const [x, y] of [['M', 'N'], ['U', 'V'], ['P', 'R'], ['O', 'Q'], ['I', 'J'], ['T', 'F'], ['G', 'J']]) must(M.parecidas(banco, x, y, 'cursiva_mayuscula') === 'forma', `D6: ${x}–${y} parecidas en Cursiva mayúscula`);
must(M.registro({ t: { modo: 'oir', grado: 'facil', ruta: '6-8', tipo: 'mayuscula', parejas: [{ letra: 'S', dib: 'sapo' }, { letra: 'M', dib: 'mono' }, { letra: 'T', dib: 'tortuga' }] }, terminado: true, apoyo_max: 0, no_encajo: { nombre_distinto: 3, forma: 0, sonido: 0, otro: 0 }, forma_juntar: { arrastre: 0, toque: 6 }, apoyos: [], parlantes: 0, audio_letra: false, pantallas: [{}] }, mod, 1).logrado === true, '5.5 c: nombre_distinto no cuenta para el «logrado»');
must(banco.parecidos_lamina.pares.some(([a, b]) => a === 'iguana' && b === 'yacare'), 'O4: iguana–yacaré no van juntas');
must(banco.textos.pista1.oir_otros_nombres === 'Tocá el parlante para escuchar cómo se llama.', '5.5 regla b: pista de nivel 1 para B y C');
// P4: cursiva también en mayúscula; la pieza y el comienzo del nombre se ven iguales
must(M.glifo('CH', 'cursiva_mayuscula') === 'Ch' && M.glifo('B', 'cursiva_mayuscula') === 'B' && M.nombreEn('ballena', 'cursiva_mayuscula') === 'Ballena', 'P4: cursiva mayúscula');
for (const l of banco.letras) for (const a of l.animales) for (const tipo of ['mayuscula', 'minuscula', 'cursiva', 'cursiva_mayuscula']) must(M.nombreEn(a.nombre, tipo).startsWith(M.glifo(l.letra, tipo)) || l.letra === 'A' && a.nombre.startsWith('á'), `REQ-03: ${a.nombre} empieza como la pieza ${M.glifo(l.letra, tipo)} en ${tipo}`);
const dibsTodos = banco.letras.flatMap((l) => l.animales.map((a) => a.dib));
must(new Set(dibsTodos).size === dibsTodos.length, 'un animal por letra');

// ---------- Láminas: un solo dibujo por animal (REQ-CLI-ABC-00a) ----------
const entradas = (h) => Object.fromEntries([...h.matchAll(/^    (\w+): (`.*`),$/gm)].map((m) => [m[1], m[2]]));
const deMem = entradas(memotest.match(/\n  const A = \{\n([\s\S]*?)\n  \};\n/)[1]), deAbc = entradas(bloque(html, 'dibujos').match(/const A_MEMOTEST = \{\n([\s\S]*?)\n  \};/)[1]);
for (const a of banco.letras.flatMap((l) => l.animales)) {
  if (a.lamina === 'memotest') must(deAbc[a.dib] && deAbc[a.dib] === deMem[a.dib], `00a: la lámina de ${a.dib} es idéntica a la del Memotest`);
  else must(D.esNueva(a.dib) && !deMem[a.dib], `00a: ${a.dib} es lámina nueva (no está en el Memotest)`);
}
const vol = (h) => (h.match(/function volumen\(inner\) \{[\s\S]*?\n  \}\n/) || [''])[0];
must(vol(memotest) && vol(memotest) === vol(bloque(html, 'dibujos')), 'PAU-MEM-001: volumen() es la misma del Memotest');
const nuevas = Object.values(D.A_NUEVAS).join('');
must(!/<text|<image|href=/.test(nuevas), 'pauta §0: sin texto ni imágenes dentro de las láminas nuevas');
for (const [d, s] of Object.entries(D.A_NUEVAS)) must(D.lamina(d).length < 12000, `ENC-MEM-001: ${d} pesa menos de 12 KB`);

// ---------- Originalidad y recursos (00b, 00c) ----------
const sinComentarios = html.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
must(!/https?:\/\/(?!www\.w3\.org)/.test(sinComentarios), '00b: ningún recurso externo');
must(!/<img|data:image\/(png|jpe?g|webp)[^"]*"\s*(?!.*simbolo)/.test(bloque(html, 'dibujos')), '00a: las láminas son dibujo propio en código');
must(/font\/woff2;base64/.test(html) && fs.existsSync(path.join(raiz, 'nucleo', 'fuentes', 'OFL-PlaywriteAR.txt')), '00c: Playwrite AR incrustada con su licencia OFL');
must(/SIL Open Font License/.test(fs.readFileSync(path.join(raiz, 'nucleo', 'fuentes', 'OFL-PlaywriteAR.txt'), 'utf8')), '00c: licencia OFL');
must(!/dislexia/i.test(sinComentarios.replace(/<script id="(motor|dibujos)">[\s\S]*?<\/script>/g, '')), '00c: ninguna tipografía se rotula «para dislexia»');

// ---------- Textos (§5.8, REQ-04, REQ-10) ----------
const { texto_profesional, leyenda_profesional, rotulo_nivel, ...paraNino } = banco.textos;
// caso 16 (FEC-018 v0.3): ningún botón de ayuda ni recursos de emergencia en la experiencia de quien juega (Beta 2, regla 2)
must(!('riesgo' in banco.textos) && !/911|\b135\b|\b102\b|preocupa/.test(JSON.stringify(banco.textos)), 'caso 16: el banco no trae botón de riesgo ni recursos');
must(!/function riesgo|c-riesgo|a-riesgo|eventos de riesgo/i.test(bloque(html, 'interfaz')), 'caso 16: la interfaz no tiene pantalla ni botón de riesgo');
must(!/PROPUESTA DEV-IA/.test(JSON.stringify(paraNino)), 'RT-ABC-001-R §4: los textos aceptados ya no llevan la marca de propuesta');
must(banco.textos.nombre_trabajo === 'Letras que encajan' && mod.nombre === 'Letras que encajan', 'P8: nombre «Letras que encajan»');
const tn = JSON.stringify(paraNino).toLowerCase();
for (const p of ['qué inteligente', 'genio', 'qué rápido', 'fallaste', '¡mal', 'error', 'estrella', 'puntaje', 'medalla', 'misión', 'nivel', 'completá'])
  must(!tn.includes(p), `§5.8: un texto para quien juega dice «${p}»`);
const todo = JSON.stringify(banco.textos).toLowerCase() + JSON.stringify(mod.ficha).toLowerCase();
for (const p of ['aprender a leer solo', 'aprende a leer', 'tratamiento', 'mejora la memoria', 'entrena', 'cerebro']) must(!todo.includes(p), `REQ-04: «${p}»`);
for (const c of Object.values(banco.textos.consigna)) must(c.length <= 60, `REQ-CLI-EXP-21: consigna de ${c.length} caracteres`);
must(mod.ficha.nivel_evidencia === 'C' && banco.textos.rotulo_nivel === 'Basada en práctica clínica, con evidencia limitada', 'REQ-04: rótulo de nivel C');
must(banco.textos.ajustes_lectura === 'Elegí cómo te resulta más cómodo leer', 'REQ-03: rótulo de los ajustes de lectura');
must(mod.rutas['3-5'].tipo_letra === 'mayuscula' && mod.rutas['6-8'].tipo_letra === 'mayuscula' && mod.rutas['9-12'].tipo_letra === 'minuscula', 'REQ-03: tipo de letra por defecto');
must(!Object.values(mod.rutas).some((r) => r.tipo_letra === 'cursiva'), 'REQ-03: la cursiva nunca es el valor por defecto');
must(!mod.rutas['13-18'], 'D1: ruta 13–18 excluida');

// ---------- Tableros: 18.000 armados en todas las combinaciones, todos válidos ----------
const TIPOS = ['mayuscula', 'minuscula', 'cursiva', 'cursiva_mayuscula'];
let total = 0, conPar = 0, dificiles = 0, repetidos = 0;
for (const ruta of M.RUTAS) for (const [modo, grados] of Object.entries(mod.rutas[ruta].modos)) for (const grado of grados) for (const tipo of TIPOS) {
  let anterior = null;
  for (let s = 0; s < 400; s++) {
    const t = M.armar(banco, mod, { ruta, modo, grado, tipo, semilla: s, anterior, variar: s % 2 === 1 });
    total++;
    if (t.error) { must(false, `${ruta}/${modo}/${grado}/${tipo}: ${t.error}`); continue; }
    const e = M.validar(banco, mod, t); if (e.length) must(false, `${ruta}/${modo}/${grado}/${tipo}#${s}: ${e.join('; ')}`);
    if (t.firma === anterior) repetidos++; anterior = t.firma;
    const ls = t.parejas.map((p) => p.letra);
    if (grado === 'facil') must(t.parejas.every((p) => M.animalDe(banco, p.dib).conoc === 'A') && !ls.includes('CH') && !ls.includes('LL'), 'REQ-15: Fácil solo A y sin dígrafos');
    if (grado === 'facil' && modo === 'oir') must(!ls.some((l) => ['H', 'C', 'G', 'K', 'Q', 'Y'].includes(l)), 'REQ-15: Fácil «Escuchar el sonido» sin H, C, G, K, Q ni Y');
    if (ls.includes('W') || ls.includes('X') || t.sobra === 'W' || t.sobra === 'X') must(false, 'D4: W o X en un tablero');
    if (modo === 'oir' && grado !== 'dificil') must(t.parejas.every((p) => M.animalDe(banco, p.dib).conoc === 'A'), '5.5 regla a: en «Escuchar el sonido» los animales B y C solo desde Difícil');
    if (t.parejas.some((p) => p.dib === 'sapo') && t.parejas.some((p) => p.dib === 'rana')) must(false, '5.5 regla e: sapo y rana juntos');
    if (t.parejas.some((p) => p.dib === 'iguana') && t.parejas.some((p) => p.dib === 'yacare')) must(false, 'O4: iguana y yacaré juntos');
    if (ruta === '3-5') must(t.parejas.every((p) => M.animalDe(banco, p.dib).conoc === 'A'), '§5.4 [Suposición]: en 3–5 solo animales muy conocidos');
    if (grado === 'dificil') { dificiles++; const todas = ls.concat(t.sobra ? [t.sobra] : []); if (todas.some((a, i) => todas.some((b, j) => j > i && M.parecidas(banco, a, b, tipo)))) conPar++; }
  }
}
// Recorrido del abecedario (§5.2): con cualquier historia de letras jugadas el tablero se arma igual (antes iguana y yacaré lo trababan)
{ const rr = M.rng(77); let fallos = 0, n = 0;
  for (const ruta of M.RUTAS) for (const [modo, grados] of Object.entries(mod.rutas[ruta].modos)) for (const grado of grados) for (const tipo of TIPOS) for (let s = 0; s < 60; s++) {
    const jugadas = Object.fromEntries(banco.letras.map((l) => [l.letra, Math.floor(rr() * 12)])); n++;
    const t = M.armar(banco, mod, { ruta, modo, grado, tipo, semilla: s, jugadas });
    if (t.error || M.validar(banco, mod, t).length) fallos++;
  }
  must(fallos === 0, `§5.2: ${fallos} de ${n} tableros no se armaron con letras ya jugadas`); }
must(repetidos === 0, `§5.2: el mismo tablero dos veces seguidas (${repetidos})`);
must(conPar / dificiles > 0.9, `§5.2: Difícil trae un par parecido de forma en ${Math.round(100 * conPar / dificiles)} % de los tableros`);
console.log(`  ${total} tableros armados; Difícil con par parecido: ${Math.round(100 * conPar / dificiles)} %`);

// ---------- Casos de prueba de la sección 10 (los que se resuelven en el motor) ----------
// caso 1: niña de 4 años, «Mirar la letra» Fácil, A M O
let t = M.armar(banco, mod, { ruta: '3-5', modo: 'ver', grado: 'facil', tipo: 'mayuscula', elegidas: ['A', 'M', 'O'], semilla: 1 });
must(!t.error && t.parejas.map((p) => p.letra + ':' + p.dib).sort().join(',') === 'A:abeja,M:mono,O:oso', 'caso 1: A abeja, M mono, O oso');
// caso 2: 7 años, «Escuchar el sonido» Intermedio: con B nunca V
for (let s = 0; s < 500; s++) { t = M.armar(banco, mod, { ruta: '6-8', modo: 'oir', grado: 'intermedio', tipo: 'mayuscula', semilla: s }); const ls = t.parejas.map((p) => p.letra); must(!(ls.includes('B') && ls.includes('V')), 'caso 2: B y V juntas'); }
// caso 4: 10 años, minúscula, «Mirar la letra» Difícil, b y d juntas; el error es «forma»
t = M.armar(banco, mod, { ruta: '9-12', modo: 'ver', grado: 'dificil', tipo: 'minuscula', elegidas: ['B', 'D', 'M', 'S', 'T', 'O', 'P'], semilla: 4 });
must(!t.error && ['B', 'D'].every((l) => t.parejas.some((p) => p.letra === l) || t.sobra === l), 'caso 4: b y d en el mismo tablero');
must(M.tipoError(banco, { ...t, parejas: [{ letra: 'B', dib: 'ballena' }, { letra: 'D', dib: 'delfin' }] }, 'D', 'ballena') === 'forma', 'caso 4: d en el animal de la b es «forma»');
must(M.tipoError(banco, { ...t, tipo: 'mayuscula', parejas: [{ letra: 'B', dib: 'ballena' }] }, 'D', 'ballena') === 'otro', 'caso 3: D en ballena, en mayúscula, es «otro»');
must(M.tipoError(banco, { ...t, parejas: [{ letra: 'V', dib: 'vaca' }] }, 'B', 'vaca') === 'sonido', '§5.13: B en vaca es «sonido»');
// caso 7: H en «Escuchar el sonido» Difícil: nunca con iguana
for (let s = 0; s < 800; s++) { t = M.armar(banco, mod, { ruta: '6-8', modo: 'oir', grado: 'dificil', tipo: 'mayuscula', semilla: s }); const ds = t.parejas.map((p) => p.dib); must(!(ds.includes('hipopotamo') && ds.includes('iguana')), 'caso 7: hipopótamo e iguana juntos'); }
must(!M.letrasPosibles(banco, mod, { ruta: '6-8', modo: 'oir', grado: 'intermedio' }).includes('H'), '§5.2 [Suposición]: la H no entra sola a «Escuchar el sonido» Intermedio');
must(M.letrasPosibles(banco, mod, { ruta: '6-8', modo: 'oir', grado: 'dificil' }).includes('H'), '§5.2: la H sí en Difícil');
// caso 20: «Escuchar el sonido» Difícil con yacaré: la C («cocodrilo») es nombre_distinto, no sonido ni forma
t = M.armar(banco, mod, { ruta: '6-8', modo: 'oir', grado: 'dificil', tipo: 'mayuscula', elegidas: ['Y', 'C', 'A', 'M', 'S', 'T'], semilla: 20 });
must(!t.error && t.parejas.some((p) => p.dib === 'yacare') && t.parejas.some((p) => p.letra === 'C'), 'caso 20: yacaré y la C en el tablero');
must(M.tipoError(banco, t, 'C', 'yacare') === 'nombre_distinto', 'caso 20: C en yacaré es nombre_distinto');
must(M.tipoError(banco, { tipo: 'minuscula', parejas: [{ letra: 'U', dib: 'urraca' }] }, 'P', 'urraca') === 'nombre_distinto', '5.5 c: P («pájaro») en urraca es nombre_distinto');
must(M.tipoError(banco, { tipo: 'mayuscula', parejas: [{ letra: 'S', dib: 'sapo' }] }, 'R', 'sapo') === 'nombre_distinto', '5.5 c: R («rana») en sapo es nombre_distinto');
must(M.tipoError(banco, { tipo: 'mayuscula', parejas: [{ letra: 'Y', dib: 'yacare' }] }, 'M', 'yacare') === 'otro', '5.5 c: M en yacaré es otro');
// caso 17: «Mirar la letra» Difícil con CH y C: la C en chancho es «forma»
must(M.tipoError(banco, { tipo: 'mayuscula', parejas: [{ letra: 'CH', dib: 'chancho' }, { letra: 'C', dib: 'caballo' }] }, 'C', 'chancho') === 'forma', 'caso 17: C en chancho es «forma»');
for (let s = 0; s < 400; s++) for (const g of ['intermedio', 'dificil']) {
  t = M.armar(banco, mod, { ruta: '6-8', modo: 'oir', grado: g, tipo: 'mayuscula', semilla: s }); const ls = t.parejas.map((p) => p.letra);
  must(!(ls.includes('LL') && ls.includes('Y')), 'caso 18: LL y Y juntas en «Escuchar el sonido»');
  must(!(ls.includes('C') && ls.includes('CH')) && !(ls.includes('L') && ls.includes('LL')), '§5.5: C–CH y L–LL solo en «Mirar la letra» Difícil');
  t = M.armar(banco, mod, { ruta: '6-8', modo: 'ver', grado: 'intermedio', tipo: 'mayuscula', semilla: s }); const lv = t.parejas.map((p) => p.letra);
  must(!(lv.includes('C') && lv.includes('CH')), '§5.5: C y CH juntas en Intermedio');
}
// REQ-16: en mayúscula no hay pares espejados
must(!banco.parecidos_forma.mayuscula.some(([a, b]) => ['B', 'D', 'P', 'Q'].includes(a) && ['B', 'D', 'P', 'Q'].includes(b) && a !== b && (a + b === 'BD' || a + b === 'PQ')), 'REQ-16: sin espejadas en mayúscula');
// letra que sobra: solo 9–12 Difícil y nunca encaja ni suena como un animal
t = M.armar(banco, mod, { ruta: '9-12', modo: 'oir', grado: 'dificil', tipo: 'minuscula', semilla: 9 });
must(t.sobra && !t.parejas.some((p) => M.sonidosDe(banco, t.sobra).includes(M.animalDe(banco, p.dib).fonema)), '§5.2: la letra que sobra no suena como ningún animal');
must(!M.armar(banco, mod, { ruta: '6-8', modo: 'ver', grado: 'dificil', tipo: 'mayuscula', semilla: 9 }).sobra, '§5.2: en 6–8 no hay letra que sobra');
// partir en pantallas: los pares parecidos quedan juntos; nada se pierde
for (let s = 0; s < 300; s++) {
  t = M.armar(banco, mod, { ruta: '9-12', modo: 'ver', grado: 'dificil', tipo: 'minuscula', semilla: s });
  for (const k of [2, 3, 4]) {
    const ps = M.partir(banco, t, k);
    must(ps.flatMap((p) => p.animales).sort().join() === t.parejas.map((p) => p.dib).sort().join() && ps.every((p) => p.animales.length <= k), `§5.6: partir en ${k}`);
    must(ps.flatMap((p) => p.letras).length === t.orden_letras.length, '§5.6: todas las letras quedan en alguna pantalla');
    for (const p of ps) for (const d of p.animales) must(p.letras.includes(t.parejas.find((x) => x.dib === d).letra), '§5.6: cada animal tiene su letra en la misma pantalla');
  }
}

// ---------- Apoyos (§5.3) y ajuste de grado (M10, §5.13) ----------
must([1, 2, 3, 4, 5].map((n) => M.nivelPorIntentos(mod, n)).join() === '0,1,2,3,3', '§5.3: 1.º mensaje, 2.º nivel 1, 3.º nivel 2, 4.º nivel 3');
const r = (o) => ({ apoyo_max: 0, logrado: true, ...o });
must(M.ajustar(mod, '6-8', 'ver', 'facil', [r(), r(), r(), r()]).cambio === 'sube', 'M10: 4 logrados de 4 (mínimo 3) sube');
must(!M.ajustar(mod, '6-8', 'ver', 'facil', [r(), r()]).cambio, 'M10: menos de 3 tableros no ajusta');
must(!M.ajustar(mod, '6-8', 'ver', 'facil', [r(), r(), r(), r()], { movio: true }).cambio, 'M10-3: un paso por sesión');
must(!M.ajustar(mod, '6-8', 'ver', 'facil', [r(), r(), r(), r()], { fijo: true }).cambio, 'M10-9: grado fijado por el profesional');
const d3 = r({ apoyo_max: 3, logrado: false });
must(M.ajustar(mod, '6-8', 'ver', 'intermedio', [d3, d3, d3]).cambio === 'baja', 'M10: 3 seguidos con demostración baja');
must(M.ajustar(mod, '6-8', 'ver', 'facil', [d3, d3, d3]).piso === true, 'caso 15: piso en Fácil');
must(M.ajustar(mod, '3-5', 'oir', 'facil', [r(), r(), r(), r()]).grado === 'facil', '§5.7: en 3–5 «Escuchar el sonido» solo Fácil');
const J = { t: { modo: 'ver', grado: 'facil', ruta: '6-8', tipo: 'mayuscula', parejas: [{ letra: 'A', dib: 'abeja' }, { letra: 'M', dib: 'mono' }, { letra: 'O', dib: 'oso' }], sobra: null },
  terminado: true, apoyo_max: 0, no_encajo: { forma: 1, sonido: 0, otro: 0 }, forma_juntar: { arrastre: 1, toque: 3 }, apoyos: [], parlantes: 2, audio_letra: false, pantallas: [{}] };
const reg = M.registro(J, mod, 1000);
must(reg.logrado && reg.estacion === 'E1 Explorar' && reg.habilidad === 'letra-forma', '§5.13: logrado con 1 intento que no encajó cada 3 parejas');
must(!M.registro({ ...J, no_encajo: { forma: 2, sonido: 0, otro: 0 } }, mod, 1).logrado, '§5.13: 2 intentos en 3 parejas no es logrado');
must(!('voz' in reg) && !('texto' in reg) && !('imagen' in reg), '§8: el registro no guarda voz, texto ni imagen');

console.log(`abecedario.test: ${casos - fallas}/${casos} verificaciones`);
if (fallas) process.exit(1);
