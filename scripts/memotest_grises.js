// Revisión de los bocetos de Fácil en escala de grises (RT-MEM-001-R, Anexo A, O4).
// Arma una página suelta con cada lámina de Fácil por categoría: en color y en grises (luminancia Rec. 709),
// para mirar si dos dibujos de Fácil se confunden cuando no se puede usar el color.
// Uso: node scripts/memotest_grises.js CARPETA_DE_SALIDA
const fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'app/herramientas/memotest/memotest.html'), 'utf8');
const banco = JSON.parse(fs.readFileSync(path.join(raiz, 'app/herramientas/memotest/banco.json'), 'utf8'));
const modulo = JSON.parse(fs.readFileSync(path.join(raiz, 'app/herramientas/memotest/modulo.json'), 'utf8'));
const src = html.match(/<script id="dibujos">([\s\S]*?)<\/script>/)[1];
// --volumen: revisa las láminas del archivo de prueba con el estilo con volumen (PAU-MEM-001, regla 3)
const VOL = process.argv.includes('--volumen');
const Dibujo = new Function(src.replace(/if \(typeof module[^\n]*/, '').replace('"__ESTILO_LAMINAS__"', VOL ? '"volumen"' : '"boceto"') + ';return Dibujo;')();
const out = process.argv.slice(2).find((x) => !x.startsWith('--')) || '.'; fs.mkdirSync(out, { recursive: true });
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ilus = { genero: 'f', piel: '#C68642', pelo: '#3B2A1E' };
const cats = banco.categorias.filter((c) => c.id !== 'colores');
const secciones = cats.map((c) => {
  const els = banco.elementos.filter((e) => e.cat === c.id && e.grado === 'facil' && !e.excluido);
  const fig = (e) => `<figure>${Dibujo.lamina(banco, { el: e.id, palabra: e.genero === 'variable' ? e.formas.f : e.palabra, ilus })}<figcaption>${esc(e.palabra)}</figcaption></figure>`;
  return `<section><h2>${esc(c.nombre)} · Fácil</h2><div class="fila"><h3>Color</h3><div class="g">${els.map(fig).join('')}</div></div>
    <div class="fila gris"><h3>Escala de grises</h3><div class="g">${els.map(fig).join('')}</div></div></section>`;
}).join('');
const page = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Revisión en grises</title>
<style>body{font-family:system-ui,sans-serif;color:#102F54;background:#FAF8F4;margin:0;padding:16px}main{max-width:1100px;margin:auto}
section{background:#fff;border:1px solid #dae3e1;border-radius:22px;padding:16px;margin:14px 0}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
figure{margin:0;border:2px solid #dae3e1;border-radius:14px;padding:4px;text-align:center}figure svg{width:100%;height:auto}figcaption{font-size:.85rem;font-weight:700}
.gris svg{filter:grayscale(1)}h3{font-size:.95rem;margin:10px 0 6px}pre{background:#f3f3f3;padding:8px;border-radius:8px;white-space:pre-wrap}</style></head><body><main>
<pre>TIPO: Informe de actualización · DE: DEV-IA · PARA: PSP-SR (copia: Supervisora) · ID: INF-MEM-GRIS-001 v1.0 · FECHA: ${modulo.fecha} · REFIERE A: RT-MEM-001-R v1.0, Anexo A, O4; memotest v${modulo.version}${VOL ? ' · estilo con volumen (PAU-MEM-001)' : ''}</pre>
<h1>${VOL ? 'Láminas de Fácil con volumen (PAU-MEM-001)' : 'Bocetos de Fácil'} en escala de grises</h1>
<p>Cada categoría muestra sus láminas de Fácil dos veces: en color y en grises. Sirve para ver si dos dibujos de Fácil se confunden cuando el color no ayuda. Son bocetos hechos en código; las láminas finales las hace quien ilustre. Oso y mono ya quedaron declarados parecidos: no salen juntos en Fácil. Colores no se incluye porque se revisa con el informe de daltonismo.</p>
${secciones}<p><small>Datos sintéticos. No es un registro de aprobación.</small></p></main></body></html>`;
fs.writeFileSync(path.join(out, VOL ? 'Revision_grises_Facil_memotest_volumen.html' : 'Revision_grises_Facil_memotest.html'), page);
console.log('revisión en grises ->', out);
