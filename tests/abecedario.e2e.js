// «El encastre del abecedario» (FEC-018 v0.2, RT-ABC-001 v1.0): prueba de punta a punta sobre el archivo suelto
// (python3 app/build.py --abecedario). Recorre las tres rutas, los modos y grados de cada una y los tres tipos de letra en un celular
// de 360 × 640, juega cada tablero con toques y arrastres reales y verifica los casos de la sección 10 que pasan por la pantalla.
const path = require('path');
const { chromium } = require('playwright');
const archivo = 'file://' + path.resolve(__dirname, '..', 'app', 'dist-abecedario', 'El_encastre_del_abecedario.html');
const CAP = process.env.CAPTURAS || null;
let fallas = 0, casos = 0;
const must = (c, m) => { casos++; if (!c) { fallas++; console.error('FALLA:', m); } };
const VISTA_NINO = /E1|E2|Explorar|Reconocer|Fácil|Intermedio|Difícil|nivel|Estación|paciente/i;

async function inicio(page) { if (!(await page.$('[data-modo]'))) { await page.evaluate(() => inicio()); } }
async function preparar(page, { ruta, tipo, grado = {}, fijo = true, elegidas = null, sinMov = false }) {
  await inicio(page);
  await page.click(`[data-ruta="${ruta}"]`);
  if (tipo) await page.click(`[data-tipo="${tipo}"]`);
  await page.evaluate(({ grado, fijo, elegidas, sinMov }) => { Object.assign(S.gradoDe, grado); S.fijo = fijo; S.elegidas = elegidas; S.sinMov = sinMov; inicio(); }, { grado, fijo, elegidas, sinMov });
}
async function empezar(page, modo) {
  await page.click(`[data-modo="${modo}"]`);
  if (await page.$('#e-jugar')) await page.click('#e-jugar');
}
const pantalla = (page) => page.evaluate(() => { const J = S.J, P = J.pantallas[J.p]; return P.animales.map((d) => ({ dib: d, letra: J.t.parejas.find((p) => p.dib === d).letra })); });
async function arrastrar(page, letra, dib) {
  const a = await page.$(`.bandeja .pieza.letra[data-letra="${letra}"]`), b = await page.$(`.pieza.animal[data-dest="${dib}"]`);
  const ra = await a.boundingBox(), rb = await b.boundingBox();
  await page.mouse.move(ra.x + ra.width / 2, ra.y + ra.height / 2); await page.mouse.down();
  await page.mouse.move(ra.x + ra.width / 2 + 12, ra.y + ra.height / 2 - 12, { steps: 3 });
  await page.mouse.move(rb.x + rb.width / 2, rb.y + rb.height / 2, { steps: 6 }); await page.mouse.up();
}
async function tocar(page, letra, dib) { await page.click(`.bandeja .pieza.letra[data-letra="${letra}"]`); await page.click(`.pieza.animal[data-dest="${dib}"]`); }
async function jugarTablero(page, { arrastre = false, etiqueta = '' } = {}) {
  for (;;) {
    // REQ-12: en 360 × 640 todo entra sin desplazar y ningún nombre se corta
    const m = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth, ih: innerHeight, iw: innerWidth,
      corte: [...document.querySelectorAll('.nombre')].filter((n) => n.scrollWidth > n.clientWidth + 1 || n.getClientRects().length > 1).map((n) => n.textContent),
      alto: [...document.querySelectorAll('.nombre')].map((n) => n.getBoundingClientRect().height) }));
    must(m.h <= m.ih + 1 && m.w <= m.iw + 1, `REQ-12 ${etiqueta}: la pantalla desplaza (${m.w}×${m.h})`);
    must(!m.corte.length, `REQ-12 ${etiqueta}: nombre cortado ${m.corte}`);
    const fs = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs')));
    must(fs >= 16, `REQ-12 ${etiqueta}: nombre a menos de 16 px`);
    const texto = await page.$eval('#app', (e) => e.innerText);
    must(!VISTA_NINO.test(texto), `REQ-02 ${etiqueta}: quien juega ve Estación o grado`);
    const ps = await pantalla(page);
    for (const [i, p] of ps.entries()) { if (arrastre && i % 2 === 0) await arrastrar(page, p.letra, p.dib); else await tocar(page, p.letra, p.dib); }
    must(!!(await page.$('#t-seguir')), `${etiqueta}: al completar la pantalla aparece «Seguir»`);
    await page.click('#t-seguir');
    if (await page.$('.parejas')) break;
  }
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1, isMobile: true, hasTouch: false });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(archivo);
  await page.waitForSelector('[data-modo]');
  must((await page.evaluate(() => DICHOS.length)) === 0, 'REQ-10: al abrir no suena nada');

  // ---------- Todas las rutas × modos × grados × tipos de letra, en 360 × 640 ----------
  let tableros = 0, partidos = 0;
  for (const ruta of ['3-5', '6-8', '9-12']) {
    const disp = await page.evaluate((r) => MODULO.rutas[r].modos, ruta);
    for (const tipo of ['mayuscula', 'minuscula', 'cursiva']) for (const [modo, grados] of Object.entries(disp)) for (const grado of grados) {
      await preparar(page, { ruta, tipo, grado: { [modo]: grado } });
      await empezar(page, modo);
      const t = await page.evaluate(() => ({ grado: S.J.t.grado, tipo: S.J.t.tipo, k: S.J.pantallas_k, cursiva: document.body.classList.contains('cursiva') }));
      must(t.grado === grado && t.tipo === tipo, `${ruta}/${modo}/${grado}/${tipo}: armó ${t.grado}/${t.tipo}`);
      must(t.cursiva === (tipo === 'cursiva'), 'REQ-03: la cursiva se aplica a letras y nombres');
      if (t.k.length > 1) partidos++;
      if (modo === 'oir') must((await page.$$('.franja')).length > 0 && (await page.$$('.pieza.animal .nombre')).length === 0, 'REQ-08: en «Escuchar el sonido» el nombre está tapado');
      if (modo === 'oir') must(new Set(await page.$$eval('.celda', (x) => x.map((e) => e.style.width))).size === 1, 'REQ-08: con el nombre tapado, todas las piezas del mismo ancho');
      if (modo === 'ver' && grado === 'facil') must((await page.$$('.pieza.animal .ini')).length > 0, '§5.2: inicial resaltada en «Mirar la letra» Fácil');
      if (CAP && tipo !== 'minuscula') await page.screenshot({ path: path.join(CAP, `abc_${ruta}_${modo}_${grado}_${tipo}.png`) });
      await jugarTablero(page, { arrastre: tableros % 2 === 1, etiqueta: `${ruta}/${modo}/${grado}/${tipo}` });
      if (modo === 'oir') must((await page.$$('.parejas .nombre .ini')).length > 0, 'REQ-08: al encajar aparece el nombre con la inicial resaltada');
      must((await page.evaluate(() => DICHOS.length)) === 0, `REQ-10: nada sonó sin tocar un parlante (${ruta}/${modo}/${grado})`);
      tableros++;
      await page.evaluate(() => inicio());
    }
  }
  console.log(`  ${tableros} tableros jugados en 360 × 640 (${partidos} en más de una pantalla)`);
  const regs = await page.evaluate(() => S.registros);
  must(regs.length === tableros && regs.every((r) => r.terminado), '§8: un registro por tablero terminado');
  must(regs.some((r) => r.forma_juntar.arrastre > 0) && regs.some((r) => r.forma_juntar.toque > 0), 'caso 6: arrastre y toque registrados');
  must(regs.every((r) => r.apoyo_max === 0 && r.logrado), 'caso 6: tocar o arrastrar da el mismo resultado (sin apoyos)');

  // ---------- caso 8: Difícil con 6 parejas y «hipopótamo» en 360 × 640 ----------
  for (const tipo of ['mayuscula', 'cursiva']) {
    await preparar(page, { ruta: '6-8', tipo, grado: { ver: 'dificil' }, elegidas: ['H', 'B', 'D', 'M', 'N', 'S', 'T'] });
    await empezar(page, 'ver');
    const tiene = await page.evaluate(() => S.J.t.parejas.some((p) => p.dib === 'hipopotamo'));
    if (!tiene) { await page.evaluate(() => inicio()); continue; }
    const h = await page.evaluate(() => { const ps = S.J.pantallas; const i = ps.findIndex((p) => p.animales.includes('hipopotamo')); S.J.p = i; dibujarPantalla();
      const n = document.querySelector('.pieza.animal[data-dest="hipopotamo"] .nombre'); return { lineas: n.getClientRects().length, alto: n.getBoundingClientRect().height, fs: parseFloat(getComputedStyle(n).fontSize) }; });
    must(h.lineas === 1 && h.fs >= 16, `caso 8 (${tipo}): «hipopótamo» entra en un renglón a ${h.fs} px`);
    await page.evaluate(() => { S.J.p = 0; dibujarPantalla(); });
    await jugarTablero(page, { etiqueta: 'caso 8 ' + tipo });
    await page.evaluate(() => inicio());
  }

  // ---------- caso 3: cuatro intentos de la D en la ballena → niveles 1, 2 (forma propia) y 3; el tablero se termina ----------
  await preparar(page, { ruta: '6-8', tipo: 'mayuscula', grado: { ver: 'facil' }, elegidas: ['B', 'D', 'M'] });
  await empezar(page, 'ver');
  const antes = await page.$$eval('.pieza', (x) => x.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)].join(); }));
  const niveles = [];
  for (let i = 0; i < 4; i++) {
    if (i % 2) await arrastrar(page, 'D', 'ballena'); else await tocar(page, 'D', 'ballena');
    await page.waitForTimeout(520);
    niveles.push(await page.evaluate(() => [S.J.nivel.D || 0, S.J.msj]));
  }
  must(niveles.map((n) => n[0]).join() === '0,1,2,3', 'caso 3: niveles ' + niveles.map((n) => n[0]).join());
  must(niveles[0][1] === 'Esa no encaja. Probá con otra.', 'REQ-09: primer intento, mensaje neutro');
  must(niveles[1][1] === 'Mirá la primera letra del nombre.', '§5.3: nivel 1, pista general');
  const forma = await page.evaluate(() => ({ propias: [...document.querySelectorAll('.pieza')].filter((p) => p.querySelector('path.borde').getAttribute('d') !== Dibujo.CORTES.comun).map((p) => p.dataset.letra || p.dataset.dest) }));
  must(forma.propias.sort().join() === 'D,delfin', 'REQ-05: la forma propia aparece solo en la pareja D–delfín: ' + forma.propias);
  must(/D de delfín: \/d\/, \/d\/, delfín\./i.test(niveles[3][1]), '§5.3: nivel 3, demostración: ' + niveles[3][1]);
  await page.waitForTimeout(1800);
  const despues = await page.$$eval('.pieza', (x) => x.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)].join(); }));
  must(JSON.stringify(antes) === JSON.stringify(despues), 'REQ-12: ninguna pieza se movió sola ni se reacomodó ' + JSON.stringify([antes, despues]));
  must(!(await page.$('.pieza.animal[data-dest="ballena"].hallada')), 'REQ-01: la D no encajó en la ballena');
  must((await page.evaluate(() => S.J.no_encajo.otro)) === 4, '§5.13: D en ballena (mayúscula) cuenta como «otro»');
  await jugarTablero(page, { etiqueta: 'caso 3' });
  const r3 = await page.evaluate(() => S.ultimoReg);
  must(r3.terminado && r3.apoyo_max === 3, 'caso 3: termina el tablero con apoyo máximo 3');
  // caso 12: la idea fuera de la pantalla se salta con un toque y no se registra
  await page.click('#f-saltar'); must(!(await page.$('#idea')), 'caso 12: idea salteada'); must(!('idea' in r3), 'caso 12: la idea no se registra');
  // REQ-13: el álbum se ilumina por jugar, sin contadores
  await page.click('#f-album');
  const alb = await page.evaluate(() => ({ on: document.querySelectorAll('.fig.on').length, texto: document.querySelector('#app').innerText }));
  must(alb.on >= 5, 'REQ-13: el álbum muestra las letras jugadas'); must(!/\d+ ?(de|\/) ?\d+|complet/i.test(alb.texto), 'REQ-13: el álbum no tiene contador ni «completá»');
  must(/W/.test(alb.texto) && /casi no se usan/.test(alb.texto), 'D4: W y X en el álbum, sin pareja');

  // ---------- caso 4: minúscula, Difícil, b y d; el error se registra como «forma» ----------
  await preparar(page, { ruta: '9-12', tipo: 'minuscula', grado: { ver: 'dificil' }, elegidas: ['B', 'D', 'M', 'S', 'T', 'O', 'F'] });
  await empezar(page, 'ver');
  const bd = await page.evaluate(() => { const J = S.J; const i = J.pantallas.findIndex((p) => p.animales.includes('ballena') || p.animales.includes('delfin')); J.p = i; dibujarPantalla(); return J.pantallas[i]; });
  if (bd.animales.includes('ballena') && bd.letras.includes('D')) { await tocar(page, 'D', 'ballena'); must((await page.evaluate(() => S.J.no_encajo.forma)) === 1, 'caso 4: d en ballena es «forma»'); }
  else if (bd.animales.includes('delfin') && bd.letras.includes('B')) { await tocar(page, 'B', 'delfin'); must((await page.evaluate(() => S.J.no_encajo.forma)) === 1, 'caso 4: b en delfín es «forma»'); }
  else must(false, 'caso 4: b y d no quedaron en la misma pantalla');
  await page.click('#t-volver');
  must((await page.evaluate(() => S.ultimoReg.terminado)) === false, '§8: tablero abandonado registrado como tal');

  // ---------- caso 5: la cursiva rige desde el tablero siguiente y no cambia apoyo_max ----------
  await preparar(page, { ruta: '6-8', tipo: 'cursiva', grado: { ver: 'facil' } });
  await empezar(page, 'ver');
  const c5 = await page.evaluate(() => ({ cursiva: document.body.classList.contains('cursiva'), fuente: getComputedStyle(document.querySelector('.pieza.letra .glifo')).fontFamily, nombre: getComputedStyle(document.querySelector('.nombre')).fontFamily }));
  must(c5.cursiva && /Playwrite AR/.test(c5.fuente) && /Playwrite AR/.test(c5.nombre), 'caso 5: letra y nombre en cursiva');
  await jugarTablero(page, { etiqueta: 'caso 5' });
  must((await page.evaluate(() => S.ultimoReg)).apoyo_max === 0 && (await page.evaluate(() => S.ultimoReg.tipo_letra)) === 'cursiva', 'caso 5: tipo_letra registrado y apoyo_max sin cambio');

  // ---------- caso 9: el parlante de la S dice /sss/, no «ese»; con el ajuste del adulto, el nombre ----------
  await preparar(page, { ruta: '6-8', tipo: 'mayuscula', grado: { ver: 'facil' }, elegidas: ['S', 'M', 'O'] });
  await empezar(page, 'ver');
  await page.click('[data-decir-letra="S"]');
  must((await page.evaluate(() => DICHOS[DICHOS.length - 1])) === 'sss', 'caso 9: la S suena /sss/');
  await page.click('[data-decir-animal="sapo"]');
  must((await page.evaluate(() => DICHOS[DICHOS.length - 1])) === 'sapo', 'REQ-10: el parlante del animal dice su nombre');
  await page.click('#t-volver');
  await page.click('[data-audio="nombre"]'); await empezar(page, 'ver');
  await page.click('[data-decir-letra="S"]');
  must((await page.evaluate(() => DICHOS[DICHOS.length - 1])) === 'ese', 'P5: con el ajuste del adulto, el nombre de la letra');
  await page.click('#t-volver'); await page.click('[data-audio="sonido"]');

  // ---------- caso 7: H en «Escuchar el sonido» Difícil: «La H no suena» al encajar ----------
  await preparar(page, { ruta: '6-8', tipo: 'mayuscula', grado: { oir: 'dificil' }, elegidas: ['H', 'B', 'D', 'M', 'S', 'T', 'F'] });
  await empezar(page, 'oir');
  const hp = await page.evaluate(() => { const J = S.J; J.p = J.pantallas.findIndex((p) => p.animales.includes('hipopotamo')); dibujarPantalla(); return J.p; });
  if (hp >= 0) { await tocar(page, 'H', 'hipopotamo'); must(/^hipopótamo empieza con H\. La H no suena\.$/i.test(await page.evaluate(() => S.J.msj)), 'caso 7: «La H no suena»'); }
  else must(false, 'caso 7: no salió la H');
  // audio de la letra en «Escuchar el sonido» 6–12 marca resuelto_con_audio_letra
  const otra = await page.evaluate(() => S.J.pantallas[S.J.p].letras.find((l) => !S.J.hallada[l]));
  await page.click(`[data-decir-letra="${otra}"]`);
  must(await page.evaluate(() => S.J.audio_letra), '§5.3: el sonido de la letra en 6–12 marca el tablero');
  await page.click('#t-volver');

  // ---------- REQ-17: con «reducir movimiento», las piezas se unen sin animación ----------
  await preparar(page, { ruta: '6-8', tipo: 'mayuscula', grado: { ver: 'facil' }, sinMov: true });
  await empezar(page, 'ver');
  const p0 = (await pantalla(page))[0];
  await tocar(page, p0.letra, p0.dib);
  must((await page.evaluate((l) => { const e = document.querySelector(`.zona .pieza.letra[data-letra="${l}"]`); return getComputedStyle(e).transitionDuration; }, p0.letra)) === '0s', 'REQ-17: sin animación');
  await page.click('#t-volver');

  // ---------- caso 15: tres tableros seguidos con demostración en Fácil → se ofrece el otro modo y queda la alerta ----------
  await preparar(page, { ruta: '6-8', tipo: 'mayuscula', grado: { ver: 'facil' }, fijo: false, sinMov: true });
  for (let k = 0; k < 3; k++) {
    await empezar(page, 'ver');
    const ps = await pantalla(page); const otraL = ps[1].letra;
    for (let i = 0; i < 4; i++) await tocar(page, otraL, ps[0].dib);
    await jugarTablero(page, { etiqueta: 'caso 15' });
    if (k < 2) await page.click('#f-volver');
  }
  must(await page.$('#f-otro'), 'caso 15: se ofrece «Escuchar el sonido»');
  must((await page.evaluate(() => S.alertas.length)) === 1 && (await page.evaluate(() => S.ultimoReg.piso)), 'caso 15: alerta para el profesional');

  // ---------- caso 16: riesgo en «Contar» con la persona adulta ----------
  await page.click('#f-contar');
  await page.click('[data-ayudo="pista"]'); await page.click('[data-resulto="dificil"]');
  must((await page.evaluate(() => S.ultimoReg.contar.resultado)) === 'dificil', 'M07-1: «Contar» con opciones cerradas');
  await page.click('#c-riesgo');
  const r16 = await page.evaluate(() => ({ t: document.querySelector('#app').innerText, ev: S.eventos.length }));
  must(/911/.test(r16.t) && /135/.test(r16.t) && /102/.test(r16.t) && r16.ev === 1, 'caso 16: se interrumpe y se muestran los recursos de 9.2');
  must(!/\?/.test(r16.t), 'caso 16: sin preguntas orientadoras');

  // ---------- caso 11 y REQ-14: familia sin grados, intentos, apoyos ni tiempos; ninguna pantalla dice Estación, nivel ni paciente ----------
  await page.evaluate(() => inicio());
  const inicioTxt = await page.evaluate(() => { const c = document.querySelector('#app').cloneNode(true); c.querySelectorAll('details.prof').forEach((d) => d.remove()); return c.innerText; });
  must(!/estación|nivel|paciente/i.test(inicioTxt), 'caso 11: el inicio (sin los apartados profesionales) no dice Estación, nivel ni paciente');
  await page.click('#a-familia');
  const fam = await page.$eval('#app', (e) => e.innerText);
  must(!/estación|nivel|paciente|Fácil|Intermedio|Difícil|apoyo|intento/i.test(fam), 'REQ-14 / caso 11: vista de la familia');
  await page.evaluate(() => inicio()); await page.click('#a-registro');
  must(/Estos datos describen el desempeño en esta actividad/.test(await page.$eval('#app', (e) => e.innerText)), '§7: leyenda de la vista profesional');

  // ---------- «Jugamos juntos»: no se registra desempeño ----------
  const n0 = await page.evaluate(() => S.registros.length);
  await page.evaluate(() => { S.juntos = true; inicio(); });
  await empezar(page, 'ver'); await jugarTablero(page, { etiqueta: 'juntos' });
  must((await page.evaluate(() => S.registros.length)) === n0 && !(await page.$('#f-contar')), '§5.12: «Jugamos juntos» no registra desempeño');

  must(!errs.length, 'errores de página: ' + errs.join(' | '));
  console.log(`abecedario.e2e: ${casos - fallas}/${casos} verificaciones`);
  await b.close();
  if (fallas) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
