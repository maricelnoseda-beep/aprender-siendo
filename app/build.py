#!/usr/bin/env python3
"""Arma el portal Aprender Siendo (ADR-009: núcleo común + áreas + herramientas).

  python3 app/build.py               → app/dist/            versión modular (la que se publica)
  python3 app/build.py --un-archivo  → app/dist-un-archivo/ un solo HTML con todo incrustado
                                       (demostración sin servidor y paquete de revisión de PSP-SR)
  python3 app/build.py --explorapalabras → app/dist-explorapalabras/Explorapalabras.html
                                       (el juego solo, para probar con doble clic)
  python3 app/build.py --luci        → app/dist-luci/Aventura_de_Luci.html
                                       (la aventura de búsqueda de Luci sola, para probar con doble clic)
  python3 app/build.py --cerditos    → app/dist-cerditos/Los_tres_cerditos.html
                                       (las cinco actividades de «Los tres cerditos», para probar con doble clic)
  python3 app/build.py --exploradores → app/dist-exploradores/Los_cuatro_exploradores.html
                                       (los ocho retos de «Los cuatro exploradores», para probar con doble clic)
  python3 app/build.py --memotest    → app/dist-memotest/Memotest_cinco_categorias.html
                                       (los cinco memotest de la FEC-017, prototipo, para probar con doble clic)
  python3 app/build.py --abecedario  → app/dist-abecedario/Letras_que_encajan.html
                                       (el encastre letra–animal de la FEC-018, prototipo, para probar con doble clic)
  python3 app/build.py --cinco-islas → app/dist-cinco-islas/Cinco_islas.html
                                       (las cinco islas de la FEC-019, prueba, para probar con doble clic)
  python3 app/build.py --chef        → app/dist-chef/Chef_en_Accion.html
                                       (los ocho rincones de «Chef en Acción», prototipo, para probar con doble clic)

Las imágenes, la fuente y los recursos se escriben en las fuentes como @@asset:<ruta>@@.
La versión modular los sirve como archivos (se descargan solo cuando aparecen en pantalla);
la de un archivo los incrusta. La interfaz es la misma en las dos.
"""
import base64, hashlib, json, pathlib, re, shutil, sys

root = pathlib.Path(__file__).parent
cfg = json.loads((root / "modulos.json").read_text())
UN_ARCHIVO = "--un-archivo" in sys.argv
# Recursos que una herramienta pide recién al abrirse (documentos de marcos aislados y sus datos).
RECURSOS = ["herramientas/isla-de-juegos/isla.html",
            "herramientas/explorapalabras/explorapalabras.html",
            "herramientas/explorapalabras/banco.json",
            "herramientas/explorapalabras/modulo.json",
            "herramientas/luci/luci.html",
            "herramientas/luci/banco.json",
            "herramientas/luci/modulo.json",
            "herramientas/cerditos/cerditos.html",
            "herramientas/cerditos/banco.json",
            "herramientas/cerditos/modulo.json",
            "herramientas/exploradores/exploradores.html",
            "herramientas/exploradores/banco.json",
            "herramientas/exploradores/modulo.json"]
MIME = {".webp": "image/webp", ".png": "image/png", ".ttf": "font/ttf", ".woff2": "font/woff2"}
TOKEN = re.compile(r"@@asset:([^@]+)@@")
read = lambda rel: (root / rel).read_text()
sha = lambda b: hashlib.sha256(b).hexdigest()

HEAD = """<title>Aprender Siendo Beta</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Aprender Siendo: versión beta de demostración con datos ficticios.">
<meta name="robots" content="noindex, nofollow">
"""
def page(head, body):
    return ('<!doctype html>\n<html lang="es-AR">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            + head + "</head>\n<body>\n" + body + "</body>\n</html>\n")

def catalogo(resolver):
    cat = json.loads(read(cfg["catalogo_animales"]))
    for g in cat:
        for a in g["animals"]:
            a["faces"] = [resolver(f) for f in a["faces"]]
    return json.dumps(cat, ensure_ascii=False, separators=(",", ":"))

if "--explorapalabras" in sys.argv:
    # El juego solo, en un archivo: identidad (Nunito y símbolo) incrustada, banco y parámetros adentro.
    datauri = lambda rel: "data:%s;base64,%s" % (MIME[pathlib.Path(rel).suffix], base64.b64encode((root / rel).read_bytes()).decode())
    js = lambda t: t.replace("<", "\\u003c")
    html = read("herramientas/explorapalabras/explorapalabras.html")
    html = html.replace("__BRAND_FONT__", TOKEN.sub(lambda m: datauri(m.group(1)), read("nucleo/estilos/identidad.css")), 1)
    html = (html.replace("__BANCO__", js(json.dumps(json.loads(read("herramientas/explorapalabras/banco.json")), ensure_ascii=False)), 1)
                .replace("__MODULO__", js(json.dumps(json.loads(read("herramientas/explorapalabras/modulo.json")), ensure_ascii=False)), 1)
                .replace("__INICIO__", "{}", 1))
    out = root / "dist-explorapalabras"; out.mkdir(exist_ok=True)
    (out / "Explorapalabras.html").write_text(html)
    print("ok explorapalabras", (out / "Explorapalabras.html").stat().st_size, "bytes")
    sys.exit()

if "--luci" in sys.argv:
    # La aventura sola, en un archivo: identidad, imagen de Luci, banco y ficha adentro.
    datauri = lambda rel: "data:%s;base64,%s" % (MIME[pathlib.Path(rel).suffix], base64.b64encode((root / rel).read_bytes()).decode())
    js = lambda t: t.replace("<", "\\u003c")
    html = read("herramientas/luci/luci.html")
    html = html.replace("__BRAND_FONT__", TOKEN.sub(lambda m: datauri(m.group(1)), read("nucleo/estilos/identidad.css")), 1)
    html = (html.replace("__BANCO__", js(json.dumps(json.loads(read("herramientas/luci/banco.json")), ensure_ascii=False)), 1)
                .replace("__MODULO__", js(json.dumps(json.loads(read("herramientas/luci/modulo.json")), ensure_ascii=False)), 1)
                .replace("__INICIO__", json.dumps({"luci": datauri("nucleo/imagenes/luci.webp")}), 1))
    out = root / "dist-luci"; out.mkdir(exist_ok=True)
    (out / "Aventura_de_Luci.html").write_text(html)
    print("ok luci", (out / "Aventura_de_Luci.html").stat().st_size, "bytes")
    sys.exit()

if "--cerditos" in sys.argv:
    # «Los tres cerditos» solo, en un archivo: identidad, banco y ficha adentro (RT-CER-001).
    datauri = lambda rel: "data:%s;base64,%s" % (MIME[pathlib.Path(rel).suffix], base64.b64encode((root / rel).read_bytes()).decode())
    js = lambda t: t.replace("<", "\\u003c")
    html = read("herramientas/cerditos/cerditos.html")
    html = html.replace("__BRAND_FONT__", TOKEN.sub(lambda m: datauri(m.group(1)), read("nucleo/estilos/identidad.css")), 1)
    html = (html.replace("__BANCO__", js(json.dumps(json.loads(read("herramientas/cerditos/banco.json")), ensure_ascii=False)), 1)
                .replace("__MODULO__", js(json.dumps(json.loads(read("herramientas/cerditos/modulo.json")), ensure_ascii=False)), 1)
                .replace("__INICIO__", "{}", 1))
    out = root / "dist-cerditos"; out.mkdir(exist_ok=True)
    (out / "Los_tres_cerditos.html").write_text(html)
    print("ok cerditos", (out / "Los_tres_cerditos.html").stat().st_size, "bytes")
    sys.exit()

if "--chef" in sys.argv:
    # «Chef en Acción» sola, en un archivo: identidad, banco y ficha adentro (RT-CHF-001).
    datauri = lambda rel: "data:%s;base64,%s" % (MIME[pathlib.Path(rel).suffix], base64.b64encode((root / rel).read_bytes()).decode())
    js = lambda t: t.replace("<", "\\u003c")
    html = read("herramientas/chef/chef.html")
    html = html.replace("__BRAND_FONT__", TOKEN.sub(lambda m: datauri(m.group(1)), read("nucleo/estilos/identidad.css")), 1)
    html = (html.replace("__BANCO__", js(json.dumps(json.loads(read("herramientas/chef/banco.json")), ensure_ascii=False)), 1)
                .replace("__MODULO__", js(json.dumps(json.loads(read("herramientas/chef/modulo.json")), ensure_ascii=False)), 1)
                .replace("__RECETAS__", js(json.dumps(json.loads(read("herramientas/chef/recetas.json")), ensure_ascii=False)), 1)
                .replace("__INICIO__", "{}", 1))
    out = root / "dist-chef"; out.mkdir(exist_ok=True)
    (out / "Chef_en_Accion.html").write_text(html)
    print("ok chef", (out / "Chef_en_Accion.html").stat().st_size, "bytes")
    sys.exit()

if "--memotest" in sys.argv:
    # «Memotest de las cinco categorías» solo, en un archivo: identidad, banco y ficha adentro (RT-MEM-001).
    datauri = lambda rel: "data:%s;base64,%s" % (MIME[pathlib.Path(rel).suffix], base64.b64encode((root / rel).read_bytes()).decode())
    js = lambda t: t.replace("<", "\\u003c")
    html = read("herramientas/memotest/memotest.html")
    html = html.replace("__BRAND_FONT__", TOKEN.sub(lambda m: datauri(m.group(1)), read("nucleo/estilos/identidad.css")), 1)
    html = (html.replace("__BANCO__", js(json.dumps(json.loads(read("herramientas/memotest/banco.json")), ensure_ascii=False)), 1)
                .replace("__MODULO__", js(json.dumps(json.loads(read("herramientas/memotest/modulo.json")), ensure_ascii=False)), 1)
                .replace("__INICIO__", "{}", 1))
    # --volumen: archivo de prueba aparte con las láminas en el estilo con volumen (PAU-MEM-001); sin la bandera, los bocetos
    volumen = "--volumen" in sys.argv
    html = html.replace('"__ESTILO_LAMINAS__"', '"volumen"' if volumen else '"boceto"', 1)
    nombre = "Memotest_cinco_categorias_volumen.html" if volumen else "Memotest_cinco_categorias.html"
    if volumen:
        mod = json.loads(read("herramientas/memotest/modulo.json"))
        html = html.replace(js(json.dumps(mod, ensure_ascii=False)), js(json.dumps({**mod, "version": mod["version"].replace("-prueba", "") + "-volumen-prueba",
                            "laminas_estilo": "PAU-MEM-001 v1.0: estilo con volumen, hecho en código por DEV-IA para mirar; no son las láminas finales"}, ensure_ascii=False)), 1)
    out = root / "dist-memotest"; out.mkdir(exist_ok=True)
    (out / nombre).write_text(html)
    print("ok memotest", nombre, (out / nombre).stat().st_size, "bytes")
    sys.exit()

def animales_memotest(dibs):
    """Las láminas de animales que ya están en el Memotest (APR-MEM-002), tomadas tal cual de su bloque «dibujos»: un solo dibujo
    por animal en el portal (FEC-018 REQ-CLI-ABC-00a). Si falta alguno, el armado se detiene."""
    mem = read("herramientas/memotest/memotest.html")
    bloque = re.search(r"\n  const A = \{\n(.*?)\n  \};\n", mem, re.S).group(1)
    entradas = dict(re.findall(r"^    (\w+): (`.*`),$", bloque, re.M))
    faltan = [d for d in dibs if d not in entradas]
    if faltan: sys.exit("faltan en el Memotest: " + ", ".join(faltan))
    return "\n".join(f"    {d}: {entradas[d]}," for d in dibs)

if "--abecedario" in sys.argv:
    # «Letras que encajan» (el encastre del abecedario) solo, en un archivo: identidad, tipografías, banco y ficha adentro (RT-ABC-001).
    datauri = lambda rel: "data:%s;base64,%s" % (MIME[pathlib.Path(rel).suffix], base64.b64encode((root / rel).read_bytes()).decode())
    js = lambda t: t.replace("<", "\\u003c")
    banco = json.loads(read("herramientas/abecedario/banco.json"))
    dibs = sorted({a["dib"] for l in banco["letras"] for a in l["animales"] if a["lamina"] == "memotest"})
    partes = {k: read(f"herramientas/abecedario/parte-{k}.js") for k in ("motor", "dibujos", "interfaz")}
    partes["dibujos"] = partes["dibujos"].replace("/*__ANIMALES_MEMOTEST__*/", animales_memotest(dibs), 1)
    html = read("herramientas/abecedario/abecedario.html")
    for k in ("motor", "dibujos", "interfaz"):
        if "</script" in partes[k].lower(): sys.exit("una parte trae </script>")
        html = html.replace(f"__{k.upper()}__", partes[k], 1)
    html = html.replace("__BRAND_FONT__", read("nucleo/estilos/identidad.css"), 1)
    html = TOKEN.sub(lambda m: datauri(m.group(1)), html)
    html = (html.replace("__BANCO__", js(json.dumps(banco, ensure_ascii=False)), 1)
                .replace("__MODULO__", js(json.dumps(json.loads(read("herramientas/abecedario/modulo.json")), ensure_ascii=False)), 1)
                .replace("__INICIO__", "{}", 1))
    out = root / "dist-abecedario"; out.mkdir(exist_ok=True)
    (out / "Letras_que_encajan.html").write_text(html)
    print("ok abecedario", (out / "Letras_que_encajan.html").stat().st_size, "bytes")
    sys.exit()

if "--cinco-islas" in sys.argv:
    # «Cinco islas» (FEC-019) sola, en un archivo: identidad, ficha y láminas adentro (RT-ISL-001).
    # Un solo dibujo por elemento en el portal (REQ-CLI-ISL-00a): las láminas NO se copian; se toman al armar el archivo del bloque
    # «dibujos» del Memotest (APR-MEM-002, estilo con volumen) y de la parte «dibujos» de «Letras que encajan».
    js = lambda t: t.replace("<", "\\u003c")
    mem = read("herramientas/memotest/memotest.html")
    d0 = re.search(r'<script id="dibujos">\n(.*?)\n</script>', mem, re.S).group(1)
    if d0.count('"__ESTILO_LAMINAS__"') != 1 or d0.count("const Dibujo = ") != 1: sys.exit("cambió el bloque de dibujos del Memotest")
    d0 = d0.replace('"__ESTILO_LAMINAS__"', '"volumen"', 1).replace("const Dibujo = ", "const Dibujo0 = ", 1)
    banco_abc = json.loads(read("herramientas/abecedario/banco.json"))
    dibs = sorted({a["dib"] for l in banco_abc["letras"] for a in l["animales"] if a["lamina"] == "memotest"})
    d1 = read("herramientas/abecedario/parte-dibujos.js").replace("/*__ANIMALES_MEMOTEST__*/", animales_memotest(dibs), 1)
    # Prefijo propio de los degradés para que no choquen con los del Memotest en la misma página.
    if d1.count('const u = "v" + (++nVol)') != 1 or d1.count("const Dibujo = ") != 1: sys.exit("cambió la parte de dibujos de Letras que encajan")
    d1 = d1.replace('const u = "v" + (++nVol)', 'const u = "w" + (++nVol)', 1).replace("const Dibujo = ", "const Dibujo1 = ", 1)
    html = read("herramientas/cinco-islas/cinco-islas.html")
    for k, v in (("__DIBUJOS_MEMOTEST__", d0), ("__DIBUJOS_LETRAS__", d1)):
        if "</script" in v.lower(): sys.exit("un bloque de dibujos trae </script>")
        html = html.replace(k, v, 1)
    html = html.replace("__BRAND_FONT__", read("nucleo/estilos/identidad.css"), 1)
    html = TOKEN.sub(lambda m: "data:%s;base64,%s" % (MIME[pathlib.Path(m.group(1)).suffix], base64.b64encode((root / m.group(1)).read_bytes()).decode()), html)
    html = html.replace("__MODULO__", js(json.dumps(json.loads(read("herramientas/cinco-islas/modulo.json")), ensure_ascii=False)), 1)
    out = root / "dist-cinco-islas"; out.mkdir(exist_ok=True)
    (out / "Cinco_islas.html").write_text(html)
    print("ok cinco-islas", (out / "Cinco_islas.html").stat().st_size, "bytes", sha(html.encode())[:16])
    sys.exit()

if "--exploradores" in sys.argv:
    # «Los cuatro exploradores» solo, en un archivo: identidad, banco y ficha adentro (RT-CEX-001).
    datauri = lambda rel: "data:%s;base64,%s" % (MIME[pathlib.Path(rel).suffix], base64.b64encode((root / rel).read_bytes()).decode())
    js = lambda t: t.replace("<", "\\u003c")
    html = read("herramientas/exploradores/exploradores.html")
    html = html.replace("__BRAND_FONT__", TOKEN.sub(lambda m: datauri(m.group(1)), read("nucleo/estilos/identidad.css")), 1)
    html = (html.replace("__BANCO__", js(json.dumps(json.loads(read("herramientas/exploradores/banco.json")), ensure_ascii=False)), 1)
                .replace("__MODULO__", js(json.dumps(json.loads(read("herramientas/exploradores/modulo.json")), ensure_ascii=False)), 1)
                .replace("__INICIO__", "{}", 1))
    out = root / "dist-exploradores"; out.mkdir(exist_ok=True)
    (out / "Los_cuatro_exploradores.html").write_text(html)
    print("ok exploradores", (out / "Los_cuatro_exploradores.html").stat().st_size, "bytes")
    sys.exit()

if UN_ARCHIVO:
    datauri = lambda rel: "data:%s;base64,%s" % (MIME[pathlib.Path(rel).suffix], base64.b64encode((root / rel).read_bytes()).decode())
    inline = lambda t: TOKEN.sub(lambda m: datauri(m.group(1)), t)
    styles = "".join('<style%s>%s</style>\n' % (f' id="{s["id"]}"' if s.get("id") else "", inline(read(s["archivo"]))) for s in cfg["estilos"])
    incrustados = {r: read(r) for r in RECURSOS}
    js = "\n".join(inline(read(f)) for f in cfg["scripts"])
    body = ('<div id="app" aria-live="off"></div>\n'
            '<script id="animal-catalog" type="application/json">' + catalogo(datauri) + "</script>\n"
            "<script>\n\"use strict\";\nwindow.RECURSOS_INCRUSTADOS = " + json.dumps(incrustados).replace("<", "\\u003c") + ";\n" + js + "\n</script>\n")
    out = root / "dist-un-archivo"; out.mkdir(exist_ok=True)
    (out / "index.html").write_text(page(HEAD + styles, body))
    (out / "artifact.html").write_text(HEAD + styles + body)
    print("ok un archivo", (out / "index.html").stat().st_size, "bytes")
    sys.exit()

# ---------------- versión modular ----------------
dist = root / "dist"
if dist.exists(): shutil.rmtree(dist)
dist.mkdir()
copiados = {}  # ruta publicada → sha256

def publicar(rel, data=None):
    data = (root / rel).read_bytes() if data is None else data
    (dist / rel).parent.mkdir(parents=True, exist_ok=True)
    (dist / rel).write_bytes(data)
    copiados[rel] = sha(data)
    return rel + "?v=" + copiados[rel][:10]

def asset(rel):
    if rel == "nucleo/fuentes/Nunito.ttf": rel = "nucleo/fuentes/Nunito.woff2"   # misma fuente, empaque comprimido
    return copiados.get(rel) and rel + "?v=" + copiados[rel][:10] or publicar(rel)

def relativo(desde, rel):  # ruta de un recurso vista desde un CSS
    up = len(pathlib.PurePosixPath(desde).parent.parts)
    return "../" * up + rel

head = HEAD
for s in cfg["estilos"]:
    css = read(s["archivo"]).replace('format("truetype")', 'format("woff2")')
    css = TOKEN.sub(lambda m: relativo(s["archivo"], asset(m.group(1))), css)
    ref = publicar(s["archivo"], css.encode())
    head += '<link rel="stylesheet"%s href="%s">\n' % (' id="brand-css"' if s.get("id") == "brand-font" else "", ref)
for r in RECURSOS: publicar(r)
scripts = ""
for f in cfg["scripts"]:
    ref = publicar(f, TOKEN.sub(lambda m: asset(m.group(1)), read(f)).encode())
    scripts += '<script defer src="%s"></script>\n' % ref
for extra in ["nucleo/fuentes/OFL.txt"]: publicar(extra)
body = ('<div id="app" aria-live="off"></div>\n'
        '<script id="animal-catalog" type="application/json">' + catalogo(asset) + "</script>\n" + scripts)
(dist / "index.html").write_text(page(head, body))
copiados["index.html"] = sha((dist / "index.html").read_bytes())

# Manifiesto: huella de cada archivo y de cada módulo (base de la aprobación por módulo).
def modulo_de(rel):
    p = rel.split("/")
    return "/".join(p[:2]) if p[0] in ("areas", "herramientas") else p[0] if p[0] in ("nucleo", "contenido") else "portal"
mods = {}
for rel in sorted(copiados): mods.setdefault(modulo_de(rel), {})[rel] = copiados[rel]
man = {"version": cfg["version"], "modulos": []}
for m, files in sorted(mods.items()):
    meta_p = root / m / "modulo.json"
    meta = json.loads(meta_p.read_text()) if meta_p.exists() else {"id": m}
    man["modulos"].append({**meta, "ruta": m, "huella": sha("".join(f"{k}:{v}\n" for k, v in files.items()).encode()), "archivos": files})
(dist / "manifiesto.json").write_text(json.dumps(man, ensure_ascii=False, indent=1) + "\n")
total = sum((dist / r).stat().st_size for r in copiados)
print("ok modular", len(copiados), "archivos,", total, "bytes; huella del manifiesto", sha((dist / "manifiesto.json").read_bytes())[:16])
