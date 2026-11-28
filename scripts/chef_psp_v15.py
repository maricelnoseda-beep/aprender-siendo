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
