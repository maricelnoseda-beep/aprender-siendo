// «Memotest de las cinco categorías» (FEC-017 v0.2, RT-MEM-001 v1.0): prueba de punta a punta sobre el archivo suelto (python3 app/build.py --memotest).
// Recorre las tres rutas, las formas de jugar y grados publicados en cada una y las cinco categorías, jugando cada tablero con clics reales.
// Verifica además: las cartas no se tapan solas (caso 4), nada suena solo (REQ-11), ayuda ofrecida solo tras un error de memoria (REQ-09),
// palabra en tinta (REQ-16), figurita por jugar (REQ-17), vista de la familia (REQ-20), letra desde el tablero siguiente (caso 3) y móvil sin scroll lateral.
const path = require('path');
const { chromium } = require('playwright');
const archivo = 'file://' + path.resolve(__dirname, '..', 'app', 'dist-memotest', process.env.MEMOTEST_ARCHIVO || 'Memotest_cinco_categorias.html');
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
  // REQ-CLI-MEM-26, 27 y B1–B2 (RT-MEM-001-R v1.1) en celulares de 360, 375 y 390 px, con el armado real del juego
  // los celulares se prueban como celulares (barras de desplazamiento superpuestas, táctil)
  let pg = page;
  const celular = async (w, h) => { if (pg !== page) await pg.context().close(); const ctx = await b.newContext({ isMobile: true, hasTouch: true, viewport: { width: w, height: h } }); pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(archivo); await pg.evaluate(() => document.fonts.ready.then(() => true)); };
  const armar = (o) => pg.evaluate(({ ruta, cat, modo, grado, letra, quiere }) => {
    S.ruta = ruta; S.letra = letra; S.cat = cat; S.modo = modo; S.gradoDe = { [modo]: grado }; S.grado = {}; S.limiteMs = null; S.avisado = false;
    const hay = disponible(cat, modo, grado, letra); S.J = null;
    for (let k = 0; k < 60; k++) { nuevoTablero(); if (!document.querySelector('.tablero') || !quiere || S.J.t.pares.some((p) => p.texto === quiere)) break; }
    if (!document.querySelector('.tablero')) return { nada: true, hay };   // E.1-1 / E.1-2: en esta pantalla esa combinación no se ofrece
    return { hay, n: S.J.t.pares.length, lim: S.J.t.palabras_limitadas_por_pantalla, textos: S.J.t.pares.map((p) => p.texto), tipo: S.J.disp.tipo, cols: S.J.disp.cols,
      relleno: (S.J.t.relleno_pantalla || []).length };
  }, o);
  const posiciones = () => pg.evaluate(() => [...document.querySelectorAll('[data-carta]')].map((b) => { let x = 0, y = 0; for (let e = b; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y, b.offsetWidth, b.offsetHeight].join(','); }).join('|'));
  const medida = () => pg.evaluate(() => { const tab = document.querySelector('.tablero'), ps = [...tab.querySelectorAll('.palabra')];
    return { alto: tab.offsetHeight, vh: innerHeight, ancho: document.documentElement.scrollWidth, vw: innerWidth,
      cortadas: ps.filter((e) => e.getBoundingClientRect().width > e.closest('.carta').clientWidth - 4 || e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).fontSize) * 1.6).map((e) => e.textContent + ' ' + Math.round(e.getBoundingClientRect().width) + '/' + e.closest('.carta').clientWidth + '/' + Math.round(e.getBoundingClientRect().height) + '/' + getComputedStyle(e).fontSize),
      chicas: ps.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length }; });
  const noOfrecidos = [];
  for (const [w, h] of [[360, 740], [375, 667], [390, 844]]) {
    await celular(w, h);
    for (const grado of ['dificil', 'intermedio']) for (const letra of ['mayuscula', 'minuscula']) for (const [cat, modo] of [['profesiones', 'pp'], ['profesiones', 'ip'], ['comidas', 'pp'], ['deportes', 'ip']]) {
      const t = await armar({ ruta: '9-12', cat, modo, grado, letra });
      if (t.nada) { noOfrecidos.push(`${w}/${grado}/${modo}/${cat}/${letra}`); must(!t.hay, `E.1-1: si no se arma, tampoco se ofrece, ${w}px ${grado} ${modo} ${cat} ${letra}`); continue; }
      const tag = `${w}px ${grado} ${modo} ${cat} ${letra} (${t.tipo}, ${t.cols} col.)`;
      must(t.hay, `E.1-1: lo que se arma es lo que se ofrece, ${tag}`);
      must(t.relleno * 2 <= t.n, `E.1-1: al menos la mitad de las parejas son de su grado, ${tag}: ${t.relleno}/${t.n}`);
      let m = await medida();
      must(m.alto <= m.vh && m.ancho <= m.vw, `REQ-27: el tablero entra en la pantalla sin desplazamiento, ${tag}: ${m.alto}/${m.vh}`);
      const vista = await pg.evaluate(() => { const r = document.querySelector('.tablero').getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; });
      must(vista, `REQ-27: al empezar, el tablero entero queda a la vista, ${tag}`);
      // B4: «Seguir» y «Pedir una pista» fijos abajo y a la vista, el tablero entero por encima de la barra, y el tablero no se corre en todo el juego
      const b4 = await pg.evaluate(() => {
        const mirar = () => { const vh = innerHeight, bar = document.querySelector('#barra').getBoundingClientRect(), tab = document.querySelector('.tablero').getBoundingClientRect();
          const bs = ['#t-seguir', '#t-ayuda'].map((s) => document.querySelector(s)).filter(Boolean);
          bs.forEach((e) => vistos.add(e.id));
          return { top: Math.round(tab.top * 2) / 2, ok: bs.every((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= vh + 0.5; }) && tab.bottom <= bar.top + 0.5 && tab.top >= -0.5 && bar.bottom <= vh + 0.5 }; };
        // B5: el mensaje (pareja, sin pareja, pista) y su parlante se ven enteros, sin nada encima, y el tablero no se mueve al aparecer
        const pos = () => [...document.querySelectorAll('[data-carta]')].map((b) => { const r = b.getBoundingClientRect(); return [r.left, r.top].map(Math.round).join(','); }).join('|');
        const verMsj = () => { const m = document.querySelector('#msj'); if (!m.textContent) return true; const rg = document.createRange(); rg.selectNodeContents(m); const r = rg.getBoundingClientRect();
          const o = document.querySelector('#msj-oir').getBoundingClientRect(), cen = (x) => document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2);
          msjs.add(m.textContent);
          return m.contains(cen(r)) && document.querySelector('#msj-oir').contains(cen(o)) && m.scrollHeight <= m.clientHeight + 1 && r.bottom <= innerHeight && o.bottom <= innerHeight; };
        const vistos = new Set(), msjs = new Set(), J = S.J, malos = [];
        if (J.estado === 'mirando') { document.querySelector('#t-yamire').click(); }
        const t0 = mirar().top, p0 = pos();
        document.querySelector('#t-ayuda').click();
        if (!verMsj() || pos() !== p0) malos.push('pista 1');
        { const otra = J.c.findIndex((c) => c.par !== J.c[0].par); tocarCarta(0); tocarCarta(otra); if (!verMsj() || pos() !== p0) malos.push('sin pareja');
          if (J.pendiente) document.querySelector('#t-seguir').click();
          const k = J.c.findIndex((c, i) => i > 0 && c.par === J.c[0].par); tocarCarta(0); tocarCarta(k); if (!verMsj() || pos() !== p0) malos.push('pareja'); }
        for (let paso = 0; paso < 3 * J.c.length && J.estado === 'jugando'; paso++) {
          if (J.pendiente) { const m = mirar(); if (!m.ok || m.top !== t0) malos.push('seguir ' + JSON.stringify(m)); document.querySelector('#t-seguir').click(); }
          const k = J.c.findIndex((c) => !c.hallada && !c.arriba); if (k < 0) break; tocarCarta(k);
          const m = mirar(); if (!m.ok || m.top !== t0) malos.push(paso + ' ' + JSON.stringify(m));
          if (!verMsj() || pos() !== p0) malos.push(paso + ' B5 ' + document.querySelector('#msj').textContent);
        }
        return { malos: malos.slice(0, 3), vistos: [...vistos], msjs: [...msjs], alto: document.querySelector('#barra').offsetHeight };
      });
      must(b4.malos.length === 0 && b4.vistos.includes('t-seguir') && b4.vistos.includes('t-ayuda'), `B4: botones abajo a la vista, sin tapar cartas, tablero quieto, ${tag}: ${JSON.stringify(b4)}`);
      must(b4.alto <= 124, `B4: la barra cabe en el lugar reservado (${b4.alto} px), ${tag}`);
      must(b4.msjs.length >= 3 && b4.msjs.includes(await pg.evaluate(() => T.no_pareja)), `B5: se vieron la pista, «sin pareja» y «pareja», enteros y sin nada encima, ${tag}: ${b4.msjs.join(' / ')}`);
      await armar({ ruta: '9-12', cat, modo, grado, letra });
      // mientras se miran todas, y dando vuelta cada carta de a una, ninguna carta cambia de lugar ni de tamaño
      const antes = await posiciones();
      const quietas = await pg.evaluate(() => { const pos = () => [...document.querySelectorAll('[data-carta]')].map((b) => { let x = 0, y = 0; for (let e = b; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y, b.offsetWidth, b.offsetHeight].join(','); }).join('|');
        const a = pos(); let ok = true; const J = S.J;
        if (document.querySelector('#t-todas')) { document.querySelector('#t-todas').click(); ok = ok && pos() === a; if (document.querySelector('#t-yamire')) document.querySelector('#t-yamire').click(); }
        for (let k = 0; k < J.c.length && J.estado === 'jugando'; k++) { if (J.pendiente) document.querySelector('#t-seguir').click(); if (!J.c[k].hallada) tocarCarta(k); ok = ok && pos() === a; }
        return ok; });
      must(antes && quietas, `REQ-27 / B1: ninguna carta se mueve al dar vuelta, con «Mirar todas» ni con «Seguir», ${tag}`);
      await pg.evaluate(() => S.J.c.forEach((c) => { c.arriba = true; }));
      await pg.evaluate(() => tablero());
      m = await medida();
      must(m.cortadas.length === 0 && m.chicas === 0, `REQ-26: palabras enteras a 16 px o más, ${tag}: ${m.cortadas.join(', ')}`);
      must((await posiciones()) === antes, `REQ-27: con todas boca arriba las cartas siguen en su lugar, ${tag}`);
      if (CAP && w === 360 && letra === 'mayuscula' && cat === 'profesiones') await pg.screenshot({ path: path.join(CAP, `movil_${modo}_dificil_profesiones.png`), fullPage: true });
    }
  }
  console.log('  no se ofrecen en celular (E.1-1 con la barra de B5):', noOfrecidos.join(', '));
  must(noOfrecidos.every((x) => /^(360|375)\//.test(x)) && noOfrecidos.includes('360/intermedio/pp/profesiones/mayuscula'), 'E.1-1: en 390 px se ofrece todo; en 360 px, profesiones Intermedio en mayúscula no: ' + noOfrecidos.join(', '));
  // B5: todos los mensajes del juego entran en los dos renglones reservados, en el celular más angosto
  await celular(360, 740);
  { const r = await pg.evaluate(() => { S.ruta = '9-12'; S.letra = 'minuscula'; S.cat = 'comidas'; S.modo = 'pp'; S.gradoDe = { pp: 'dificil' }; S.grado = {}; nuevoTablero();
      const alto0 = document.querySelector('#barra').offsetHeight, textos = [...Object.values(T.pareja), T.no_pareja, T.pista1, T.pista1_pp_dificil, T.pista2, T.demostracion, T.cierre_suave.tablero_a_medias];
      const no = textos.filter((t) => { msj(t); const m = document.querySelector('#msj'); return m.scrollHeight > m.clientHeight + 1 || document.querySelector('#barra').offsetHeight !== alto0; });
      return no; });
    must(r.length === 0, 'B5: cada mensaje entra en su lugar y la barra no cambia de alto: ' + r.join(' / ')); }
  // E.1-1 (2): la persona adulta ve por qué no se ofrece; «Dibujo y dibujo» siempre se ofrece
  await celular(360, 740);
  { const r = await pg.evaluate(() => { S.ruta = '9-12'; S.letra = 'mayuscula'; S.gradoDe = { ii: 'intermedio', ip: 'intermedio', pp: 'intermedio' }; S.grado = {}; elegirModo('profesiones');
      const est = () => Object.fromEntries([...document.querySelectorAll('[data-modo]')].map((b) => [b.dataset.modo, !b.disabled]));
      const may = est(), txt = (document.querySelector('#m-no-entra') || {}).innerText || '';
      S.letra = 'minuscula'; elegirModo('profesiones'); return { may, txt, min: est(), txtMin: !!document.querySelector('#m-no-entra') }; });
    must(r.may.ii && !r.may.pp && !r.may.ip && /De costado o en minúscula entran estas palabras\./.test(r.txt), 'E.1-1 (2): en 360 px, profesiones Intermedio en mayúscula no se ofrece y se avisa a la persona adulta ' + JSON.stringify(r));
    must(r.min.ii && r.min.pp && r.min.ip && !r.txtMin, 'E.1-1: en minúscula sí se ofrece ' + JSON.stringify(r));
    await pg.evaluate(() => { S.letra = 'mayuscula'; elegirModo('profesiones'); document.querySelector('[data-modo="pp"]').click(); }); must(!(await pg.$('.tablero')) && (await pg.$eval('[data-modo="pp"]', (e) => e.disabled)), 'E.1-1: tocar una opción apagada no arma tablero'); }
  // E.1-2: con menos de 360 px solo «Dibujo y dibujo», con la sugerencia de poner el celular de costado; nunca una palabra cortada
  await celular(320, 640);
  { const r = await pg.evaluate(() => { S.ruta = '9-12'; S.letra = 'minuscula'; S.gradoDe = { ii: 'facil', ip: 'facil', pp: 'facil' }; S.grado = {}; elegirModo('comidas');
      return { est: Object.fromEntries([...document.querySelectorAll('[data-modo]')].map((b) => [b.dataset.modo, !b.disabled])), txt: (document.querySelector('#m-no-entra') || {}).innerText || '' }; });
    must(r.est.ii && !r.est.ip && !r.est.pp && /de costado/i.test(r.txt), 'E.1-2: en 320 px solo «Dibujo y dibujo» y la sugerencia ' + JSON.stringify(r));
    for (const modo of ['ip', 'pp']) must((await armar({ ruta: '9-12', cat: 'comidas', modo, grado: 'facil', letra: 'minuscula' })).nada, `E.1-2: en 320 px no se arma ${modo} (nunca palabras cortadas)`);
    const t = await armar({ ruta: '9-12', cat: 'animales', modo: 'ii', grado: 'dificil', letra: 'minuscula' });
    const m = await medida();
    must(!t.nada && m.alto <= m.vh && m.ancho <= m.vw, `E.1-2: en 320 px «Dibujo y dibujo» se juega con el tablero entero en pantalla ${m.alto}/${m.vh} ${m.ancho}/${m.vw}`); }
  // B1 (c): en 360 px las palabras que no entran quedan fuera, se marca el tablero y se sugiere el celular de costado; en computadora no
  await celular(360, 740);
  { let vio = false, lim = false, sug = false;
    for (let k = 0; k < 8; k++) { const t = await armar({ ruta: '9-12', cat: 'profesiones', modo: 'pp', grado: 'dificil', letra: 'mayuscula' });
      vio = vio || t.textos.some((x) => /FONOAUDI|PROGRAMADOR|BIBLIOTECARI/.test(x)); lim = lim || t.lim; sug = sug || !!(await pg.$('#t-sugerencia')); }
    must(!vio && lim && sug, 'B1 (c): en 360 px no salen palabras que no entran, el tablero queda marcado y se ve la sugerencia para la persona adulta');
    must(/celular de costado/.test(await pg.$eval('#t-sugerencia', (e) => e.innerText)), 'B1 (4): texto de la sugerencia'); }
  // B2: en el celular, el nivel 2 ilumina la fila que se ve, la de la carta que falta
  { await armar({ ruta: '9-12', cat: 'profesiones', modo: 'pp', grado: 'dificil', letra: 'mayuscula' });
    const r = await pg.evaluate(() => {
      const J = S.J, de = (p) => J.c.map((x, k) => (x.par === p ? k : -1)).filter((k) => k >= 0);
      const [a0, a1] = de(0), [b0, b1] = de(1);
      tocarCarta(a0); tocarCarta(b0); document.querySelector('#t-seguir').click();
      tocarCarta(a1); tocarCarta(b1); document.querySelector('#t-seguir').click();
      tocarCarta(b0); tocarCarta(a0); document.querySelector('#t-seguir').click();
      document.querySelector('#t-ayuda').click();
      const y = (k) => document.querySelector(`[data-carta="${k}"]`).getBoundingClientRect().y;
      const luz = [...document.querySelectorAll('.fila-pista')].map((e) => Math.round(e.getBoundingClientRect().y));
      return { nivel: J.apoyo_max, objetivo: Math.round(y(J.objetivoCarta)), luz };
    });
    must(r.nivel === 2 && r.luz.length > 0 && r.luz.every((v) => v === r.objetivo), 'B2: la fila iluminada es la que se ve, con la carta que falta ' + JSON.stringify(r)); }
  await pg.context().close(); pg = page; await pg.setViewportSize({ width: 1100, height: 900 });
  { let vio = false, lim = false;
    for (let k = 0; k < 25 && !vio; k++) { const t = await armar({ ruta: '9-12', cat: 'profesiones', modo: 'pp', grado: 'dificil', letra: 'mayuscula' }); vio = vio || t.textos.some((x) => /FONOAUDI|PROGRAMADOR/.test(x)); lim = lim || t.lim; }
    must(vio && !lim, 'B1 (c): en computadora entran todas las palabras del grado y el tablero no se marca'); }
  await page.setViewportSize({ width: 360, height: 740 });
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
