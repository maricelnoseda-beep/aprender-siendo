#!/usr/bin/env python3
"""Simulación de daltonismo para los colores del memotest (FEC-017 §5.9, REQ-CLI-MEM-15).

Simula protanopía, deuteranopía y tritanopía (matrices de Machado, Oliveira y Fernandes, 2009, severidad 1.0) y calcula la
diferencia de color ΔE (CIE76, en espacio Lab) entre cada par de colores que puede quedar junto en un tablero de Fácil o Intermedio,
y la diferencia de luminosidad (L*). Es información para PSP-SR y la supervisora: el umbral de aceptación es una pregunta abierta
(RT-MEM-001, T6), no lo decide DEV-IA. Uso: python3 scripts/memotest_daltonismo.py
"""
import json, itertools, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
banco = json.loads((root / "app/herramientas/memotest/banco.json").read_text())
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
filas = []
for grado, pool in (("facil", ["facil"]), ("intermedio", ["intermedio", "facil"])):
    ids = [i for i, e in col.items() if e["grado"] in pool]
    for a, b in itertools.combinations(ids, 2):
        if frozenset((a, b)) in proh: continue
        va, vb = rgb(col[a]["color"]), rgb(col[b]["color"])
        peor = min((de(lab(sim(va, m)), lab(sim(vb, m))), n) for n, m in M.items())
        filas.append((peor[0], grado, col[a]["palabra"], col[b]["palabra"], peor[1], abs(lab(va)[0] - lab(vb)[0])))
filas.sort()
print("ΔE más bajos con simulación (pares que pueden quedar juntos en Fácil o Intermedio):")
for d, g, a, b, n, dl in filas[:12]: print(f"  {g:10s} {a:9s}–{b:9s} ΔE {d:5.1f} ({n}); diferencia de luminosidad {dl:4.1f}")
