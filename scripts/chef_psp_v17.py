"""«Chef en Acción» · banco v0.2.4 (RT-CHF-001-R v1.7).

PSP-SR validó los 585 ítems del banco v0.2.3. Este paso aplica las dos observaciones que no bloquean:
- O10: «Hoy cocinamos para la familia.» pasa a «Hoy cocinamos para varias personas.», en los ítems y en la tabla de situaciones.
  Regla del validador: ninguna situación da por sentada la familia de quien juega.
- O11: el campo `estado` de cada ítem dice solo la validación de PSP-SR. La aprobación de la supervisora es de una versión
  entera, identificada por su SHA-256, y no de cada ítem.
Se aplica al final, así que no cambia nada más del banco.
"""
VIEJA, NUEVA = "Hoy cocinamos para la familia.", "Hoy cocinamos para varias personas."
VALIDADO = "validado por PSP-SR"
ESTADO = "validado por PSP-SR (RT-CHF-001-R v1.7)"


def _todos(B):
    for gs in B["variantes"].values():
        for lst in gs.values():
            yield from lst


def aplicar(R, B, log):
    sit = R["situaciones"]
    assert NUEVA not in sit
    nueva = [(NUEVA if k == VIEJA else k, v) for k, v in sit.items()]; sit.clear(); sit.update(nueva)   # en el lugar: el generador guarda esta misma tabla
    o10 = []
    for it in _todos(B):
        for k in ("situacion", "consigna"):
            if it.get(k) == VIEJA: it[k] = NUEVA; o10.append(it["id"])
        it["estado_clinico"] = VALIDADO; it["estado"] = ESTADO
    o10 = sorted(set(o10))
    log.append(f"v1.7 O10 | «{NUEVA}» en {len(o10)} ítems: {', '.join(o10)}")
    R["estado"] = B["estado"] = ESTADO
    log.append("v1.7 O11 | el estado de los 585 ítems dice solo la validación de PSP-SR")
    return o10
