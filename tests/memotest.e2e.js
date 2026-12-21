// «Memotest de las cinco categorías» (FEC-017 v0.2, RT-MEM-001 v1.0): prueba de punta a punta sobre el archivo suelto (python3 app/build.py --memotest).
// Recorre las tres rutas, las formas de jugar y grados publicados en cada una y las cinco categorías, jugando cada tablero con clics reales.
// Verifica además: las cartas no se tapan solas (caso 4), nada suena solo (REQ-11), ayuda ofrecida solo tras un error de memoria (REQ-09),
// palabra en tinta (REQ-16), figurita por jugar (REQ-17), vista de la familia (REQ-20), letra desde el tablero siguiente (caso 3) y móvil sin scroll lateral.
const path = require('path');
const { chromium } = require('playwright');
const archivo = 'file://' + path.resolve(__dirname, '..', 'app', 'dist-memotest', 'Memotest_cinco_categorias.html');
const CAP = process.env.CAPTURAS || null;
let fallas = 0, casos = 0;
const must = (c, m) => { casos++; if (!c) { fallas++; console.error('FALLA:', m); } };
const pares = (page) => page.evaluate(() => S.J.t.pares.map((p) => S.J.c.map((x, k) => (x.par === p.id ? k : -1)).filter((k) => k >= 0)));

async function jugarTablero(page, { conError = false } = {}) {
  if (await page.$('#t-yamire')) await page.click('#t-yamire');
  const ps = await pares(page);
  if (conError && ps.length >= 2) {
    // explorar dos cartas nuevas (no es error), Seguir; después error de memoria: la pareja de la primera ya se vio
    await page.click(`[data-carta="${ps[0][0]}"]`); await page.click(`[data-carta="${ps[1][0]}"]`);
    must(!(await page.$('#t-ayuda.ofrecida')) && !!(await page.$('#t-ayuda')), 'REQ-09: explorar cartas nuevas no ofrece ayuda; «Pedir una pista» sigue a la vista');
    await page.click('#t-seguir');
    await page.click(`[data-carta="${ps[1][1]}"]`); await page.click(`[data-carta="${ps[0][0]}"]`);
    must(!!(await page.$('#t-ayuda.ofrecida')), 'REQ-09: tras un error de memoria se ofrece una pista');
    await page.click('#t-seguir');
  }
  for (const [a, b] of ps) {
    const hallada = await page.evaluate((k) => S.J.c[k].hallada, a); if (hallada) continue;
    await page.click(`[data-carta="${a}"]`); await page.click(`[data-carta="${b}"]`);
  }
  await page.click('#t-seguir');
  must(!!(await page.$('.figurita.grande')), 'REQ-17: el cierre suma una figurita');
}

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1100, height: 900 } });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(archivo);
  must((await page.evaluate(() => DICHOS.length)) === 0, 'REQ-11: al abrir no suena nada');
  let tableros = 0;
  for (const ruta of ['3-5', '6-8', '9-12']) {
    await page.click(`[data-ruta="${ruta}"]`);
    const disp = await page.evaluate((r) => MODULO.rutas[r].modos, ruta);
    for (const [modo, grados] of Object.entries(disp)) for (const grado of grados) {
      await page.selectOption(`[data-grado-de="${modo}"]`, grado);
      await page.check('#a-fijo');
      await page.click('#a-seguir');
      for (const cat of ['profesiones', 'comidas', 'deportes', 'animales', 'colores']) {
        await page.click(`[data-cat="${cat}"]`);
        const ofrecidos = await page.$$eval('[data-modo]', (x) => x.map((e) => e.dataset.modo));
        must(JSON.stringify(ofrecidos) === JSON.stringify(Object.keys(disp)), `REQ-25: ${ruta} ofrece ${ofrecidos}`);
        await page.click(`[data-modo="${modo}"]`);
        if (await page.$('#e-empezar')) await page.click('#e-empezar');
        const t = await page.evaluate(() => ({ grado: S.J.t.grado, n: S.J.t.pares.length, estado: S.J.estado }));
        must(t.grado === grado, `${ruta}/${modo}/${cat}: grado ${t.grado}`);
        must((t.estado === 'mirando') === (grado !== 'dificil'), 'REQ-08: mirar antes solo en Fácil e Intermedio');
        const texto = await page.$eval('#app', (e) => e.innerText);
        must(!/E1|E2|Explorar|Reconocer|Fácil|Intermedio|Difícil|facil|dificil/i.test(texto), `REQ-03: quien juega ve Estación o grado (${ruta}/${modo}/${cat})`);
        if (modo !== 'ii' && t.estado === 'mirando') {
          const col = await page.$eval('.palabra', (e) => getComputedStyle(e).color);
          must(col === 'rgb(16, 47, 84)', `REQ-16: palabra en tinta (${col})`);
        }
        const w = await page.$eval('.carta', (e) => e.getBoundingClientRect().width);
        must(w >= (ruta === '3-5' ? 95 : 63), `cartas de ${ruta === '3-5' ? 96 : 64} px como mínimo (${w})`);
        if (CAP && ruta === '9-12' && grado === 'intermedio') await page.screenshot({ path: path.join(CAP, `tablero_${modo}_${cat}.png`) });
        if (CAP && ruta === '9-12' && grado === 'dificil' && modo === 'pp') await page.screenshot({ path: path.join(CAP, `dificil_pp_${cat}.png`) });
        await jugarTablero(page, { conError: tableros % 3 === 0 });
        tableros++;
        await page.click('#f-volver');
      }
      await page.click('#c-adulto');
    }
  }
  console.log(`  ${tableros} tableros jugados con clics`);
  // Caso 4: dos cartas que no son pareja siguen a la vista sin tocar nada
  await page.click('[data-ruta="6-8"]'); await page.selectOption('[data-grado-de="ii"]', 'facil'); await page.click('#a-seguir');
  await page.click('[data-cat="animales"]'); await page.click('[data-modo="ii"]');
  if (await page.$('#e-empezar')) await page.click('#e-empezar');
  await page.click('#t-yamire');
  const ps = await pares(page);
  await page.click(`[data-carta="${ps[0][0]}"]`); await page.click(`[data-carta="${ps[1][0]}"]`);
  await page.waitForTimeout(2500);
  must(await page.evaluate((k) => S.J.c[k[0]].arriba && S.J.c[k[1]].arriba, [ps[0][0], ps[1][0]]), 'caso 4 / REQ-06: no se tapan solas');
  if (CAP) await page.screenshot({ path: path.join(CAP, 'no_pareja.png') });
  must((await page.evaluate(() => DICHOS.length)) === 0, 'REQ-11: jugar no hace sonar nada');
  await page.click(`[data-carta="${ps[0][0]}"] + .parlante`);
  must((await page.evaluate(() => DICHOS.length)) === 1, 'REQ-11: suena al tocar el parlante de la carta');
  // Caso 3: la letra cambia desde el tablero siguiente
  const antes = await page.evaluate(() => S.J.t.letra);
  await page.click(antes === 'mayuscula' ? '#l-min' : '#l-may');
  must((await page.evaluate(() => S.J.t.letra)) === antes, 'caso 3: el tablero en curso no cambia de letra');
  await page.click('#t-seguir');
  await jugarTablero(page);
  if (CAP) await page.screenshot({ path: path.join(CAP, 'cierre.png'), fullPage: true });
  await page.click('#f-otra');
  must((await page.evaluate(() => S.J.t.letra)) !== antes, 'caso 3: el tablero siguiente usa la letra nueva');
  await page.click('#t-volver'); await page.click('#m-volver');
  // Contar (T12): opcional, respuestas cerradas que quedan en el registro
  await page.click('[data-cat="comidas"]'); await page.click('[data-modo="ii"]'); if (await page.$('#e-empezar')) await page.click('#e-empezar');
  if (await page.$('#t-yamire')) await page.click('#t-yamire');
  await page.click('#t-ayuda');
  must((await page.evaluate(() => S.J.apoyo_max)) === 1, 'pista sin error previo: nivel 1, cuenta como apoyo');
  await jugarTablero(page);
  await page.click('#f-contar');
  must(!(await page.$('[data-ayudo="letras"]')), 'T12: «Leer todas las letras» solo en ip y pp');
  await page.click('[data-ayudo="mirar"]'); await page.click('[data-ayudo="pista"]'); await page.click('[data-resulto="mas_o_menos"]');
  const ct = await page.evaluate(() => S.ultimoReg.contar);
  must(JSON.stringify(ct) === '{"ayudo":["mirar","pista"],"resultado":"mas_o_menos"}', 'T12: Contar se registra como opciones cerradas ' + JSON.stringify(ct));
  if (CAP) await page.screenshot({ path: path.join(CAP, 'contar.png'), fullPage: true });
  // Cierre suave (T12): al cumplirse el tiempo, el tablero en curso se termina y no se empieza otro
  await page.click('#f-otra');
  await page.evaluate(() => { S.limiteMs = 0; });
  const psx = await pares(page); if (await page.$('#t-yamire')) await page.click('#t-yamire');
  await page.click(`[data-carta="${psx[0][0]}"]`);
  must(/Terminemos este tablero/.test(await page.$eval('#msj', (e) => e.innerText)), 'T12: aviso con el tablero a medias');
  await jugarTablero(page);
  must(!(await page.$('#f-otra')), 'T12: con el tiempo cumplido no se ofrece otro tablero');
  await page.click('#f-suave');
  must(/Por hoy jugamos un montón/.test(await page.$eval('#app', (e) => e.innerText)), 'T12: pantalla de cierre suave');
  if (CAP) await page.screenshot({ path: path.join(CAP, 'cierre_suave.png'), fullPage: true });
  await page.click('#s-terminar');
  must(!!(await page.$('[data-cat]')), 'T12: en 6–8, «Terminar» vuelve a los memotest sin otro aviso');
  await page.evaluate(() => { S.limiteMs = null; S.avisado = false; S.t0Sesion = Date.now(); });
  // Álbum sin contadores; registro: la familia no ve grados ni errores
  await page.click('#c-album');
  const alb = await page.$eval('#app', (e) => e.innerText);
  must((await page.$$('.album .figurita')).length > 0 && !/\d+\s*(de|\/)\s*\d+|completá/i.test(alb), 'REQ-17: álbum sin contadores');
  if (CAP) await page.screenshot({ path: path.join(CAP, 'album.png'), fullPage: true });
  await page.click('#al-volver'); await page.click('#c-adulto');
  if (CAP) await page.screenshot({ path: path.join(CAP, 'adulto.png'), fullPage: true });
  await page.click('#a-registro');
  const fam = await page.$eval('.dialogo .panel p', (e) => e.innerText);
  must(!/grado|error|giro|apoyo|segundo/i.test(fam), 'REQ-20: la familia no ve grados, giros, errores, apoyos ni tiempos de resolución');
  must(/no es una evaluación de la memoria/.test(await page.$eval('.dialogo', (e) => e.innerText)), 'REQ-21: leyenda 7.1 en la vista profesional');
  if (CAP) await page.screenshot({ path: path.join(CAP, 'registro.png'), fullPage: true });
  must(/Carta conocida/.test(await page.$eval('.dialogo', (e) => e.innerText)), 'T7: el profesional ve las cartas conocidas aparte de los errores');
  await page.click('#r-cerrar');
  // T13: lector de pantalla → ip se registra con audio
  await page.check('#a-lector'); await page.click('[data-ruta="9-12"]');
  must(await page.isChecked('#a-lector'), 'T13: el ajuste se conserva');
  await page.click('#a-seguir'); await page.click('[data-cat="animales"]'); await page.click('[data-modo="ip"]'); if (await page.$('#e-empezar')) await page.click('#e-empezar');
  await jugarTablero(page);
  must(await page.evaluate(() => S.ultimoReg.resuelto_con_audio && S.ultimoReg.lector_pantalla), 'T13: con lector, dibujo y palabra se registra resuelto con audio');
  // 3–5: después del cierre suave, para seguir confirma la persona adulta (M11)
  await page.click('#f-volver'); await page.click('#c-adulto'); await page.uncheck('#a-lector'); await page.click('[data-ruta="3-5"]'); await page.click('#a-seguir');
  await page.click('[data-cat="animales"]'); await page.click('[data-modo="ii"]'); if (await page.$('#e-empezar')) await page.click('#e-empezar');
  await page.evaluate(() => { S.limiteMs = 0; });
  await jugarTablero(page); await page.click('#f-suave'); await page.click('#s-terminar');
  must(!!(await page.$('#a-seguir')), 'T12: en 3–5 «Terminar» lleva a la pantalla de la persona adulta');
  await page.evaluate(() => { S.limiteMs = null; });
  await page.click('#a-seguir');
  must(!!(await page.$('[data-cat]')), 'T12: la persona adulta confirma y se puede seguir');
  await page.click('#c-adulto');
  // REQ-CLI-MEM-26 (O3): ninguna palabra se corta, en un celular de 360 px, en mayúscula y en minúscula
  await page.setViewportSize({ width: 360, height: 760 });
  for (const letra of ['mayuscula', 'minuscula']) for (const [cat, el, grado] of [['comidas', 'comidas.medialuna', 'dificil'], ['profesiones', 'profesiones.fonoaudiologo', 'dificil'], ['profesiones', 'profesiones.programadora', 'dificil']]) {
    const res = await page.evaluate(({ letra, cat, el, grado }) => {
      let t = null;
      for (let s = 1; s < 3000 && !t; s++) { const x = Motor.armarTablero(BANCO, MODULO, { cat, modo: 'pp', grado, ruta: '9-12', letra, semilla: s }); if (x.pares.some((p) => p.el === el && p.palabra !== 'programador')) t = x; }
      if (!t) return { falta: true };
      S.cat = cat; S.modo = 'pp'; S.J = Motor.nuevoJuego(t, MODULO, BANCO); S.J.c.forEach((c) => { c.arriba = true; }); tablero();
      const ps = [...document.querySelectorAll('.tablero .palabra')];
      return { cortadas: ps.filter((p) => p.getBoundingClientRect().width > p.closest('.carta').clientWidth - 6 || p.getBoundingClientRect().height > parseFloat(getComputedStyle(p).fontSize) * 1.6).map((p) => p.textContent),
        chicas: ps.filter((p) => parseFloat(getComputedStyle(p).fontSize) < 16).length, ancho: document.documentElement.scrollWidth,
        palabra: t.pares.find((p) => p.el === el).texto };
    }, { letra, cat, el, grado });
    must(!res.falta, `O3: hay tablero con ${el}`);
    must(res.cortadas && res.cortadas.length === 0 && res.chicas === 0 && res.ancho <= 360, `REQ-CLI-MEM-26: ${res.palabra} (${letra}) sin cortar y con 16 px o más: ${JSON.stringify(res)}`);
    if (CAP && letra === 'mayuscula' && el === 'profesiones.fonoaudiologo') await page.screenshot({ path: path.join(CAP, 'movil_palabras_largas.png'), fullPage: true });
  }
  // B1 (REQ-CLI-MEM-27): en el celular, dar vuelta cartas con palabras largas no mueve ninguna carta (Difícil, todas tapadas al empezar)
  for (const letra of ['mayuscula', 'minuscula']) {
    const r = await page.evaluate((letra) => {
      let t = null;
      for (let s = 1; s < 3000 && !t; s++) { const x = Motor.armarTablero(BANCO, MODULO, { cat: 'profesiones', modo: 'pp', grado: 'dificil', ruta: '9-12', letra, semilla: s }); if (x.pares.some((p) => p.texto.length >= 12)) t = x; }
      S.cat = 'profesiones'; S.modo = 'pp'; S.J = Motor.nuevoJuego(t, MODULO, BANCO); S.filas = []; tablero();
      // posición y tamaño de maqueta (sin la animación de giro, que es una transformación visual)
      const pos = () => [...document.querySelectorAll('[data-carta]')].map((b) => { let x = 0, y = 0; for (let e = b; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y, b.offsetWidth, b.offsetHeight].join(','); }).join('|');
      const larga = S.J.c.findIndex((c) => S.J.t.pares[c.par].texto.length >= 12);
      const otra = S.J.c.findIndex((c, k) => k !== larga && c.par !== S.J.c[larga].par);
      const antes = pos();
      tocarCarta(larga); const p1 = pos(); tocarCarta(otra); const p2 = pos();
      document.querySelector('#t-seguir').click(); const p3 = pos();
      const pal = [...document.querySelectorAll('.tablero .palabra')];
      return { quieto: antes === p1 && p1 === p2 && p2 === p3, entra: pal.every((e) => e.getBoundingClientRect().width <= e.closest('.carta').clientWidth - 4), px: S.J.disp.px, cols: S.J.disp.cols };
    }, letra);
    must(r.quieto, `B1: ninguna carta cambia de lugar ni de tamaño al darlas vuelta (${letra}, ${r.cols} columnas)`);
    must(r.entra && r.px >= 16, `B1 y REQ-CLI-MEM-26: la palabra entra entera con ${r.px} px`);
  }
  // B2: en el celular, el nivel 2 ilumina la fila que se ve, la de la carta que falta
  { const r = await page.evaluate(() => {
      const t = Motor.armarTablero(BANCO, MODULO, { cat: 'profesiones', modo: 'pp', grado: 'dificil', ruta: '9-12', letra: 'mayuscula', semilla: 77 });
      S.cat = 'profesiones'; S.modo = 'pp'; S.J = Motor.nuevoJuego(t, MODULO, BANCO); S.filas = []; tablero();
      const J = S.J, de = (p) => J.c.map((x, k) => (x.par === p ? k : -1)).filter((k) => k >= 0);
      const [a0, a1] = de(0), [b0, b1] = de(1);
      tocarCarta(a0); tocarCarta(b0); document.querySelector('#t-seguir').click();
      tocarCarta(a1); tocarCarta(b1); document.querySelector('#t-seguir').click();   // error de memoria 1
      tocarCarta(b0); tocarCarta(a0); document.querySelector('#t-seguir').click();   // error 2: falta b1
      document.querySelector('#t-ayuda').click();
      const y = (k) => Math.round(document.querySelector(`[data-carta="${k}"]`).getBoundingClientRect().y);
      const luz = [...document.querySelectorAll('.fila-pista')].map((e) => Math.round(e.getBoundingClientRect().y));
      return { nivel: J.apoyo_max, objetivo: y(J.objetivoCarta), luz };
    });
    must(r.nivel === 2 && r.luz.length > 0 && r.luz.every((v) => v === r.objetivo), 'B2: la fila iluminada es la que se ve, con la carta que falta ' + JSON.stringify(r)); }
  // O9: la carta de dibujo boca arriba dice cuál es
  await page.evaluate(() => { const t = Motor.armarTablero(BANCO, MODULO, { cat: 'animales', modo: 'ii', grado: 'facil', ruta: '6-8', letra: 'mayuscula', semilla: 2 }); S.cat = 'animales'; S.modo = 'ii'; S.J = Motor.nuevoJuego(t, MODULO, BANCO); tablero(); });
  must(/^Carta 1\. Dibujo: \S/.test(await page.$eval('[data-carta="0"]', (e) => e.getAttribute('aria-label'))), 'O9: «Carta 1. Dibujo: vaca»');
  await page.click('#t-volver'); await page.click('#m-volver'); await page.click('#c-adulto');
  // Teléfono: sin scroll lateral en un tablero de Difícil
  await page.setViewportSize({ width: 375, height: 760 });
  await page.click('[data-ruta="9-12"]'); await page.selectOption('[data-grado-de="pp"]', 'dificil'); await page.click('#a-seguir');
  await page.click('[data-cat="deportes"]'); await page.click('[data-modo="pp"]'); if (await page.$('#e-empezar')) await page.click('#e-empezar');
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
  must(ancho <= 375, `móvil sin scroll lateral (${ancho})`);
  if (CAP) await page.screenshot({ path: path.join(CAP, 'movil_pp_dificil.png'), fullPage: true });
  must(errs.length === 0, 'sin errores de JavaScript: ' + errs.join(' | '));
  await b.close();
  console.log(`memotest e2e: ${casos - fallas}/${casos} verificaciones correctas`);
  if (fallas) process.exit(1);
})();
