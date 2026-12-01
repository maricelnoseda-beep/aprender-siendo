"""«Chef en Acción» · banco v0.2.3 (RT-CHF-001-R v1.6, secciones 2 y 3).

- Sección 2: 4-zona-d1, 4-zona-d2, 7-espacio-d2 y 7-espacio-d4 mostraban textos viejos de la receta en `secuencia` y en `opciones`.
  Pasan al texto vigente de la receta. Regla del validador: todo texto de paso en `secuencia`, en una opción `pN` o en la opción
  correcta de «¿Falta algo?» coincide con un texto vigente de la receta. Los distractores son las opciones con otro id.
- Sección 3 (T26): en el gran reto, el Rincón 7 cocina los mismos pasos que se ordenaron en el Rincón 4.
  Regla del validador: los pasos del Rincón 4 y los del Rincón 7 son los mismos.
- Estado: los 12 de «Rinde más porciones», validados; los 9 que cambian acá, a verificar por PSP-SR.
"""
import json

VALIDADO = "validado por PSP-SR"
ESTADO_V16 = "validado por PSP-SR (RT-CHF-001-R v1.6), pendiente de aprobación de la supervisora"
CORR_V16 = "corregido con el texto indicado en RT-CHF-001-R v1.6, a verificar por PSP-SR"
VIEJOS = {"pizza": {"Mezclar harina y levadura": 0}, "panqueques": {"Cocinar en la sartén": 2}}


def _todos(B):
    for gs in B["variantes"].values():
        for lst in gs.values():
            yield from lst


def aplicar(R, B, V15, log):
    REC = {r["id"]: r for r in R["recetas"]}
    cambian = set()
    # Sección 2: textos viejos de la receta
    for it in _todos(B):
        vj = VIEJOS.get(it.get("receta"))
        if not vj: continue
        tx = [p["texto"] for p in REC[it["receta"]]["pasos"]]
        for k, s in enumerate(it.get("secuencia") or []):
            if s in vj: it["secuencia"][k] = tx[vj[s]]; cambian.add(it["id"]); log.append(f"v1.6 | {it['id']} | secuencia «{s}» -> «{tx[vj[s]]}»")
        for o in it.get("opciones") or []:
            if o.get("txt") in vj: log.append(f"v1.6 | {it['id']} | opción «{o['txt']}» -> «{tx[vj[o['txt']]]}»"); o["txt"] = tx[vj[o["txt"]]]; cambian.add(it["id"])
    # Sección 3: el Rincón 7 cocina los pasos que se ordenaron en el Rincón 4
    for it in _todos(B):
        if it.get("formato") != "aventura": continue
        r4 = next((e for e in it["etapas"] if e.get("rincon") == 4 and e.get("formato") == "ordenar"), None)
        r7 = next((e for e in it["etapas"] if e.get("rincon") == 7), None)
        if not (r4 and r7): continue
        hechos = [p["texto"] for p in r7["pasos"]]
        rec = REC[it["receta"]]
        for p in r4["pasos"]:
            if p["txt"] not in hechos:
                paso = next(x for x in rec["pasos"] if x["texto"] == p["txt"])
                r7["pasos"].append(json.loads(json.dumps(paso))); cambian.add(it["id"])
                log.append(f"v1.6 | {it['id']} | el Rincón 7 suma «{p['txt']}»")
    # Estado clínico
    n = {"validados": 0, "a_verificar": 0}
    for it in _todos(B):
        if it["id"] in cambian: it["estado_clinico"] = CORR_V16; it["estado"] = CORR_V16; n["a_verificar"] += 1
        elif it["id"] in V15: it["estado_clinico"] = VALIDADO; it["estado"] = ESTADO_V16; n["validados"] += 1
    R["estado"] = B["estado"] = f"validado por PSP-SR (RT-CHF-001-R v1.6), salvo {n['a_verificar']} ítems corregidos con su texto, a verificar; pendiente de la supervisora"
    log.append(f"v1.6 | estado: {n['validados']} validados en v1.6, {n['a_verificar']} a verificar por PSP-SR")
    return sorted(cambian)
