// «Cinco islas» (FEC-019 v0.2, RT-ISL-001 v1.1): prueba de punta a punta sobre el archivo suelto (python3 app/build.py --cinco-islas).
// Recorre las 45 actividades (5 islas × 3 Estaciones × 3 grados) en celulares bajos y verifica los casos de la sección 10 que pasan por
// la pantalla, más los bancos (pares parecidos, regla del sonido, categorías) generando cada actividad muchas veces.
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const { revisarNino, revisarIdea } = require('./cinco-islas.textos.js');
const archivo = 'file://' + path.resolve(__dirname, '..', 'app', 'dist-cinco-islas', 'Cinco_islas.html') + '#prueba-automatica';
const ISLAS = ['num', 'ate', 'mem', 'eje', 'len'];
const VISTA_NINO = /E1|E2|E3|Explorar|Reconocer|Integrar|Fácil|Intermedio|Difícil|nivel|Estación|puntaje|%|paciente|subiste|bajaste/;
// Textos de PSP-SR que el control marca y que DEV-IA no cambia: quedan como observación para PSP-SR (RT-ISL-001 §5).
const OBSERVADOS = new Set([]);
let fallas = 0, casos = 0;
const avisos = [];
const must = (c, m) => { casos++; if (!c) { fallas++; console.error('FALLA:', m); } };

async function nueva(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.w || 360, height: opts.h || 640 }, isMobile: !!opts.movil, hasTouch: !!opts.movil });
  const page = await ctx.newPage();
  page.errores = [];
  page.on('pageerror', (e) => page.errores.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errores.push(m.text()); });
  await page.addInitScript(() => {
    window.__habla = [];
    if (window.speechSynthesis) { window.speechSynthesis.speak = (u) => window.__habla.push(u.text); window.speechSynthesis.cancel = () => {}; }
  });
  await page.goto(archivo);
  return { ctx, page };
}
// Estado sintético inicial (solo datos de prueba).
async function preparar(page, { ruta = '6-8', prefs = {}, tiempoMs = 0, compa = 'zorro' } = {}) {
  await page.evaluate(({ ruta, prefs, tiempoMs, compa }) => {
    const M = __ISL.MOD, z = {};
    for (const k of Object.keys(__ISL.ZONAS)) z[k] = { est: M.rutas[ruta].estacion_inicial, grado: 0, win: [], consec: 0, pisos: 0, sesiones: 0, items: 0 };
    const d = new Date(), hoy = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    localStorage.setItem(M.guardado.clave, JSON.stringify({ v: 1, compa, ruta, ultimo: null, flores: { num: 0, ate: 0, mem: 0, eje: 0, len: 0 }, tiempo: { fecha: hoy, ms: tiempoMs }, prefs, zonas: z }));
  }, { ruta, prefs, tiempoMs, compa });
  await page.reload();
}
// Mide la pantalla de juego: entra entera, nada fuera, ninguna palabra cortada, objetivos de 44 px o más.
const medir = (page) => page.evaluate(() => {
  const W = innerWidth, H = innerHeight, st = document.getElementById('stage');
  const cortadas = [];
  for (const el of document.querySelectorAll('#app .prompt, #app .wd, #app .tx, #app .fb, #app .pista, #app .chip, #app .rule, #app .btn')) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const re = /\S+/g; let m;
      while ((m = re.exec(n.textContent))) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const rs = [...r.getClientRects()].filter((x) => x.width > 0);
        if (rs.length > 1 && new Set(rs.map((x) => Math.round(x.top))).size > 1) cortadas.push(m[0]);
      }
    }
  }
  const fuera = [...document.querySelectorAll('#app button, #app .franja, #app .stage')].filter((b) => b.offsetParent !== null).map((b) => [b, b.getBoundingClientRect()])
    .filter(([, r]) => r.right > W + 1 || r.left < -1 || r.bottom > H + 1).map(([b]) => b.id || b.className);
  const chicos = [...document.querySelectorAll('#app [data-t]')].filter((b) => b.offsetParent !== null && !b.disabled).map((b) => b.getBoundingClientRect())
    .filter((r) => r.width < 43.5 || r.height < 43.5).length;
  return { entra: st ? st.dataset.entra : 'sin-stage', k: st ? +st.dataset.k : 1, cortadas, fuera, chicos, sw: document.documentElement.scrollWidth, W,
    texto: document.getElementById('app').innerText };
});

(async () => {
  const browser = await chromium.launch();

  // ---- 1. Las 45 actividades en celulares (caso 12, REQ-CLI-ISL-18, REQ-CLI-ISL-01) ----
  const vistas = [
    { nombre: '360×640 letra normal', w: 360, h: 640, prefs: {} },
    { nombre: '360×740 letra muy grande', w: 360, h: 740, prefs: { tam: 'xg' } },
    { nombre: '360×640 MAYÚSCULA y botones extra grandes', w: 360, h: 640, prefs: { letra: 'may', big: true } },
    { nombre: '360×640 barrido', w: 360, h: 640, prefs: { scan: true } },
    { nombre: '1024×768', w: 1024, h: 768, prefs: { tam: 'g', esp: true } },
  ];
  const ks = [], chicas = new Set();
  for (const v of vistas) {
    const { ctx, page } = await nueva(browser, { w: v.w, h: v.h, movil: v.w < 500 });
    await preparar(page, { prefs: v.prefs });
    for (const k of ISLAS) for (let e = 0; e < 3; e++) for (let g = 0; g < 3; g++) {
      for (let rep = 0; rep < 2; rep++) {
        await page.evaluate(([k, e, g]) => __ISL.jugar(k, e, g), [k, e, g]);
        if (await page.$('#bPrev')) await page.click('#bPrev');
        const m = await medir(page);
        const id = `${v.nombre} · ${k} E${e + 1} ${['F', 'I', 'D'][g]}`;
        ks.push(m.k);
        const lado = await page.evaluate(() => { const T = __ISL.item(); return { lado: __ISL.ladoMin(), adaptado: T.adaptado }; });
        must(!(lado.lado < 55.5), `${id}: lámina de ${Math.round(lado.lado)} px (REQ-CLI-ISL-27: mínimo 56)`);
        if (lado.adaptado) chicas.add(`${v.nombre} · ${k} E${e + 1} ${['F', 'I', 'D'][g]}`);
        must(m.entra === 'si', `${id}: la actividad no entra en la pantalla (k=${m.k})`);
        must(m.sw <= m.W, `${id}: desplazamiento horizontal (${m.sw} > ${m.W})`);
        must(!m.cortadas.length, `${id}: palabras cortadas: ${m.cortadas.join(', ')}`);
        must(!m.fuera.length, `${id}: fuera de la pantalla: ${m.fuera.join(', ')}`);
        must(!m.chicos, `${id}: ${m.chicos} objetivos de menos de 44 px`);
        must(!VISTA_NINO.test(m.texto), `${id}: el chico ve grado, Estación o nivel: ${(m.texto.match(VISTA_NINO) || [])[0]}`);
        // La pista y el mensaje no mueven nada (MEM-27): dos errores en una actividad de opciones.
        if (rep === 0 && v.w === 360) {
          const tiene = await page.evaluate(() => { const T = __ISL.item(); return !!(T && T.tr.opts && T.tr.opts.length && !T.tr.seq && T.tr.opts.filter((o) => !o.ok).length >= 2); });
          if (tiene) {
            const antes = await page.evaluate(() => [...document.querySelectorAll('.opt,.prompt,.visual')].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(','); }));
            const malos = await page.evaluate(() => __ISL.item().tr.opts.map((o, i) => o.ok ? -1 : i).filter((i) => i >= 0));
            await page.evaluate((i) => __ISL.elegir(i), malos[0]);
            await page.evaluate((i) => __ISL.elegir(i), malos[1]);
            await page.waitForTimeout(500);
            const despues = await page.evaluate(() => [...document.querySelectorAll('.opt,.prompt,.visual')].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(','); }));
            must(JSON.stringify(antes) === JSON.stringify(despues), `${id}: algo se movió al mostrar la pista o el mensaje`);
            const m2 = await medir(page);
            must(!m2.cortadas.length && !m2.fuera.length, `${id}: con pista y mensaje, algo queda cortado o fuera (${m2.cortadas.concat(m2.fuera).join(', ')})`);
            const marcada = await page.evaluate(() => { const T = __ISL.item(); const b = [...document.querySelectorAll('.opt')].find((x, j) => T.tr.opts[j].ok); return b && b.classList.contains('hint') && T.aid; });
            must(marcada, `${id}: después del segundo error no se marca la respuesta (REQ-CLI-ISL-23)`);
          }
        }
      }
    }
    must(!page.errores.length, `${v.nombre}: errores de JavaScript: ${page.errores.join(' | ')}`);
    await ctx.close();
  }
  console.log(`k mínimo usado para entrar: ${Math.min(...ks)}`);
  for (const c of chicas) avisos.push(`armado con menos opciones (REQ-CLI-ISL-27): ${c}`);

  // ---- 2. Bancos: pares parecidos, sonido, categorías (REQ-CLI-ISL-12, 13, 14; casos 7, 8, 9, 10) ----
  {
    // En la vista más exigente (MAYÚSCULA y botones extra grandes, 360 × 640): además de los bancos, cada juego generado tiene que entrar.
    const { ctx, page } = await nueva(browser);
    await preparar(page, { prefs: { letra: 'may', big: true } });
    const r = await page.evaluate(() => {
      const P = __ISL.PARECIDOS, LEX = __ISL.LEX, fallas = [];
      const porPalabra = Object.fromEntries(LEX.map((x) => [x.w, x])), porDib = Object.fromEntries(LEX.map((x) => [x.e, x]));
      const norm = (w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const ini = (w) => { const n = norm(w).toLowerCase(); return n.startsWith('ll') ? 'll' : n.startsWith('ch') ? 'ch' : n[0]; };
      const SON = { b: 'bv', v: 'bv', c: 'ckqsz', k: 'ckq', q: 'ckq', s: 'scz', z: 'zsc', g: 'gj', j: 'gj', ll: ['ll', 'y'], y: ['ll', 'y'] };
      const dibNombre = (d) => (porDib[d] ? porDib[d].w : d);
      let n = 0;
      for (const k of Object.keys(__ISL.ZONAS)) for (let e = 0; e < 3; e++) for (let g = 0; g < 3; g++) for (let i = 0; i < 60; i++) {
        __ISL.jugar(k, e, g);
        const b = document.getElementById('bPrev'); if (b) b.click();
        n++;
        const stage = document.getElementById('stage');
        if (stage.dataset.entra !== 'si') fallas.push(`${k} E${e + 1} ${g}: no entra en 360 × 640 («${stage.querySelector('.prompt').textContent}»)`);
        const dibs = [...stage.querySelectorAll('[data-dib]')].map((x) => x.dataset.dib);
        const nombres = new Set(dibs.map(dibNombre).concat([...stage.querySelectorAll('.wd')].map((x) => x.textContent)));
        for (const p of P) if (p.every((w) => nombres.has(w))) fallas.push(`${k} E${e + 1} ${g}: juntos ${p.join('–')}`);
        for (const d of dibs) if (['tomate', 'mandarina'].includes(d)) fallas.push(`${k}: ${d} está fuera del banco`);
        const T = __ISL.item(); const act = T.act.hab;
        if (act === 'letra y sonido inicial') {
          const l = stage.querySelector('.prompt .letra').textContent.toLowerCase();
          const palabras = [...stage.querySelectorAll('.opt .wd')].map((x) => x.textContent);
          const buena = palabras.filter((w, j) => T.tr.opts[j].ok);
          if (buena.length !== 1 || ini(buena[0]) !== l) fallas.push(`letra ${l}: la respuesta no empieza con ${l}`);
          for (const w of palabras.filter((w, j) => !T.tr.opts[j].ok)) {
            const iw = ini(w);
            if (iw === 'h') fallas.push(`letra ${l}: aparece ${w} (H)`);
            if (iw === l || (SON[l] && [...(Array.isArray(SON[l]) ? SON[l] : SON[l].split(''))].includes(iw))) fallas.push(`letra ${l}: ${w} suena igual (REQ-CLI-ISL-13)`);
          }
        }
        if (act === 'agrupar por significado') {
          const ws = [...stage.querySelectorAll('.opt .wd')].map((x) => porPalabra[x.textContent]);
          const odd = ws.find((x, j) => T.tr.opts[j].ok), resto = ws.filter((x, j) => !T.tr.opts[j].ok);
          const cats = new Set(resto.map((x) => x.c));
          if (cats.size !== 1) fallas.push('cuál no va: los tres no son del mismo grupo');
          const c = [...cats][0];
          if (c === 'animal' ? odd.c === 'animal' : odd.c !== 'animal') fallas.push(`cuál no va: ${odd.w} entre ${c} (REQ-CLI-ISL-14)`);
        }
        if (act === 'ordenar por tamaño') {
          const orden = __ISL.TAM.map((x) => x[1]);
          const ws = [...stage.querySelectorAll('.opt .wd')].map((x) => x.textContent);
          const pedido = T.tr.seq.map((j) => ws[j]);
          const ix = pedido.map((w) => orden.indexOf(w));
          if (ix.some((x, j) => j && x <= ix[j - 1])) fallas.push('ordenar por tamaño: el orden pedido no es único ni creciente');
        }
      }
      return { fallas, n };
    });
    must(!r.fallas.length, `bancos: ${[...new Set(r.fallas)].slice(0, 12).join(' | ')}`);
    console.log(`actividades generadas y revisadas: ${r.n}`);
    // Textos: devoluciones de proceso, mensajes, ideas (casos 14, 15, 16; REQ-CLI-ISL-16, 20).
    const T = await page.evaluate(() => ({
      procs: Object.values(__ISL.BANCO).flat(2).map((a) => a.proc),
      msj: __ISL.MSJ_FIJOS, ideas: Object.values(__ISL.IDEAS).flat(),
      islas: Object.values(__ISL.ZONAS).flatMap((z) => [z.n, z.d]),
    }));
    for (const t of T.procs.concat(T.msj, T.islas)) must(!revisarNino(t).length, `texto para chicos «${t}»: ${revisarNino(t).join(', ')}`);
    for (const t of T.ideas) must(!revisarIdea(t).length, `idea «${t}»: ${revisarIdea(t).join(', ')}`);
    must(revisarNino('¡Sos un genio!').length > 0, 'el control no rechaza «¡Sos un genio!» (caso 14)');
    must(revisarIdea('Sacale una foto a tu dibujo y mandásela a tu abuela.').length > 0, 'el control no rechaza una idea que pide una foto (caso 15)');
    must(T.procs.length === 45 && new Set(T.procs).size >= 20, 'cada actividad tiene su devolución de proceso (REQ-CLI-ISL-16)');
    // Todo el texto de las pantallas de cierre, respirar y piso pasa por el mismo control.
    const html = await page.content();
    for (const t of ['¡Genial!', 'Qué inteligente', 'misión', 'paciente']) must(!html.includes(t), `el archivo contiene «${t}»`);
    must(html.includes('Listo. Respiraste despacio.') && !html.includes('Muy bien'), '5.5: el cierre de la respiración no dice «Listo. Respiraste despacio.»');
    must(!/postMessage\([^)]*'\*'\)/.test(html), 'O5: hay un postMessage con destino abierto «*»');
    for (const t of OBSERVADOS) if (html.includes(t)) avisos.push(`texto «${t}» en la pausa para respirar: marcado por el control (M18-2), queda para PSP-SR`);
    await ctx.close();
  }

  // ---- 3. Ajuste de dificultad (casos 1, 2 y 3; REQ-CLI-ISL-05 a 10) ----
  {
    const { ctx, page } = await nueva(browser);
    await preparar(page, { ruta: '3-5' });
    // Caso 1: 6 de 6 en E1 de Contar → sube una sola vez; «La próxima vez vamos a probar algo nuevo»; nunca «subiste».
    await page.evaluate(() => __ISL.jugar('num', 0, 0));
    for (let i = 0; i < 6; i++) await page.evaluate(() => __ISL.terminarItem(true, false));
    let z = await page.evaluate(() => __ISL.estado().zonas.num);
    must(z.grado === 1, `caso 1: después de 6 aciertos el grado es ${z.grado} (esperado Intermedio, una sola subida)`);
    let txt = await page.evaluate(() => document.getElementById('app').innerText);
    must(txt.includes('La próxima vez vamos a probar algo nuevo.') && !/subiste|nivel/i.test(txt), 'caso 1: falta «La próxima vez vamos a probar algo nuevo» o se nombra el nivel');
    must(txt.includes('Nació una flor'), 'caso 1: no nace la flor');
    // Caso 2: 3 errores seguidos en Intermedio de Recordar → baja a Fácil y el próximo ítem llega con ayuda.
    await page.evaluate(() => __ISL.jugar('mem', 1, 1));
    for (let i = 0; i < 3; i++) await page.evaluate(() => __ISL.terminarItem(false, true));
    z = await page.evaluate(() => __ISL.estado().zonas.mem);
    must(z.grado === 0, `caso 2: el grado quedó en ${z.grado} (esperado Fácil)`);
    must(await page.evaluate(() => __ISL.sesion().moreHelp), 'caso 2: el próximo ítem no llega con la pista desde el inicio');
    // Con una actividad que tiene pista, la pista se ve desde el inicio.
    await page.evaluate(() => __ISL.jugar('len', 1, 1));
    for (let i = 0; i < 3; i++) await page.evaluate(() => __ISL.terminarItem(false, true));
    must(await page.evaluate(() => { const p = document.getElementById('pista'); return !!p && !p.classList.contains('reservada'); }), 'caso 2: con 3 errores seguidos, la pista no aparece desde el inicio');
    // Caso 3: en Fácil, 3 errores seguidos más → piso.
    await page.evaluate(() => __ISL.jugar('mem', 1, 0));
    for (let i = 0; i < 3; i++) await page.evaluate(() => __ISL.terminarItem(false, true));
    txt = await page.evaluate(() => document.getElementById('app').innerText);
    z = await page.evaluate(() => __ISL.estado().zonas.mem);
    must(txt.includes('Vamos a probar algo nuevo') && txt.includes('Nació una flor') && /Ir a /.test(txt), 'caso 3: la pantalla del piso no ofrece otra isla con la flor');
    must(z.pisos === 1, 'caso 3: la pausa no quedó registrada para la vista adulta');
    // Baja con menos de 60 % en la ventana (REQ-CLI-ISL-08) y no ajusta antes de 5 ítems (REQ-CLI-ISL-05).
    await page.evaluate(() => __ISL.jugar('ate', 0, 2));
    for (const ok of [true, false, true, false]) await page.evaluate((ok) => __ISL.terminarItem(ok, !ok), ok);
    must((await page.evaluate(() => __ISL.estado().zonas.ate.grado)) === 2, 'REQ-CLI-ISL-05: ajustó antes de 5 ítems');
    await page.evaluate(() => __ISL.terminarItem(false, true));
    must((await page.evaluate(() => __ISL.estado().zonas.ate.grado)) === 1, 'REQ-CLI-ISL-08: con 2 de 5 no bajó');
    // Sube solo con ≥70 % sin ayuda (REQ-CLI-ISL-07): 5 aciertos, 2 con ayuda → 60 % sin ayuda → no sube.
    await page.evaluate(() => __ISL.jugar('eje', 0, 0));
    for (const a of [true, true, false, false, false]) await page.evaluate((a) => __ISL.terminarItem(true, a), a);
    must((await page.evaluate(() => __ISL.estado().zonas.eje.grado)) === 0, 'REQ-CLI-ISL-07: subió con menos de 70 % sin ayuda');
    // REQ-CLI-ISL-02: en Difícil con ≥85 %, la vista adulta avisa; el paso de Estación nunca es automático.
    await page.evaluate(() => __ISL.jugar('len', 0, 2));
    for (let i = 0; i < 6; i++) await page.evaluate(() => __ISL.terminarItem(true, false));
    z = await page.evaluate(() => __ISL.estado().zonas.len);
    must(z.est === 0 && z.grado === 2, 'REQ-CLI-ISL-02: cambió de Estación solo');
    await page.evaluate(() => __ISL.pantallaAdultos());
    txt = await page.evaluate(() => document.getElementById('app').innerText);
    must(txt.includes('Hay actividades nuevas para probar'), 'REQ-CLI-ISL-02: la vista adulta no avisa que hay actividades nuevas');
    // Caso 11: zona adulta con textos fijos.
    for (const t of ['Datos de práctica. No son una evaluación.', 'Si algo del aprendizaje te preocupa, podés consultar con una o un profesional.', 'Pausas: 1']) must(txt.includes(t), `caso 11: falta «${t}»`);
    must(!/tu hij[oa] está|paciente/i.test(txt), 'caso 11/16: la vista adulta nombra a la persona como «paciente» o la ubica');
    must(!page.errores.length, `ajuste: errores de JavaScript: ${page.errores.join(' | ')}`);
    await ctx.close();
  }

  // ---- 3b. FEC-019 v0.2: acierto por actividad (5.2.1), contar juntos (5.3), menos opciones (REQ-CLI-ISL-27); casos 17, 18, 19 ----
  {
    const { ctx, page } = await nueva(browser);
    await preparar(page);
    const M = await page.evaluate(() => __ISL.MOD.tolerancias);
    must(M.buscar_iguales === 1 && M.memotest_por_pareja === 1 && M.cambio_regla === 2 && M.pez === 1 && JSON.stringify(M.rana) === '[2,2,1]', 'tabla 5.2.1: tolerancias distintas de la FEC en modulo.json');
    // Caso 17: memotest de 3 parejas con 3 parejas fallidas y sin ayuda → acierto.
    await page.evaluate(() => __ISL.jugar('mem', 0, 1));
    const cartas = await page.$$eval('.card', (c) => c.map((x) => x.dataset.e));
    const pos = {}; cartas.forEach((e, i) => (pos[e] = pos[e] || []).push(i));
    const es = Object.keys(pos);
    const carta = (i) => page.click(`.card >> nth=${i}`);
    for (let f = 0; f < 3; f++) { await carta(pos[es[f]][0]); await carta(pos[es[(f + 1) % 3]][0]); await page.waitForTimeout(1250); }
    for (const e of es) { await carta(pos[e][0]); await carta(pos[e][1]); await page.waitForTimeout(650); }
    await page.waitForTimeout(1800);
    let it = await page.evaluate(() => __ISL.sesion().items.slice(-1)[0]);
    must(it && it.acierto === true && it.con_ayuda === false, `caso 17: memotest con 3 parejas fallidas no cuenta como acierto (${JSON.stringify(it)})`);
    // Caso 18: contar tocando con un error → la voz cuenta junto con la persona; con ayuda y no acierto.
    await page.evaluate(() => { window.__habla = []; __ISL.jugar('num', 1, 0); });
    const n = await page.evaluate(() => __ISL.item().tr.contarJuntos);
    const malo = await page.evaluate(() => __ISL.item().tr.opts.findIndex((o) => !o.ok));
    await page.evaluate((i) => __ISL.elegir(i), malo);
    await page.waitForTimeout(1400 + n * 1000 + 300);
    const habla = await page.evaluate(() => window.__habla);
    must(habla[0] === 'Contemos juntos.' && habla.slice(1, n + 1).join(' ') === ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'].slice(0, n).join(' '), `caso 18: la voz no cuenta junto con la persona (${habla.join(' | ')})`);
    must(await page.evaluate(() => !document.getElementById('pista').classList.contains('reservada')), 'caso 18: la pista no se ve');
    const bueno = await page.evaluate(() => __ISL.item().tr.opts.findIndex((o) => o.ok));
    await page.evaluate((i) => __ISL.elegir(i), bueno);
    await page.waitForTimeout(1800);
    it = await page.evaluate(() => __ISL.sesion().items.slice(-1)[0]);
    must(it && it.acierto === false && it.con_ayuda === true && it.apoyo_max >= 1, `caso 18: el ítem no quedó con ayuda y sin acierto (${JSON.stringify(it)})`);
    // REQ-CLI-ISL-06: con ayuda nunca es acierto, aunque esté dentro de la tolerancia.
    await page.evaluate(() => __ISL.jugar('ate', 1, 0));
    await page.evaluate(() => { __ISL.item().aid = true; __ISL.terminarItem(true, true); });
    it = await page.evaluate(() => __ISL.sesion().items.slice(-1)[0]);
    must(it.acierto === false, 'REQ-CLI-ISL-06: un ítem con ayuda contó como acierto');
    await ctx.close();
    // Caso 19: 360 × 640 con botones extra grandes, ordenar por tamaño en Difícil → 4 animales y adaptado_por_pantalla.
    let adaptados = 0;
    for (const [prefs, nombre] of [[{ big: true }, 'botones extra grandes'], [{ letra: 'may', big: true, tam: 'xg' }, 'MAYÚSCULA, letra muy grande y botones extra grandes'], [{ scan: true }, 'barrido']]) {
      const c2 = await nueva(browser, { movil: true });
      await preparar(c2.page, { prefs });
      for (let rep = 0; rep < 3; rep++) {
        await c2.page.evaluate(() => __ISL.jugar('eje', 2, 2));
        const r = await c2.page.evaluate(() => ({ n: document.querySelectorAll('.opt').length, ad: __ISL.item().adaptado, lado: __ISL.ladoMin(), entra: document.getElementById('stage').dataset.entra }));
        must(r.lado >= 55.5 && r.entra === 'si' && (r.ad ? r.n === 4 : r.n === 5), `caso 19 (${nombre}): ${r.n} animales, lámina ${Math.round(r.lado)} px, adaptado=${r.ad}`);
        if (rep === 0) avisos.push(`caso 19 (${nombre}, 360 × 640): ${r.n} animales de ${Math.round(r.lado)} px${r.ad ? ', adaptado_por_pantalla' : ''}`);
        if (r.ad) adaptados++;
        await c2.page.evaluate(() => __ISL.jugar('ate', 1, 2));
        const q = await c2.page.evaluate(() => ({ celdas: document.querySelectorAll('.cell').length, ad: __ISL.item().adaptado, lado: __ISL.ladoMin() }));
        if (q.ad) must(q.celdas === 9, `REQ-CLI-ISL-27 (${nombre}): buscar iguales adaptado con ${q.celdas} figuras`);
        else must(q.lado >= 56, `REQ-CLI-ISL-27 (${nombre}): buscar iguales con figuras de ${Math.round(q.lado)} px sin adaptar`);
      }
      await c2.page.evaluate(() => __ISL.jugar('eje', 2, 2));
      const ad = await c2.page.evaluate(() => __ISL.item().adaptado);
      await c2.page.evaluate(() => __ISL.terminarItem(true, false));
      const it2 = await c2.page.evaluate(() => __ISL.sesion().items.slice(-1)[0]);
      must(it2.adaptado_por_pantalla === ad, `caso 19 (${nombre}): adaptado_por_pantalla no se registra como pasó`);
      await c2.ctx.close();
    }
    must(adaptados > 0 || chicas.size > 0, 'REQ-CLI-ISL-27: en ninguna vista de celular hizo falta reducir: la reducción no se probó');
    // Sin achicar: en 1024 × 768 no se adapta nada.
    const c3 = await nueva(browser, { w: 1024, h: 768 });
    await preparar(c3.page);
    await c3.page.evaluate(() => __ISL.jugar('eje', 2, 2));
    must((await c3.page.evaluate(() => document.querySelectorAll('.opt').length)) === 5, 'REQ-CLI-ISL-27: en 1024 × 768 se redujeron opciones sin necesidad');
    await c3.ctx.close();
  }

  // ---- 4. Puerta para adultos (REQ-CLI-ISL-21): un toque no abre; mantener 3 s sí ----
  {
    const { ctx, page } = await nueva(browser, { movil: true });
    await preparar(page);
    await page.click('#bSet');
    await page.click('#bAdulto');
    await page.waitForTimeout(400);
    must(!(await page.evaluate(() => document.getElementById('app').innerText.includes('Personas adultas'))), 'puerta: un toque abre la zona adulta');
    const b = await (await page.$('#bAdulto')).boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1500); await page.mouse.up();
    must(!(await page.evaluate(() => document.getElementById('app').innerText.includes('Personas adultas'))), 'puerta: 1,5 s abre la zona adulta');
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(3300); await page.mouse.up();
    must(await page.evaluate(() => document.getElementById('app').innerText.includes('Personas adultas')), 'puerta: mantener 3 s no abre la zona adulta');
    await ctx.close();
  }

  // ---- 4b. O6: interruptores de Ajustes de 44 px ----
  {
    const { ctx, page } = await nueva(browser, { movil: true });
    await preparar(page);
    await page.click('#bSet');
    const alto = await page.$$eval('.sw', (s) => Math.min(...s.map((x) => x.getBoundingClientRect().height)));
    must(alto >= 44, `O6: interruptores de ${alto} px`);
    await ctx.close();
  }

  // ---- 5. Audio (caso 13, D2, REQ-CLI-ISL-17): nada suena solo; todo se escucha con el parlante ----
  {
    const { ctx, page } = await nueva(browser);
    await preparar(page);
    await page.evaluate(() => __ISL.jugar('num', 1, 0)); // contar tocando
    for (const c of await page.$$('[data-cnt]')) await c.click();
    await page.evaluate(() => __ISL.terminarItem(true, false));
    await page.evaluate(() => { for (let i = 0; i < 5; i++) __ISL.terminarItem(true, false); });
    let habla = await page.evaluate(() => window.__habla.length);
    must(habla === 0, `caso 13: sonaron ${habla} textos sin tocar el parlante`);
    // Pantalla de cierre, «¿Cómo te resultó?», idea: cada una tiene parlante y lee su propio texto.
    await page.click('#bSayP');
    must((await page.evaluate(() => window.__habla.slice(-1)[0] || '')).includes('¡Terminaste!'), 'D2: el parlante del cierre no lee la pantalla');
    await page.click('#bSeguir');
    await page.click('#bSay');
    must((await page.evaluate(() => window.__habla.slice(-1)[0] || '')).includes('¿Cómo te resultó?'), 'D2: «¿Cómo te resultó?» no se escucha');
    await page.click('#bSalt');
    await page.click('#bSay');
    const idea = await page.evaluate(() => document.querySelector('.idea').textContent);
    must((await page.evaluate(() => window.__habla.slice(-1)[0])) === idea, 'D2: la idea fuera de la pantalla no se escucha');
    // En el juego: la devolución de proceso se escucha con el parlante de la franja (REQ-CLI-ISL-22).
    await page.evaluate(() => __ISL.jugar('num', 0, 1));
    const bueno = await page.evaluate(() => __ISL.item().tr.opts.findIndex((o) => o.ok));
    await page.evaluate((i) => __ISL.elegir(i), bueno);
    const proc = await page.evaluate(() => __ISL.item().act.proc);
    must((await page.evaluate(() => document.getElementById('fb').textContent)) === proc, 'REQ-CLI-ISL-22: el acierto no muestra la frase de proceso');
    await page.click('#bSayFb');
    must((await page.evaluate(() => window.__habla.slice(-1)[0])) === proc, 'REQ-CLI-ISL-22: la frase de proceso no se escucha con el parlante');
    // Con la lectura automática encendida por la persona adulta, sí suena sola.
    await preparar(page, { prefs: { autoVoz: true } });
    await page.evaluate(() => __ISL.jugar('len', 0, 0));
    must((await page.evaluate(() => window.__habla.length)) > 0, 'lectura automática encendida: no suena la consigna');
    must(!page.errores.length, `audio: errores de JavaScript: ${page.errores.join(' | ')}`);
    await ctx.close();
  }

  // ---- 6. Barrido y flujo de estímulos (caso 4, REQ-CLI-ISL-11, 24) ----
  {
    const { ctx, page } = await nueva(browser);
    await preparar(page, { ruta: '9-12', prefs: { scan: true, scanMs: 2800 } });
    await page.evaluate(() => __ISL.jugar('ate', 2, 0));
    await page.evaluate(() => {
      window.__on = [];
      const s = document.getElementById('stim');
      new MutationObserver(() => { if (s.classList.contains('on') && s.innerHTML) window.__on.push(performance.now()); }).observe(s, { attributes: true, childList: true });
    });
    await page.click('#bGo');
    await page.waitForTimeout(8000);
    const on = await page.evaluate(() => window.__on.filter((t, i, a) => !i || t - a[i - 1] > 200));
    const paso = on.length > 1 ? on[1] - on[0] : 0;
    must(Math.abs(paso - 3600) < 250, `caso 4: con barrido el estímulo dura ${Math.round(paso)} ms (esperado 3600)`);
    // La barra espaciadora y el botón de barrido tocan «¡Toco!».
    await page.keyboard.press(' ');
    must(await page.evaluate(() => { const s = document.getElementById('stim'); return s.classList.contains('hit') || s.classList.contains('miss'); }), 'REQ-CLI-ISL-24: la barra espaciadora no toca');
    await ctx.close();
  }

  // ---- 7. Cierre suave por tiempo (casos 5 y 6, REQ-CLI-ISL-19) ----
  {
    const { ctx, page } = await nueva(browser, { movil: true });
    await preparar(page, { ruta: '3-5', tiempoMs: 12 * 60000 });
    await page.click('#bNext');
    let txt = await page.evaluate(() => document.getElementById('app').innerText);
    must(txt.includes('Hoy hicimos un montón. Ahora es buen momento para descansar.'), 'caso 5: no aparece el cierre suave a los 12 minutos');
    must(!!(await page.$('#bAdulto')) && !(await page.$('#bSeg')), 'caso 5: en 3–5 se puede seguir sin la persona adulta');
    await preparar(page, { ruta: '9-12', tiempoMs: 25 * 60000 });
    await page.click('#bNext');
    must(!!(await page.$('#bSeg')), 'caso 6: en 9–12 no aparece «Seguir un rato más»');
    await page.click('#bSeg');
    await page.click('#bNext');
    await page.evaluate(() => { for (let i = 0; i < 6; i++) __ISL.terminarItem(true, false); });
    txt = await page.evaluate(() => document.getElementById('app').innerText);
    must(txt.includes('¡Terminaste!') && !txt.includes('Nació una flor'), 'caso 6: después del tiempo nació otra flor');
    must((await page.evaluate(() => Object.values(__ISL.estado().flores).reduce((a, b) => a + b, 0))) === 0, 'caso 6: se sumó una flor después del tiempo');
    await ctx.close();
  }

  // ---- 8. Primera vez: edades 3 a 12, sin 13–18 (D1) y sin datos personales ----
  {
    const { ctx, page } = await nueva(browser);
    await page.evaluate(() => localStorage.clear()); await page.reload();
    const rutas = await page.$$eval('[data-ruta]', (b) => b.map((x) => x.dataset.ruta));
    must(JSON.stringify(rutas) === JSON.stringify(['3-5', '6-8', '9-12']), `D1: rutas ofrecidas ${rutas}`);
    must(!(await page.$('input')), 'T01/T02: se pide algún dato escrito');
    await page.click('[data-ruta="9-12"]');
    must((await page.$$('[data-av]')).length === 6 && (await page.evaluate(() => document.body.innerText.includes('Elegí tu compañero'))), 'compañero: no se ofrecen 6 animales con «Elegí tu compañero»');
    await page.click('[data-av="conejo"]');
    must((await page.evaluate(() => __ISL.estado().zonas.num.est)) === 1, '9–12 no empieza en E2 (FEC §5.6)');
    await ctx.close();
  }

  await browser.close();
  for (const a of avisos) console.log('AVISO:', a);
  console.log(`${casos - fallas} de ${casos} verificaciones pasaron`);
  process.exit(fallas ? 1 : 0);
})();
