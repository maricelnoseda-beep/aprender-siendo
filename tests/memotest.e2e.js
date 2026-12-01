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
    must(!(await page.$('#t-ayuda')), 'REQ-09: explorar cartas nuevas no ofrece ayuda');
    await page.click('#t-seguir');
    await page.click(`[data-carta="${ps[1][1]}"]`); await page.click(`[data-carta="${ps[0][0]}"]`);
    must(!!(await page.$('#t-ayuda')), 'REQ-09: tras un error de memoria se ofrece una pista');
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
  await page.click('#r-cerrar');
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
