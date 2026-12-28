#!/usr/bin/env python3
"""Escribe app/herramientas/abecedario/banco.json desde la FEC-018 v0.2 §5.5 (PSP-SR). Uso: python3 scripts/abecedario_banco.py"""
import json
# Banco de FEC-018 v0.2 §5.5 (PSP-SR). letra, id, minúscula, animales (principal primero), dígrafo
A = lambda nombre, dib, conoc, fon, origen="nueva", nota=None, desde=None, otros=None: {k: v for k, v in dict(nombre=nombre, dib=dib, conoc=conoc, fonema=fon, lamina=origen, nota=nota, desde_ruta=desde, otros_nombres=otros).items() if v is not None}
M = "memotest"
letras = [
 ("A", [A("abeja","abeja","A","a",nota="Abeja sin flor"), A("águila","aguila","B","a",M,"Tilde inicial: solo desde 6–8","6-8")]),
 ("B", [A("ballena","ballena","A","b")]),
 ("C", [A("caballo","caballo","A","k",M,"C como en casa"), A("conejo","conejo","A","k",M)]),
 ("CH",[A("chancho","chancho","A","ch",M,"Dígrafo: nunca la C sola")]),
 ("D", [A("delfín","delfin","A","d")]),
 ("E", [A("elefante","elefante","A","e",M)]),
 ("F", [A("foca","foca","A","f",M)]),
 ("G", [A("gato","gato","A","g",M,"G como en gato"), A("gallina","gallina","A","g",M)]),
 ("H", [A("hipopótamo","hipopotamo","A","i",nota="La H no suena")]),   # hornero fuera hasta tener lámina sin nido (RT-ABC-001-R O6)
 ("I", [A("iguana","iguana","B","i",nota="Confirmado D2",otros=["lagartija","lagarto"])]),
 ("J", [A("jirafa","jirafa","A","j",M)]),
 ("K", [A("koala","koala","A","k")]),
 ("L", [A("león","leon","A","l",M), A("loro","loro","A","l",M), A("lobo","lobo","A","l",M)]),
 ("LL",[A("llama","llama","A","sh",M,"Dígrafo: nunca la L sola; suena como la Y")]),
 ("M", [A("mono","mono","A","m",M)]),
 ("N", [A("nutria","nutria","C","n",nota="Confirmado D2",otros=["castor"])]),
 ("Ñ", [A("ñandú","nandu","A","ñ",M,otros=["avestruz"])]),
 ("O", [A("oso","oso","A","o",M), A("oveja","oveja","A","o",M)]),
 ("P", [A("pato","pato","A","p",M), A("perro","perro","A","p",M), A("pingüino","pinguino","A","p",M)]),
 ("Q", [A("quirquincho","quirquincho","C","k",nota="Confirmado D2; el sonido es /k/",otros=["mulita","peludo"])]),
 ("R", [A("ratón","raton","A","r",nota="Ratón sin queso"), A("rana","rana","A","r",M)]),
 ("S", [A("sapo","sapo","A","s",otros=["rana"])]),
 ("T", [A("tortuga","tortuga","A","t",M), A("tigre","tigre","A","t",M), A("tucán","tucan","B","t",M)]),
 ("U", [A("urraca","urraca","C","u",nota="Confirmado D2; urraca común de la Argentina (RT-ABC-001-R, respuesta 3)",otros=["pájaro"])]),
 ("V", [A("vaca","vaca","A","b",M)]),
 ("W", []), ("X", []),
 ("Y", [A("yacaré","yacare","B","sh",nota="Boca cerrada",otros=["cocodrilo"]), A("yaguareté","yaguarete","B","sh",M)]),
 ("Z", [A("zorro","zorro","A","s")]),
]
# Sonido de la pieza de letra (P5 propuesta: el sonido; el nombre, opción del adulto). PROVISORIO: voz sintética del dispositivo.
# Las continuas se alargan; en las oclusivas la voz sintética no puede decir el fonema solo y se usa la sílaba más corta del animal.
sonido = {"A":"aaa","B":"ba","C":"ca","CH":"cha","D":"da","E":"eee","F":"fff","G":"ga","H":"","I":"iii","J":"jjj","K":"ko","L":"lll","LL":"shh",
 "M":"mmm","N":"nnn","Ñ":"ña","O":"ooo","P":"pa","Q":"ki","R":"rrr","S":"sss","T":"ta","U":"uuu","V":"ba","Y":"shh","Z":"sss"}
nombre = {"A":"a","B":"be","C":"ce","CH":"che","D":"de","E":"e","F":"efe","G":"ge","H":"hache","I":"i","J":"jota","K":"ka","L":"ele","LL":"doble ele",
 "M":"eme","N":"ene","Ñ":"eñe","O":"o","P":"pe","Q":"cu","R":"erre","S":"ese","T":"te","U":"u","V":"ve","W":"doble ve","X":"equis","Y":"ye","Z":"zeta"}
oclusivas = {"B","C","D","G","K","P","Q","T","V","Ñ","CH"}
out = {
 "_nota": "Banco de FEC-018 v0.4 §5.5 (contenido clínico de PSP-SR; prueba, no validado). Lo escribe scripts/abecedario_banco.py: no editar a mano. «lamina: memotest» = el mismo dibujo del Memotest aprobado en APR-MEM-002 (un solo dibujo por animal); «nueva» = lámina nueva de DEV-IA con la pauta PAU-MEM-001, a revisar.",
 "fec": "FEC-018 v0.4", "version": "0.1.2", "fecha": "2026-12-28",
 "letras": [dict(letra=l, id=l.lower(), digrafo=len(l)==2, sin_pieza=not an, animales=an,
                 sonido_tts=sonido.get(l, ""), sonido_provisorio=(l in oclusivas), nombre_letra=nombre[l]) for l, an in letras],
 "regla_sonido": "En «Escuchar el sonido» nunca van juntos dos animales con el mismo fonema inicial (campo «fonema», rioplatense: seseo y yeísmo; la H toma el de la vocal que sigue). Cubre B–V, C–K–Q, S–Z, Y–LL, H–vocal (REQ-CLI-ABC-07).",
 "parecidos_forma": {
   "_nota": "Solo juntas en Difícil (REQ-CLI-ABC-16). FEC-018 v0.4 §5.2 (cursiva minúscula con u–v, RT-ABC-001-R O7, y g–y, RT-ABC-001-R v1.1 O10). C–CH y L–LL: §5.5, solo en «Mirar la letra» Difícil.",
   "mayuscula": [["E","F"],["O","Q"],["M","N"],["P","R"]],
   "minuscula": [["b","d"],["p","q"],["m","n"],["n","u"],["a","o"]],
   "cursiva": [["b","d"],["p","q"],["m","n"],["n","u"],["u","v"],["a","o"],["e","l"],["g","y"]],
   "cursiva_mayuscula": [["M","N"],["U","V"],["P","R"],["O","Q"],["I","J"],["T","F"],["G","J"]],
   "_cursiva_mayuscula": "FEC-018 v0.4 §5.2 (D6; lista de DEV-IA confirmada por PSP-SR en RT-ABC-001-R v1.1, con G–J de O10).",
   "digrafos": [["C","CH"],["L","LL"]]
 },
 "parecidos_lamina": {"_nota": "Láminas que se parecen en grises o en forma, o que se pueden confundir por el nombre: nunca en el mismo tablero (pauta §0; FEC-018 v0.3 §5.5 regla e; RT-ABC-001-R O4).",
   "pares": [["tigre","yaguarete"],["sapo","rana"],["lobo","zorro"],["iguana","yacare"]]},
 "excluidas": {"_nota": "FEC-018 §5.4 y caso 13: palabras fuera del banco.", "palabras": ["burro","rata","cerdo","bicho","kiwi","cebra","ciervo","unicornio","dinosaurio","araña","víbora","tiburón","murciélago"]},
 "textos": {
   "_fuente": "FEC-018 v0.4 §2, §4, §5.5, §5.8, §5.10, §5.11 (PSP-SR). Banco cerrado (M18-2). Los textos que completó DEV-IA los aceptó PSP-SR (RT-ABC-001-R §4).",
   "nombre_trabajo": "Letras que encajan",
   "para_que_sirve": "Es un juego de encastre. Cada letra tiene su pareja: un animal que empieza con esa letra. Se junta la letra con su animal y las piezas encajan. Sirve para conocer las letras y escuchar con qué sonido empieza cada palabra.",
   "texto_profesional": "Encastre letra–palabra clave con imagen. Dos modos: correspondencia visual entre la letra y la inicial escrita del nombre (Explorar) y asociación entre la letra y el sonido inicial del nombre (Reconocer). Tres tipos de letra (mayúscula y minúscula de imprenta, cursiva) como apoyo de acceso. Practica conocimiento de letras y conciencia del fonema inicial. No evalúa ni ubica a la persona en un nivel de lectura. Nivel C (práctica complementaria; la enseñanza explícita de la correspondencia grafema-fonema es la que tiene nivel A).",
   "leyenda_profesional": "Estos datos describen el desempeño en esta actividad. No son una evaluación del conocimiento de letras ni un nivel de lectura.",
   "ajustes_lectura": "Elegí cómo te resulta más cómodo leer",
   "tipos_letra": {"mayuscula": "MAYÚSCULA", "minuscula": "minúscula", "cursiva": "cursiva minúscula", "cursiva_mayuscula": "Cursiva mayúscula"},
   "modos": {"ver": "Mirar la letra", "oir": "Escuchar el sonido"},
   "ejemplo": "Esta es la letra P. ¿Qué animal empieza con P? Pato. Las junto y encajan.",
   "consigna": {"ver": "Juntá cada letra con su animal.", "oir": "¿Con qué letra empieza? Juntá la letra con su animal."},
   "franja": "¿Cómo se llama?",
   "encajo": {"ver": "Miraste la primera letra.", "oir": "Escuchaste cómo empieza: ¡{L} de {animal}!"},
   "no_encaja": "Esa no encaja. Probá con otra.",
   "h": "{Animal} empieza con H. La H no suena.",
   "pista1": {"ver": "Mirá la primera letra del nombre.", "oir": "Decí el nombre despacito. ¿Cómo empieza?", "oir_otros_nombres": "Tocá el parlante para escuchar cómo se llama."},
   "pista2": "Mirá la forma: esta letra y este animal encajan igual.",
   "demostracion": "{L} de {animal}: {sonido}, {sonido}, {animal}.",
   "demostracion_turno": "Ahora encajalas vos.",
   "pareja_cierre": "{L} de {animal}",
   "cierre": "¡Encajaste todas! Cada letra encontró su animal.",
   "digrafo": {"CH": "CH: dos letras juntas que suenan /ch/.", "LL": "LL: dos letras juntas."},
   "album": "Mi álbum del abecedario",
   "album_sin_pareja": "Letras que casi no se usan al principio de las palabras",
   "idea_titulo": "Idea fuera de la pantalla",
   "ideas": ["Elijan una letra. Busquen en la casa cosas que empiecen con esa letra.", "Uno dice un animal. El otro dice con qué sonido empieza.", "Imiten un animal del juego. El otro adivina cuál es y con qué letra empieza."],
   "juntos": "Jugamos juntos",
   "cierre_suave": {"_fuente": "Textos aprobados del Memotest (RT-MEM-001-R T12, T08, M11), aceptados por PSP-SR (RT-ABC-001-R §4).", "texto": "Por hoy jugamos un montón. ¡Hasta la próxima!", "terminar": "Terminar"},
   "botones": {"_fuente": "Rótulos de botones ya usados en el Memotest aprobado (APR-MEM-002).", "jugar": "Jugar", "seguir": "Seguir", "otra_vez": "Jugar otra vez", "volver": "Volver", "pista": "Pedir una pista", "como_se_juega": "Ver cómo se juega", "saltar": "Saltar"},
   "contar": {"_fuente": "Textos aprobados del Memotest que aplican a «Contar» (M07-1); aceptados por PSP-SR (RT-ABC-001-R §4).",
     "titulo": "Contar", "que_ayudo": "¿Qué te ayudó?", "ayudas": {"nombre": "Decir el nombre en voz baja", "pista": "Pedir una pista"},
     "como_resulto": "¿Cómo te resultó?", "resultados": {"facil": "Fácil", "mas_o_menos": "Más o menos", "dificil": "Difícil"}},
   "rotulo_nivel": "Basada en práctica clínica, con evidencia limitada"
 }
}
import sys
import pathlib
destino = pathlib.Path(__file__).resolve().parent.parent / "app/herramientas/abecedario/banco.json"
destino.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
print("ok banco", destino)
