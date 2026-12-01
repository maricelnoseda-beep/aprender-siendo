#!/usr/bin/env python3
"""Informe de daltonismo para los colores del memotest (FEC-017 §5.9, REQ-CLI-MEM-15; RT-MEM-001-R T6).

Métrica (la que pide PSP-SR que se declare):
  - Simulación de protanopía, deuteranopía y tritanopía con las matrices de Machado, Oliveira y Fernandes (2009), severidad 1.0,
    aplicadas sobre sRGB linealizado.
  - Diferencia de color ΔE CIE76: distancia euclídea en CIELAB, iluminante D65, observador 2°.
  - Umbral aceptado por PSP-SR (T6): ΔE ≥ 16 en las tres simulaciones para todo par que pueda quedar junto en Fácil o Intermedio.
  - En Fácil se informa además la diferencia de luminosidad (ΔL*, sin simular) entre cada par; el mínimo lo decide PSP-SR.

Uso: python3 scripts/memotest_daltonismo.py [--informe CARPETA]
Sale con código 1 si algún par permitido queda por debajo del umbral (CI lo bloquea).
"""
import json, itertools, pathlib, sys, html
root = pathlib.Path(__file__).resolve().parent.parent
banco = json.loads((root / "app/herramientas/memotest/banco.json").read_text())
modulo = json.loads((root / "app/herramientas/memotest/modulo.json").read_text())
UMBRAL = 16.0
METRICA = ("ΔE CIE76 (distancia euclídea en CIELAB, iluminante D65, observador 2°) entre los dos colores después de simular "
           "protanopía, deuteranopía y tritanopía con las matrices de Machado, Oliveira y Fernandes (2009), severidad 1,0, sobre sRGB linealizado. "
           "Umbral: ΔE ≥ 16 en las tres simulaciones (RT-MEM-001-R, T6).")
M = {"protanopía": [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
     "deuteranopía": [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
     "tritanopía": [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]]}
lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def rgb(h): h = h.lstrip("#"); return [lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
def sim(v, m): return [max(0, min(1, sum(m[i][j] * v[j] for j in range(3)))) for i in range(3)]
def lab(v):
    x = (0.4124 * v[0] + 0.3576 * v[1] + 0.1805 * v[2]) / 0.95047; y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; z = (0.0193 * v[0] + 0.1192 * v[1] + 0.9505 * v[2]) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
de = lambda a, b: sum((p - q) ** 2 for p, q in zip(a, b)) ** 0.5
col = {e["id"]: e for e in banco["elementos"] if e["cat"] == "colores"}
proh = {frozenset(p) for p in banco["colores_prohibidos_juntos"]}
nombre = lambda i: col[i]["palabra"]

filas = []
for grado, pool in (("facil", ["facil"]), ("intermedio", ["intermedio", "facil"])):
    ids = [i for i, e in col.items() if e["grado"] in pool]
    for a, b in itertools.combinations(ids, 2):
        va, vb = rgb(col[a]["color"]), rgb(col[b]["color"])
        por = {n: de(lab(sim(va, m)), lab(sim(vb, m))) for n, m in M.items()}
        peor = min(por, key=por.get)
        filas.append({"grado": grado, "a": nombre(a), "b": nombre(b), "prohibido": frozenset((a, b)) in proh, **por,
                      "peor": por[peor], "sim_peor": peor, "dL": abs(lab(va)[0] - lab(vb)[0])})
filas.sort(key=lambda f: (f["grado"] != "facil", f["peor"]))
permitidos = [f for f in filas if not f["prohibido"]]
bajo = [f for f in permitidos if f["peor"] < UMBRAL]
lum = sorted([f for f in permitidos if f["grado"] == "facil"], key=lambda f: f["dL"])

print("Métrica:", METRICA)
print(f"Pares permitidos revisados: {len(permitidos)} · por debajo del umbral: {len(bajo)}")
for f in permitidos[:8]: print(f"  {f['grado']:10s} {f['a']:9s}–{f['b']:9s} ΔE mínimo {f['peor']:5.1f} ({f['sim_peor']})")
print("Fácil, diferencia de luminosidad más baja:", ", ".join(f"{f['a']}–{f['b']} ΔL* {f['dL']:.1f}" for f in lum[:4]))

if "--informe" in sys.argv:
    out = pathlib.Path(sys.argv[sys.argv.index("--informe") + 1]); out.mkdir(parents=True, exist_ok=True)
    v = modulo["version"]
    cab = ("```\nTIPO: Informe de actualización\nDE: DEV-IA\nPARA: PSP-SR (copia: Supervisora)\nID: INF-MEM-DALT-001 v1.0\n"
           f"FECHA: {modulo['fecha']}\nREFIERE A: RT-MEM-001-R v1.0, T6; memotest v{v}; FEC-017 v0.2 §5.9\n```\n")
    tabla = lambda fs: ("| Grado | Par | Protanopía | Deuteranopía | Tritanopía | ΔE mínimo | ΔL* | Estado |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n" +
        "\n".join(f"| {f['grado']} | {f['a']}–{f['b']} | {f['protanopía']:.1f} | {f['deuteranopía']:.1f} | {f['tritanopía']:.1f} | {f['peor']:.1f} | {f['dL']:.1f} | "
                  f"{'prohibido juntos' if f['prohibido'] else ('**bajo el umbral**' if f['peor'] < UMBRAL else 'pasa')} |" for f in fs))
    md = (cab + f"\n# Informe de daltonismo · Memotest de las cinco categorías v{v}\n\n"
          "**Para la supervisora, en pocas palabras.** [Seguro] Simulamos cómo ven los colores del juego las personas con los tres tipos de daltonismo más fuertes. "
          f"Todos los pares de colores que pueden aparecer juntos en Fácil e Intermedio se distinguen con el margen que aceptó PSP-SR. Pares por debajo del umbral: **{len(bajo)}**.\n\n"
          f"## Métrica\n\n{METRICA}\n\n"
          "Pares prohibidos juntos en Fácil e Intermedio (los saca el armado del tablero y lo verifica CI): "
          + ", ".join("–".join(nombre(i) for i in sorted(p)) for p in proh) + ".\n\n"
          f"## Resultado por par\n\nOrdenado de menor a mayor ΔE dentro de cada grado. Intermedio incluye los colores de Fácil (excepción aceptada).\n\n{tabla(filas)}\n\n"
          "## Fácil: diferencia de luminosidad (5.9)\n\n"
          "ΔL* es la diferencia de claridad en CIELAB, sin simular (0 = igual de claros, 100 = blanco contra negro). "
          f"El par con menos diferencia es {lum[0]['a']}–{lum[0]['b']} (ΔL* {lum[0]['dL']:.1f}). "
          "[Suposición] Hoy el armado no exige un mínimo de ΔL*. **Pregunta para PSP-SR:** ¿qué diferencia mínima de luminosidad pide 5.9 entre los colores de un tablero de Fácil? "
          "Con ese número lo sumo a la validación de cada tablero.\n\n"
          "| Par | ΔL* |\n| --- | --- |\n" + "\n".join(f"| {f['a']}–{f['b']} | {f['dL']:.1f} |" for f in lum) + "\n\n"
          "## Límites\n\n- Es una simulación con valores de pantalla sRGB; cada pantalla muestra los colores algo distinto.\n"
          "- Severidad 1,0 es el caso más fuerte (dicromacia); las formas leves quedan cubiertas por el mismo margen.\n"
          "- No reemplaza la prueba con personas con daltonismo.\n\n"
          "*Generado por `scripts/memotest_daltonismo.py --informe`. Datos sintéticos; no es un registro de aprobación.*\n")
    (out / "Informe_daltonismo_memotest.md").write_text(md)
    muestra = lambda n: f"<span class=m style='background:{col[next(i for i in col if col[i]['palabra']==n)]['color']}'></span>"
    filas_html = "".join(f"<tr><td>{f['grado']}</td><td>{muestra(f['a'])}{muestra(f['b'])} {html.escape(f['a'])}–{html.escape(f['b'])}</td><td>{f['protanopía']:.1f}</td><td>{f['deuteranopía']:.1f}</td><td>{f['tritanopía']:.1f}</td><td><b>{f['peor']:.1f}</b></td><td>{f['dL']:.1f}</td><td>{'prohibido juntos' if f['prohibido'] else ('bajo el umbral' if f['peor'] < UMBRAL else 'pasa')}</td></tr>" for f in filas)
    page = f"""<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Informe de daltonismo</title>
<style>body{{font-family:system-ui,sans-serif;color:#102F54;background:#FAF8F4;margin:0;padding:16px;line-height:1.45}}main{{max-width:960px;margin:auto;background:#fff;border:1px solid #dae3e1;border-radius:22px;padding:20px}}
table{{border-collapse:collapse;width:100%;font-size:.92rem}}td,th{{border-bottom:1px solid #dae3e1;padding:6px;text-align:left}}.m{{display:inline-block;width:16px;height:16px;border-radius:4px;border:1px solid #102F54;margin-right:3px;vertical-align:middle}}
.caja{{background:#eef6f5;border-radius:14px;padding:12px}}.scroll{{overflow-x:auto}}pre{{background:#f3f3f3;padding:8px;border-radius:8px;white-space:pre-wrap}}</style></head><body><main>
<pre>TIPO: Informe de actualización · DE: DEV-IA · PARA: PSP-SR (copia: Supervisora) · ID: INF-MEM-DALT-001 v1.0 · FECHA: {modulo['fecha']} · REFIERE A: RT-MEM-001-R v1.0, T6; memotest v{v}</pre>
<h1>Informe de daltonismo · Memotest v{v}</h1>
<p class="caja"><b>En pocas palabras.</b> Simulamos cómo ven los colores del juego las personas con los tres tipos de daltonismo más fuertes. Todos los pares de colores que pueden aparecer juntos en Fácil e Intermedio se distinguen con el margen que aceptó PSP-SR. Pares por debajo del umbral: <b>{len(bajo)}</b>.</p>
<h2>Métrica</h2><p>{html.escape(METRICA)}</p>
<h2>Resultado por par</h2><div class="scroll"><table><thead><tr><th>Grado</th><th>Par</th><th>Protanopía</th><th>Deuteranopía</th><th>Tritanopía</th><th>ΔE mínimo</th><th>ΔL*</th><th>Estado</th></tr></thead><tbody>{filas_html}</tbody></table></div>
<h2>Fácil: diferencia de luminosidad</h2><p>El par de Fácil con menos diferencia de claridad es {html.escape(lum[0]['a'])}–{html.escape(lum[0]['b'])} (ΔL* {lum[0]['dL']:.1f}). Hoy no se exige un mínimo. <b>Pregunta para PSP-SR:</b> ¿qué diferencia mínima de luminosidad pide 5.9 entre los colores de un tablero de Fácil?</p>
<h2>Límites</h2><ul><li>Simulación con valores de pantalla sRGB; cada pantalla muestra los colores algo distinto.</li><li>Severidad 1,0 es el caso más fuerte; no reemplaza la prueba con personas con daltonismo.</li></ul>
<p><small>Datos sintéticos. No es un registro de aprobación.</small></p></main></body></html>"""
    (out / "Informe_daltonismo_memotest.html").write_text(page)
    print("informe ->", out)
sys.exit(1 if bajo else 0)
