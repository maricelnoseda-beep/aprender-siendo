#!/usr/bin/env python3
"""Genera app/herramientas/memotest/banco.json desde la FEC-017 v0.2 de PSP-SR (2026-12-01).

Fuente única del banco del Memotest de cinco categorías. DEV-IA no agrega palabras (FEC-017 §5.4): solo pasa a datos
las listas de 5.5 a 5.9 y los textos de 2, 4, 5.11 a 5.13 y 7.1, tal cual. Lo que DEV-IA tuvo que completar para que el
juego funcione queda marcado con "origen": "DEV-IA, a validar por PSP-SR" (formas alternas de profesiones, tonos de color).
Lo que la FEC nombra «si se suma» o que choca con otra regla de la FEC queda fuera y se pregunta en RT-MEM-001.
Uso: python3 scripts/memotest_generar.py   (CI verifica que el banco versionado coincida con lo que genera este script)
"""
import json, pathlib

FEC = "FEC-017 v0.2"
root = pathlib.Path(__file__).resolve().parent.parent
out = root / "app/herramientas/memotest/banco.json"

# ---------- 5.5 Profesiones: (forma que muestra la FEC, forma alterna, grado). None = no cambia (epicena). ----------
PROF = {
 "facil": [("chef", None), ("médica", "médico"), ("bombera", "bombero"), ("maestro", "maestra"), ("policía", None),
           ("dentista", None), ("cartero", "cartera"), ("pintora", "pintor"), ("granjero", "granjera"), ("piloto", None)],
 "intermedio": [("veterinaria", "veterinario"), ("panadero", "panadera"), ("carpintera", "carpintero"), ("enfermero", "enfermera"),
           ("peluquero", "peluquera"), ("jardinera", "jardinero"), ("mecánica", "mecánico"), ("cocinero", "cocinera"),
           ("plomera", "plomero"), ("cantante", None)],
 "dificil": [("astronauta", None), ("electricista", None), ("arquitecta", "arquitecto"), ("fotógrafo", "fotógrafa"),
           ("periodista", None), ("programadora", "programador"), ("bibliotecario", "bibliotecaria"), ("albañila", "albañil"),
           ("científica", "científico"), ("fonoaudiólogo", "fonoaudióloga")],
}
FEMENINAS_FEC = {"médica", "bombera", "pintora", "veterinaria", "carpintera", "jardinera", "mecánica", "plomera", "arquitecta",
                 "programadora", "albañila", "científica"}
# 5.5 regla 2: profesiones contraestereotipadas que nombra la FEC (forma exacta). «maestro jardinero» → «maestro».
CONTRA = {"bombera", "mecánica", "enfermero", "maestro", "plomera", "peluquero"}
# Forma alterna con otro significado frecuente (5.4: sin doble sentido). Se excluye hasta que PSP-SR decida (RT-MEM-001, T4).
DOBLE_SENTIDO = {"cartera": "también es un bolso"}
FEC_UNIFORME_PROF = {"chef": "gorro", "médica": "guardapolvo", "bombera": "casco", "maestro": "pizarron", "policía": "gorra",
  "dentista": "guardapolvo", "cartero": "bolso", "pintora": "pincel", "granjero": "sombrero", "piloto": "gorra-piloto"}

COMIDAS = {
 "facil": ["pan", "sopa", "torta", "flan", "queso", "huevo", "papa", "pera", "uva", "leche"],
 "intermedio": ["banana", "tomate", "pizza", "fideos", "arroz", "manzana", "choclo", "zapallo", "galletita", "naranja"],
 "dificil": ["empanada", "milanesa", "medialuna", "alfajor", "locro", "ñoquis", "frutilla", "mandarina", "tarta", "humita"],
}
DEPORTES = {
 "facil": ["fútbol", "tenis", "básquet", "vóley", "golf", "remo", "surf", "judo", "esquí", "patín"],
 "intermedio": ["natación", "ciclismo", "hockey", "rugby", "karate", "pádel", "handball", "gimnasia", "danza", "escalada"],
 "dificil": ["atletismo", "equitación", "ajedrez", "básquet en silla de ruedas", "goalball", "canotaje", "paracanotaje",
             "softbol", "triatlón", "bádminton"],
}
# 5.7 excluye «deportes con animales» (y REQ-CLI-MEM-19), pero la tabla de Difícil propone «equitación». Rige lo más restrictivo.
EXCLUIDOS = {"equitación": "Choca con 5.7 y REQ-CLI-MEM-19 (deportes con animales). Fuera hasta que PSP-SR decida (RT-MEM-001, T3)."}
ADAPTADOS = {"básquet en silla de ruedas", "goalball", "paracanotaje"}
ANIMALES = {
 "facil": ["gato", "perro", "vaca", "pato", "oso", "pez", "loro", "rana", "foca", "mono"],
 "intermedio": ["caballo", "conejo", "gallina", "oveja", "chancho", "tortuga", "león", "jirafa", "elefante", "caracol"],
 "dificil": ["yaguareté", "carpincho", "ñandú", "cóndor", "guanaco", "pingüino", "hornero", "tigre", "llama", "tucán"],
}
# 5.9 Colores. El tono (hex) lo propone DEV-IA para el prototipo; lo validan PSP-SR y la supervisora.
COLORES = {
 "facil": [("rojo", "#D62828"), ("azul", "#1F4FB4"), ("amarillo", "#FFD60A"), ("negro", "#1B1B1B"), ("blanco", "#FFFFFF"), ("rosa", "#F7A1C4")],
 "intermedio": [("verde", "#2E9E44"), ("naranja", "#F77F00"), ("violeta", "#7B3FA0"), ("marrón", "#7A4A24"), ("gris", "#8C8C8C"), ("celeste", "#7CC6F2")],
 "dificil": [("celeste", None), ("azul", None), ("lila", "#C3A6E0"), ("violeta", None), ("bordó", "#7D1128"), ("rojo", None),
             ("turquesa", "#1FB5A8"), ("verde", None), ("beige", "#E8D8B8"), ("blanco", None), ("fucsia", "#E0218A"), ("rosa", None),
             ("dorado", "#C9A227"), ("amarillo", None), ("plateado", "#BFC5CC"), ("gris", None)],
}
PARECIDOS = {
 "profesiones": [["médica", "enfermero", "dentista"], ["carpintera", "albañila"]],
 "comidas": [["tarta", "torta"], ["mandarina", "naranja"], ["empanada", "medialuna"]],
 "deportes": [["tenis", "pádel", "bádminton"], ["hockey", "golf"], ["rugby", "fútbol"]],
 "animales": [["yaguareté", "tigre"], ["guanaco", "llama"]],
 "colores": [["celeste", "azul"], ["lila", "violeta"], ["bordó", "rojo"], ["turquesa", "verde"], ["beige", "blanco"], ["fucsia", "rosa"],
             ["dorado", "amarillo"], ["plateado", "gris"]],
}
PARECIDOS_FUERA = ["cartero–repartidora: «repartidora» no está en el banco", "ñandú–avestruz: «avestruz» solo «si se suma»",
                   "cóndor–águila: «águila» no está en el banco"]
VECINOS = {"comidas": [["torta", "tarta"], ["pan", "flan"], ["papa", "pera"]], "animales": [["gato", "pato"]]}
VECINOS_FUERA = ["pasa–pasta, pavo–pato y lobo–loro: solo «si se suman» al banco"]

def ident(p):
    return (p.replace("á", "a").replace("é", "e").replace("í", "i").replace("ó", "o").replace("ú", "u").replace("ü", "u").replace("ñ", "n")
             .replace(" ", "-"))

elementos = []
for g, lista in PROF.items():
    for mostrada, alterna in lista:
        if alterna is None:
            e = {"id": "profesiones." + ident(mostrada), "dib": ident(mostrada), "cat": "profesiones", "grado": g, "palabra": mostrada, "genero": "epiceno"}
        else:
            fem, masc = (mostrada, alterna) if mostrada in FEMENINAS_FEC else (alterna, mostrada)
            e = {"id": "profesiones." + ident(mostrada), "dib": ident(mostrada), "cat": "profesiones", "grado": g, "palabra": mostrada, "genero": "variable",
                 "formas": {"f": fem, "m": masc}, "forma_fec": mostrada,
                 "origen_forma_alterna": "DEV-IA, a validar por PSP-SR"}
            contra = [x for x in (fem, masc) if x in CONTRA]
            if contra: e["contraestereotipo"] = contra
            if alterna in DOBLE_SENTIDO: e["forma_excluida"] = {alterna: DOBLE_SENTIDO[alterna]}
        elementos.append(e)
for cat, tabla in (("comidas", COMIDAS), ("deportes", DEPORTES), ("animales", ANIMALES)):
    for g, lista in tabla.items():
        for p in lista:
            e = {"id": cat + "." + ident(p), "dib": ident(p), "cat": cat, "grado": g, "palabra": p}
            if p in EXCLUIDOS: e["excluido"] = EXCLUIDOS[p]
            if p in ADAPTADOS: e["adaptado"] = True
            elementos.append(e)
vistos = {}
for g, lista in COLORES.items():
    for p, hexa in lista:
        if hexa is None:   # en Difícil la FEC repite colores de otros grados para armar los pares parecidos
            continue
        vistos[p] = True
        elementos.append({"id": "colores." + ident(p), "dib": ident(p), "cat": "colores", "grado": g, "palabra": p, "color": hexa, "origen_color": "DEV-IA, a validar por PSP-SR"})

ids = {(e["cat"], e["palabra"]): e["id"] for e in elementos}
banco = {
 "_nota": "Generado por scripts/memotest_generar.py desde la " + FEC + ". CONTENIDO DE PRUEBA NO VALIDADO: listas propuestas por PSP-SR para validar con la supervisora (5.4). No editar a mano.",
 "fec": FEC, "version": "0.1.0-prueba", "fecha": "2026-12-01",
 "categorias": [
   {"id": "profesiones", "nombre": "Profesiones"}, {"id": "comidas", "nombre": "Comidas"}, {"id": "deportes", "nombre": "Deportes"},
   {"id": "animales", "nombre": "Animales"}, {"id": "colores", "nombre": "Colores"}],
 "elementos": elementos,
 "parecidos": {c: [[ids[(c, p)] for p in grupo] for grupo in gs] for c, gs in PARECIDOS.items()},
 "vecinos_ortograficos": {c: [[ids[(c, p)] for p in par] for par in ps] for c, ps in VECINOS.items()},
 "fuera_del_banco": {"parecidos": PARECIDOS_FUERA, "vecinos": VECINOS_FUERA, "excluidos": EXCLUIDOS, "formas": DOBLE_SENTIDO},
 "colores_prohibidos_juntos": [["colores.rojo", "colores.verde"], ["colores.verde", "colores.marron"], ["colores.azul", "colores.violeta"], ["colores.rojo", "colores.marron"]],
 "_colores_prohibidos_nota": "Los tres primeros son de la FEC-017 §5.9. rojo–marrón lo agrega DEV-IA de forma provisoria (rige lo más restrictivo): con protanopía simulada quedan casi iguales (ΔE 3,8; scripts/memotest_daltonismo.py). Lo confirma o lo quita PSP-SR (RT-MEM-001, T6).",
 "textos": {
  "_fuente": "FEC-017 v0.2 §2, §4, §5.1, §5.3, §5.11, §5.13 y §7.1 (textos de PSP-SR, tal cual). Los rótulos de botones que la FEC no trae se toman de los ya validados en FEC-015 (RT-CEX-001-R v1.0) y se marcan en RT-MEM-001.",
  "para_que_sirve": "Es un memotest. Hay cinco: profesiones, comidas, deportes, animales y colores. Se dan vuelta dos cartas y se busca la pareja. Las parejas pueden ser dos dibujos iguales, un dibujo y su palabra, o dos palabras iguales. Sirve para practicar palabras de cada grupo y para leerlas.",
  "texto_profesional": "Memotest por categorías semánticas con tres modos de pareja (imagen-imagen, imagen-palabra, palabra-palabra) y tres grados que varían la semejanza entre estímulos, la abstracción, la estructura de las palabras y los apoyos. Practica vocabulario categorial, asociación imagen-palabra y reconocimiento de palabras escritas. No evalúa ni entrena la memoria con transferencia a otras tareas. Nivel C.",
  "texto_7_1": "Este memotest no es una evaluación de la memoria ni del vocabulario y no tiene baremos. El registro describe cómo se resolvieron estos tableros y con qué apoyos; no describe a la persona. Reconocer palabras en este juego no reemplaza la enseñanza explícita de la lectura. Si observa dificultades persistentes, considere una evaluación con instrumentos estandarizados y, según el caso, la interconsulta con fonoaudiología u oftalmología.",
  "ajustes_lectura": "Elegí cómo te resulta más cómodo leer",
  "estrategia": "Doy vuelta una. Doy vuelta otra. Si no son pareja, me fijo dónde estaban.",
  "modos": {"ii": "Dibujo y dibujo", "ip": "Dibujo y palabra", "pp": "Palabra y palabra"},
  "consigna": "Buscá las parejas.",
  "consigna_mirar": "Mirá las cartas. Cuando estés listo, tocá «Ya miré».",
  "consigna_mirar_neutra": "Cuando quieras, tocá «Ya miré».",
  "ya_mire": "Ya miré", "seguir": "Seguir", "mirar_todas": "Mirar todas",
  "pareja": {"ii": "Te acordaste de dónde estaba.", "pp": "Miraste todas las letras.", "ip": "Encontraste el dibujo de esa palabra."},
  "no_pareja": "Esas no van juntas. Fijate dónde quedaron.",
  "pista1": "¿Te acordás dónde viste la otra?", "pista1_pp_dificil": "Mirá bien todas las letras.",
  "demostracion": "Estaba acá, la vi antes",
  "cierre": "¡Encontraste todas las parejas! Todas son {categoria}.",
  "idea": {
   "profesiones": "Piensen en personas que trabajan cerca de casa. ¿Qué hacen? ¿Qué usan para trabajar?",
   "comidas": "En la próxima comida, nombren todo lo que hay en la mesa.",
   "deportes": "Uno muestra un deporte con el cuerpo, despacio y sin pelota. El otro adivina cuál es.",
   "animales": "Uno imita cómo se mueve un animal. El otro adivina cuál es.",
   "colores": "Busquen en la casa tres cosas del mismo color.",
   "todas": "Armen un memotest de verdad con pares de medias: den vuelta las medias y busquen las parejas."},
  "rotulos_fec015": {"_fuente": "Rótulos validados por PSP-SR en FEC-015 (RT-CEX-001-R v1.0); a confirmar para esta aventura (RT-MEM-001, T9).",
   "rotulo": "Contenido de prueba", "letra_grupo": "Forma de la letra", "letra_mayuscula": "Letra mayúscula imprenta", "letra_minuscula": "Letra minúscula imprenta",
   "escuchar": "Escuchar", "volver": "Volver", "empezar": "Empezar", "ayuda": "Pedir una pista", "ofrecer_ayuda": "¿Querés una pista?",
   "otra_vez": "Jugar otra vez", "idea_titulo": "Para jugar fuera de la pantalla",
   "idea_nota": "Opcional. Sin registro, sin fotos y sin evaluar a nadie. Con cosas que ya hay en casa.",
   "cierre_piso": "Probaste de muchas formas. Otro día seguimos."},
  "rotulos_pendientes": {"_fuente": "Rótulos que la FEC-017 no trae y que el prototipo necesita. Provisorios de DEV-IA: PSP-SR los reemplaza o valida (RT-MEM-001, T9).",
   "album": "Mi álbum", "elegir_memotest": "Elegí un memotest.", "elegir_modo": "¿Cómo querés jugar?", "carta": "Carta", "carta_tapada": "Carta tapada", "figurita_nueva": "Una figurita nueva para tu álbum.", "persona_adulta": "Persona adulta"}
 }
}
out.write_text(json.dumps(banco, ensure_ascii=False, indent=1) + "\n")
# REQ-CLI-MEM-00e: registro por lámina. Hoy todas son bocetos de relleno dibujados en código; las finales se registran igual.
laminas = {"_nota": "Registro por lámina (FEC-017 REQ-CLI-MEM-00e). Bocetos de relleno para el entorno de prueba. La imagen de referencia de la supervisora no se recibió ni se usó.",
           "laminas": [{"elemento": e["id"], "autoria": "DEV-IA, boceto vectorial escrito en código (app/herramientas/memotest/memotest.html, bloque «dibujos»)",
                        "fecha": "2026-12-01", "herramienta_ia_generativa": "ninguna", "cesion_de_derechos": "código propio del portal",
                        "variantes": "género, 5 tonos de piel, discapacidad" if e["cat"] in ("profesiones", "deportes") else "única",
                        "revision_de_parecido": "pendiente (persona distinta de quien la produjo)"} for e in elementos if not e.get("excluido")]}
(out.parent / "laminas.json").write_text(json.dumps(laminas, ensure_ascii=False, indent=1) + "\n")
print("ok banco", len(elementos), "elementos ->", out.relative_to(root))
