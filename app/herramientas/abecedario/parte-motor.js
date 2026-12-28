"use strict";
/* ---------- Motor: lógica pura y determinista (tests/abecedario.test.js la corre sin navegador) ----------
   Armado y validación de tableros, reglas del sonido y de la forma, tipos de error, escala de apoyos 0–3, ajuste de grado (M10) y
   registro. Todo en código, sin modelo de lenguaje (T11, regla 6 de DEV-IA). Fuente de cada regla: FEC-018 v0.2 de PSP-SR. */
const Motor = (() => {
  const GR = ["facil", "intermedio", "dificil"];
  const hash = (t) => { let h = 2166136261; for (const ch of String(t)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const mezclar = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const porLetra = (banco) => banco._idx || (Object.defineProperty(banco, "_idx", { value: Object.fromEntries(banco.letras.map((l) => [l.letra, l])) }), banco._idx);
  const animalDe = (banco, dib) => { for (const l of banco.letras) for (const a of l.animales) if (a.dib === dib) return { ...a, letra: l.letra }; return null; };
  const RUTAS = ["3-5", "6-8", "9-12"];
  const rutaAlcanza = (ruta, desde) => !desde || RUTAS.indexOf(ruta) >= RUTAS.indexOf(desde);

  /* Cómo se escribe la letra y el nombre en el tipo elegido (REQ-CLI-ABC-03 y 18). Las tildes se conservan en mayúscula (§5.2). */
  // Cursiva mayúscula (P4, supervisora 2026-12-26): la letra con mayúscula inicial (CH → Ch, LL → Ll, como se escribe a mano)
  // y el nombre con mayúscula inicial, para que la pieza y el comienzo del nombre se vean iguales.
  const capital = (t) => t.charAt(0).toLocaleUpperCase("es-AR") + t.slice(1).toLocaleLowerCase("es-AR");
  const glifo = (letra, tipo) => (tipo === "mayuscula" ? letra : tipo === "cursiva_mayuscula" ? capital(letra) : letra.toLocaleLowerCase("es-AR"));
  const nombreEn = (nombre, tipo) => (tipo === "mayuscula" ? nombre.toLocaleUpperCase("es-AR") : tipo === "cursiva_mayuscula" ? capital(nombre) : nombre);
  const esCursiva = (tipo) => tipo === "cursiva" || tipo === "cursiva_mayuscula";
  /* La A de águila se acepta como pareja de la A (§5.2): la comparación de iniciales no mira la tilde. */
  const sinTilde = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
  const empiezaCon = (nombre, letra) => {
    const n = nombre.toLocaleUpperCase("es-AR");
    if (letra === "Ñ") return n.startsWith("Ñ");
    return sinTilde(n).startsWith(letra) && !(letra === "C" && sinTilde(n).startsWith("CH")) && !(letra === "L" && sinTilde(n).startsWith("LL"));
  };

  /* Sonidos que puede tener una letra (para la regla del sonido y para la «letra que sobra»). */
  // La regla del sonido entre parejas mira el animal del tablero (REQ-07). Para la «letra que sobra» y para clasificar errores
  // se suman las otras lecturas de la letra (C ante e, i; G ante e, i; Y vocal), así la que sobra nunca puede sonar como un animal.
  const EXTRA = { C: ["s"], G: ["j"], Y: ["i"] };
  const sonidosDe = (banco, letra) => [...new Set([...(porLetra(banco)[letra].animales.map((a) => a.fonema)), ...(EXTRA[letra] || [])])];

  /* ¿Se parecen de forma dos letras en este tipo de letra? (REQ-CLI-ABC-16; C–CH y L–LL de §5.5) */
  function parecidas(banco, a, b, tipo) {
    const pf = banco.parecidos_forma, ga = glifo(a, tipo), gb = glifo(b, tipo);
    if (pf.digrafos.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return "digrafo";
    return (pf[tipo] || []).some(([x, y]) => (x === ga && y === gb) || (x === gb && y === ga)) ? "forma" : null;
  }
  const laminasParecidas = (banco, a, b) => banco.parecidos_lamina.pares.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

  /* Animales que puede usar una letra en este grado y ruta (§5.4, §5.5 y REQ-CLI-ABC-15). */
  // En «Escuchar el sonido» los animales B y C entran solo desde Difícil (FEC-018 v0.3 §5.5 regla a): oir_conoc del grado.
  function animalesPosibles(banco, mod, letra, { ruta, grado, modo = "ver" }) {
    const l = porLetra(banco)[letra], G = mod.grados[grado], R = mod.rutas[ruta];
    const conoc = modo === "oir" && G.oir_conoc ? G.oir_conoc : G.conoc;
    return l.animales.filter((a) => conoc.includes(a.conoc) && (!R.solo_conoc || R.solo_conoc.includes(a.conoc)) && rutaAlcanza(ruta, a.desde_ruta));
  }
  /* Letras que pueden entrar a un tablero. Fácil: solo letras cuyo animal principal es muy conocido (A). */
  function letrasPosibles(banco, mod, { ruta, modo, grado, elegidas = null }) {
    const G = mod.grados[grado];
    return banco.letras.filter((l) => {
      if (l.sin_pieza) return false;                                         // W y X: nunca en un tablero (D4)
      if (l.digrafo && !G.digrafos) return false;                            // CH y LL desde Intermedio
      if (grado === "facil" && l.animales[0].conoc !== "A") return false;    // REQ-CLI-ABC-15
      if (modo === "oir" && G.oir_excluye.includes(l.letra) && !(elegidas && elegidas.includes(l.letra) && grado !== "facil")) return false;
      if (elegidas && elegidas.length && !elegidas.includes(l.letra)) return false;
      return animalesPosibles(banco, mod, l.letra, { ruta, grado, modo }).length > 0;
    }).map((l) => l.letra);
  }

  /* Reglas que tiene que cumplir un tablero. Devuelve la lista de faltas (vacía = válido). La usan el armado y la prueba. */
  function validar(banco, mod, t) {
    const err = [], G = mod.grados[t.grado], idx = porLetra(banco), ps = t.parejas;
    const posibles = letrasPosibles(banco, mod, t);
    if (ps.length !== G.parejas) err.push(`parejas: ${ps.length} y no ${G.parejas}`);
    if (new Set(ps.map((p) => p.letra)).size !== ps.length) err.push("REQ-01: letra repetida");
    if (new Set(ps.map((p) => p.dib)).size !== ps.length) err.push("REQ-01: animal repetido");
    for (const p of ps) {
      const l = idx[p.letra], a = l && l.animales.find((x) => x.dib === p.dib);
      if (!a) { err.push(`REQ-01: ${p.dib} no es animal de la ${p.letra}`); continue; }
      if (!empiezaCon(a.nombre, p.letra)) err.push(`REQ-01: ${a.nombre} no empieza con ${p.letra}`);
      if (!posibles.includes(p.letra)) err.push(`REQ-15: la ${p.letra} no entra en ${t.modo}/${t.grado}/${t.ruta}`);
      if (!animalesPosibles(banco, mod, p.letra, t).some((x) => x.dib === p.dib)) err.push(`5.4: ${p.dib} no entra en ${t.grado}/${t.ruta}`);
      if (banco.excluidas.palabras.includes(a.nombre)) err.push(`5.4: ${a.nombre} está excluida`);
    }
    const todas = ps.map((p) => p.letra).concat(t.sobra ? [t.sobra] : []);
    for (let i = 0; i < todas.length; i++) for (let j = i + 1; j < todas.length; j++) {
      const k = parecidas(banco, todas[i], todas[j], t.tipo);
      if (k && !G.parecidos_forma) err.push(`REQ-16: ${todas[i]} y ${todas[j]} juntas fuera de Difícil`);
      if (k === "digrafo" && t.modo !== "ver") err.push(`§5.5: ${todas[i]} y ${todas[j]} juntas fuera de «Mirar la letra»`);
    }
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      if (laminasParecidas(banco, ps[i].dib, ps[j].dib)) err.push(`pauta §0: ${ps[i].dib} y ${ps[j].dib} se parecen`);
      if (t.modo === "oir") {
        const fa = animalDe(banco, ps[i].dib).fonema, fb = animalDe(banco, ps[j].dib).fonema;
        if (fa === fb) err.push(`REQ-07: ${ps[i].letra} y ${ps[j].letra} empiezan con el mismo sonido (/${fa}/)`);
      }
    }
    if (t.sobra) {
      if (!(G.letra_que_sobra || []).includes(t.ruta)) err.push("§5.2: letra que sobra fuera de Difícil 9–12");
      if (ps.some((p) => p.letra === t.sobra)) err.push("letra que sobra repetida");
      const s = sonidosDe(banco, t.sobra);
      if (ps.some((p) => s.includes(animalDe(banco, p.dib).fonema))) err.push(`la letra que sobra (${t.sobra}) suena como un animal del tablero`);
      if (ps.some((p) => empiezaCon(animalDe(banco, p.dib).nombre, t.sobra))) err.push("la letra que sobra encaja con un animal");
    } else if ((G.letra_que_sobra || []).includes(t.ruta)) err.push("§5.2: falta la letra que sobra (Difícil 9–12)");
    return err;
  }

  /* Armar un tablero (§5.2). Prefiere las letras menos jugadas (recorrido del abecedario) y, en Difícil, incluye un par parecido. */
  function armar(banco, mod, { ruta, modo, grado, tipo, elegidas = null, variar = false, jugadas = {}, anterior = null, semilla = Date.now() }) {
    const G = mod.grados[grado], r = rng(hash(semilla + "|" + ruta + modo + grado + tipo));
    const posibles = letrasPosibles(banco, mod, { ruta, modo, grado, elegidas });
    if (posibles.length < G.parejas) return { error: `no hay ${G.parejas} letras posibles con esta elección (${posibles.length})` };
    const animalPara = (letra) => { const as = animalesPosibles(banco, mod, letra, { ruta, grado, modo }); return variar ? as[Math.floor(r() * as.length)] : as[0]; };
    for (let intento = 0; intento < 400; intento++) {
      const orden = mezclar(posibles, r).sort((a, b) => (jugadas[a] || 0) - (jugadas[b] || 0) + (intento > 40 ? r() * 4 - 2 : 0));
      let elegidasT = [];
      if (G.parecidos_forma && intento < 300) {                         // Difícil: arranca con un par parecido de forma (§5.2)
        const pares = [];
        for (let i = 0; i < posibles.length; i++) for (let j = i + 1; j < posibles.length; j++) {
          const k = parecidas(banco, posibles[i], posibles[j], tipo);
          if (k === "forma" || (k === "digrafo" && modo === "ver")) pares.push([posibles[i], posibles[j]]);
        }
        if (pares.length) elegidasT = pares[Math.floor(r() * pares.length)].slice();
      }
      // Se suman letras compatibles con las ya elegidas (formas, láminas y sonidos), así las menos jugadas no traban el armado
      const dibDe = Object.fromEntries(elegidasT.map((l) => [l, animalPara(l).dib]));
      const choca = (l, d) => elegidasT.some((x) => {
        const k = parecidas(banco, x, l, tipo);
        return (k && !G.parecidos_forma) || (k === "digrafo" && modo !== "ver") || laminasParecidas(banco, dibDe[x], d)
          || (modo === "oir" && animalDe(banco, dibDe[x]).fonema === animalDe(banco, d).fonema);
      });
      for (const l of orden) {
        if (elegidasT.length >= G.parejas || elegidasT.includes(l)) continue;
        const d = animalPara(l).dib;
        if (!choca(l, d)) { elegidasT.push(l); dibDe[l] = d; }
      }
      const t = { ruta, modo, grado, tipo, elegidas, parejas: elegidasT.map((l) => ({ letra: l, dib: dibDe[l] })), sobra: null };
      if ((G.letra_que_sobra || []).includes(ruta)) {
        const resto = mezclar(posibles.filter((l) => !elegidasT.includes(l)), r).concat(mezclar(banco.letras.filter((l) => !l.sin_pieza).map((l) => l.letra), r));
        t.sobra = resto.find((s) => validar(banco, mod, { ...t, sobra: s }).length === 0) || null;
      }
      if (validar(banco, mod, t).length) continue;
      t.orden_letras = mezclar(t.parejas.map((p) => p.letra).concat(t.sobra ? [t.sobra] : []), r);
      t.orden_animales = mezclar(t.parejas.map((p) => p.dib), r);
      t.firma = t.orden_letras.join(",") + "|" + t.orden_animales.join(",");
      if (anterior && t.firma === anterior) continue;                   // no se repite el mismo tablero (§5.2)
      return t;
    }
    return { error: "no se pudo armar un tablero que cumpla todas las reglas" };
  }

  /* Partir un tablero en pantallas cuando no entra entero (§5.6: se reduce la cantidad de parejas por pantalla). Los pares
     parecidos van en la misma pantalla, para que el grado Difícil siga pidiendo mirar bien. La letra que sobra va en la última. */
  function partir(banco, t, k) {
    if (k >= t.parejas.length) return [{ animales: t.orden_animales.slice(), letras: t.orden_letras.slice() }];
    k = Math.ceil(t.parejas.length / Math.ceil(t.parejas.length / k));    // pantallas parejas: 5 en 3+2, no en 4+1
    const letraDe = Object.fromEntries(t.parejas.map((p) => [p.dib, p.letra]));
    const grupos = [];
    for (const dib of t.orden_animales) {
      const l = letraDe[dib], g = grupos.find((x) => x.some((d) => parecidas(banco, letraDe[d], l, t.tipo)) && x.length < k);
      if (g) g.push(dib); else grupos.push([dib]);
    }
    const pantallas = [];
    for (const g of grupos) { const p = pantallas.find((x) => x.length + g.length <= k); if (p) p.push(...g); else pantallas.push(g.slice()); }
    return pantallas.map((ds, n) => {
      const ls = ds.map((d) => letraDe[d]);
      if (n === pantallas.length - 1 && t.sobra) ls.push(t.sobra);
      return { animales: ds, letras: t.orden_letras.filter((l) => ls.includes(l)) };
    });
  }

  /* Tipo de un intento que no encajó (§5.13, taxonomía cerrada): nombre_distinto, forma, sonido u otro.
     nombre_distinto va primero: si la letra es la inicial de otro nombre del animal (5.5 regla c), no se cuenta como forma ni sonido. */
  const otrosNombres = (banco, dib) => animalDe(banco, dib).otros_nombres || [];
  function tipoError(banco, t, letra, dibAnimal) {
    const correcta = t.parejas.find((p) => p.dib === dibAnimal).letra;
    if (otrosNombres(banco, dibAnimal).some((n) => empiezaCon(n, letra))) return "nombre_distinto";
    if (parecidas(banco, letra, correcta, t.tipo)) return "forma";
    if (sonidosDe(banco, letra).includes(animalDe(banco, dibAnimal).fonema)) return "sonido";
    return "otro";
  }
  /* Escala de apoyos según los intentos que no encajaron con la misma letra (§5.3). */
  const nivelPorIntentos = (mod, n) => mod.apoyos_por_intento[String(Math.min(n, 4))] || 0;

  /* Registro de un tablero (§8). Solo datos de uso del juego; nada de voz, texto, imagen ni ubicación. */
  function registro(J, mod, ms) {
    const t = J.t, M = mod.modos[t.modo];
    const fallos = J.no_encajo.forma + J.no_encajo.sonido + J.no_encajo.otro;   // nombre_distinto no cuenta para el «logrado» (FEC-018 v0.4, 5.5 regla c; confirmado en RT-ABC-001-R v1.1)
    const logrado = J.terminado && J.apoyo_max === 0 && fallos <= mod.m10.logrado_max_fallos_cada_3 * Math.floor(t.parejas.length / 3);
    return {
      modo: t.modo, estacion: M.estacion, habilidad: M.habilidad, grado: t.grado, ruta: t.ruta,
      letras: t.parejas.map((p) => p.letra), animales: t.parejas.map((p) => p.dib), sobra: t.sobra, tipo_letra: t.tipo,
      forma_juntar: { ...J.forma_juntar }, no_encajo: { ...J.no_encajo }, apoyos: J.apoyos.slice(), apoyo_max: J.apoyo_max,
      parlantes: J.parlantes, resuelto_con_audio_letra: J.audio_letra, pantallas: J.pantallas.length, terminado: !!J.terminado,
      logrado, ms
    };
  }

  /* Ajuste de grado por tablero (M10, §5.13): ventana de 5, mínimo 3; sube con 4 de 5 logrados; baja con 3 seguidos con
     demostración; un paso por sesión y dentro del modo; piso en Fácil: se ofrece el otro modo y queda la alerta. */
  function ajustar(mod, ruta, modo, grado, hist, { movio = false, fijo = false } = {}) {
    const P = mod.m10, grados = mod.rutas[ruta].modos[modo], i = grados.indexOf(grado);
    const v = hist.slice(-P.ventana), ult3 = hist.slice(-P.bajar_seguidos_nivel3);
    const tresDemo = ult3.length === P.bajar_seguidos_nivel3 && ult3.every((r) => r.apoyo_max === 3);
    if (grado === "facil" && tresDemo) return { grado, piso: true };
    if (fijo || movio || hist.length < P.minimo) return { grado };
    if (v.filter((r) => r.logrado).length >= P.subir && i < grados.length - 1) return { grado: grados[i + 1], cambio: "sube" };
    if (tresDemo && i > 0) return { grado: grados[i - 1], cambio: "baja" };
    return { grado };
  }

  return { GR, RUTAS, hash, rng, mezclar, glifo, nombreEn, esCursiva, otrosNombres, empiezaCon, sinTilde, sonidosDe, parecidas, laminasParecidas, animalDe,
    animalesPosibles, letrasPosibles, validar, armar, partir, tipoError, nivelPorIntentos, registro, ajustar, porLetra };
})();
if (typeof module !== "undefined") module.exports = { Motor };
