"use strict";
/* ---------- Láminas (FEC-018 §0, pauta PAU-MEM-001: estilo con volumen) ----------
   Un solo dibujo por animal en el portal (REQ-CLI-ABC-00a): los animales que ya están en el Memotest (APR-MEM-002) NO se copian a
   mano; app/build.py los toma del bloque «dibujos» de app/herramientas/memotest/memotest.html al armar el archivo, y la prueba
   verifica que sean idénticos. Los 13 animales que el Memotest no tiene son láminas nuevas de DEV-IA, dibujadas de cero en código
   con la misma pauta: sin IA generativa, sin imágenes de terceros ni abecedarios ilustrados (00b), una figura entera, sin fondo,
   sin texto, sin dientes ni garras, sin objetos que lleven a otra palabra (abeja sin flor, ratón sin queso). Son láminas de prueba
   hasta que las revise PSP-SR y las reemplace quien ilustre (ENC-MEM-001). Volumen: la misma función volumen() del Memotest. */
const Dibujo = (() => {
  const INK = "#102F54", T = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`, t1 = `stroke="${INK}" stroke-width="1.6" stroke-linecap="round" fill="none"`;
  const sombra = (cx = 50, rx = 30, cy = 93) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="${INK}" opacity=".13"/>`;
  const linea = (d, c, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const svg = (inner, et = "") => `<svg viewBox="0 0 100 100" ${et ? `role="img" aria-label="${String(et).replace(/"/g, "&quot;")}"` : 'aria-hidden="true"'} focusable="false">${inner}</svg>`;
  /* volumen(): copia literal de la del Memotest (PAU-MEM-001, decisión de la supervisora 2026-12-21). La prueba compara las dos. */
  const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const mezcla = (h, a, t) => "#" + rgb(h).map((v, k) => Math.round(v + (rgb(a)[k] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
  const oscuro = (h) => mezcla(h, "#102F54", 0.42);
  let nVol = 0;
  function volumen(inner) {
    const u = "v" + (++nVol).toString(36), defs = new Map();
    const grad = (h) => { h = h.toUpperCase(); if (!defs.has(h)) defs.set(h, `<radialGradient id="${u}${h.slice(1)}" cx="34%" cy="28%" r="78%" fx="30%" fy="24%">`
      + `<stop offset="0" stop-color="${mezcla(h, "#FFFFFF", 0.55)}"/><stop offset=".38" stop-color="${mezcla(h, "#FFFFFF", 0.12)}"/><stop offset=".8" stop-color="${h}"/>`
      + `<stop offset="1" stop-color="${mezcla(h, "#000000", 0.2)}"/></radialGradient>`); return `url(#${u}${h.slice(1)})`; };
    // líneas dobles (brazos, mangos): el trazo de abajo pasa de tinta gruesa a un tono más oscuro que la línea, apenas más ancho
    inner = inner.replace(/<path d="([^"]+)" fill="none" stroke="#102F54" stroke-width="([\d.]+)"([^>]*)\/><path d="\1" fill="none" stroke="(#[0-9A-Fa-f]{6})" stroke-width="([\d.]+)"/g,
      (m, d, w, resto, c, w2) => `<path d="${d}" fill="none" stroke="${oscuro(c)}" stroke-width="${+w2 + 1.4}"${resto}/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w2}"`);
    inner = inner.replace(/<(path|rect|circle|ellipse)\b([^>]*?)\/>/g, (m, tag, at) => {
      const f = (at.match(/fill="(#[0-9A-Fa-f]{6})"/) || [])[1], tinta = /stroke="#102F54"/.test(at);
      if (/opacity="\.13"/.test(at) && /fill="#102F54"/.test(at)) return `<${tag}${at.replace(/fill="#102F54"/, `fill="url(#${u}s)"`).replace(/opacity="\.13"/, "")}/>`;
      const ancho = (x) => at.replace(/stroke-width="([\d.]+)"/, (q, n) => `stroke-width="${Math.max(0.9, +n * x).toFixed(2)}"`);
      if (f && f.toUpperCase() !== INK && tinta) { let a = ancho(0.5); if (!/stroke-width=/.test(a)) a += ` stroke-width="1.25"`;
        return `<${tag}${a.replace(/stroke="#102F54"/, `stroke="${oscuro(f)}"`).replace(/fill="#[0-9A-Fa-f]{6}"/, `fill="${grad(f)}"`)}/>`; }
      if (tinta) return `<${tag}${ancho(0.7)}/>`;
      return m;
    });
    return `<defs><radialGradient id="${u}s" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#102F54" stop-opacity=".26"/><stop offset="1" stop-color="#102F54" stop-opacity="0"/></radialGradient>${[...defs.values()].join("")}</defs>` + inner;
  }
  const ojo = (x, y, r = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
  const ojoP = (x, y) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#FFFFFF"/><circle cx="${x}" cy="${y + 0.3}" r="1.4" fill="${INK}"/>`;

  /* Animales del Memotest (APR-MEM-002): los pone app/build.py, idénticos al original. */
  const A_MEMOTEST = {
/*__ANIMALES_MEMOTEST__*/
  };
  /* Láminas nuevas de DEV-IA (FEC-018, 2026-12-26), misma pauta y misma paleta que las del Memotest. */
  const A_NUEVAS = {
    abeja: `<ellipse cx="40" cy="30" rx="15" ry="10" transform="rotate(-28 40 30)" fill="#E7F3FB" ${T}/><ellipse cx="62" cy="30" rx="15" ry="10" transform="rotate(28 62 30)" fill="#E7F3FB" ${T}/>`
      + `<ellipse cx="54" cy="58" rx="30" ry="20" fill="#FFD60A" ${T}/><path d="M44 40 C40 50 40 66 44 76 M58 38.5 C54 50 54 66 58 77.5 M72 42 C69 50 69 66 72 74" stroke="#2B2B2B" stroke-width="6" fill="none"/>`
      + `<ellipse cx="54" cy="58" rx="30" ry="20" fill="none" ${T}/><circle cx="22" cy="56" r="13" fill="#3B2A1E" ${T}/>${ojoP(17, 53)}${ojoP(26, 53)}<path d="M18 62 Q22 65 26 62" stroke="#FFFFFF" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      + `<path d="M16 44 C12 36 8 34 5 36 M27 44 C28 36 31 32 35 32" ${t1}/><path d="M42 76 L40 84 M62 77 L64 85" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
    ballena: `<path d="M8 58 C8 36 40 30 62 40 C72 44 78 52 82 56 L94 42 C97 52 95 60 90 64 C95 68 97 76 94 86 L82 72 C72 84 40 88 22 81 C12 77 8 69 8 58Z" fill="#3E7CB1" ${T}/>`
      + `<path d="M12 68 C30 82 60 80 78 70 C60 76 30 76 12 68Z" fill="#CFE6F5" ${T}/><path d="M40 72 C42 82 52 86 52 74Z" fill="#3E7CB1" ${T}/>${ojo(26, 54, 2.4)}<path d="M10 62 Q20 67 32 64" ${t1}/>`,
    /* delfín: frente redondeado, hocico corto y sonrisa, aleta curva hacia atrás (para que no se lea como tiburón, excluido en §5.4) */
    delfin: `<path d="M42 66 C42 76 50 80 53 70Z" fill="#8FB8DE" ${T}/><path d="M4 56 C4 53 10 52 16 52 C18 44 26 40 36 40 C54 38 72 42 84 54 L95 46 C96 54 94 60 90 63 L97 72 C90 72 84 69 80 66 C66 74 44 76 30 70 C22 67 18 62 16 60 C10 60 4 59 4 56Z" fill="#8FB8DE" ${T}/>`
      + `<path d="M50 39.6 C52 32 58 28 65 28 C61 32 60 37 62 41Z" fill="#8FB8DE" ${T}/><path d="M20 61 C34 71 58 71 74 64 C58 68 34 68 20 61Z" fill="#E7F3FB" ${T}/>${ojoP(25, 49)}<path d="M5 57 Q11 60.5 18 58.5" ${t1}/>`,
    hipopotamo: `<rect x="40" y="72" width="11" height="18" rx="3" fill="#9C8FB0" ${T}/><rect x="72" y="72" width="11" height="18" rx="3" fill="#9C8FB0" ${T}/><ellipse cx="60" cy="60" rx="32" ry="22" fill="#9C8FB0" ${T}/>`
      + `<path d="M91 56 C97 56 97 63 93 65" ${T} fill="none"/><circle cx="18" cy="26" r="5" fill="#9C8FB0" ${T}/><circle cx="40" cy="26" r="5" fill="#9C8FB0" ${T}/><ellipse cx="29" cy="40" rx="17" ry="15" fill="#9C8FB0" ${T}/>`
      + `<ellipse cx="28" cy="60" rx="21" ry="15" fill="#B5A9C7" ${T}/>${ojo(22, 36)}${ojo(36, 36)}<ellipse cx="21" cy="53" rx="2.6" ry="1.7" fill="${INK}"/><ellipse cx="35" cy="53" rx="2.6" ry="1.7" fill="${INK}"/><path d="M13 63 Q28 70 43 63" ${t1}/>`,
    iguana: linea("M58 64 C76 64 92 70 94 80 C95 88 85 89 81 84", "#5DAA3A", 5) + linea("M32 68 L27 84", "#5DAA3A", 5) + linea("M54 70 L58 85", "#5DAA3A", 5)
      + `<path d="M20 56 C22 46 40 44 62 52 C70 56 68 70 58 72 C44 74 24 70 20 56Z" fill="#5DAA3A" ${T}/><path d="M30 47 L33 40 L37 46 L41 39 L45 47 L49 41 L53 49 L57 44 L60 52" fill="#9CCC65" ${T}/>`
      + `<path d="M5 47 C5 39 18 37 26 43 L30 52 C22 58 8 58 5 47Z" fill="#5DAA3A" ${T}/><path d="M15 54 C15 62 23 65 26 56Z" fill="#9CCC65" ${T}/>${ojo(14, 45)}<path d="M5 49 Q11 51 17 50" ${t1}/>`,
    koala: `<ellipse cx="50" cy="70" rx="25" ry="22" fill="#9AA5B1" ${T}/><ellipse cx="50" cy="75" rx="13" ry="13" fill="#D9DEE3" ${T}/><circle cx="24" cy="27" r="14" fill="#9AA5B1" ${T}/><circle cx="76" cy="27" r="14" fill="#9AA5B1" ${T}/>`
      + `<circle cx="24" cy="28" r="7.5" fill="#F2F2F2" ${T}/><circle cx="76" cy="28" r="7.5" fill="#F2F2F2" ${T}/><circle cx="50" cy="38" r="21" fill="#9AA5B1" ${T}/><ellipse cx="50" cy="43" rx="6.5" ry="8.5" fill="#3B4B5C" ${T}/>`
      + `${ojo(40, 34)}${ojo(60, 34)}<ellipse cx="35" cy="89" rx="9" ry="5" fill="#9AA5B1" ${T}/><ellipse cx="65" cy="89" rx="9" ry="5" fill="#9AA5B1" ${T}/>`,
    nutria: linea("M62 86 C80 88 92 82 94 70", "#7A4A24", 6)
      + `<path d="M33 90 C25 70 30 46 46 40 C62 40 70 62 66 90Z" fill="#8B5A2B" ${T}/><path d="M40 88 C36 72 40 58 48 56 C56 58 60 72 58 88Z" fill="#C8A27A" ${T}/><circle cx="34" cy="18" r="4.5" fill="#8B5A2B" ${T}/><circle cx="58" cy="18" r="4.5" fill="#8B5A2B" ${T}/>`
      + `<circle cx="46" cy="30" r="15" fill="#8B5A2B" ${T}/><ellipse cx="46" cy="36" rx="8" ry="6" fill="#C8A27A" ${T}/><circle cx="46" cy="33" r="2.3" fill="${INK}"/>${ojo(40, 26)}${ojo(52, 26)}`
      + `<path d="M38 37 H28 M38 39 L29 42 M54 37 H64 M54 39 L63 42" ${t1}/><ellipse cx="40" cy="60" rx="5" ry="4" fill="#8B5A2B" ${T}/><ellipse cx="54" cy="60" rx="5" ry="4" fill="#8B5A2B" ${T}/>`,
    quirquincho: linea("M82 74 C90 76 96 82 98 88", "#C9A27A", 3.6) + `<rect x="34" y="72" width="8" height="15" rx="3" fill="#C9A27A" ${T}/><rect x="64" y="72" width="8" height="15" rx="3" fill="#C9A27A" ${T}/>`
      + `<path d="M24 77 C24 44 86 40 86 77Z" fill="#B0875C" ${T}/><path d="M40 51 C38 58 38 68 40 77 M50 47.5 V77 M60 47.5 C62 56 62 68 60 77 M70 51 C72 58 72 68 71 77" stroke="#7A5530" stroke-width="2.2" fill="none"/>`
      + `<path d="M28 66 C16 62 8 68 3 75 C11 79 22 79 28 74Z" fill="#C9A27A" ${T}/><path d="M21 63 L19 52 L28 60Z" fill="#C9A27A" ${T}/>${ojo(17, 68)}`,
    raton: linea("M74 76 C88 78 94 66 88 58 C84 52 90 46 96 47", "#E8A0B4", 2.4)
      + `<ellipse cx="34" cy="85" rx="6" ry="3.4" fill="#F7B6C8" ${T}/><ellipse cx="62" cy="85" rx="6" ry="3.4" fill="#F7B6C8" ${T}/><path d="M22 72 C22 52 44 44 62 50 C76 54 80 68 76 78 C70 86 30 86 22 72Z" fill="#A9B1BA" ${T}/>`
      + `<circle cx="34" cy="40" r="12" fill="#A9B1BA" ${T}/><circle cx="34" cy="40" r="6.5" fill="#F7B6C8" ${T}/><path d="M40 56 C30 53 16 59 9 66 C16 71 29 73 38 69Z" fill="#A9B1BA" ${T}/><circle cx="9" cy="66" r="3.2" fill="#F48FB1" ${T}/>`
      + `${ojo(25, 60)}<path d="M14 64 H4 M14 67 L5 71" ${t1}/>`,
    sapo: `<path d="M16 80 C8 84 10 91 20 89Z M84 80 C92 84 90 91 80 89Z" fill="#A68A4E" ${T}/><ellipse cx="50" cy="66" rx="38" ry="21" fill="#A68A4E" ${T}/><circle cx="31" cy="46" r="10" fill="#A68A4E" ${T}/><circle cx="69" cy="46" r="10" fill="#A68A4E" ${T}/>`
      + `<circle cx="31" cy="45" r="5" fill="#FFD27A" ${T}/><circle cx="69" cy="45" r="5" fill="#FFD27A" ${T}/><circle cx="31" cy="45.5" r="2.2" fill="${INK}"/><circle cx="69" cy="45.5" r="2.2" fill="${INK}"/><path d="M26 64 Q50 74 74 64" ${t1}/>`
      + [[22, 72], [38, 79], [62, 79], [78, 72], [50, 57], [40, 54], [60, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#7A6331"/>`).join(""),
    /* Urraca: [Suposición] la urraca común de la Argentina (azul violácea, cabeza negra, pecho claro), no la europea. Pregunta a PSP-SR. */
    urraca: `<path d="M58 64 L94 78 L91 86 L55 72Z" fill="#4B3F8F" ${T}/><path d="M88 77 L94 78 L91 86 L86 84Z" fill="#F3E3A8" ${T}/><path d="M52 92 L50 76 M62 92 L58 76" stroke="#3B4B5C" stroke-width="3" stroke-linecap="round"/>`
      + `<ellipse cx="46" cy="59" rx="22" ry="17" fill="#4B3F8F" ${T}/><path d="M30 62 C34 74 52 77 62 68 C52 70 40 68 30 62Z" fill="#F3E3A8" ${T}/><path d="M46 49 C54 45 64 51 66 60 C58 57 50 56 46 49Z" fill="#6B5FB5" ${T}/>`
      + `<path d="M18 30 C20 22 26 20 30 24 C30 18 36 18 38 24 Z" fill="#1B1B1B" ${T}/><circle cx="27" cy="40" r="13" fill="#1B1B1B" ${T}/><path d="M15 38 L4 41 L15 44Z" fill="#3B4B5C" ${T}/>`
      + `<path d="M25 33 Q30 31 33 35" stroke="#7CC6F2" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="23" cy="38" r="2.7" fill="#FFFFFF"/><circle cx="23" cy="38.3" r="1.4" fill="${INK}"/>`,
    yacare: `<rect x="30" y="66" width="7" height="13" rx="3" fill="#5E7A3A" ${T}/><rect x="58" y="66" width="7" height="13" rx="3" fill="#5E7A3A" ${T}/><path d="M70 59 C84 59 94 65 98 74 C88 72 80 70 70 70Z" fill="#5E7A3A" ${T}/>`
      + `<path d="M24 58 C30 50 60 50 72 58 L72 70 C60 74 34 74 24 70Z" fill="#5E7A3A" ${T}/>` + [30, 40, 50, 60].map((x) => `<path d="M${x} 54 l4 -5 l4 5Z" fill="#7C9A4E" ${T}/>`).join("")
      + `<path d="M2 64 C4 58 14 54 26 56 L28 70 C18 72 6 70 2 64Z" fill="#5E7A3A" ${T}/><path d="M4 65.5 H26" ${t1}/><circle cx="21" cy="54" r="4.6" fill="#5E7A3A" ${T}/>${ojo(21, 53, 1.8)}`
      + `<path d="M30 70 C42 73 58 73 70 69" fill="none" stroke="#B9C98A" stroke-width="2"/>`,
    zorro: `<path d="M64 86 C90 90 98 70 88 56 C84 66 76 74 64 76Z" fill="#E07B39" ${T}/><path d="M88 56 C85 63 83 66 80 69 C86 71 93 66 93 61Z" fill="#FFFFFF" ${T}/><path d="M32 92 C26 66 36 50 50 50 C64 50 74 66 68 92Z" fill="#E07B39" ${T}/>`
      + `<path d="M42 92 C40 76 44 64 50 62 C56 64 60 76 58 92Z" fill="#FFFFFF" ${T}/><path d="M30 34 L28 10 L42 22 L58 22 L72 10 L70 34 C66 46 56 52 50 52 C44 52 34 46 30 34Z" fill="#E07B39" ${T}/>`
      + `<path d="M36 38 C40 46 46 50 50 50 C54 50 60 46 64 38 C58 42 54 42 50 44 C46 42 42 42 36 38Z" fill="#FFFFFF" ${T}/><circle cx="50" cy="46" r="2.7" fill="${INK}"/>${ojo(42, 32)}${ojo(58, 32)}<path d="M33 15 L40 22 L34 26Z M67 15 L60 22 L66 26Z" fill="#3B2A1E"/>`,
  };
  const A = { ...A_MEMOTEST, ...A_NUEVAS };
  const tiene = (dib) => !!A[dib];
  const esNueva = (dib) => !!A_NUEVAS[dib];
  /* plano = sin volumen (para la revisión en grises de la pauta y para comparar con el Memotest) */
  const lamina = (dib, et = "", { plano = false } = {}) => svg((plano ? (x) => x : volumen)(sombra(50, 34) + (A[dib] || "")), et);
  const parlante = svg(`<path d="M14 38 H32 L54 18 V82 L32 62 H14Z" fill="#fff" ${T}/><path d="M66 34 C74 42 74 58 66 66 M74 24 C88 38 88 62 74 76" fill="none" ${T}/>`, "");

  /* Corte de las piezas (§5.6, REQ-CLI-ABC-05): una pestaña redonda grande, igual en todas. La forma propia (triángulo, cuadrado,
     onda) aparece solo en la pareja que recibió el apoyo de nivel 2. La pestaña sale de abajo de la letra; el hueco está arriba del
     animal. Dibujo 48 × 24, con el borde solo en la parte curva (el lado recto queda pegado a la pieza). */
  const CORTES = {
    comun: "M0 0 C0 16 10 24 24 24 C38 24 48 16 48 0",
    tri: "M2 0 L24 24 L46 0",
    cuad: "M6 0 V22 H42 V0",
    onda: "M0 0 C4 26 16 8 24 24 C32 8 44 26 48 0",
  };
  const PROPIAS = ["tri", "cuad", "onda"];
  const corte = (forma, clase) => `<svg class="${clase}" viewBox="-3 -3 54 30" aria-hidden="true" focusable="false"><path d="${CORTES[forma] || CORTES.comun}"/></svg>`;
  return { lamina, parlante, svg, tiene, esNueva, corte, CORTES, PROPIAS, INK, volumen, A_MEMOTEST, A_NUEVAS };
})();
if (typeof module !== "undefined") module.exports = { Dibujo };
