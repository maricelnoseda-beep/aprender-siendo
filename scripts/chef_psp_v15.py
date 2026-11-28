"""«Chef en Acción» · RT-CHF-001-R v1.5, sección 4 (puntos 3 y 4).

Los puntos 1 y 2 van en otros lugares:
- 1. La tabla 2.1 de pasos intercambiables está en `chef_o1.PARCIAL`.
- 2. El texto «Poner el queso y el tomate sobre el pan» está en la receta del sándwich (`chef_generar.py`).
  Los ítems que muestran ese paso lo toman de la receta.

Acá:
- 3. 1-espacio-i5: «Hoy hay juntada. Son 6 y no hay horno. ¿Qué preparás?» (validado por PSP-SR en v1.5).
- 4. Los 19 ítems que la RT-CHF-001-R v1.3 validó dejan de figurar «a revisar».

Si ya está aplicado (banco v0.2.x), no hace nada.
"""
import chef_psp_v12

VALIDADO = "validado por PSP-SR"
ESTADO_19 = "validado por PSP-SR (RT-CHF-001-R v1.3), pendiente de supervisora"
I5_VIEJA, I5_NUEVA = "Hay juntada en tu casa.", "Hoy hay juntada."


def _todos(B):
    for gs in B["variantes"].values():
        for lst in gs.values():
            yield from lst


def aplicar(R, B, log):
    n = 0
    for it in _todos(B):
        if it["id"] == "1-espacio-i5" and it["consigna"].startswith(I5_VIEJA):
            it["consigna"] = it["consigna"].replace(I5_VIEJA, I5_NUEVA, 1); log.append(f"v1.5 | 1-espacio-i5 | «{it['consigna']}»")
        if it["id"] in chef_psp_v12.A_CORREGIR and it.get("estado_clinico") == chef_psp_v12.CORREGIDO:
            it["estado_clinico"] = VALIDADO; it["estado"] = ESTADO_19; n += 1
    if n:
        R["estado"] = B["estado"] = "validado por PSP-SR (RT-CHF-001-R v1.3 y v1.5); pendiente de la supervisora"
        log.append(f"v1.5 | estado: {n} ítems validados en RT-CHF-001-R v1.3 dejan de figurar «a revisar»")
    return n


# ---------- Banco v0.2.2 (RT-CHF-001-R v1.5, secciones 2.3, 3 y 6) ----------
ANTES_DE_OK = "validado por PSP-SR (RT-CHF-001-R v1.5)"
ESTADO_V15 = "validado por PSP-SR (RT-CHF-001-R v1.5), pendiente de aprobación de la supervisora"
CORR_V15 = "corregido según RT-CHF-001-R v1.5 (T26 o «Rinde más porciones»), a revisar por PSP-SR"


def banco_v022(R, B, V14, o1, log):
    """Después de O1 y de las correcciones de la v1.4. Devuelve los ids que cambian de contenido."""
    REC = {r["id"]: r for r in R["recetas"]}
    for r in R["recetas"]: r["antes_de_estado"] = ANTES_DE_OK   # 2.3: las 16 recetas, validadas en v1.4 (tabla O1) y v1.5 (tabla 2.1)
    cambian = set()
    # T26: una etapa de ordenar en la que todo orden vale no mide nada; se suma el paso que tiene que ir después de todos
    def t26(e, it):
        if e.get("formato") != "ordenar" or e.get("orden_parcial") != []: return
        rec = REC[e.get("receta") or it["receta"]]; tx = [p["texto"] for p in rec["pasos"]]
        k = [tx.index(p["txt"]) for p in e["pasos"]]
        cierre = o1._cierre(len(tx), o1.PARCIAL.get(rec["id"], [(i, i + 1) for i in range(len(tx) - 1)]))
        j = next(j for j in range(len(tx)) if j not in k and all((a, j) in cierre for a in k))
        p = rec["pasos"][j]
        e["pasos"].append({"id": f"p{j}", "txt": p["texto"], "accion": p["accion"], "utensilio": p["utensilio"], "adulto": p["actor"] == "adulto"})
        cambian.add(it["id"]); log.append(f"v1.5 T26 | {it['id']} | el Rincón 4 suma «{p['texto']}» al final")
    for gs in B["variantes"].values():
        for lst in gs.values():
            for it in lst:
                for e in [it] + it.get("etapas", []): t26(e, it)
    o1.aplicar(R, B, [])   # vuelve a calcular el orden parcial con el paso nuevo
    # «Rinde más porciones» en 1-espacio Difícil
    for it in B["variantes"]["1-espacio"]["dificil"]:
        it["razones"] = [dict(r) for r in it.get("razones", [])]   # la lista de razones estaba compartida entre ítems
        for r in it["razones"]:
            if r["id"] == "alcanza": r["txt"] = "Rinde más porciones"; cambian.add(it["id"])
    log.append(f"v1.5 | «Rinde más porciones» en {sum(1 for it in B['variantes']['1-espacio']['dificil'] if it['id'] in cambian)} ítems de 1-espacio Difícil")
    # Estado clínico: los 23 de la v1.4 quedan validados (v1.5, sección 3); los que cambian ahora, a revisar
    n = {"validados": 0, "a_revisar": 0}
    for gs in B["variantes"].values():
        for lst in gs.values():
            for it in lst:
                if it["id"] in cambian: it["estado_clinico"] = CORR_V15; it["estado"] = CORR_V15; n["a_revisar"] += 1
                elif it["id"] in V14["ids"]: it["estado_clinico"] = VALIDADO; it["estado"] = ESTADO_V15; n["validados"] += 1
    R["estado"] = B["estado"] = f"validado por PSP-SR (RT-CHF-001-R v1.5), salvo {n['a_revisar']} ítems corregidos a revisar; pendiente de la supervisora"
    log.append(f"v1.5 | estado: {n['validados']} de la v1.4 validados, {n['a_revisar']} a revisar")
    return sorted(cambian)
