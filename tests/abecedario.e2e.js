// «Letras que encajan» (FEC-018 v0.4, RT-ABC-001 v1.2): prueba de punta a punta sobre el archivo suelto
// (python3 app/build.py --abecedario). Recorre las tres rutas, los modos y grados de cada una y los tres tipos de letra en un celular
// de 360 × 640, juega cada tablero con toques y arrastres reales y verifica los casos de la sección 10 que pasan por la pantalla.
const path = require('path');
const { chromium } = require('playwright');
const archivo = 'file://' + path.resolve(__dirname, '..', 'app', 'dist-abecedario', 'Letras_que_encajan.html');
const CAP = process.env.CAPTURAS || null;
let fallas = 0, casos = 0;
const must = (c, m) => { casos++; if (!c) { fallas++; console.error('FALLA:', m); } };
const TINTA = require('./abecedario.tinta.js');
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
    // REQ-20: cada letra entra entera, con margen, en su pieza; los nombres a la vista no tocan el borde
    const mg = await page.evaluate(() => ({ letras: [...document.querySelectorAll('.pieza.letra .glifo')].map((g) => window.__margen(g, g.closest('.pieza'))),
      nombres: [...document.querySelectorAll('.pieza.animal .nombre')].map((n) => window.__margen(n, n.closest('.pieza'))),
      franjas: [...document.querySelectorAll('.franja')].map((f) => renglones(f)),
      // REQ-22: el subrayado de la inicial queda debajo de toda su tinta y no se corre como un guion
      subrayado: [...document.querySelectorAll('.ini')].filter((e) => e.getClientRects().length).map((e) => {
        const k = window.__tintaPura(e), r = e.getBoundingClientRect(), a = getComputedStyle(e, '::after');
        const l = r.left + parseFloat(a.left), w = parseFloat(a.width), t = r.top + parseFloat(a.top);
        return { txt: e.textContent, ok: l <= k.left + 1 && l + w >= k.right - 1 && w <= k.right - k.left + 2 };
      }) }));
    const malSub = mg.subrayado.filter((x) => !x.ok).map((x) => x.txt);
    must(!malSub.length, `REQ-22 ${etiqueta}: subrayado corrido en ${malSub}`);
    must(Math.min(...mg.letras) >= 4, `REQ-20 ${etiqueta}: una letra queda a ${Math.min(...mg.letras).toFixed(1)} px del borde`);
    if (mg.nombres.length) must(Math.min(...mg.nombres) >= 2, `REQ-20 ${etiqueta}: un nombre se sale de su pieza (${Math.min(...mg.nombres).toFixed(1)} px)`);
    if (mg.franjas.length) must(Math.max(...mg.franjas) <= 2, `REQ-21 ${etiqueta}: «¿Cómo se llama?» en ${Math.max(...mg.franjas)} renglones`);
    const ps = await pantalla(page);
    const caja = () => page.evaluate(() => [...document.querySelectorAll('.celda')].map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(); }).join('|'));
    const antes = await caja();
    for (const [i, p] of ps.entries()) {
      if (arrastre && i % 2 === 0) await arrastrar(page, p.letra, p.dib); else await tocar(page, p.letra, p.dib);
      // REQ-21: después de encajar, el parlante del animal sigue a la vista y se puede tocar
      const pa = await page.$(`[data-decir-animal="${p.dib}"]`), bb = pa && await pa.boundingBox();
      must(bb && bb.width >= 44 && bb.height >= 44 && bb.y + bb.height <= (await page.evaluate(() => innerHeight - (document.querySelector('#barra') || { offsetHeight: 0 }).offsetHeight)) + 1, `REQ-21 ${etiqueta}: el parlante de ${p.dib} no está a la vista después de encajar`);
      if (i === 0) { const n = await page.evaluate(() => DICHOS.length); await pa.click(); must((await page.evaluate(() => DICHOS.length)) === n + 1, `REQ-21 ${etiqueta}: el parlante de ${p.dib} suena después de encajar`); await page.evaluate(() => DICHOS.pop()); }
    }
    const despues = await caja();
    must(despues === antes, `§5.6 ${etiqueta}: al encajar, ninguna pieza de animal se movió ni cambió de tamaño (${antes} → ${despues}; scrollY ${await page.evaluate(() => scrollY)})`);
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
  await page.addScriptTag({ content: TINTA });
  await page.waitForSelector('[data-modo]');
  must((await page.evaluate(() => DICHOS.length)) === 0, 'REQ-10: al abrir no suena nada');

  // ---------- Todas las rutas × modos × grados × tipos de letra, en 360 × 640 ----------
  let tableros = 0, partidos = 0;
  for (const ruta of ['3-5', '6-8', '9-12']) {
    const disp = await page.evaluate((r) => MODULO.rutas[r].modos, ruta);
    for (const tipo of ['mayuscula', 'minuscula', 'cursiva', 'cursiva_mayuscula']) for (const [modo, grados] of Object.entries(disp)) for (const grado of grados) {
      await preparar(page, { ruta, tipo, grado: { [modo]: grado } });
      await empezar(page, modo);
      if (!(await page.evaluate(() => !!S.J))) { must(false, `${ruta}/${modo}/${grado}/${tipo}: no se armó el tablero: ${await page.$eval('#app', (e) => e.innerText.slice(0, 200))}`); await page.evaluate(() => inicio()); continue; }
      const t = await page.evaluate(() => ({ grado: S.J.t.grado, tipo: S.J.t.tipo, k: S.J.pantallas_k, cursiva: document.body.classList.contains('cursiva') }));
      must(t.grado === grado && t.tipo === tipo, `${ruta}/${modo}/${grado}/${tipo}: armó ${t.grado}/${t.tipo}`);
      must(t.cursiva === tipo.startsWith('cursiva'), 'REQ-03: la cursiva se aplica a letras y nombres');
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

  // ---------- caso 16 (FEC-018 v0.3): ninguna pantalla, incluido «Contar», muestra un botón de ayuda ni recursos de emergencia ----------
  await page.click('#f-contar');
  await page.click('[data-ayudo="pista"]'); await page.click('[data-resulto="dificil"]');
  must((await page.evaluate(() => S.ultimoReg.contar.resultado)) === 'dificil', 'M07-1: «Contar» con opciones cerradas');
  const sinAyuda = (t) => !/preocupa|recursos de ayuda|911|\b135\b|\b102\b|emergencia/i.test(t);
  must(sinAyuda(await page.$eval('body', (e) => e.innerText)) && !(await page.$('#c-riesgo')), 'caso 16: «Contar» sin botón de ayuda ni recursos');
  await page.evaluate(() => inicio());
  must(sinAyuda(await page.$eval('body', (e) => e.innerText)) && !(await page.$('#a-riesgo')), 'caso 16: el inicio sin botón de ayuda ni recursos');
  must((await page.evaluate(() => typeof riesgo)) === 'undefined', 'caso 16: no existe la pantalla de riesgo');

  // ---------- caso 19 y REQ-20: las 27 piezas (29 letras; W y X sin pieza) en los cuatro tipos de letra, enteras y con margen, en 360 × 640 ----------
  for (const tipo of ['mayuscula', 'minuscula', 'cursiva', 'cursiva_mayuscula']) {
    const r = await page.evaluate(async (tipo) => { S.tipo = tipo; S.ruta = '6-8'; aplicarCuerpo(); cerrarBarra();
      const ls = BANCO.letras.filter((l) => !l.sin_pieza).map((l) => l.letra);
      document.querySelector('#app').innerHTML = `<section class="panel"><h2 style="margin:0 0 6px">${T.tipos_letra[tipo]} · 27 piezas (W y X no tienen pieza)</h2><div id="pz29" style="display:flex;flex-wrap:wrap;gap:14px 8px;justify-content:center">${ls.map((l) => piezaLetra(l)).join('')}</div></section>`;
      await document.fonts.ready;
      return [...document.querySelectorAll('#pz29 .pieza.letra')].map((el) => [el.textContent, window.__margen(el.querySelector('.glifo'), el)]); }, tipo);
    const peor = r.reduce((a, b) => (b[1] < a[1] ? b : a));
    must(r.length === 27, `caso 19 (${tipo}): ${r.length} piezas y no 27 (29 letras menos W y X, sin pieza por D4)`);
    must(peor[1] >= 6, `caso 19 (${tipo}): la ${peor[0]} queda a ${peor[1].toFixed(1)} px del borde`);
    if (CAP) await page.screenshot({ path: path.join(CAP, `piezas_29_${tipo}.png`), fullPage: true });
  }
  await page.evaluate(() => { S.ruta = '6-8'; S.tipo = 'mayuscula'; inicio(); });

  // ---------- caso 20: «Escuchar el sonido» Difícil con yacaré; la C («cocodrilo») es nombre_distinto y la pista invita a escuchar ----------
  await page.setViewportSize({ width: 800, height: 1100 });
  await preparar(page, { ruta: '6-8', tipo: 'mayuscula', grado: { oir: 'dificil' }, elegidas: ['Y', 'C', 'A', 'M', 'S', 'T'] });
  await empezar(page, 'oir');
  must((await pantalla(page)).some((p) => p.dib === 'yacare') && !!(await page.$('.bandeja .pieza.letra[data-letra="C"]')), 'caso 20: yacaré y la C en la misma pantalla');
  await tocar(page, 'C', 'yacare'); await tocar(page, 'C', 'yacare');
  const c20 = await page.evaluate(() => ({ nd: S.J.no_encajo.nombre_distinto, son: S.J.no_encajo.sonido, msj: S.J.msj }));
  must(c20.nd === 2 && c20.son === 0, 'caso 20: los intentos se registran como nombre_distinto');
  must(c20.msj === 'Tocá el parlante para escuchar cómo se llama.', 'caso 20: pista de nivel 1 «' + c20.msj + '»');
  // FEC-018 v0.4, 5.5 b: la misma pista después de un nombre_distinto aunque el animal sea A (sapo, R de «rana»)
  await page.evaluate(() => { terminar(false); S.elegidas = ['S', 'R', 'M', 'T', 'O']; S.gradoDe.oir = 'intermedio'; inicio(); });
  await empezar(page, 'oir');
  if ((await pantalla(page)).some((p) => p.dib === 'sapo') && await page.$('.bandeja .pieza.letra[data-letra="R"]')) {
    await tocar(page, 'R', 'sapo'); await tocar(page, 'R', 'sapo');
    const c20b = await page.evaluate(() => ({ nd: S.J.no_encajo.nombre_distinto, msj: S.J.msj }));
    must(c20b.nd === 2 && c20b.msj === 'Tocá el parlante para escuchar cómo se llama.', '5.5 b (v0.4): pista de escuchar tras nombre_distinto con sapo (A): «' + c20b.msj + '»');
  } else must(false, '5.5 b (v0.4): sapo y la R no quedaron en la misma pantalla');
  await page.evaluate(() => { terminar(false); inicio(); S.elegidas = null; });
  await page.setViewportSize({ width: 360, height: 640 });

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
